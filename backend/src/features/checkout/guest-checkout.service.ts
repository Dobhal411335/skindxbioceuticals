import { randomBytes } from 'crypto';
import { env } from '@/config/env';
import { generateOtpCode, hashOtp, otpExpiresAt } from '@/features/auth/otp.utils';
import { secureCompare, sha256 } from '@/lib/crypto';
import { emailService } from '@/lib/email';
import { logger } from '@/lib/logger';
import {
  ConflictError,
  ForbiddenError,
  UnauthorizedError,
  ValidationError,
} from '@/utils/AppError';
import { guestCheckoutRepository } from './guest-checkout.repository';
import type {
  GuestSendOtpBody,
  GuestSessionBody,
  GuestVerifyOtpBody,
} from './guest-checkout.validation';

const GUEST_OTP_PURPOSE_LABEL = 'guest checkout email verification';

export class GuestCheckoutService {
  constructor(
    private readonly repository = guestCheckoutRepository,
    private readonly mail = emailService,
  ) {}

  async startSession(
    input: GuestSessionBody,
    site: { id: string; code: 'IN' | 'COM' },
  ): Promise<{
    sessionToken: string;
    email: string;
    expiresAt: string;
  }> {
    const sessionToken = randomBytes(32).toString('base64url');
    const tokenHash = sha256(sessionToken);
    const expiresAt = new Date(Date.now() + env.GUEST_CHECKOUT_SESSION_HOURS * 60 * 60 * 1000);

    const session = await this.repository.create({
      tokenHash,
      siteId: site.id,
      email: input.email,
      expiresAt,
    });

    logger.info(
      {
        event: 'checkout.guest.session.created',
        context: 'CHECKOUT',
        sessionId: session.id,
        siteCode: site.code,
      },
      'Guest checkout session created',
    );

    return {
      sessionToken,
      email: session.email,
      expiresAt: expiresAt.toISOString(),
    };
  }

  async sendOtp(
    input: GuestSendOtpBody,
    site: { id: string; code: 'IN' | 'COM' },
  ): Promise<{ accepted: true; resendAvailableAt?: string }> {
    const session = await this.requireActiveSessionForSite(input.sessionToken, site.id);

    if (session.otpLastSentAt) {
      const cooldownMs = env.OTP_RESEND_COOLDOWN_SECONDS * 1000;
      const elapsed = Date.now() - session.otpLastSentAt.getTime();
      if (elapsed < cooldownMs) {
        const resendAvailableAt = new Date(
          session.otpLastSentAt.getTime() + cooldownMs,
        ).toISOString();
        // Cooldown: do not claim a new email was sent.
        return { accepted: true, resendAvailableAt };
      }
    }

    const otp = generateOtpCode();
    // Persist OTP before provider call so verify can succeed if mail was delivered
    // but the HTTP response was lost. Only stamp otpLastSentAt after a successful submit
    // so a failed send does not lock the guest into cooldown with no inbox code.
    await this.repository.update(session.id, {
      otpHash: hashOtp(otp),
      otpExpiresAt: otpExpiresAt(),
      otpAttemptCount: 0,
      otpConsumedAt: null,
      // Session email is fixed at create; any new OTP invalidates prior verification.
      emailVerifiedAt: null,
    });

    try {
      const result = await this.mail.sendOtpEmail({
        to: { email: session.email },
        siteCode: site.code,
        otpCode: otp,
        purpose: GUEST_OTP_PURPOSE_LABEL,
        expiresInMinutes: env.OTP_EXPIRES_IN_MINUTES,
      });

      if (!result.submitted) {
        logger.error(
          {
            event: 'checkout.guest.otp.send_failed',
            context: 'CHECKOUT',
            sessionId: session.id,
            err: result.errorCode ?? result.errorMessage ?? 'not_submitted',
          },
          'Guest OTP email was not submitted by provider',
        );
        await this.repository.update(session.id, {
          otpHash: null,
          otpExpiresAt: null,
          otpConsumedAt: null,
        });
        throw new ValidationError('Unable to send verification code. Please try again.');
      }
    } catch (error) {
      if (error instanceof ValidationError) {
        throw error;
      }
      logger.error(
        {
          event: 'checkout.guest.otp.send_failed',
          context: 'CHECKOUT',
          sessionId: session.id,
          err: error instanceof Error ? error.message : 'unknown',
        },
        'Guest OTP email failed',
      );
      await this.repository.update(session.id, {
        otpHash: null,
        otpExpiresAt: null,
        otpConsumedAt: null,
      });
      throw new ValidationError('Unable to send verification code. Please try again.');
    }

    await this.repository.update(session.id, {
      otpLastSentAt: new Date(),
    });

    logger.info(
      { event: 'checkout.guest.otp.sent', context: 'CHECKOUT', sessionId: session.id },
      'Guest checkout OTP sent',
    );

    return { accepted: true };
  }

  async verifyOtp(
    input: GuestVerifyOtpBody,
    site: { id: string; code: 'IN' | 'COM' },
  ): Promise<{
    email: string;
    emailVerified: true;
    verifiedAt: string;
  }> {
    const session = await this.requireActiveSessionForSite(input.sessionToken, site.id);

    if (!session.otpHash || !session.otpExpiresAt) {
      throw new ValidationError('Invalid or expired verification code');
    }

    if (session.otpConsumedAt || session.otpExpiresAt < new Date()) {
      throw new ValidationError('Invalid or expired verification code');
    }

    if (session.otpAttemptCount >= env.OTP_MAX_ATTEMPTS) {
      throw new ValidationError('Too many invalid attempts. Please request a new code.');
    }

    if (!secureCompare(hashOtp(input.otp), session.otpHash)) {
      const nextCount = session.otpAttemptCount + 1;
      await this.repository.update(session.id, {
        otpAttemptCount: nextCount,
        ...(nextCount >= env.OTP_MAX_ATTEMPTS ? { otpConsumedAt: new Date() } : {}),
      });
      if (nextCount >= env.OTP_MAX_ATTEMPTS) {
        throw new ValidationError('Too many invalid attempts. Please request a new code.');
      }
      throw new ValidationError('Invalid or expired verification code');
    }

    const verifiedAt = new Date();
    await this.repository.update(session.id, {
      emailVerifiedAt: verifiedAt,
      otpConsumedAt: verifiedAt,
      otpHash: null,
    });

    logger.info(
      { event: 'checkout.guest.otp.verified', context: 'CHECKOUT', sessionId: session.id },
      'Guest checkout email verified',
    );

    return {
      email: session.email,
      emailVerified: true,
      verifiedAt: verifiedAt.toISOString(),
    };
  }

  async requireVerifiedSession(sessionToken: string, siteId?: string) {
    const session = siteId
      ? await this.requireActiveSessionForSite(sessionToken, siteId)
      : await this.requireActiveSession(sessionToken);
    if (!session.emailVerifiedAt) {
      throw new ForbiddenError('Guest email must be verified before payment');
    }
    return session;
  }

  async requireActiveSession(sessionToken: string) {
    const tokenHash = sha256(sessionToken);
    const session = await this.repository.findByTokenHash(tokenHash);
    if (!session) {
      throw new UnauthorizedError('Invalid guest checkout session');
    }
    if (session.expiresAt < new Date()) {
      throw new UnauthorizedError('Guest checkout session expired');
    }
    return session;
  }

  async requireActiveSessionForSite(sessionToken: string, siteId: string) {
    const session = await this.requireActiveSession(sessionToken);
    if (session.siteId !== siteId) {
      throw new ForbiddenError('Guest checkout session does not match this storefront');
    }
    return session;
  }

  async issueConfirmationToken(sessionId: string): Promise<string> {
    const token = randomBytes(32).toString('base64url');
    const expiresAt = new Date(Date.now() + env.GUEST_CONFIRMATION_TOKEN_MINUTES * 60 * 1000);
    await this.repository.update(sessionId, {
      confirmationTokenHash: sha256(token),
      confirmationTokenExpiresAt: expiresAt,
    });
    return token;
  }

  async resolveConfirmationToken(token: string) {
    const session = await this.repository.findByConfirmationTokenHash(sha256(token));
    if (
      !session ||
      !session.confirmationTokenExpiresAt ||
      session.confirmationTokenExpiresAt < new Date() ||
      !session.orderId
    ) {
      throw new UnauthorizedError('Invalid or expired confirmation access');
    }
    return session;
  }

  async attachOrder(sessionId: string, orderId: string): Promise<void> {
    const session = await this.repository.findById(sessionId);
    if (!session) {
      throw new ConflictError('Guest session not found');
    }
    if (session.orderId && session.orderId !== orderId) {
      const linkedOrder = await this.repository.findLinkedOrderStatus(session.orderId);
      const isPaidOrActive =
        linkedOrder && !['PENDING', 'CANCELLED', 'FAILED'].includes(linkedOrder.status);
      if (isPaidOrActive) {
        throw new ConflictError('Guest session already linked to another order');
      }
    }
    await this.repository.update(sessionId, {
      order: { connect: { id: orderId } },
    });
  }
}

export const guestCheckoutService = new GuestCheckoutService();
