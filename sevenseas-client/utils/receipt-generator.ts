import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

// Professional Property Transaction Receipt Template
export const generateReceiptHTML = (paymentData: {
  receiptNumber: string;
  paymentAmount: number;
  paymentMethod: string;
  paymentType: string;
  paymentDate: Date;
  buyerName: string;
  buyerMobile: string;
  buyerNIC: string;
  siteName: string;
  lotNumbers: string[];
  installmentNumber?: number;
  notes?: string;
}) => {
  const formatCurrency = (amount: number) => {
    return amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  };

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    @page { size: A5; margin: 0; }
    
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }

    body {
      font-family: 'Arial', 'Helvetica', sans-serif;
      color: #000;
      background: #ffffff;
      line-height: 1.3;
    }

    .receipt-container {
      width: 148mm;
      height: 210mm;
      padding: 8mm;
      background: white;
      border: 2px solid #000;
    }

    /* Header */
    .header {
      border-bottom: 2px solid #000;
      padding-bottom: 6px;
      margin-bottom: 8px;
    }

    .company-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 6px;
    }

    .company-logo {
      width: 45px;
      height: 45px;
      background: #1e40af;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-size: 18px;
      font-weight: bold;
      border: 1px solid #000;
    }

    .company-details {
      flex: 1;
      padding-left: 10px;
    }

    .company-name {
      font-size: 16px;
      font-weight: bold;
      color: #000;
      margin-bottom: 2px;
    }

    .company-info {
      font-size: 7px;
      color: #333;
      line-height: 1.4;
    }

    .receipt-title-box {
      background: #e8f0fe;
      border: 1px solid #000;
      text-align: center;
      padding: 6px;
      margin: 6px 0;
    }

    .receipt-title {
      font-size: 14px;
      font-weight: bold;
      color: #000;
      letter-spacing: 1px;
    }

    /* Receipt Info Grid */
    .receipt-info-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 0;
      border: 1px solid #000;
      margin: 6px 0;
      font-size: 8px;
    }

    .info-cell {
      padding: 4px 6px;
      border: 0.5px solid #000;
      display: flex;
      justify-content: space-between;
    }

    .info-label {
      font-weight: bold;
      color: #000;
    }

    .info-value {
      color: #000;
      text-align: right;
    }

    /* Customer Details Section */
    .section-title {
      background: #e8f0fe;
      border: 1px solid #000;
      padding: 4px 6px;
      font-size: 9px;
      font-weight: bold;
      text-transform: uppercase;
      margin: 6px 0 0 0;
    }

    .details-table {
      width: 100%;
      border-collapse: collapse;
      border: 1px solid #000;
      font-size: 8px;
      margin-bottom: 6px;
    }

    .details-table td {
      padding: 4px 6px;
      border: 0.5px solid #000;
    }

    .details-table td:first-child {
      font-weight: bold;
      width: 35%;
      background: #f5f5f5;
    }

    /* Payment Details Table */
    .payment-table {
      width: 100%;
      border-collapse: collapse;
      border: 1px solid #000;
      font-size: 8px;
      margin: 6px 0;
    }

    .payment-table th,
    .payment-table td {
      padding: 4px 6px;
      border: 0.5px solid #000;
      text-align: left;
    }

    .payment-table th {
      background: #e8f0fe;
      font-weight: bold;
      text-align: center;
      font-size: 8px;
    }

    .payment-table td {
      font-size: 8px;
    }

    .text-right {
      text-align: right !important;
    }

    .text-center {
      text-align: center !important;
    }

    /* Amount Box */
    .amount-box {
      background: #e8f0fe;
      border: 2px solid #000;
      padding: 8px;
      text-align: center;
      margin: 6px 0;
    }

    .amount-label {
      font-size: 9px;
      font-weight: bold;
      color: #000;
      margin-bottom: 4px;
    }

    .amount-value {
      font-size: 20px;
      font-weight: bold;
      color: #000;
      letter-spacing: 0.5px;
    }

    /* Summary Section */
    .summary-table {
      width: 100%;
      border-collapse: collapse;
      border: 1px solid #000;
      font-size: 8px;
      margin: 6px 0;
    }

    .summary-table td {
      padding: 4px 6px;
      border: 0.5px solid #000;
    }

    .summary-table .label-cell {
      font-weight: bold;
      background: #f5f5f5;
      width: 60%;
    }

    .summary-table .value-cell {
      text-align: right;
      font-weight: bold;
    }

    .summary-table .total-row {
      background: #e8f0fe;
      font-weight: bold;
      font-size: 9px;
    }

    /* Notes Box */
    .notes-box {
      border: 1px solid #000;
      padding: 6px;
      margin: 6px 0;
      background: #fffbeb;
      font-size: 7px;
      line-height: 1.4;
    }

    .notes-title {
      font-weight: bold;
      font-size: 8px;
      margin-bottom: 3px;
      color: #000;
    }

    /* Signature Section */
    .signature-section {
      display: flex;
      justify-content: space-between;
      margin: 10px 0 6px 0;
      padding-top: 6px;
      border-top: 1px solid #000;
    }

    .signature-box {
      text-align: center;
      width: 30%;
    }

    .signature-line {
      border-top: 1px solid #000;
      margin: 20px auto 3px auto;
      width: 80%;
    }

    .signature-label {
      font-size: 7px;
      color: #000;
      font-weight: bold;
    }

    .seal-box {
      width: 50px;
      height: 35px;
      border: 1px dashed #000;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 6px;
      color: #666;
      margin: 0 auto;
      text-align: center;
    }

    /* Footer */
    .footer {
      border-top: 2px solid #000;
      padding-top: 4px;
      margin-top: 6px;
    }

    .footer-info {
      background: #e8f0fe;
      border: 1px solid #000;
      padding: 5px 6px;
      font-size: 6.5px;
      text-align: center;
      line-height: 1.5;
      margin-bottom: 3px;
    }

    .footer-info strong {
      font-weight: bold;
    }

    .disclaimer {
      font-size: 6px;
      color: #666;
      text-align: center;
      font-style: italic;
      padding: 3px;
      border: 1px solid #ddd;
    }

    .bank-details-box {
      border: 1px solid #000;
      background: #f8f9fa;
      padding: 6px;
      margin: 6px 0;
    }

    .bank-title {
      font-size: 8px;
      font-weight: bold;
      text-align: center;
      margin-bottom: 4px;
      padding-bottom: 3px;
      border-bottom: 1px solid #000;
    }

    .bank-info {
      font-size: 7px;
      display: flex;
      justify-content: space-between;
      margin: 2px 0;
    }

    .bank-label {
      font-weight: bold;
    }
  </style>
</head>
<body>
  <div class="receipt-container">
    <!-- Header -->
    <div class="header">
      <div class="company-header">
        <div class="company-logo">SS</div>
        <div class="company-details">
          <div class="company-name">SEVENSEAS REAL ESTATE (PVT) LTD</div>
          <div class="company-info">
            <div>No 374/B, Vidyaloka Mawatha, Hokandara South, Hokandara</div>
            <div>T | +94 777 577 299 | +94 117 134 455 | E | sevenseas7777@icloud.com</div>
            <div>W | www.sevenseasislands.lk</div>
          </div>
        </div>
      </div>
    </div>

    <!-- Receipt Title -->
    <div class="receipt-title-box">
      <div class="receipt-title">PAYMENT RECEIPT</div>
    </div>

    <!-- Receipt Info -->
    <div class="receipt-info-grid">
      <div class="info-cell">
        <span class="info-label">Receipt No</span>
        <span class="info-value">: ${paymentData.receiptNumber}</span>
      </div>
      <div class="info-cell">
        <span class="info-label">Payment Date</span>
        <span class="info-value">: ${formatDate(paymentData.paymentDate)}</span>
      </div>
      <div class="info-cell">
        <span class="info-label">Payment Time</span>
        <span class="info-value">: ${formatTime(paymentData.paymentDate)}</span>
      </div>
      <div class="info-cell">
        <span class="info-label">Payment Type</span>
        <span class="info-value">: ${paymentData.paymentType.toUpperCase()}</span>
      </div>
    </div>

    <!-- Customer Details -->
    <div class="section-title">Customer Details</div>
    <table class="details-table">
      <tr>
        <td>Customer Name</td>
        <td>${paymentData.buyerName}</td>
      </tr>
      <tr>
        <td>NIC Number</td>
        <td>${paymentData.buyerNIC}</td>
      </tr>
      <tr>
        <td>Mobile Number</td>
        <td>${paymentData.buyerMobile}</td>
      </tr>
    </table>

    <!-- Property Details -->
    <div class="section-title">Property Details</div>
    <table class="payment-table">
      <thead>
        <tr>
          <th>Item</th>
          <th>Project Name</th>
          <th style="width: 25%;">Lot No</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>${paymentData.paymentType.charAt(0).toUpperCase() + paymentData.paymentType.slice(1)} Payment${paymentData.installmentNumber ? ` - Installment #${paymentData.installmentNumber}` : ''}</td>
          <td>${paymentData.siteName}</td>
          <td class="text-center">${paymentData.lotNumbers.join(', ')}</td>
        </tr>
      </tbody>
    </table>

    <!-- Payment Details -->
    <div class="section-title">Payment Information</div>
    <table class="summary-table">
      <tr>
        <td class="label-cell">Payment Method</td>
        <td class="value-cell">${paymentData.paymentMethod.replace('_', ' ').toUpperCase()}</td>
      </tr>
      <tr>
        <td class="label-cell">Payment Amount (LKR)</td>
        <td class="value-cell">${formatCurrency(paymentData.paymentAmount)}</td>
      </tr>
      <tr class="total-row">
        <td class="label-cell">TOTAL AMOUNT RECEIVED (LKR)</td>
        <td class="value-cell">${formatCurrency(paymentData.paymentAmount)}</td>
      </tr>
    </table>

    <!-- Amount in Words -->
    <div class="amount-box">
      <div class="amount-label">AMOUNT RECEIVED</div>
      <div class="amount-value">LKR ${formatCurrency(paymentData.paymentAmount)}</div>
    </div>

    <!-- Bank Details -->
    <div class="bank-details-box">
      <div class="bank-title">Digital Bank Account Details</div>
      <div class="bank-info">
        <span class="bank-label">Bank Account Number :</span>
        <span>107000526044</span>
      </div>
      <div class="bank-info">
        <span class="bank-label">Bank/ Branch Name :</span>
        <span>DFCC Bank/ Gampaha</span>
      </div>
      <div class="bank-info">
        <span class="bank-label">Beneficiary Name :</span>
        <span>Sevenseas Real Estate (Pvt) Ltd</span>
      </div>
    </div>

    ${paymentData.notes ? `
    <!-- Additional Notes -->
    <div class="notes-box">
      <div class="notes-title">Additional Notes:</div>
      <div>${paymentData.notes}</div>
    </div>
    ` : ''}

    <!-- Important Notice -->
    <div class="notes-box">
      <div class="notes-title">Important Notice:</div>
      <div>This payment receipt is issued as confirmation of payment received. Please retain this document for your records. All payments are subject to verification and clearance. For any queries regarding this payment, please contact our office with the receipt number.</div>
    </div>

    <!-- Signature Section -->
    <div class="signature-section">
      <div class="signature-box">
        <div class="signature-line"></div>
        <div class="signature-label">RECEIVED BY</div>
      </div>
      <div class="signature-box">
        <div class="seal-box">COMPANY<br>SEAL</div>
      </div>
      <div class="signature-box">
        <div class="signature-line"></div>
        <div class="signature-label">AUTHORIZED SIGNATURE</div>
      </div>
    </div>

    <!-- Footer -->
    <div class="footer">
      <div class="footer-info">
        <strong>SEVENSEAS REAL ESTATE (PVT) LTD</strong> | Land Development & Property Sales<br>
        <strong>HEAD OFFICE:</strong> No 374/B, Vidyaloka Mawatha, Hokandara South, Hokandara<br>
        <strong>Contact:</strong> 0777 577 299 | 0117 134 455 | <strong>Email:</strong> sevenseas7777@icloud.com
      </div>
      <div class="disclaimer">
        This is a computer-generated receipt and does not require a signature | Receipt ID: ${paymentData.receiptNumber} | Generated: ${formatDate(new Date())} ${formatTime(new Date())}
      </div>
    </div>
  </div>
</body>
</html>`;
};

// Download receipt as A5 PDF
export const downloadReceiptAsPDF = async (
  paymentData: any,
  filename: string = 'payment-receipt'
) => {
  try {
    const container = document.createElement('div');
    container.style.position = 'absolute';
    container.style.left = '-9999px';
    container.style.top = '0px';
    container.style.width = '148mm';
    container.style.height = '210mm';
    container.innerHTML = generateReceiptHTML(paymentData);
    document.body.appendChild(container);

    await new Promise(resolve => setTimeout(resolve, 500));

    const canvas = await html2canvas(container, {
      scale: 3,
      useCORS: true,
      allowTaint: true,
      backgroundColor: '#ffffff',
      logging: false,
      windowWidth: 559,
      windowHeight: 794,
    } as any);

    document.body.removeChild(container);

    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a5'
    });

    const imgData = canvas.toDataURL('image/jpeg', 1.0);
    pdf.addImage(imgData, 'JPEG', 0, 0, 148, 210);
    pdf.save(`${filename}.pdf`);
  } catch (error) {
    console.error('PDF generation error:', error);
    throw new Error('Failed to generate PDF receipt');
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
        link.download = `${filename}.jpg`;
        document.body.appendChild(link);
        link.click();
        
        setTimeout(() => {
          document.body.removeChild(link);
          URL.revokeObjectURL(url);
          resolve();
        }, 100);
      }, 'image/jpeg', 0.95);
    });
  } catch (error) {
    console.error('Image generation error:', error);
    throw error;
  }
};

export const generateReceiptCanvas = (paymentData: any): HTMLCanvasElement => {
  const canvas = document.createElement('canvas');
  canvas.width = 874;
  canvas.height = 1240;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Border
  ctx.strokeStyle = '#000';
  ctx.lineWidth = 4;
  ctx.strokeRect(30, 30, 814, 1180);

  let y = 60;

  // Header
  ctx.fillStyle = '#1e40af';
  ctx.fillRect(50, y, 60, 60);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 28px Arial';
  ctx.textAlign = 'center';
  ctx.fillText('SS', 80, y + 40);

  ctx.fillStyle = '#000';
  ctx.font = 'bold 22px Arial';
  ctx.textAlign = 'left';
  ctx.fillText('SEVENSEAS REAL ESTATE (PVT) LTD', 130, y + 20);

  ctx.font = '11px Arial';
  ctx.fillText('No 374/B, Vidyaloka Mawatha, Hokandara South, Hokandara', 130, y + 38);
  ctx.fillText('T | +94 777 577 299 | E | sevenseas7777@icloud.com', 130, y + 52);

  y += 80;

  // Separator line
  ctx.strokeStyle = '#000';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(50, y);
  ctx.lineTo(824, y);
  ctx.stroke();

  y += 25;

  // Title
  ctx.fillStyle = '#e8f0fe';
  ctx.fillRect(50, y, 774, 35);
  ctx.strokeStyle = '#000';
  ctx.lineWidth = 1;
  ctx.strokeRect(50, y, 774, 35);
  ctx.fillStyle = '#000';
  ctx.font = 'bold 18px Arial';
  ctx.textAlign = 'center';
  ctx.fillText('PAYMENT RECEIPT', 437, y + 23);

  y += 50;

  // Info box helper
  ctx.font = '11px Arial';
  ctx.textAlign = 'left';
  const drawInfoBox = (x: number, y: number, w: number, h: number, label: string, value: string) => {
    ctx.strokeRect(x, y, w, h);
    ctx.fillStyle = '#000';
    ctx.font = 'bold 11px Arial';
    ctx.fillText(label, x + 10, y + 18);
    ctx.font = '11px Arial';
    ctx.fillText(': ' + value, x + w * 0.5, y + 18);
  };

  drawInfoBox(50, y, 387, 28, 'Receipt No', paymentData.receiptNumber);
  drawInfoBox(437, y, 387, 28, 'Payment Date', new Date(paymentData.paymentDate).toLocaleDateString('en-GB'));

  y += 28;
  drawInfoBox(50, y, 387, 28, 'Payment Time', new Date(paymentData.paymentDate).toLocaleTimeString('en-GB'));
  drawInfoBox(437, y, 387, 28, 'Payment Type', paymentData.paymentType.toUpperCase());

  y += 45;

  // Customer Details section
  ctx.fillStyle = '#e8f0fe';
  ctx.fillRect(50, y, 774, 25);
  ctx.strokeRect(50, y, 774, 25);
  ctx.fillStyle = '#000';
  ctx.font = 'bold 12px Arial';
  ctx.fillText('CUSTOMER DETAILS', 60, y + 16);

  y += 25;

  const drawDetailRow = (label: string, value: string, yPos: number) => {
    ctx.fillStyle = '#f5f5f5';
    ctx.fillRect(50, yPos, 270, 25);
    ctx.strokeRect(50, yPos, 270, 25);
    ctx.strokeRect(320, yPos, 504, 25);
    ctx.fillStyle = '#000';
    ctx.font = 'bold 10px Arial';
    ctx.fillText(label, 60, yPos + 16);
    ctx.font = '10px Arial';
    ctx.fillText(value, 330, yPos + 16);
  };

  drawDetailRow('Customer Name', paymentData.buyerName, y);
  y += 25;
  drawDetailRow('NIC Number', paymentData.buyerNIC, y);
  y += 25;
  drawDetailRow('Mobile Number', paymentData.buyerMobile, y);

  y += 40;

  // Amount Box
  ctx.fillStyle = '#e8f0fe';
  ctx.fillRect(200, y, 474, 70);
  ctx.strokeStyle = '#000';
  ctx.lineWidth = 2;
  ctx.strokeRect(200, y, 474, 70);

  ctx.fillStyle = '#000';
  ctx.font = 'bold 14px Arial';
  ctx.textAlign = 'center';
  ctx.fillText('AMOUNT RECEIVED', 437, y + 22);
  ctx.font = 'bold 32px Arial';
  ctx.fillText(`LKR ${paymentData.paymentAmount.toLocaleString()}`, 437, y + 55);

  y += 90;

  // ✅ Digital Bank Account Details Section
  ctx.fillStyle = '#f8f9fa';
  ctx.fillRect(50, y, 774, 90);
  ctx.strokeStyle = '#000';
  ctx.lineWidth = 1;
  ctx.strokeRect(50, y, 774, 90);

  ctx.fillStyle = '#000';
  ctx.font = 'bold 11px Arial';
  ctx.textAlign = 'center';
  ctx.fillText('Digital Bank Account Details', 437, y + 18);

  ctx.font = '10px Arial';
  ctx.textAlign = 'left';
  ctx.fillText('Bank Account Number : 107000526044', 70, y + 38);
  ctx.fillText('Bank / Branch Name : DFCC Bank / Gampaha', 70, y + 56);
  ctx.fillText('Beneficiary Name : Sevenseas Real Estate (Pvt) Ltd', 70, y + 74);

  y += 110;

  // Payment Information
  ctx.fillStyle = '#e8f0fe';
  ctx.fillRect(50, y, 774, 25);
  ctx.strokeRect(50, y, 774, 25);
  ctx.fillStyle = '#000';
  ctx.font = 'bold 12px Arial';
  ctx.fillText('PAYMENT INFORMATION', 60, y + 16);

  y += 25;
  drawDetailRow('Payment Method', paymentData.paymentMethod.replace('_', ' ').toUpperCase(), y);
  y += 25;
  drawDetailRow('Project Site', paymentData.siteName, y);
  y += 25;
  drawDetailRow('Lot Numbers', paymentData.lotNumbers.join(', '), y);

  y += 45;

  // Signatures
  ctx.strokeStyle = '#000';
  ctx.lineWidth = 1;

  ctx.beginPath();
  ctx.moveTo(100, y + 50);
  ctx.lineTo(250, y + 50);
  ctx.stroke();
  ctx.font = 'bold 10px Arial';
  ctx.textAlign = 'center';
  ctx.fillText('RECEIVED BY', 175, y + 65);

  ctx.strokeStyle = '#000';
  ctx.setLineDash([5, 3]);
  ctx.strokeRect(370, y + 20, 134, 50);
  ctx.setLineDash([]);
  ctx.font = '9px Arial';
  ctx.fillText('COMPANY SEAL', 437, y + 50);

  ctx.beginPath();
  ctx.moveTo(624, y + 50);
  ctx.lineTo(774, y + 50);
  ctx.stroke();
  ctx.fillText('AUTHORIZED SIGNATURE', 699, y + 65);

  y += 90;

  // Footer
  y = canvas.height - 120;
  ctx.strokeStyle = '#000';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(50, y);
  ctx.lineTo(824, y);
  ctx.stroke();

  y += 15;
  ctx.fillStyle = '#e8f0fe';
  ctx.fillRect(50, y, 774, 60);
  ctx.strokeRect(50, y, 774, 60);

  ctx.fillStyle = '#000';
  ctx.font = 'bold 11px Arial';
  ctx.textAlign = 'center';
  ctx.fillText('SEVENSEAS REAL ESTATE (PVT) LTD', 437, y + 15);
  ctx.font = '9px Arial';
  ctx.fillText('No 374/B, Vidyaloka Mawatha, Hokandara South, Hokandara', 437, y + 30);
  ctx.fillText('Contact: 0777 577 299 | 0117 134 455 | sevenseas7777@icloud.com', 437, y + 45);

  return canvas;
};

export const downloadReceiptAsImageCanvas = async (
  paymentData: any,
  filename: string = 'payment-receipt'
) => {
  try {
    const canvas = generateReceiptCanvas(paymentData);
    const imageData = canvas.toDataURL('image/jpeg', 0.95);

    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a5',
    });

    pdf.addImage(imageData, 'JPEG', 0, 0, 148, 210);
    pdf.save(`${filename}.pdf`);
  } catch (error) {
    console.error('PDF generation error:', error);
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