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
  verifyAdminIdToken,
} from './_shared';

export async function handler(event: NetlifyEvent): Promise<NetlifyResponse> {
  if (event.httpMethod !== 'POST') {
    return jsonResponse(405, { sent: false, error: 'Method not allowed.' });
  }

  const authCheck = await verifyAdminIdToken(event.headers);
  if (!authCheck.ok) {
    return jsonResponse(authCheck.status, { sent: false, error: authCheck.error });
  }

  const body = parseJsonBody(event.body);
  const bookingId = getStringField(body.bookingId, 40);
  const clientName = getStringField(body.clientName, 120);
  const clientEmail = getStringField(body.clientEmail, 254);
  const packageName = getStringField(body.packageName, 140) || 'Online Consultation';
  const dateLabel = getStringField(body.dateLabel, 60);
  const timeSlot = getStringField(body.timeSlot, 40);
  const medium = getStringField(body.medium, 40) || 'Online';

  if (!bookingId || !clientName || !isValidEmail(clientEmail)) {
    return jsonResponse(400, { sent: false, error: 'Invalid booking details or client email.' });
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
  const safeName = escapeHtml(clientName);
  const safePackage = escapeHtml(packageName);
  const safeDate = escapeHtml(dateLabel);
  const safeTime = escapeHtml(timeSlot);
  const safeMedium = escapeHtml(medium);
  const safeOwnerEmail = escapeHtml(ownerEmail);

  const subject = sanitizeHeaderValue(
    `Booking Cancelled (${bookingId}) — Enrich My Health`
  );

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background:#FAF8F5; padding:24px; color:#1E2621;">
      <div style="max-width:560px; margin:0 auto; background:#FFFFFF; border:1px solid #E4DFD7; border-radius:16px; overflow:hidden;">
        <div style="background:#9E3B33; color:#FFFFFF; padding:20px 26px;">
          <p style="margin:0; font-size:12px; opacity:0.9;">Enrich My Health · Booking Update</p>
          <h1 style="margin:6px 0 0; font-size:21px; font-weight:600;">Consultation Slot Cancelled</h1>
        </div>
        <div style="padding:26px;">
          <p style="margin:0 0 12px; font-size:15px;">Dear ${safeName},</p>
          <p style="margin:0 0 18px; font-size:14px; color:#526056; line-height:1.6;">
            We are writing to let you know that your consultation request for <strong>${safePackage}</strong> (${safeMedium}) scheduled on <strong>${safeDate}</strong> at <strong>${safeTime}</strong> (Ref: <strong>${safeBookingId}</strong>) has been <strong>cancelled</strong>, and the slot has been released.
          </p>
          <p style="margin:0 0 18px; font-size:13px; color:#526056; line-height:1.6; padding:12px 14px; background:#FAF8F5; border:1px solid #E4DFD7; border-radius:10px;">
            If you have already made a payment, or if you would like to reschedule for a new time slot, please reply directly to this email or contact us at <a href="mailto:${safeOwnerEmail}" style="color:#2F5D46; font-weight:600; text-decoration:none;">${safeOwnerEmail}</a>.
          </p>
          <p style="margin:0; font-size:13px; color:#526056; line-height:1.5;">
            Warm regards,<br/><strong>Enrich My Health · Ms. Chitra Kadu</strong>
          </p>
        </div>
      </div>
    </div>
  `;

  const text = [
    `Dear ${clientName},`,
    ``,
    `Your consultation request for ${packageName} (${medium}) on ${dateLabel} at ${timeSlot} (Ref: ${bookingId}) has been cancelled, and the slot has been released.`,
    ``,
    `If you have already made a payment or would like to book another slot, please reply to this email or contact ${ownerEmail}.`,
    ``,
    `Warm regards,`,
    `Enrich My Health · Ms. Chitra Kadu`,
  ].join('\n');

  try {
    const transporter = createGmailTransporter(smtpUser, smtpPass);
    await transporter.sendMail({
      from: `"Enrich My Health" <${smtpUser}>`,
      to: clientEmail,
      replyTo: ownerEmail,
      subject,
      text,
      html,
    });

    return jsonResponse(200, {
      sent: true,
      configured: true,
      ownerEmail,
      message: `Cancellation email sent to ${clientEmail}.`,
    });
  } catch (err) {
    console.error('Failed to send cancellation email:', err);
    return jsonResponse(502, {
      sent: false,
      configured: true,
      ownerEmail,
      error: 'Could not send cancellation email via Gmail SMTP.',
    });
  }
}
