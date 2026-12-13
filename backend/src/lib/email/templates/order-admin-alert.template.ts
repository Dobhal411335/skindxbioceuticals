import { getEmailBrand } from '../company/company.config';
import { EmailValidationError } from '../email.errors';
import {
  assertHttpUrl,
  escapeHtml,
  requireNonEmptyString,
  stripControlChars,
  validateSiteCode,
} from '../email.validation';
import type { OrderAdminAlertEmailInput, RenderedEmail } from '../email.types';
import { paragraphHtml, renderEmailLayout } from '../layouts/email-layout';
import {
  formatAddressLines,
  renderAddressHtml,
  renderBreakdownHtml,
  renderBreakdownText,
  renderItemsTableHtml,
} from './order-confirmation.template';

/**
 * Renders an internal admin notification email when a new order is placed and paid.
 */
export function renderOrderAdminAlertEmail(
  input: Omit<OrderAdminAlertEmailInput, 'to'>,
): RenderedEmail {
  const siteCode = validateSiteCode(input.siteCode);
  const brand = getEmailBrand(siteCode);
  const orderReference = requireNonEmptyString(input.orderReference, 'orderReference', 100);
  const customerEmail = requireNonEmptyString(input.customerEmail, 'customerEmail', 320);
  const customerName = input.customerName ? stripControlChars(input.customerName) : undefined;
  const customerPhone = input.customerPhone ? stripControlChars(input.customerPhone) : undefined;
  const placedAt = input.placedAt ? stripControlChars(input.placedAt) : undefined;
  const paymentReference = input.paymentReference
    ? stripControlChars(input.paymentReference)
    : undefined;
  const notes = input.notes ? stripControlChars(input.notes) : undefined;
  const prescriptionImageUrl = input.prescriptionImageUrl
    ? assertHttpUrl(input.prescriptionImageUrl, 'prescriptionImageUrl')
    : undefined;

  const items = input.items ?? [];
  if (!Array.isArray(items) || items.length === 0) {
    throw new EmailValidationError('Order admin alert requires at least one item');
  }

  const currency = requireNonEmptyString(input.breakdown.currency, 'currency', 10);
  const total = requireNonEmptyString(input.breakdown.total, 'total', 40);

  const metaRowsHtml = [
    `<p style="margin:0 0 6px;"><strong>Order Reference:</strong> ${escapeHtml(orderReference)}</p>`,
    `<p style="margin:0 0 6px;"><strong>Site:</strong> ${escapeHtml(brand.siteName)} (${escapeHtml(siteCode)})</p>`,
    placedAt
      ? `<p style="margin:0 0 6px;"><strong>Placed At:</strong> ${escapeHtml(placedAt)}</p>`
      : '',
    paymentReference
      ? `<p style="margin:0 0 6px;"><strong>Payment ID:</strong> ${escapeHtml(paymentReference)}</p>`
      : '',
    `<p style="margin:0 0 6px;"><strong>Customer Email:</strong> ${escapeHtml(customerEmail)}</p>`,
    customerName
      ? `<p style="margin:0 0 6px;"><strong>Customer Name:</strong> ${escapeHtml(customerName)}</p>`
      : '',
    customerPhone
      ? `<p style="margin:0;"><strong>Customer Phone:</strong> ${escapeHtml(customerPhone)}</p>`
      : '',
  ]
    .filter(Boolean)
    .join('');

  const metaCardHtml = `<div style="background:#fff;border:1px solid #e5e5e5;border-radius:6px;padding:16px;margin:16px 0;">${metaRowsHtml}</div>`;

  const prescriptionHtml = prescriptionImageUrl
    ? `<p style="margin:12px 0;"><strong>Prescription:</strong> <a href="${escapeHtml(prescriptionImageUrl)}">${escapeHtml(prescriptionImageUrl)}</a></p>`
    : '';

  const notesHtml = notes
    ? `<p style="margin:12px 0;"><strong>Order Notes:</strong><br />${escapeHtml(notes)}</p>`
    : '';

  const contentHtml = [
    paragraphHtml('Hello Admin,'),
    paragraphHtml(
      `A new order (${orderReference}) has been placed and paid on ${brand.siteName}.`,
    ),
    metaCardHtml,
    renderItemsTableHtml(items),
    renderBreakdownHtml(input.breakdown, currency, total),
    input.shippingAddress ? renderAddressHtml(input.shippingAddress, 'Shipping address') : '',
    input.billingAddress ? renderAddressHtml(input.billingAddress, 'Billing address') : '',
    prescriptionHtml,
    notesHtml,
  ]
    .filter(Boolean)
    .join('');

  const metaLinesText = [
    `Order Reference: ${orderReference}`,
    `Site: ${brand.siteName} (${siteCode})`,
    placedAt ? `Placed At: ${placedAt}` : '',
    paymentReference ? `Payment ID: ${paymentReference}` : '',
    `Customer Email: ${customerEmail}`,
    customerName ? `Customer Name: ${customerName}` : '',
    customerPhone ? `Customer Phone: ${customerPhone}` : '',
  ].filter(Boolean);

  const contentText = [
    'Hello Admin,',
    '',
    `A new order (${orderReference}) has been placed and paid on ${brand.siteName}.`,
    '',
    ...metaLinesText,
    '',
    'Items:',
    ...items.map(
      (item) =>
        `- ${item.name} x ${item.quantity} @ ${item.unitPrice} = ${item.lineTotal}`,
    ),
    '',
    ...renderBreakdownText(input.breakdown, currency, total),
    ...(input.shippingAddress
      ? ['', 'Shipping address:', ...formatAddressLines(input.shippingAddress)]
      : []),
    ...(input.billingAddress
      ? ['', 'Billing address:', ...formatAddressLines(input.billingAddress)]
      : []),
    ...(prescriptionImageUrl ? ['', `Prescription: ${prescriptionImageUrl}`] : []),
    ...(notes ? ['', `Order Notes: ${notes}`] : []),
  ].join('\n');

  const layout = renderEmailLayout({
    brand,
    title: 'New order placed',
    contentHtml,
    contentText,
    preheader: `New order ${orderReference} placed on ${brand.siteName}`,
  });

  return {
    subject: `New order placed — ${orderReference} (${brand.siteName})`,
    ...layout,
  };
}
