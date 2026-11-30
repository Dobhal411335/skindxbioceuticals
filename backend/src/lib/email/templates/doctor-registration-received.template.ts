import { getEmailBrand } from '../company/company.config';
import {
  mutedParagraphHtml,
  paragraphHtml,
  rawParagraphHtml,
  renderEmailLayout,
} from '../layouts/email-layout';
import { escapeHtml, stripControlChars, validateSiteCode } from '../email.validation';
import type { DoctorRegistrationReceivedEmailInput, RenderedEmail } from '../email.types';

export function renderDoctorRegistrationReceivedEmail(
  input: Omit<DoctorRegistrationReceivedEmailInput, 'to'>,
): RenderedEmail {
  const siteCode = validateSiteCode(input.siteCode);
  const brand = getEmailBrand(siteCode);
  const doctorName = stripControlChars(input.doctorName);
  const specializations = input.specializations.map(stripControlChars).filter(Boolean).join(', ');

  const contentHtml = [
    paragraphHtml(`Dear ${doctorName},`),
    paragraphHtml(
      `Thank you for submitting your doctor profile registration with ${brand.siteName}. Our admin team has received your application and will review your details shortly.`,
    ),
    specializations
      ? rawParagraphHtml(`<strong>Specializations:</strong> ${escapeHtml(specializations)}`)
      : '',
    mutedParagraphHtml(
      'Once your profile is reviewed and activated by our team, it will appear on our Doctors directory.',
    ),
  ]
    .filter(Boolean)
    .join('');

  const contentText = [
    `Dear ${doctorName},`,
    '',
    `Thank you for submitting your doctor profile registration with ${brand.siteName}. Our admin team has received your application and will review your details shortly.`,
    specializations ? `Specializations: ${specializations}` : '',
    '',
    'Once your profile is reviewed and activated by our team, it will appear on our Doctors directory.',
  ]
    .filter(Boolean)
    .join('\n');

  const layout = renderEmailLayout({
    brand,
    title: 'Doctor registration received',
    contentHtml,
    contentText,
    preheader: `We received your doctor registration for ${brand.siteName}`,
  });

  return {
    subject: `Registration received — ${brand.siteName}`,
    ...layout,
  };
}
