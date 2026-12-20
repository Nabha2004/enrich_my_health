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
  const priceINR = getStringField(body.priceINR, 40);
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

  const passPdfBase64Raw =
    typeof body.passPdfBase64 === 'string' ? body.passPdfBase64.trim() : '';
  const passPdfFilenameRaw = getStringField(body.passPdfFilename, 80);
  const safePdfFilename = `${(
    passPdfFilenameRaw || `EnrichMyHealth-Pass-${bookingId}.pdf`
  ).replace(/[^a-zA-Z0-9._-]/g, '')}`;
  const finalPdfFilename = safePdfFilename.toLowerCase().endsWith('.pdf')
    ? safePdfFilename
    : `${safePdfFilename}.pdf`;

  let pdfAttachmentBuffer: Buffer | null = null;
  if (passPdfBase64Raw && passPdfBase64Raw.startsWith('JVBERi0')) {
    const decoded = Buffer.from(passPdfBase64Raw, 'base64');
    if (decoded.length > 0 && decoded.length <= 4 * 1024 * 1024) {
      pdfAttachmentBuffer = decoded;
    }
  }

  const safeBookingId = escapeHtml(bookingId);
  const safeName = escapeHtml(clientName);
  const safePackage = escapeHtml(packageName);
  const safePrice = escapeHtml(priceINR);
  const safeDate = escapeHtml(dateLabel);
  const safeTime = escapeHtml(timeSlot);
  const safeMedium = escapeHtml(medium);
  const safeOwnerEmail = escapeHtml(ownerEmail);

  const subject = sanitizeHeaderValue(
    `Payment Successful (${bookingId}) — Enrich My Health`
  );

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background:#FAF8F5; padding:24px; color:#1E2621;">
      <div style="max-width:560px; margin:0 auto; background:#FFFFFF; border:1px solid #E4DFD7; border-radius:16px; overflow:hidden;">
        <div style="background:#2F5D46; color:#FFFFFF; padding:20px 26px;">
          <p style="margin:0; font-size:12px; opacity:0.85;">Enrich My Health · Payment Verified</p>
          <h1 style="margin:6px 0 0; font-size:21px; font-weight:600;">Your Payment Is Successful</h1>
        </div>
        <div style="padding:26px;">
          <p style="margin:0 0 12px; font-size:15px;">Dear ${safeName},</p>
          <p style="margin:0 0 18px; font-size:14px; color:#526056; line-height:1.6;">
            We are happy to confirm that your payment${safePrice ? ` of <strong>${safePrice}</strong>` : ''} for your <strong>${safePackage}</strong> (${safeMedium}) scheduled on <strong>${safeDate}</strong> at <strong>${safeTime}</strong> (Ref: <strong>${safeBookingId}</strong>) is successful.
          </p>
          <p style="margin:0 0 18px; font-size:14px; color:#1E2621; line-height:1.6; padding:12px 14px; background:#FAF8F5; border:1px solid #E4DFD7; border-radius:10px;">
            <strong>Status:</strong> <span style="color:#2F5D46;">Payment Verified</span><br/>
            You will receive further communication on this email before your scheduled slot.${pdfAttachmentBuffer ? '<br/>Your verified <strong>Consultation Pass (PDF)</strong> is attached to this email.' : ''}
          </p>
          <p style="margin:0; font-size:13px; color:#526056; line-height:1.5;">
            Warm regards,<br/><strong>Enrich My Health · Ms. Chitra Kadu</strong><br/>
            <a href="mailto:${safeOwnerEmail}" style="color:#2F5D46; text-decoration:none;">${safeOwnerEmail}</a>
          </p>
        </div>
      </div>
    </div>
  `;

  const text = [
    `Dear ${clientName},`,
    ``,
    `Your payment${priceINR ? ` of ${priceINR}` : ''} for your ${packageName} (${medium}) on ${dateLabel} at ${timeSlot} (Ref: ${bookingId}) is successful.`,
    `Status: Payment Verified`,
    ``,
    `You will receive further communication on this email before your scheduled slot.`,
    ...(pdfAttachmentBuffer ? [`Your verified Consultation Pass PDF is attached to this email.`] : []),
    ``,
    `Warm regards,`,
    `Enrich My Health · Ms. Chitra Kadu`,
    ownerEmail,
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
      ...(pdfAttachmentBuffer
        ? {
            attachments: [
              {
                filename: finalPdfFilename,
                content: pdfAttachmentBuffer,
                contentType: 'application/pdf',
              },
            ],
          }
        : {}),
    });

    return jsonResponse(200, {
      sent: true,
      configured: true,
      ownerEmail,
      attachedPdf: Boolean(pdfAttachmentBuffer),
      message: `Payment confirmation email sent to ${clientEmail}.`,
    });
  } catch (err) {
    console.error('Failed to send payment verified email:', err);
    return jsonResponse(502, {
      sent: false,
      configured: true,
      ownerEmail,
      error: 'Could not send payment confirmation email via Gmail SMTP.',
    });
  }
}
