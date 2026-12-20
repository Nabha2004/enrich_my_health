import {
  createGmailTransporter,
  escapeHtml,
  getEmailConfig,
  getStringField,
  isValidEmail,
  jsonResponse,
  NetlifyEvent,
  NetlifyResponse,
  parseJsonBody,
  sanitizeHeaderValue,
} from './_shared';

export async function handler(event: NetlifyEvent): Promise<NetlifyResponse> {
  if (event.httpMethod !== 'POST') {
    return jsonResponse(405, { sent: false, error: 'Method not allowed.' });
  }

  const body = parseJsonBody(event.body);
  const bookingId = getStringField(body.bookingId, 40);
  const packageName = getStringField(body.packageName, 140);
  const duration = getStringField(body.duration, 40);
  const priceINR = getStringField(body.priceINR, 40);
  const amountUSD = getStringField(body.amountUSD, 40);
  const medium = getStringField(body.medium, 40);
  const language = getStringField(body.language, 40);
  const dateLabel = getStringField(body.dateLabel, 60);
  const timeSlot = getStringField(body.timeSlot, 40);
  const clientName = getStringField(body.clientName, 120);
  const clientEmail = getStringField(body.clientEmail, 254);
  const clientPhone = getStringField(body.clientPhone, 40);
  const concernSummary =
    getStringField(body.concernSummary, 1000) ||
    'General mental wellness & 1-on-1 counselling consultation.';
  const paymentMethod = getStringField(body.paymentMethod, 40) || 'Online Payment';
  const paymentReference = getStringField(body.paymentReference, 120);

  if (!bookingId || !packageName || !clientName || !isValidEmail(clientEmail)) {
    return jsonResponse(400, {
      sent: false,
      error: 'Invalid booking details or email address.',
    });
  }

  const { configured, smtpUser, smtpPass, ownerEmail } = getEmailConfig();
  if (!configured) {
    return jsonResponse(200, {
      sent: false,
      configured: false,
      ownerEmail,
      message: 'SMTP credentials are not configured yet.',
    });
  }

  const safeBookingId = escapeHtml(bookingId);
  const safePackage = escapeHtml(packageName);
  const safeDuration = escapeHtml(duration);
  const safePriceINR = escapeHtml(priceINR);
  const safeAmountUSD = escapeHtml(amountUSD);
  const safeMedium = escapeHtml(medium);
  const safeLanguage = escapeHtml(language);
  const safeDate = escapeHtml(dateLabel);
  const safeTime = escapeHtml(timeSlot);
  const safeName = escapeHtml(clientName);
  const safeEmail = escapeHtml(clientEmail);
  const safePhone = escapeHtml(clientPhone || 'Not provided');
  const safeConcern = escapeHtml(concernSummary);
  const safePaymentMethod = escapeHtml(paymentMethod);
  const safePaymentRef = escapeHtml(paymentReference || 'Not provided (QR/Direct Payment)');
  const safeOwnerEmail = escapeHtml(ownerEmail);

  const clientSubject = sanitizeHeaderValue(
    `Booking Received (${bookingId}) — Payment Unverified | Enrich My Health`
  );
  const ownerSubject = sanitizeHeaderValue(
    `New Booking (Payment Unverified): ${clientName} — ${priceINR} (${bookingId})`
  );

  const clientHtml = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background:#FAF8F5; padding:24px; color:#1E2621;">
      <div style="max-width:600px; margin:0 auto; background:#FFFFFF; border:1px solid #E4DFD7; border-radius:16px; overflow:hidden;">
        <div style="background:#2F5D46; color:#FFFFFF; padding:24px 28px;">
          <p style="margin:0; font-size:12px; opacity:0.85;">Enrich My Health · Online Consultation &amp; Well-Being</p>
          <h1 style="margin:6px 0 0; font-size:24px; font-weight:600;">Your Slot Request Is Received</h1>
        </div>
        <div style="padding:28px;">
          <p style="margin:0 0 14px; font-size:15px;">Dear ${safeName},</p>
          <p style="margin:0 0 20px; font-size:14px; color:#526056; line-height:1.6;">
            Thank you for booking with <strong>Ms. Chitra Chandrabhan Kadu</strong> at <strong>Enrich My Health</strong>. We have received your consultation details and reserved your time slot while we verify your payment. Here is a summary of your request:
          </p>
          <table style="width:100%; border-collapse:collapse; font-size:14px; background:#FAF8F5; border:1px solid #E4DFD7; border-radius:12px;">
            <tr><td style="padding:10px 14px; color:#526056; border-bottom:1px solid #E4DFD7;">Booking Reference</td><td style="padding:10px 14px; font-weight:600; text-align:right; border-bottom:1px solid #E4DFD7;">${safeBookingId}</td></tr>
            <tr><td style="padding:10px 14px; color:#526056; border-bottom:1px solid #E4DFD7;">Status</td><td style="padding:10px 14px; font-weight:700; color:#8A5A2B; text-align:right; border-bottom:1px solid #E4DFD7;">Payment Unverified</td></tr>
            <tr><td style="padding:10px 14px; color:#526056; border-bottom:1px solid #E4DFD7;">Counselor</td><td style="padding:10px 14px; font-weight:600; text-align:right; border-bottom:1px solid #E4DFD7;">Ms. Chitra Chandrabhan Kadu</td></tr>
            <tr><td style="padding:10px 14px; color:#526056; border-bottom:1px solid #E4DFD7;">Session Plan</td><td style="padding:10px 14px; font-weight:600; text-align:right; border-bottom:1px solid #E4DFD7;">${safePackage} (${safeDuration})</td></tr>
            <tr><td style="padding:10px 14px; color:#526056; border-bottom:1px solid #E4DFD7;">Date &amp; Time</td><td style="padding:10px 14px; font-weight:600; text-align:right; border-bottom:1px solid #E4DFD7;">${safeDate} · ${safeTime}</td></tr>
            <tr><td style="padding:10px 14px; color:#526056; border-bottom:1px solid #E4DFD7;">Format &amp; Language</td><td style="padding:10px 14px; font-weight:600; text-align:right; border-bottom:1px solid #E4DFD7;">${safeMedium} · ${safeLanguage}</td></tr>
            <tr><td style="padding:10px 14px; color:#526056; border-bottom:1px solid #E4DFD7;">Amount &amp; Method</td><td style="padding:10px 14px; font-weight:600; text-align:right; border-bottom:1px solid #E4DFD7;">${safePriceINR}${safeAmountUSD ? ` (approx. ${safeAmountUSD})` : ''} via ${safePaymentMethod}</td></tr>
            <tr><td style="padding:10px 14px; color:#526056;">Payment Reference</td><td style="padding:10px 14px; font-weight:500; text-align:right;">${safePaymentRef}</td></tr>
          </table>
          <p style="margin:20px 0 0; font-size:13px; color:#526056; line-height:1.6;">
            You will receive a confirmation email as soon as your payment status is verified shortly, followed by further communication on this email before your scheduled slot. If you have any questions or need to reschedule, simply reply to this email or contact us at <a href="mailto:${safeOwnerEmail}" style="color:#2F5D46; font-weight:600;">${safeOwnerEmail}</a>.
          </p>
          <p style="margin:20px 0 0; font-size:13px; color:#1E2621;">Warm regards,<br/><strong>Enrich My Health · Ms. Chitra Kadu</strong></p>
        </div>
      </div>
    </div>
  `;

  const clientText = [
    `Enrich My Health — Booking Received`,
    ``,
    `Dear ${clientName},`,
    `Thank you for booking with Ms. Chitra Chandrabhan Kadu. Your time slot is reserved while we verify your payment.`,
    ``,
    `Booking Reference: ${bookingId}`,
    `Status: Payment Unverified`,
    `Session Plan: ${packageName} (${duration})`,
    `Date & Time: ${dateLabel} at ${timeSlot}`,
    `Format & Language: ${medium} · ${language}`,
    `Amount & Method: ${priceINR}${amountUSD ? ` (approx. ${amountUSD})` : ''} via ${paymentMethod}`,
    `Payment Reference: ${paymentReference || 'Not provided (QR/Direct Payment)'}`,
    ``,
    `You will receive a confirmation email once your payment status is verified shortly, followed by further communication before your scheduled slot.`,
    `If you have any questions, please reply to this email or contact ${ownerEmail}.`,
    ``,
    `Warm regards,`,
    `Enrich My Health`,
  ].join('\n');

  const ownerHtml = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background:#FAF8F5; padding:24px; color:#1E2621;">
      <div style="max-width:600px; margin:0 auto; background:#FFFFFF; border:1px solid #E4DFD7; border-radius:16px; overflow:hidden;">
        <div style="background:#1E2621; color:#FFFFFF; padding:22px 28px;">
          <p style="margin:0; font-size:12px; opacity:0.85;">Enrich My Health · Owner Notification</p>
          <h1 style="margin:6px 0 0; font-size:22px; font-weight:600;">New Booking Received — Verify Payment</h1>
        </div>
        <div style="padding:28px;">
          <p style="margin:0 0 18px; font-size:14px; color:#526056; line-height:1.6;">
            A new client has submitted a consultation booking for <strong style="color:#2F5D46;">${safePriceINR}</strong> via <strong>${safePaymentMethod}</strong>. Payment is currently marked <strong>Payment Unverified</strong> until you confirm receipt.
          </p>
          <table style="width:100%; border-collapse:collapse; font-size:14px; background:#FAF8F5; border:1px solid #E4DFD7;">
            <tr><td style="padding:10px 14px; color:#526056; border-bottom:1px solid #E4DFD7;">Booking Reference</td><td style="padding:10px 14px; font-weight:600; text-align:right; border-bottom:1px solid #E4DFD7;">${safeBookingId}</td></tr>
            <tr><td style="padding:10px 14px; color:#526056; border-bottom:1px solid #E4DFD7;">Status</td><td style="padding:10px 14px; font-weight:700; color:#8A5A2B; text-align:right; border-bottom:1px solid #E4DFD7;">Payment Unverified</td></tr>
            <tr><td style="padding:10px 14px; color:#526056; border-bottom:1px solid #E4DFD7;">Client Name</td><td style="padding:10px 14px; font-weight:600; text-align:right; border-bottom:1px solid #E4DFD7;">${safeName}</td></tr>
            <tr><td style="padding:10px 14px; color:#526056; border-bottom:1px solid #E4DFD7;">Client Email</td><td style="padding:10px 14px; font-weight:500; text-align:right; border-bottom:1px solid #E4DFD7;">${safeEmail}</td></tr>
            <tr><td style="padding:10px 14px; color:#526056; border-bottom:1px solid #E4DFD7;">Phone / WhatsApp</td><td style="padding:10px 14px; font-weight:500; text-align:right; border-bottom:1px solid #E4DFD7;">${safePhone}</td></tr>
            <tr><td style="padding:10px 14px; color:#526056; border-bottom:1px solid #E4DFD7;">Session Plan</td><td style="padding:10px 14px; font-weight:600; text-align:right; border-bottom:1px solid #E4DFD7;">${safePackage} (${safeDuration})</td></tr>
            <tr><td style="padding:10px 14px; color:#526056; border-bottom:1px solid #E4DFD7;">Date &amp; Time</td><td style="padding:10px 14px; font-weight:600; text-align:right; border-bottom:1px solid #E4DFD7;">${safeDate} · ${safeTime}</td></tr>
            <tr><td style="padding:10px 14px; color:#526056; border-bottom:1px solid #E4DFD7;">Format &amp; Language</td><td style="padding:10px 14px; font-weight:600; text-align:right; border-bottom:1px solid #E4DFD7;">${safeMedium} · ${safeLanguage}</td></tr>
            <tr><td style="padding:10px 14px; color:#526056; border-bottom:1px solid #E4DFD7;">Amount Submitted</td><td style="padding:10px 14px; font-weight:700; color:#2F5D46; text-align:right; border-bottom:1px solid #E4DFD7;">${safePriceINR}${safeAmountUSD ? ` (approx. ${safeAmountUSD})` : ''}</td></tr>
            <tr><td style="padding:10px 14px; color:#526056; border-bottom:1px solid #E4DFD7;">Payment Method</td><td style="padding:10px 14px; font-weight:600; text-align:right; border-bottom:1px solid #E4DFD7;">${safePaymentMethod}</td></tr>
            <tr><td style="padding:10px 14px; color:#526056;">Payment Note / Ref</td><td style="padding:10px 14px; font-weight:500; text-align:right;">${safePaymentRef}</td></tr>
          </table>
          <div style="margin-top:18px; padding:14px; background:#F3EFEA; border:1px solid #E4DFD7; border-radius:10px;">
            <p style="margin:0 0 6px; font-size:12px; font-weight:600; color:#1E2621;">Client Notes / Concern Summary</p>
            <p style="margin:0; font-size:13px; color:#526056; line-height:1.5;">${safeConcern}</p>
          </div>
          <p style="margin:18px 0 0; font-size:12px; color:#526056;">Please verify receipt in your ${safePaymentMethod} account, then open <strong>View as Admin</strong> and click <strong>Mark Payment Verified</strong> to send ${safeName} their payment confirmation email and verified Consultation Pass PDF automatically.</p>
        </div>
      </div>
    </div>
  `;

  const ownerText = [
    `New Consultation Booking — Enrich My Health`,
    ``,
    `Booking Reference: ${bookingId}`,
    `Status: Payment Unverified`,
    `Client Name: ${clientName}`,
    `Client Email: ${clientEmail}`,
    `Phone / WhatsApp: ${clientPhone || 'Not provided'}`,
    `Session Plan: ${packageName} (${duration})`,
    `Date & Time: ${dateLabel} at ${timeSlot}`,
    `Format & Language: ${medium} · ${language}`,
    `Amount Submitted: ${priceINR}${amountUSD ? ` (approx. ${amountUSD})` : ''}`,
    `Payment Method: ${paymentMethod}`,
    `Payment Note / Ref: ${paymentReference || 'Not provided (QR/Direct Payment)'}`,
    `Client Notes: ${concernSummary}`,
  ].join('\n');

  try {
    const transporter = createGmailTransporter(smtpUser, smtpPass);
    await Promise.all([
      transporter.sendMail({
        from: `"Enrich My Health" <${smtpUser}>`,
        to: clientEmail,
        replyTo: ownerEmail,
        subject: clientSubject,
        text: clientText,
        html: clientHtml,
      }),
      transporter.sendMail({
        from: `"Enrich My Health Bookings" <${smtpUser}>`,
        to: ownerEmail,
        replyTo: clientEmail,
        subject: ownerSubject,
        text: ownerText,
        html: ownerHtml,
      }),
    ]);

    return jsonResponse(200, {
      sent: true,
      configured: true,
      ownerEmail,
      message: 'Confirmation emails sent successfully.',
    });
  } catch (err) {
    console.error('Failed to send confirmation email:', err);
    return jsonResponse(502, {
      sent: false,
      configured: true,
      ownerEmail,
      error: 'Could not send email via Gmail SMTP.',
    });
  }
}
