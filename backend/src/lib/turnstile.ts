import { env } from '@/config/env';
import { logger } from '@/lib/logger';

type TurnstileVerifyResponse = {
  success: boolean;
  'error-codes'?: string[];
};

/**
 * Verifies a Cloudflare Turnstile token server-side.
 * In non-production environments without TURNSTILE_SECRET_KEY configured,
 * logs a warning and allows local development flows to proceed unless strict key is set.
 */
export async function verifyTurnstileToken(
  token: string,
  remoteIp?: string,
): Promise<boolean> {
  const secret = env.TURNSTILE_SECRET_KEY?.trim();
  if (!secret) {
    if (env.NODE_ENV === 'production') {
      logger.error('TURNSTILE_SECRET_KEY is missing in production');
      return false;
    }
    logger.warn('TURNSTILE_SECRET_KEY is not set; skipping Turnstile verification in non-production');
    return Boolean(token && token.trim().length > 0);
  }

  const trimmedToken = token.trim();
  if (!trimmedToken) return false;

  try {
    const body = new URLSearchParams({
      secret,
      response: trimmedToken,
    });
    if (remoteIp) {
      body.set('remoteip', remoteIp);
    }

    const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body,
    });

    if (!response.ok) {
      logger.warn({ status: response.status }, 'Turnstile siteverify HTTP error');
      return false;
    }

    const payload = (await response.json()) as TurnstileVerifyResponse;
    if (!payload.success) {
      logger.warn(
        { errorCodes: payload['error-codes'] ?? [] },
        'Turnstile verification rejected',
      );
    }
    return payload.success === true;
  } catch (error) {
    logger.warn(
      { message: error instanceof Error ? error.message : 'Unknown error' },
      'Turnstile siteverify request failed',
    );
    return false;
  }
}
