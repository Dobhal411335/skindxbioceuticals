import { getEmailBrand } from '../company/company.config';
import {
  mutedParagraphHtml,
  paragraphHtml,
  renderEmailLayout,
} from '../layouts/email-layout';
import { escapeHtml, stripControlChars, validateSiteCode } from '../email.validation';
import type { DoctorRegistrationAdminAlertEmailInput, RenderedEmail } from '../email.types';

export function renderDoctorRegistrationAdminAlertEmail(
  input: Omit<DoctorRegistrationAdminAlertEmailInput, 'to'>,
): RenderedEmail {
  const siteCode = validateSiteCode(input.siteCode);
  const brand = getEmailBrand(siteCode);
  const doctorName = stripControlChars(input.doctorName);
  const doctorEmail = stripControlChars(input.doctorEmail);
  const doctorPhone = stripControlChars(input.doctorPhone);
  const city = stripControlChars(input.city);
  const state = stripControlChars(input.state);
  const specializations = input.specializations.map(stripControlChars).filter(Boolean).join(', ');

  const contentHtml = [
    paragraphHtml('Hello Admin,'),
    paragraphHtml(
      `A new doctor profile registration has been submitted on ${brand.siteName} and is awaiting your review.`,
    ),
    `<div style="background:#fff;border:1px solid #e5e5e5;border-radius:6px;padding:16px;margin:16px 0;">
      <p style="margin:0 0 8px;"><strong>Doctor:</strong> ${escapeHtml(doctorName)}</p>
      <p style="margin:0 0 8px;"><strong>Email:</strong> ${escapeHtml(doctorEmail)}</p>
      <p style="margin:0 0 8px;"><strong>Phone:</strong> ${escapeHtml(doctorPhone)}</p>
      <p style="margin:0 0 8px;"><strong>Location:</strong> ${escapeHtml([city, state].filter(Boolean).join(', '))}</p>
      <p style="margin:0;"><strong>Specializations:</strong> ${escapeHtml(specializations || '—')}</p>
    </div>`,
    mutedParagraphHtml(
      'Please review and activate this profile in the Admin Doctor Profiles dashboard.',
    ),
  ].join('');

  const contentText = [
    'Hello Admin,',
    '',
    `A new doctor profile registration has been submitted on ${brand.siteName} and is awaiting your review.`,
    '',
    `Doctor: ${doctorName}`,
    `Email: ${doctorEmail}`,
    `Phone: ${doctorPhone}`,
    `Location: ${[city, state].filter(Boolean).join(', ')}`,
    `Specializations: ${specializations || '—'}`,
    '',
    'Please review and activate this profile in the Admin Doctor Profiles dashboard.',
  ].join('\n');

  const layout = renderEmailLayout({
    brand,
    title: 'New doctor registration received',
    contentHtml,
    contentText,
    preheader: `New doctor registration from ${doctorName}`,
  });

  return {
    subject: `New doctor registration: ${doctorName} — ${brand.siteName}`,
    ...layout,
  };
}
