import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

const logo = '/New-Logo.png';

// Helper formatting functions
const formatCurrency = (amount: number) =>
  `LKR ${amount.toLocaleString('en-LK', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const formatDate = (date: Date | string) =>
  new Date(date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

const formatTime = (date: Date | string) =>
  new Date(date).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: true });

// -------------------- HTML Version --------------------
export const generateReceiptHTML = (paymentData: any) => {
  console.log('Generating HTML receipt for:', paymentData);
  const receiptTitle =
    paymentData.receiptTitle || (
      paymentData.paymentType === 'Full Payment'
        ? 'FULL PAYMENT RECEIPT'
        : paymentData.installments?.length && paymentData.agreementStatus !== 'Completed'
        ? 'INSTALLMENT PAYMENT RECEIPT'
        : 'RESERVATION RECEIPT'
    );

  return `
<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<style>
  @page { size: A5; margin: 0; }
  * { margin: 0; padding: 0; box-sizing: border-box; }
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
  .bank-details { background:#2d2d2d; padding:8px; border-radius:6px; margin:10px 0; }
  .bank-title { font-size:9px; font-weight:bold; color:#D4AF37; text-align:center; margin-bottom:4px; border-bottom:1px solid #D4AF37; padding-bottom:2px; }
  .bank-row { display:flex; justify-content:space-between; font-size:8px; color:#e0e0e0; margin:2px 0; }
  .bank-label { font-weight:bold; color:#F9E79F; }
  .terms-box { background:#F3F4F6; padding:6px; border-radius:6px; margin-top:6px; border-left:3px solid #D4AF37; }
  .terms-title { font-size:8px; font-weight:bold; margin-bottom:4px; }
  .terms-list { font-size:8px; color:#555; padding-left:12px; }
  .terms-list li { margin:2px 0; }
  .footer { font-size:6px; color:#555; text-align:center; margin-top:8px; line-height:1.3; border-top:1px solid #D4AF37; padding-top:6px; }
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
      ${paymentData.installmentNumber ? `<div class="info-box"><span>Installment Number</span><span>Installment ${paymentData.installmentNumber}</span></div>` : ''}
      <div class="info-box"><span>Payment Method</span><span>${paymentData.paymentMethod.replace('_',' ').toUpperCase()}</span></div>
      ${paymentData.chequeNo ? `<div class="info-box"><span>Cheque No</span><span>${paymentData.chequeNo}</span></div>` : ''}
      ${paymentData.bankReference ? `<div class="info-box"><span>Bank Reference</span><span>${paymentData.bankReference}</span></div>` : ''}
      <div class="info-box"><span>Paid Amount</span><span>${formatCurrency(paymentData.paymentAmount)}</span></div>
      <div class="info-box"><span>Total Property Value</span><span>${formatCurrency(paymentData.propertyValue || 0)}</span></div>
      <div class="info-box"><span>Non-Refundable Amount</span><span>${formatCurrency(paymentData.nonRefundableFee || 0)}</span></div>
      <div class="highlight"><span>Balance Payable</span><span>${formatCurrency(paymentData.balancePayable || 0)}</span></div>
      <div class="info-box"><span>Next Due Date</span><span>${paymentData.nextDueDate ? formatDate(paymentData.nextDueDate) : 'N/A'}</span></div>
    </div>
  </div>

  <div class="section">
    <div class="section-title">Issued By (Salesperson Details)</div>
    <div class="section-grid">
      <div class="info-box"><span>Issued By</span><span>${paymentData.salesPerson || 'N/A'}</span></div>
      <div class="info-box"><span>Salesperson ID</span><span>${paymentData.issuedBy || paymentData.salesPerson || 'N/A'}</span></div>
      <div class="info-box"><span>Location</span><span>${paymentData.location || paymentData.siteName}</span></div>
    </div>
  </div>

  <div class="bank-details">
    <div class="bank-title">Digital Bank Account Details</div>
    <div class="bank-row"><span class="bank-label">Bank Account Number</span><span>107000526044</span></div>
    <div class="bank-row"><span class="bank-label">Bank/ Branch Name</span><span>DFCC Bank/ Gampaha</span></div>
    <div class="bank-row"><span class="bank-label">Beneficiary Name</span><span>Sevenseas Real Estate (Pvt) Ltd</span></div>
  </div>

  ${paymentData.notes ? `<div class="notes-box"><strong>Notes:</strong> ${paymentData.notes}</div>` : ''}

  <div class="terms-box">
    <div class="terms-title">Terms & Conditions</div>
    <ul class="terms-list">
      <li>This receipt acknowledges the installment payment for the above property.</li>
      <li>All payments must be made to the official company bank account.</li>
      <li>Please keep this receipt for future reference.</li>
    </ul>
  </div>

  <div class="footer">
    Sevenseas Residence (PVT) Ltd • No. 387, Ground Floor, Athurugiriya Road, Hokandara, Malabe • Hotline: +94 117 65 56 66 • Email: info@sevenseasland.lk<br>
    Receipt ID: ${paymentData.receiptNumber} | Generated: ${formatDate(new Date())} ${formatTime(new Date())}
  </div>
</div>
</body>
</html>
  `;
};

// Polyfill for roundRect if not supported
if (!CanvasRenderingContext2D.prototype.roundRect) {
  CanvasRenderingContext2D.prototype.roundRect = function (x: number, y: number, w: number, h: number, r: number) {
    if (r === undefined) r = 0;
    this.beginPath();
    this.moveTo(x + r, y);
    this.lineTo(x + w - r, y);
    this.quadraticCurveTo(x + w, y, x + w, y + r);
    this.lineTo(x + w, y + h - r);
    this.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    this.lineTo(x + r, y + h);
    this.quadraticCurveTo(x, y + h, x, y + h - r);
    this.lineTo(x, y + r);
    this.quadraticCurveTo(x, y, x + r, y);
    this.closePath();
  };
}

export const generateReceiptCanvasFixed = async (paymentData: any): Promise<HTMLCanvasElement> => {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d')!;
  if (!ctx) throw new Error('Failed to get 2D context');

  const pageWidth = 874;
  const margin = 40;
  const contentWidth = pageWidth - margin * 2;
  const rowHeight = 24;
  const sectionGap = 20;

  const formatCurrency = (amount: number) =>
    `LKR ${amount?.toLocaleString('en-LK', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) || '0.00'}`;
  const formatDate = (date: Date | string) =>
    new Date(date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  const formatTime = (date: Date | string) =>
    new Date(date).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: true });

  const receiptTitle =
    paymentData.receiptTitle || (
      paymentData.paymentType === 'Full Payment'
        ? 'FULL PAYMENT RECEIPT'
        : paymentData.installments?.length && paymentData.agreementStatus !== 'Completed'
        ? 'INSTALLMENT PAYMENT RECEIPT'
        : 'RESERVATION RECEIPT'
    );

  // Estimate dynamic height
  let yEstimate = margin + 150; // header + title
  if (paymentData.notes) yEstimate += Math.ceil(paymentData.notes.length / 40) * 14 + 30;
  if (paymentData.buyerAddress) yEstimate += Math.ceil(paymentData.buyerAddress.length / 40) * 14 + 10;
  const footerHeight = 60;
  canvas.width = pageWidth;
  canvas.height = yEstimate + footerHeight;

  // Background
  ctx.fillStyle = '#F9FAFB';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Card background
  ctx.fillStyle = '#fff';
  ctx.roundRect(margin, margin, contentWidth, canvas.height - 2 * margin, 12);
  ctx.fill();
  ctx.strokeStyle = '#e5e7eb';
  ctx.lineWidth = 1;
  ctx.stroke();

  let y = margin + 20;

  // Draw logo
  const logoImg = new Image();
  logoImg.crossOrigin = 'anonymous';
  logoImg.src = logo;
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

  // Receipt title box
  const titleHeight = 35;
  ctx.fillStyle = '#D4AF37';
  ctx.roundRect(margin + 5, y, contentWidth - 10, titleHeight, 6);
  ctx.fill();
  ctx.strokeStyle = '#000';
  ctx.strokeRect(margin + 5, y, contentWidth - 10, titleHeight);
  ctx.fillStyle = '#000';
  ctx.font = 'bold 15px Arial';
  ctx.textAlign = 'center';
  ctx.fillText(receiptTitle, pageWidth / 2, y + titleHeight / 2 + 5);
  y += titleHeight + 15;

  // Draw section titles
  const drawSection = (title: string) => {
    ctx.fillStyle = '#D4AF37';
    ctx.roundRect(margin + 5, y, contentWidth - 10, rowHeight, 4);
    ctx.fill();
    ctx.strokeStyle = '#000';
    ctx.strokeRect(margin + 5, y, contentWidth - 10, rowHeight);
    ctx.fillStyle = '#000';
    ctx.font = 'bold 10px Arial';
    ctx.textAlign = 'left';
    ctx.fillText(title, margin + 15, y + 16);
    y += rowHeight + 6;
  };

  const drawInfo = (label: string, value?: string, highlight = false) => {
    ctx.fillStyle = highlight ? '#D4AF37' : '#F3F4F6';
    ctx.roundRect(margin + 5, y, contentWidth - 10, rowHeight, 4);
    ctx.fill();
    ctx.strokeStyle = highlight ? '#000' : '#D1D5DB';
    ctx.strokeRect(margin + 5, y, contentWidth - 10, rowHeight);
    ctx.fillStyle = '#000';
    ctx.font = '8.5px Arial';
    ctx.textAlign = 'left';
    ctx.fillText(label, margin + 15, y + 16);
    ctx.textAlign = 'right';
    ctx.fillText(value || 'N/A', pageWidth - margin - 15, y + 16);
    y += rowHeight;
  };

  // Helper for wrapped text
  const drawWrapped = (label: string, text: string) => {
    const maxWidth = contentWidth - 30;
    ctx.font = '8px Arial';
    ctx.fillStyle = '#000';
    let words = text.split(' ');
    let line = '';
    let firstLine = true;
    for (let i = 0; i < words.length; i++) {
      let testLine = line + words[i] + ' ';
      if (ctx.measureText(testLine).width > maxWidth && i > 0) {
        if (firstLine) {
          ctx.fillText(`${label}: ${line}`, margin + 15, y + 16);
          firstLine = false;
        } else {
          ctx.fillText(line, margin + 15, y + 16);
        }
        line = words[i] + ' ';
        y += 14;
      } else {
        line = testLine;
      }
    }
    if (firstLine) ctx.fillText(`${label}: ${line}`, margin + 15, y + 16);
    else ctx.fillText(line, margin + 15, y + 16);
    y += 14;
  };

  // Receipt Info
  drawSection('RECEIPT INFO');
  drawInfo('Receipt No', paymentData.receiptNumber);
  drawInfo('Date', formatDate(paymentData.paymentDate));
  drawInfo('Date & Time', `${formatDate(paymentData.paymentDate)} ${formatTime(paymentData.paymentDate)}`);

  // Customer
  drawSection('CUSTOMER DETAILS');
  drawInfo('Customer Name', paymentData.buyerName);
  drawInfo('NIC / Passport', paymentData.buyerNIC);
  drawInfo('Mobile', paymentData.buyerMobile);
  if (paymentData.buyerEmail) drawInfo('Email', paymentData.buyerEmail);
  if (paymentData.buyerAddress) drawWrapped('Address', paymentData.buyerAddress);

  // Property
  drawSection('PROPERTY DETAILS');
  drawInfo('Project Name', paymentData.siteName);
  drawInfo('Lot No', paymentData.lotNumbers.join(', '));
  if (paymentData.landExtent) drawInfo('Land Extent', paymentData.landExtent);
  if (paymentData.planNo) drawInfo('Plan No', paymentData.planNo);

  // Payment
  drawSection('PAYMENT DETAILS');
  if (paymentData.installmentNumber) drawInfo('Installment Number', `Installment ${paymentData.installmentNumber}`);
  drawInfo('Payment Method', paymentData.paymentMethod.replace('_', ' ').toUpperCase());
  if (paymentData.chequeNo) drawInfo('Cheque No', paymentData.chequeNo);
  if (paymentData.bankReference) drawInfo('Bank Reference', paymentData.bankReference);
  drawInfo('Paid Amount', formatCurrency(paymentData.paymentAmount));
  drawInfo('Total Property Value', formatCurrency(paymentData.propertyValue || 0));
  drawInfo('Non-Refundable Amount', formatCurrency(paymentData.nonRefundableFee || 0));
  drawInfo('Balance Payable', formatCurrency(paymentData.balancePayable || 0), true);
  drawInfo('Next Due Date', paymentData.nextDueDate ? formatDate(paymentData.nextDueDate) : 'N/A');

  // Issued By
  drawSection('ISSUED BY (SALESPERSON DETAILS)');
  drawInfo('Issued By', paymentData.salesPerson || 'N/A');
  drawInfo('Salesperson ID', paymentData.issuedBy || paymentData.salesPerson || 'N/A');
  drawInfo('Location', paymentData.location || paymentData.siteName);

  // Notes
  if (paymentData.notes) {
    drawSection('NOTES');
    drawWrapped('', paymentData.notes);
  }

  // Footer line
  ctx.font = '7px Arial';
  ctx.strokeStyle = '#D4AF37';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(margin, y);
  ctx.lineTo(pageWidth - margin, y);
  ctx.stroke();
  y += 10;

  ctx.fillStyle = '#555';
  ctx.textAlign = 'center';
  ctx.fillText(
    `Sevenseas Residence (PVT) Ltd • Receipt ID: ${paymentData.receiptNumber} • Generated: ${formatDate(new Date())} ${formatTime(new Date())}`,
    pageWidth / 2,
    y
  );

  return canvas;
};


// -------------------- Download PDF --------------------
export const downloadInstallmentReceiptCanvas = async (
  paymentData: any,
  filename: string = 'installment-receipt'
) => {
  try {
    const canvas = await generateReceiptCanvasFixed(paymentData);
    const imageData = canvas.toDataURL('image/png', 0.95);

    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a5',
    });

    const a5Width = 148;
    const heightMm = (canvas.height / canvas.width) * a5Width;
    pdf.addImage(imageData, 'PNG', 0, 0, a5Width, heightMm);
    pdf.save(`${filename}.pdf`);
  } catch (error) {
    console.error('PDF generation error:', error);
    throw error;
  }
};

export const downloadReceiptAsImage = async (
  paymentData: any,
  filename: string = 'payment-receipt'
) => {
  try {
    const container = document.createElement('div');
    container.style.position = 'absolute';
    container.style.left = '-9999px';
    container.style.width = '148mm';
    container.innerHTML = generateReceiptHTML(paymentData);
    document.body.appendChild(container);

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