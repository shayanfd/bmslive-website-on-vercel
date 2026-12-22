export interface CertificateData {
  recipientName: string;
  score: number;
  tier: string;
  issueDate: string;
  certificateId: string;
  shortId: string;
}

export function generateCertificateId(): { full: string; short: string } {
  const year = new Date().getFullYear();
  const bytes = new Uint8Array(4);
  crypto.getRandomValues(bytes);
  const hex = Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join('').toUpperCase();
  return { full: `BMS-${year}-${hex}`, short: hex };
}

export async function generateCertificatePdf(data: CertificateData): Promise<void> {
  // Dynamic import to keep bundle size down
  const { jsPDF } = await import('jspdf');

  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  const W = 297, H = 210;

  // Dark background
  doc.setFillColor(10, 21, 37);
  doc.rect(0, 0, W, H, 'F');

  // Gold border (outer)
  doc.setDrawColor(255, 215, 0);
  doc.setLineWidth(2.5);
  doc.rect(8, 8, W - 16, H - 16);

  // Inner border (thinner)
  doc.setLineWidth(0.5);
  doc.rect(13, 13, W - 26, H - 26);

  // "BMS LIVE" logo at top
  doc.setTextColor(0, 255, 136);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('BMS LIVE', W / 2, 28, { align: 'center' });

  // Divider
  doc.setDrawColor(255, 215, 0);
  doc.setLineWidth(0.3);
  doc.line(60, 33, W - 60, 33);

  // "CERTIFICATE OF COMPLETION"
  doc.setTextColor(255, 215, 0);
  doc.setFontSize(26);
  doc.text('CERTIFICATE OF COMPLETION', W / 2, 48, { align: 'center' });

  // "BMS Engineer Challenge"
  doc.setTextColor(232, 244, 255);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'normal');
  doc.text('BMS Engineer Challenge', W / 2, 58, { align: 'center' });

  // "This certifies that"
  doc.setFontSize(11);
  doc.setTextColor(107, 143, 171);
  doc.text('This is to certify that', W / 2, 78, { align: 'center' });

  // Recipient name
  doc.setFontSize(32);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(232, 244, 255);
  doc.text(data.recipientName, W / 2, 95, { align: 'center' });

  // "has completed... with a score of"
  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(107, 143, 171);
  doc.text('has successfully completed the BMS Engineer Challenge with a score of', W / 2, 108, { align: 'center' });

  // Score
  doc.setFontSize(44);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(0, 255, 136);
  doc.text(`${data.score} / 100`, W / 2, 128, { align: 'center' });

  // Tier
  doc.setFontSize(18);
  doc.setTextColor(255, 215, 0);
  doc.text(data.tier, W / 2, 142, { align: 'center' });

  // Bottom divider
  doc.setDrawColor(255, 215, 0);
  doc.setLineWidth(0.3);
  doc.line(60, 150, W - 60, 150);

  // Left metadata
  doc.setFontSize(9);
  doc.setTextColor(107, 143, 171);
  doc.setFont('helvetica', 'normal');
  doc.text(`Issued: ${data.issueDate}`, 25, 165);

  // Right signature
  doc.setFontSize(11);
  doc.setTextColor(232, 244, 255);
  doc.setFont('helvetica', 'bold');
  doc.text('shayanEV', W - 25, 162, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(107, 143, 171);
  doc.text('BMS Engineer · shayanev.com', W - 25, 169, { align: 'right' });

  doc.save(`BMS-Certificate-${data.shortId}.pdf`);
}
