import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

const logo = '/New-Logo.png';

export const generateReceiptHTML = (paymentData: any) => {
  const formatCurrency = (amount: number) =>
    `LKR ${amount.toLocaleString('en-LK', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  const formatDate = (date: Date | string) =>
    new Date(date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

  const formatTime = (date: Date | string) =>
    new Date(date).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: true });

  const receiptTitle =
    paymentData.paymentType === 'Full Payment'
      ? 'FULL PAYMENT RECEIPT'
      : paymentData.installments?.length && paymentData.agreementStatus !== 'Completed'
      ? 'INSTALLMENT PAYMENT RECEIPT'
      : 'RESERVATION RECEIPT';

  return `
<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<style>
  @page { size: A5; margin: 0; }
  * { margin:0; padding:0; box-sizing:border-box; }
  body { font-family: Arial, sans-serif; background: #F9FAFB; line-height:1.4; color:#000; }
  .receipt-container { width: 148mm; min-height: 210mm; padding: 12.7mm; background: #fff; border-radius:12px; box-shadow:0 3px 8px rgba(0,0,0,0.1); }
  .header { display:flex; justify-content:space-between; align-items:center; margin-bottom:12px; }
  .company-logo { width:85px; height:60px; display:flex; justify-content:center; align-items:center; overflow:hidden; border:0.5px solid #000; flex-shrink:0; }
  .company-logo img { width:100%; height:100%; object-fit:contain; }
  .company-details { flex:1; padding-left:8px; }
  .company-name { font-size:14px; font-weight:bold; margin-bottom:2px; }
  .company-info { font-size:8px; color:#555; line-height:1.3; }
  .receipt-title-box { background:#D4AF37; text-align:center; padding:6px; margin:6px 0; border-radius:6px; }
  .receipt-title { font-size:12px; font-weight:bold; color:#000; letter-spacing:0.8px; }
  .section { margin-bottom:10px; }
  .section-title { font-size:9px; font-weight:bold; color:#000; border-bottom:2px solid #D4AF37; padding-bottom:2px; margin-bottom:4px; }
  .section-grid { display:grid; grid-template-columns: 1fr 1fr; gap:4px; font-size:8px; }
  .info-box { display:flex; justify-content:space-between; padding:4px; background:#F3F4F6; border-radius:4px; }
  .highlight { background:#D4AF37; color:#000; font-weight:bold; padding:4px; border-radius:4px; margin-top:4px; display:flex; justify-content:space-between; }
  .notes-box { background:#F3F4F6; padding:6px; border-radius:6px; font-size:8px; margin-top:6px; }
  .footer { font-size:6px; color:#555; text-align:center; margin-top:8px; line-height:1.3; }
</style>
</head>
<body>
<div class="receipt-container">
  <div class="header">
    <div class="company-logo">
      <img src="${logo}" alt="Logo" onerror="this.style.display='none'" />
    </div>
    <div class="company-details">
      <div class="company-name">SEVENSEAS RESIDENCE (PVT) LTD</div>
      <div class="company-info">
        No. 387, Ground Floor, Athurugiriya Road, Hokandara, Malabe<br>
        Tel: +94 117 65 56 66 | Email: info@sevenseasland.lk<br>
        Web: www.sevenseaslands.lk
      </div>
    </div>
  </div>

  <div class="receipt-title-box">
    <div class="receipt-title">${receiptTitle}</div>
  </div>

  <div class="section">
    <div class="section-title">Receipt Info</div>
    <div class="section-grid">
      <div class="info-box"><span>Receipt No</span><span>${paymentData.receiptNumber}</span></div>
      <div class="info-box"><span>Date</span><span>${formatDate(paymentData.paymentDate)}</span></div>
      <div class="info-box" style="grid-column: 1 / -1;"><span>Date & Time</span><span>${formatDate(paymentData.paymentDate)} ${formatTime(paymentData.paymentDate)}</span></div>
    </div>
  </div>

  <div class="section">
    <div class="section-title">Customer Details</div>
    <div class="section-grid">
      <div class="info-box"><span>Customer Name</span><span>${paymentData.buyerName}</span></div>
      <div class="info-box"><span>NIC / Passport</span><span>${paymentData.buyerNIC}</span></div>
      <div class="info-box"><span>Mobile</span><span>${paymentData.buyerMobile}</span></div>
      ${paymentData.buyerEmail ? `<div class="info-box"><span>Email</span><span>${paymentData.buyerEmail}</span></div>` : ''}
      ${paymentData.buyerAddress ? `<div class="info-box" style="grid-column: 1 / -1;"><span>Address</span><span>${paymentData.buyerAddress}</span></div>` : ''}
    </div>
  </div>

  <div class="section">
    <div class="section-title">Property Details</div>
    <div class="section-grid">
      <div class="info-box"><span>Project Name</span><span>${paymentData.siteName}</span></div>
      <div class="info-box"><span>Lot No</span><span>${paymentData.lotNumbers.join(', ')}</span></div>
      ${paymentData.landExtent ? `<div class="info-box"><span>Land Extent</span><span>${paymentData.landExtent}</span></div>` : ''}
      ${paymentData.planNo ? `<div class="info-box"><span>Plan No</span><span>${paymentData.planNo}</span></div>` : ''}
    </div>
  </div>

  <div class="section">
    <div class="section-title">Payment Details</div>
    <div class="section-grid">
      <div class="info-box"><span>Payment Method</span><span>${paymentData.paymentMethod.replace('_',' ').toUpperCase()}</span></div>
      ${paymentData.paymentType === 'Full Payment' ? `
      <div class="info-box"><span>Total Property Value</span><span>${formatCurrency(paymentData.propertyValue || 0)}</span></div>
      <div class="info-box"><span>Non-Refundable Amount</span><span>${formatCurrency(paymentData.nonRefundableFee || 0)}</span></div>` : ''}
      <div class="info-box"><span>${paymentData.paymentType} Amount</span><span>${formatCurrency(paymentData.paymentAmount)}</span></div>
      <div class="highlight"><span>Balance Payable</span><span>${formatCurrency(paymentData.balancePayable || 0)}</span></div>
      <div class="info-box"><span>Next Due Date</span><span>${paymentData.nextDueDate ? formatDate(paymentData.nextDueDate) : 'N/A'}</span></div>
    </div>
  </div>

  ${paymentData.notes ? `<div class="notes-box"><strong>Notes:</strong> ${paymentData.notes}</div>` : ''}

  <div class="footer">
    Sevenseas Residence (PVT) Ltd • No. 387, Ground Floor, Athurugiriya Road, Hokandara, Malabe • Hotline: +94 117 65 56 66 • Email: info@sevenseasland.lk<br>
    Receipt ID: ${paymentData.receiptNumber} | Generated: ${formatDate(new Date())} ${formatTime(new Date())}
  </div>
</div>
</body>
</html>
  `;
};

// --------------------------------------------------
// Canvas / PDF / Image Functions
// --------------------------------------------------
export const generateReceiptCanvas = async (paymentData: any): Promise<HTMLCanvasElement> => {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d')!;

  const margin = 40;
  const cardWidth = 874 - margin * 2; // A5 width in px
  const rowHeight = 26;
  const titleHeight = 35;
  const headerHeight = 80;
  const lineHeightText = 12; // Approx for wrapped text (matches box offset ~15px - 3px padding)

  // Helper functions
  const formatCurrency = (amount: number) =>
    `LKR ${amount.toLocaleString('en-LK', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const formatDate = (date: Date | string) =>
    new Date(date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  const formatTime = (date: Date | string) =>
    new Date(date).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: true });
  const receiptTitle =
    paymentData.paymentType === 'Full Payment'
      ? 'FULL PAYMENT RECEIPT'
      : paymentData.installments?.length && paymentData.agreementStatus !== 'Completed'
      ? 'INSTALLMENT PAYMENT RECEIPT'
      : 'RESERVATION RECEIPT';

  // Estimate required rows for dynamic canvas height (now includes sections/titles)
  let requiredRows =
    3 + // receipt info boxes
    3 + (paymentData.buyerEmail ? 1 : 0) + // customer boxes (name, NIC, mobile, email)
    2 + (paymentData.landExtent ? 1 : 0) + (paymentData.planNo ? 1 : 0) + // property boxes
    2 + (paymentData.paymentType === 'Full Payment' ? 2 : 0) + 2; // payment boxes (method, [value+nonref], amount, balance, due)

  const numSections = 4; // receipt, customer, property, payment
  requiredRows += numSections; // Add ~1 row per section title (28px ≈ 26px)

  if (paymentData.buyerAddress) requiredRows += 1.5; // Approx for wrapped address (30px buffer)
  if (paymentData.notes) {
    const approxLines = Math.ceil((paymentData.notes.length || 0) / 50);
    requiredRows += approxLines * (lineHeightText / rowHeight); // Scale to rows (~0.46 per line)
  }

  const footerHeight = 60;
  const contentBuffer = 10; // Post-content padding before footer
  canvas.width = 874;
  canvas.height = headerHeight + titleHeight + requiredRows * rowHeight + margin * 2 + footerHeight + contentBuffer;

  // Background
  ctx.fillStyle = '#F9FAFB';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Card background
  ctx.fillStyle = '#fff';
  ctx.roundRect(margin, margin, canvas.width - 2 * margin, canvas.height - 2 * margin, 12);
  ctx.fill();
  ctx.strokeStyle = '#e5e7eb';
  ctx.lineWidth = 1;
  ctx.stroke();

  let y = margin + 20;

  // Draw logo
  const logoImg = new Image();
  logoImg.crossOrigin = 'anonymous';
  logoImg.src = '/New-Logo.png';
  try {
    await new Promise((resolve, reject) => {
      logoImg.onload = resolve;
      logoImg.onerror = reject;
      setTimeout(reject, 3000);
    });
    ctx.drawImage(logoImg, margin + 10, y, 85, 60);
  } catch {
    ctx.fillStyle = '#1e40af';
    ctx.fillRect(margin + 10, y, 85, 60);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 26px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('SS', margin + 52, y + 38);
  }

  // Company text
  ctx.fillStyle = '#000';
  ctx.textAlign = 'left';
  ctx.font = 'bold 15px Arial';
  ctx.fillText('SEVENSEAS RESIDENCE (PVT) LTD', margin + 110, y + 18);
  ctx.font = '9px Arial';
  ctx.fillText('No. 387, Ground Floor, Athurugiriya Road, Hokandara, Malabe', margin + 110, y + 35);
  ctx.fillText('Tel: +94 117 65 56 66 | Email: info@sevenseasland.lk | Web: www.sevenseaslands.lk', margin + 110, y + 50);
  y += 80;

  // Receipt Title
  ctx.fillStyle = '#D4AF37';
  ctx.roundRect(margin + 5, y, canvas.width - 2 * margin - 10, titleHeight, 6);
  ctx.fill();
  ctx.strokeStyle = '#000';
  ctx.lineWidth = 1;
  ctx.strokeRect(margin + 5, y, canvas.width - 2 * margin - 10, titleHeight);
  ctx.fillStyle = '#000';
  ctx.font = 'bold 15px Arial';
  ctx.textAlign = 'center';
  ctx.fillText(receiptTitle, canvas.width / 2, y + 23);
  y += titleHeight + 15;

  // Helper: wrapped text
  const drawWrappedText = (text: string, maxWidth: number, lineHeight: number) => {
    const words = text.split(' ');
    let line = '';
    let numLines = 0;
    for (let n = 0; n < words.length; n++) {
      const testLine = line + words[n] + ' ';
      const testWidth = ctx.measureText(testLine).width;
      if (testWidth > maxWidth && n > 0) {
        ctx.fillText(line, margin + 15, y);
        line = words[n] + ' ';
        y += lineHeight;
        numLines++;
      } else {
        line = testLine;
      }
    }
    ctx.fillText(line, margin + 15, y);
    y += lineHeight;
    numLines++;
    return numLines * lineHeight; // Return actual height added
  };

  // Draw section title
  const drawSectionTitle = (title: string) => {
    ctx.fillStyle = '#D4AF37';
    ctx.fillRect(margin + 5, y, canvas.width - 2 * margin - 10, 22);
    ctx.fillStyle = '#000';
    ctx.font = 'bold 10px Arial';
    ctx.textAlign = 'left';
    ctx.fillText(title, margin + 15, y + 15);
    y += 28;
  };

  // Draw info box
  const drawInfoBox = (label: string, value: string, highlight = false) => {
    ctx.fillStyle = highlight ? '#D4AF37' : '#F3F4F6';
    ctx.roundRect(margin + 5, y, canvas.width - 2 * margin - 10, 22, 4);
    ctx.fill();
    ctx.strokeStyle = highlight ? '#000' : '#D1D5DB'; // Black stroke for highlight
    ctx.lineWidth = 1;
    ctx.strokeRect(margin + 5, y, canvas.width - 2 * margin - 10, 22);

    ctx.fillStyle = '#000';
    ctx.font = '8.5px Arial';
    ctx.textAlign = 'left';
    ctx.fillText(label, margin + 15, y + 15);
    ctx.textAlign = 'right';
    ctx.fillText(value || 'N/A', canvas.width - margin - 15, y + 15);
    y += 26;
  };

  // Sections
  drawSectionTitle('RECEIPT INFO');
  drawInfoBox('Receipt No', paymentData.receiptNumber);
  drawInfoBox('Date', formatDate(paymentData.paymentDate));
  drawInfoBox('Date & Time', `${formatDate(paymentData.paymentDate)} ${formatTime(paymentData.paymentDate)}`);

  drawSectionTitle('CUSTOMER DETAILS');
  drawInfoBox('Customer Name', paymentData.buyerName);
  drawInfoBox('NIC / Passport', paymentData.buyerNIC);
  drawInfoBox('Mobile', paymentData.buyerMobile);
  if (paymentData.buyerEmail) drawInfoBox('Email', paymentData.buyerEmail);
  if (paymentData.buyerAddress) {
    y += 4; // Small gap before address
    drawWrappedText(`Address: ${paymentData.buyerAddress}`, canvas.width - 2 * margin - 30, lineHeightText);
  }

  drawSectionTitle('PROPERTY DETAILS');
  drawInfoBox('Project Name', paymentData.siteName);
  drawInfoBox('Lot No', paymentData.lotNumbers.join(', '));
  if (paymentData.landExtent) drawInfoBox('Land Extent', paymentData.landExtent);
  if (paymentData.planNo) drawInfoBox('Plan No', paymentData.planNo);

  drawSectionTitle('PAYMENT DETAILS');
  drawInfoBox('Payment Method', paymentData.paymentMethod.replace('_', ' ').toUpperCase());
  if (paymentData.paymentType === 'Full Payment') {
    drawInfoBox('Total Property Value', formatCurrency(paymentData.propertyValue || 0));
    drawInfoBox('Non-Refundable Amount', formatCurrency(paymentData.nonRefundableFee || 0));
  }
  drawInfoBox(`${paymentData.paymentType} Amount`, formatCurrency(paymentData.paymentAmount));
  drawInfoBox('Balance Payable', formatCurrency(paymentData.balancePayable || 0), true);
  drawInfoBox('Next Due Date', paymentData.nextDueDate ? formatDate(paymentData.nextDueDate) : 'N/A');

  if (paymentData.notes) {
    const notesText = `Notes: ${paymentData.notes}`;
    const approxNotesHeight = Math.ceil(notesText.length / 50) * lineHeightText + 12; // +padding
    ctx.fillStyle = '#F3F4F6';
    ctx.roundRect(margin + 5, y, canvas.width - 2 * margin - 10, approxNotesHeight + 6, 6); // Dynamic height + padding
    ctx.fill();
    ctx.fillStyle = '#000';
    ctx.font = 'bold 8px Arial';
    ctx.fillText('Notes:', margin + 15, y + 12);
    ctx.font = '8px Arial';
    y += 18; // Offset after "Notes:" 
    drawWrappedText(notesText, canvas.width - 2 * margin - 30, lineHeightText);
  }

  y += contentBuffer; // Buffer before footer

  // Footer
  ctx.font = '7px Arial';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#555';
  ctx.fillText(
    `Sevenseas Residence (PVT) Ltd • No. 387, Ground Floor, Athurugiriya Road, Hokandara, Malabe • Hotline: +94 117 65 56 66 • Email: info@sevenseasland.lk`,
    canvas.width / 2,
    canvas.height - 40
  );
  ctx.fillText(
    `Receipt ID: ${paymentData.receiptNumber} | Generated: ${formatDate(new Date())} ${formatTime(new Date())}`,
    canvas.width / 2,
    canvas.height - 28
  );

  return canvas;
};

// --------------------------------------------------
// Generate & Download Receipt as PDF (Canvas-based)
// --------------------------------------------------
export const downloadReceiptAsImageCanvas = async (
  paymentData: any,
  filename: string = 'payment-receipt'
) => {
  try {
    const canvas = await generateReceiptCanvas(paymentData);
    const imageData = canvas.toDataURL('image/png', 0.95);

    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a5',
    });

    const a5Width = 148;
    const heightMm = (canvas.height / canvas.width) * a5Width; // Proportional height to avoid distortion
    pdf.addImage(imageData, 'PNG', 0, 0, a5Width, heightMm);
    pdf.save(`${filename}.pdf`);
  } catch (error) {
    console.error('PDF generation error:', error);
    throw error;
  }
};

// --------------------------------------------------
// Generate & Download Receipt as PNG (HTML2Canvas)
// --------------------------------------------------
export const downloadReceiptAsImage = async (
  paymentData: any,
  filename: string = 'payment-receipt'
) => {
  try {
    // Create hidden container
    const container = document.createElement('div');
    container.style.position = 'absolute';
    container.style.left = '-9999px';
    container.style.width = '148mm';
    container.innerHTML = generateReceiptHTML(paymentData); // modern div/grid HTML
    document.body.appendChild(container);

    // Wait for images and fonts to load
    await new Promise(resolve => setTimeout(resolve, 500));

    const canvas = await html2canvas(container, {
      scale: 2,
      useCORS: true,
      backgroundColor: '#ffffff',
      logging: false,
    } as any);

    document.body.removeChild(container);

    return new Promise<void>((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (!blob) {
          reject(new Error('Failed to create blob'));
          return;
        }

        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${filename}.png`;
        document.body.appendChild(link);
        link.click();

        setTimeout(() => {
          document.body.removeChild(link);
          URL.revokeObjectURL(url);
          resolve();
        }, 100);
      }, 'image/png', 0.95);
    });
  } catch (error) {
    console.error('Image generation error:', error);
    throw error;
  }
};

export const generateReceiptNumber = () => {
  const now = new Date();
  const year = now.getFullYear().toString().slice(-2);
  const month = (now.getMonth() + 1).toString().padStart(2, '0');
  const day = now.getDate().toString().padStart(2, '0');
  const random = Math.floor(Math.random() * 9999).toString().padStart(4, '0');
  return `SS${year}${month}${day}${random}`;
};