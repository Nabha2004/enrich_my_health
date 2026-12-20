import express, { Request, Response } from 'express';
import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.set('trust proxy', 1);
const standardJsonParser = express.json({ limit: '100kb' });
const verifiedPassJsonParser = express.json({ limit: '5mb' });
app.use((req, res, next) => {
  if (req.path === '/api/send-payment-verified') {
    verifiedPassJsonParser(req, res, next);
  } else {
    standardJsonParser(req, res, next);
  }
});

// Simple per-IP sliding window rate limiter for confirmation email route
const rateLimitMap = new Map<string, number[]>();
const RATE_WINDOW_MS = 15 * 60 * 1000;
const RATE_MAX_REQUESTS = 10;

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const timestamps = (rateLimitMap.get(ip) || []).filter((t) => now - t < RATE_WINDOW_MS);
  if (timestamps.length >= RATE_MAX_REQUESTS) {
    rateLimitMap.set(ip, timestamps);
    return true;
  }
  timestamps.push(now);
  rateLimitMap.set(ip, timestamps);
  return false;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeHeaderValue(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 254;
}

function getStringField(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

const OWNER_FALLBACK_EMAIL = 'enrichmyhealth@gmail.com';

function getOwnerEmail(): string {
  const envOwner = process.env.OWNER_EMAIL?.trim();
  if (envOwner && isValidEmail(envOwner)) return envOwner;
  const envSmtpUser = process.env.SMTP_USER?.trim();
  if (envSmtpUser && isValidEmail(envSmtpUser)) return envSmtpUser;
  return OWNER_FALLBACK_EMAIL;
}

function getEmailConfig() {
  const smtpUser = process.env.SMTP_USER?.trim() || '';
  const smtpPass = (process.env.SMTP_PASS || '').replace(/\s+/g, '');
  const configured = Boolean(smtpUser && smtpPass && isValidEmail(smtpUser));
  return {
    configured,
    smtpUser,
    smtpPass,
    ownerEmail: getOwnerEmail(),
  };
}

function getFirebaseWebApiKey(): string {
  try {
    const cfgPath = path.resolve(__dirname, 'firebase-applet-config.json');
    if (fs.existsSync(cfgPath)) {
      const parsed = JSON.parse(fs.readFileSync(cfgPath, 'utf-8'));
      if (typeof parsed?.apiKey === 'string' && parsed.apiKey.trim()) {
        return parsed.apiKey.trim();
      }
    }
  } catch {
    // Fallback to env var if file is absent in deployment
  }
  return process.env.VITE_FIREBASE_API_KEY?.trim() || '';
}

function getAdminEmails(): Set<string> {
  return new Set([
    'enrichmyhealth@gmail.com',
    'nabhabagwan32@gmail.com',
    getOwnerEmail().toLowerCase(),
  ]);
}

async function verifyAdminIdToken(
  authHeader: string | undefined
): Promise<{ ok: true; email: string } | { ok: false; status: number; error: string }> {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return { ok: false, status: 401, error: 'Missing admin authentication token.' };
  }
  const idToken = authHeader.slice('Bearer '.length).trim();
  const apiKey = getFirebaseWebApiKey();
  if (!idToken || !apiKey) {
    return { ok: false, status: 401, error: 'Admin authentication could not be verified.' };
  }

  try {
    const lookupRes = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
      }
    );
    if (!lookupRes.ok) {
      return { ok: false, status: 401, error: 'Invalid or expired admin session.' };
    }
    const data = (await lookupRes.json()) as {
      users?: Array<{ email?: string; emailVerified?: boolean }>;
    };
    const user = data?.users?.[0];
    const email = (user?.email || '').toLowerCase().trim();
    if (!email || !user?.emailVerified) {
      return { ok: false, status: 403, error: 'Verified admin email required.' };
    }
    if (!getAdminEmails().has(email)) {
      return { ok: false, status: 403, error: 'This account does not have owner permissions.' };
    }
    return { ok: true, email };
  } catch {
    return { ok: false, status: 401, error: 'Could not verify admin session.' };
  }
}

// Health / configuration check endpoint (exposes zero secrets)
app.get('/api/email-status', (_req: Request, res: Response) => {
  const { configured, ownerEmail } = getEmailConfig();
  res.json({
    configured,
    ownerEmail,
  });
});

// Send dual booking confirmation emails (to client and owner)
app.post('/api/send-confirmation', async (req: Request, res: Response) => {
  const clientIp = req.ip || 'unknown';
  if (isRateLimited(clientIp)) {
    res.status(429).json({
      sent: false,
      error: 'Too many booking email requests. Please wait a few minutes and try again.',
    });
    return;
  }

  const bookingId = getStringField(req.body?.bookingId, 40);
  const packageName = getStringField(req.body?.packageName, 140);
  const duration = getStringField(req.body?.duration, 40);
  const priceINR = getStringField(req.body?.priceINR, 40);
  const amountUSD = getStringField(req.body?.amountUSD, 40);
  const medium = getStringField(req.body?.medium, 40);
  const language = getStringField(req.body?.language, 40);
  const dateLabel = getStringField(req.body?.dateLabel, 60);
  const timeSlot = getStringField(req.body?.timeSlot, 40);
  const clientName = getStringField(req.body?.clientName, 120);
  const clientEmail = getStringField(req.body?.clientEmail, 254);
  const clientPhone = getStringField(req.body?.clientPhone, 40);
  const concernSummary =
    getStringField(req.body?.concernSummary, 1000) ||
    'General mental wellness & 1-on-1 counselling consultation.';
  const paymentMethod = getStringField(req.body?.paymentMethod, 40) || 'Online Payment';
  const paymentReference = getStringField(req.body?.paymentReference, 120);

  if (!bookingId || !packageName || !clientName || !isValidEmail(clientEmail)) {
    res.status(400).json({
      sent: false,
      error: 'Invalid booking details or email address.',
    });
    return;
  }

  const { configured, smtpUser, smtpPass, ownerEmail } = getEmailConfig();

  if (!configured) {
    res.status(200).json({
      sent: false,
      configured: false,
      ownerEmail,
      message:
        'Booking recorded. Automated email sending will activate as soon as SMTP_USER and SMTP_PASS are added to environment secrets.',
    });
    return;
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
          <p style="margin:18px 0 0; font-size:12px; color:#526056;">Please verify receipt in your ${safePaymentMethod} account, then open <strong>View as Admin</strong> and click <strong>Mark Payment Verified</strong> to send ${safeName} their payment confirmation email automatically.</p>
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
    ``,
    `Verify receipt in your ${paymentMethod} app, then mark verified in View as Admin to notify the client.`,
  ].join('\n');

  try {
    const transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });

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

    res.json({
      sent: true,
      configured: true,
      ownerEmail,
      message: 'Confirmation emails sent successfully.',
    });
  } catch (err) {
    console.error('Failed to send confirmation email:', err);
    res.status(502).json({
      sent: false,
      configured: true,
      ownerEmail,
      error: 'Could not send email via Gmail SMTP. Please verify your SMTP credentials.',
    });
  }
});

// Admin-only endpoint: send a short "Payment Successful" follow-up email once payment is manually verified
app.post('/api/send-payment-verified', async (req: Request, res: Response) => {
  const clientIp = req.ip || 'unknown';
  if (isRateLimited(clientIp)) {
    res.status(429).json({
      sent: false,
      error: 'Too many requests. Please wait a few minutes and try again.',
    });
    return;
  }

  const authCheck = await verifyAdminIdToken(req.headers.authorization);
  if (!authCheck.ok) {
    res.status(authCheck.status).json({ sent: false, error: authCheck.error });
    return;
  }

  const bookingId = getStringField(req.body?.bookingId, 40);
  const clientName = getStringField(req.body?.clientName, 120);
  const clientEmail = getStringField(req.body?.clientEmail, 254);
  const packageName = getStringField(req.body?.packageName, 140) || 'Online Consultation';
  const priceINR = getStringField(req.body?.priceINR, 40);
  const dateLabel = getStringField(req.body?.dateLabel, 60);
  const timeSlot = getStringField(req.body?.timeSlot, 40);
  const medium = getStringField(req.body?.medium, 40) || 'Online';

  if (!bookingId || !clientName || !isValidEmail(clientEmail)) {
    res.status(400).json({ sent: false, error: 'Invalid booking details or client email.' });
    return;
  }

  const { configured, smtpUser, smtpPass, ownerEmail } = getEmailConfig();
  if (!configured) {
    res.status(200).json({
      sent: false,
      configured: false,
      ownerEmail,
      message: 'SMTP credentials are not configured yet.',
    });
    return;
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

  const passPdfBase64Raw =
    typeof req.body?.passPdfBase64 === 'string' ? req.body.passPdfBase64.trim() : '';
  const passPdfFilenameRaw = getStringField(req.body?.passPdfFilename, 80);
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
    const transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });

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

    res.json({
      sent: true,
      configured: true,
      ownerEmail,
      attachedPdf: Boolean(pdfAttachmentBuffer),
      message: `Payment confirmation email sent to ${clientEmail}.`,
    });
  } catch (err) {
    console.error('Failed to send payment verified email:', err);
    res.status(502).json({
      sent: false,
      configured: true,
      ownerEmail,
      error: 'Could not send payment confirmation email via Gmail SMTP.',
    });
  }
});

// Admin-only endpoint: send a cancellation email to the client when their booking is cancelled and slot is freed
app.post('/api/send-booking-cancelled', async (req: Request, res: Response) => {
  const clientIp = req.ip || 'unknown';
  if (isRateLimited(clientIp)) {
    res.status(429).json({
      sent: false,
      error: 'Too many requests. Please wait a few minutes and try again.',
    });
    return;
  }

  const authCheck = await verifyAdminIdToken(req.headers.authorization);
  if (!authCheck.ok) {
    res.status(authCheck.status).json({ sent: false, error: authCheck.error });
    return;
  }

  const bookingId = getStringField(req.body?.bookingId, 40);
  const clientName = getStringField(req.body?.clientName, 120);
  const clientEmail = getStringField(req.body?.clientEmail, 254);
  const packageName = getStringField(req.body?.packageName, 140) || 'Online Consultation';
  const dateLabel = getStringField(req.body?.dateLabel, 60);
  const timeSlot = getStringField(req.body?.timeSlot, 40);
  const medium = getStringField(req.body?.medium, 40) || 'Online';

  if (!bookingId || !clientName || !isValidEmail(clientEmail)) {
    res.status(400).json({ sent: false, error: 'Invalid booking details or client email.' });
    return;
  }

  const { configured, smtpUser, smtpPass, ownerEmail } = getEmailConfig();
  if (!configured) {
    res.status(200).json({
      sent: false,
      configured: false,
      ownerEmail,
      message: 'SMTP credentials are not configured yet.',
    });
    return;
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
    const transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });

    await transporter.sendMail({
      from: `"Enrich My Health" <${smtpUser}>`,
      to: clientEmail,
      replyTo: ownerEmail,
      subject,
      text,
      html,
    });

    res.json({
      sent: true,
      configured: true,
      ownerEmail,
      message: `Cancellation email sent to ${clientEmail}.`,
    });
  } catch (err) {
    console.error('Failed to send cancellation email:', err);
    res.status(502).json({
      sent: false,
      configured: true,
      ownerEmail,
      error: 'Could not send cancellation email via Gmail SMTP.',
    });
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production' && fs.existsSync(path.resolve(__dirname, 'dist'));

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Enrich My Health server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Server startup error:', err);
  process.exit(1);
});
