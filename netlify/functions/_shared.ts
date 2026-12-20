import nodemailer from 'nodemailer';
import firebaseConfig from '../../firebase-applet-config.json';

export interface NetlifyEvent {
  httpMethod: string;
  headers: Record<string, string | undefined>;
  body: string | null;
}

export interface NetlifyResponse {
  statusCode: number;
  headers: Record<string, string>;
  body: string;
}

export function jsonResponse(statusCode: number, data: unknown): NetlifyResponse {
  return {
    statusCode,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
    },
    body: JSON.stringify(data),
  };
}

export function parseJsonBody(rawBody: string | null): Record<string, unknown> {
  if (!rawBody) return {};
  try {
    const parsed = JSON.parse(rawBody);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function sanitizeHeaderValue(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 254;
}

export function getStringField(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

const OWNER_FALLBACK_EMAIL = 'enrichmyhealth@gmail.com';

export function getOwnerEmail(): string {
  const envOwner = process.env.OWNER_EMAIL?.trim();
  if (envOwner && isValidEmail(envOwner)) return envOwner;
  const envSmtpUser = process.env.SMTP_USER?.trim();
  if (envSmtpUser && isValidEmail(envSmtpUser)) return envSmtpUser;
  return OWNER_FALLBACK_EMAIL;
}

export function getEmailConfig() {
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

export function createGmailTransporter(smtpUser: string, smtpPass: string) {
  return nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 465,
    secure: true,
    auth: {
      user: smtpUser,
      pass: smtpPass,
    },
  });
}

function getHeader(headers: Record<string, string | undefined>, name: string): string | undefined {
  const lower = name.toLowerCase();
  for (const [k, v] of Object.entries(headers || {})) {
    if (k.toLowerCase() === lower) return v;
  }
  return undefined;
}

function getAdminEmails(): Set<string> {
  return new Set([
    'enrichmyhealth@gmail.com',
    'nabhabagwan32@gmail.com',
    getOwnerEmail().toLowerCase(),
  ]);
}

export async function verifyAdminIdToken(
  headers: Record<string, string | undefined>
): Promise<{ ok: true; email: string } | { ok: false; status: number; error: string }> {
  const authHeader = getHeader(headers, 'authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return { ok: false, status: 401, error: 'Missing admin authentication token.' };
  }
  const idToken = authHeader.slice('Bearer '.length).trim();
  const apiKey =
    process.env.VITE_FIREBASE_API_KEY?.trim() ||
    (typeof firebaseConfig?.apiKey === 'string' ? firebaseConfig.apiKey.trim() : '');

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
