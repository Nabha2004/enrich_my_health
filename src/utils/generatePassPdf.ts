import { jsPDF } from 'jspdf';
import { PracticeContent, IMAGES } from '../data/defaultContent';
import type { BookedAppointment } from '../components/BookingModal';

// Built-in PDF fonts use WinAnsi encoding, which does not include the ₹ glyph or fancy dashes.
// Normalize to clean Latin-1 / ASCII text so the pass always renders sharply without garbled symbols.
function pdfText(value: string | undefined | null): string {
  if (!value) return '';
  return String(value)
    .replace(/₹/g, 'Rs. ')
    .replace(/[—–]/g, '-')
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/•/g, '|')
    .replace(/·/g, '|')
    .replace(/[^\x09\x0A\x0D\x20-\x7E\xA0-\xFF]/g, '')
    .trim();
}

function loadImageAsPngDataUrl(
  src: string
): Promise<{ dataUrl: string; width: number; height: number } | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth || 802;
        canvas.height = img.naturalHeight || 352;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(null);
          return;
        }
        ctx.drawImage(img, 0, 0);
        resolve({
          dataUrl: canvas.toDataURL('image/png'),
          width: canvas.width,
          height: canvas.height,
        });
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

async function buildConsultationPassDoc(
  booking: BookedAppointment,
  content: PracticeContent
): Promise<{ doc: jsPDF; filename: string }> {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  const pageW = 210;
  const pageH = 297;
  const cardX = 16;
  const cardW = pageW - cardX * 2; // 178mm
  const cardY = 16;
  const cardH = 262;
  const padX = cardX + 12;
  const innerW = cardW - 24;

  // Color palette matching Enrich My Health (Aetheria-inspired)
  const alabaster = [250, 248, 245] as const; // #FAF8F5
  const linen = [243, 239, 234] as const;     // #F3EFEA
  const border = [228, 223, 215] as const;    // #E4DFD7
  const sage = [47, 93, 70] as const;         // #2F5D46
  const charcoal = [30, 38, 33] as const;     // #1E2621
  const slate = [82, 96, 86] as const;        // #526056
  const amber = [138, 90, 43] as const;       // #8A5A2B

  // Outer warm background
  doc.setFillColor(...alabaster);
  doc.rect(0, 0, pageW, pageH, 'F');

  // Subtle card shadow layer
  doc.setFillColor(235, 230, 222);
  doc.roundedRect(cardX + 1.2, cardY + 1.4, cardW, cardH, 5, 5, 'F');

  // Main white pass card
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(...border);
  doc.setLineWidth(0.4);
  doc.roundedRect(cardX, cardY, cardW, cardH, 5, 5, 'FD');

  // Top botanical sage accent strip (flush rounded top look)
  doc.setFillColor(...sage);
  doc.roundedRect(cardX, cardY, cardW, 6, 3, 3, 'F');
  doc.rect(cardX, cardY + 3, cardW, 3, 'F');

  // Brand Logo centered at top
  let y = cardY + 13;
  const logoResult = await loadImageAsPngDataUrl(IMAGES.brandLogo);
  if (logoResult) {
    const aspect = logoResult.width / (logoResult.height || 1);
    const logoH = 26;
    const logoW = Math.min(82, logoH * aspect);
    const finalH = logoW / aspect;
    const logoX = (pageW - logoW) / 2;
    doc.addImage(logoResult.dataUrl, 'PNG', logoX, y, logoW, finalH, undefined, 'FAST');
    y += finalH + 3.5;
  } else {
    doc.setFont('times', 'bold');
    doc.setFontSize(22);
    doc.setTextColor(...sage);
    doc.text(pdfText(content.brandName), pageW / 2, y + 10, { align: 'center' });
    y += 16;
  }

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(...slate);
  doc.text('ONLINE COUNSELLING  |  CONFIDENTIAL 1-ON-1 WELL-BEING', pageW / 2, y + 2, {
    align: 'center',
  });
  y += 9;

  // Pass Title Banner
  doc.setFillColor(...sage);
  doc.rect(cardX, y, cardW, 17, 'F');

  doc.setFont('times', 'bold');
  doc.setFontSize(14.5);
  doc.setTextColor(255, 255, 255);
  doc.text('CONSULTATION PASS', padX, y + 7.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(220, 232, 225);
  doc.text('PRESENT OR KEEP FOR YOUR ONLINE SESSION', padX, y + 12.8);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(220, 232, 225);
  doc.text('BOOKING ID', cardX + cardW - 12, y + 6.5, { align: 'right' });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(255, 255, 255);
  doc.text(pdfText(booking.id), cardX + cardW - 12, y + 12.5, { align: 'right' });

  y += 17;

  // Hero Appointment Strip (Date / Time / Format & Language)
  const stripH = 26;
  doc.setFillColor(...linen);
  doc.rect(cardX, y, cardW, stripH, 'F');
  doc.setDrawColor(...border);
  doc.setLineWidth(0.3);
  doc.line(cardX, y + stripH, cardX + cardW, y + stripH);

  const isPaymentVerified =
    booking.paymentStatus === 'Verified' || booking.paymentStatus === 'Payment Verified';
  const displayStatus = isPaymentVerified
    ? 'Payment Verified'
    : booking.paymentStatus === 'Cancelled'
    ? 'Cancelled'
    : 'Payment Unverified';

  const colW = innerW / 3;
  const cols = [
    {
      label: 'SESSION DATE',
      value: pdfText(booking.dateLabel),
      sub: isPaymentVerified ? 'Confirmed & Verified' : 'Slot Reserved',
    },
    { label: 'TIME SLOT', value: pdfText(booking.timeSlot), sub: 'Indian Standard Time' },
    {
      label: 'FORMAT & LANGUAGE',
      value: pdfText(booking.medium),
      sub: pdfText(booking.language),
    },
  ];

  cols.forEach((col, i) => {
    const cx = padX + i * colW;
    if (i > 0) {
      doc.setDrawColor(...border);
      doc.line(cx - 3, y + 5, cx - 3, y + stripH - 5);
    }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.8);
    doc.setTextColor(...slate);
    doc.text(col.label, cx, y + 8);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(...charcoal);
    doc.text(col.value, cx, y + 15.2);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(...sage);
    doc.text(col.sub, cx, y + 20.5);
  });

  y += stripH + 10;

  // Two-column details section
  const halfW = (innerW - 10) / 2;
  const rightX = padX + halfW + 10;

  const drawSectionHeading = (text: string, x: number, topY: number, width: number) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(...sage);
    doc.text(text, x, topY);
    doc.setDrawColor(...border);
    doc.setLineWidth(0.35);
    doc.line(x, topY + 2, x + width, topY + 2);
  };

  const drawKeyValue = (
    label: string,
    value: string,
    x: number,
    topY: number,
    width: number,
    valueColor: readonly [number, number, number] = charcoal
  ): number => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.2);
    doc.setTextColor(...slate);
    doc.text(label, x, topY);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(...valueColor);
    const wrapped = doc.splitTextToSize(pdfText(value) || 'Not provided', width);
    doc.text(wrapped, x, topY + 4.3);
    return topY + 4.3 + wrapped.length * 4.2 + 2.8;
  };

  drawSectionHeading('CONSULTATION & PAYMENT', padX, y, halfW);
  drawSectionHeading('CLIENT DETAILS', rightX, y, halfW);

  let leftY = y + 8;
  leftY = drawKeyValue('Counselling Psychologist', content.counselorName, padX, leftY, halfW);
  leftY = drawKeyValue(
    'Session Plan',
    `${booking.packageName} (${booking.duration})`,
    padX,
    leftY,
    halfW
  );
  leftY = drawKeyValue(
    'Amount Paid',
    `${booking.priceINR}${booking.amountUSD ? ` (approx. ${booking.amountUSD})` : ''}`,
    padX,
    leftY,
    halfW,
    sage
  );
  leftY = drawKeyValue(
    'Payment Method',
    booking.paymentMethod || 'Online Payment',
    padX,
    leftY,
    halfW
  );
  leftY = drawKeyValue(
    'Verification Status',
    displayStatus,
    padX,
    leftY,
    halfW,
    isPaymentVerified ? sage : amber
  );

  let rY = y + 8;
  rY = drawKeyValue('Client Name', booking.clientName, rightX, rY, halfW);
  rY = drawKeyValue('Email Address', booking.clientEmail, rightX, rY, halfW);
  rY = drawKeyValue('Phone / WhatsApp', booking.clientPhone, rightX, rY, halfW);
  rY = drawKeyValue(
    'Payment Note / Reference',
    booking.paymentReference || 'Direct UPI / Online Payment',
    rightX,
    rY,
    halfW
  );
  rY = drawKeyValue('Booked On', booking.createdAt, rightX, rY, halfW);

  y = Math.max(leftY, rY) + 5;

  // Confidential Session Focus Box
  const concernClean = pdfText(
    booking.concernSummary || 'General mental wellness & 1-on-1 counselling consultation.'
  );
  const concernLines = doc.splitTextToSize(concernClean, innerW - 12);
  const maxConcernLines = concernLines.slice(0, 5);
  const noteBoxH = 14 + maxConcernLines.length * 4.5;

  doc.setFillColor(...alabaster);
  doc.setDrawColor(...border);
  doc.setLineWidth(0.3);
  doc.roundedRect(padX, y, innerW, noteBoxH, 2.5, 2.5, 'FD');

  // Thin left sage accent stripe
  doc.setFillColor(...sage);
  doc.rect(padX, y, 2.2, noteBoxH, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.2);
  doc.setTextColor(...sage);
  doc.text('CONFIDENTIAL SESSION FOCUS', padX + 6, y + 6.2);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.8);
  doc.setTextColor(...charcoal);
  doc.text(maxConcernLines, padX + 6, y + 11.4);

  y += noteBoxH + 10;

  // Perforated ticket tear line with side notches
  doc.setDrawColor(...border);
  doc.setLineWidth(0.4);
  doc.setLineDashPattern([2, 2], 0);
  doc.line(cardX + 5, y, cardX + cardW - 5, y);
  doc.setLineDashPattern([], 0);

  // Semicircle notches matching outer alabaster background
  doc.setFillColor(...alabaster);
  doc.circle(cardX, y, 4.2, 'F');
  doc.circle(cardX + cardW, y, 4.2, 'F');
  doc.setDrawColor(...border);
  doc.setLineWidth(0.35);
  doc.circle(cardX, y, 4.2, 'S');
  doc.circle(cardX + cardW, y, 4.2, 'S');
  // Mask outer stroke halves outside the card
  doc.setFillColor(...alabaster);
  doc.rect(cardX - 5, y - 5, 5, 10, 'F');
  doc.rect(cardX + cardW, y - 5, 5, 10, 'F');

  y += 10;

  // Session Preparation Checklist
  drawSectionHeading('BEFORE YOUR SESSION', padX, y, innerW);
  y += 8;

  const tips = [
    'Your private consultation link will be shared via email or WhatsApp prior to your scheduled slot.',
    'Please join from a quiet, comfortable space about 5 minutes early with a stable internet connection.',
    'If you need to reschedule or confirm your payment, reach out directly using the contact details below.',
  ];

  tips.forEach((tip) => {
    doc.setFillColor(...sage);
    doc.circle(padX + 1.8, y - 1, 1.1, 'F');

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.4);
    doc.setTextColor(...slate);
    const lines = doc.splitTextToSize(tip, innerW - 8);
    doc.text(lines, padX + 6, y);
    y += lines.length * 4.3 + 2.5;
  });

  // Footer anchor bar pinned near the bottom of the card
  const footerY = cardY + cardH - 22;
  doc.setFillColor(...linen);
  doc.roundedRect(cardX, footerY, cardW, 22, 4, 4, 'F');
  doc.rect(cardX, footerY, cardW, 6, 'F');
  doc.setDrawColor(...border);
  doc.setLineWidth(0.3);
  doc.line(cardX, footerY, cardX + cardW, footerY);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.2);
  doc.setTextColor(...sage);
  doc.text('PRACTICE SUPPORT & RESCHEDULING', padX, footerY + 7.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.6);
  doc.setTextColor(...charcoal);
  const supportEmail = pdfText(
    content.paymentSettings.ownerNotificationEmail || content.contactEmail || 'enrichmyhealth@gmail.com'
  );
  const supportPhone = pdfText(content.contactPhone || '+91 9482146334');
  doc.text(`${supportEmail}   |   ${supportPhone}`, padX, footerY + 13.5);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(...slate);
  doc.text('CONFIDENTIAL PASS', cardX + cardW - 12, footerY + 9, { align: 'right' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.2);
  doc.setTextColor(...slate);
  doc.text(pdfText(content.brandName), cardX + cardW - 12, footerY + 14, { align: 'right' });

  // Outer micro caption beneath card
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(...slate);
  doc.text(
    'Generated by Enrich My Health - Private Online Counselling & Holistic Well-Being',
    pageW / 2,
    cardY + cardH + 9,
    { align: 'center' }
  );

  const safeFileId = booking.id.replace(/[^a-zA-Z0-9_-]/g, '');
  return {
    doc,
    filename: `EnrichMyHealth-Pass-${safeFileId || 'Booking'}.pdf`,
  };
}

export async function downloadConsultationPassPdf(
  booking: BookedAppointment,
  content: PracticeContent
): Promise<void> {
  const { doc, filename } = await buildConsultationPassDoc(booking, content);
  doc.save(filename);
}

export async function generateConsultationPassPdfBase64(
  booking: BookedAppointment,
  content: PracticeContent
): Promise<{ filename: string; base64: string }> {
  const { doc, filename } = await buildConsultationPassDoc(booking, content);
  const dataUri = doc.output('datauristring');
  const commaIdx = dataUri.indexOf(',');
  const base64 = commaIdx >= 0 ? dataUri.slice(commaIdx + 1) : '';
  return { filename, base64 };
}
