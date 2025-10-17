import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';


const logoImage = typeof window !== 'undefined' ? '/New-Logo.jpg' : '';

// Professional Reservation Confirmation Receipt Template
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
  buyerEmail: string;
  buyerAddress: string;
  landExtent: string;
  planNo: string;
  propertyValue: number;
  reservationFee: number;
  nonRefundableFee: number;
  deedNo: string;
  balancePayable: number;
  nextDueDate: string | Date;
  issuedBy: string;
  salesPerson: string;
  location: string;
  agreementType: string;
  agreementStatus: string;
  status: string;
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
      line-height: 1.25;
    }

    .receipt-container {
      width: 148mm;
      height: 210mm;
      padding: 6mm;
      background: white;
      border: 2px solid #000;
    }

    /* Header */
    .header {
      border-bottom: 2px solid #000;
      padding-bottom: 5px;
      margin-bottom: 6px;
    }

    .company-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      margin-bottom: 4px;
    }

    .company-logo {
      width: 40px;
      height: 40px;
      display: flex;
      align-items: center;
      justify-content: center;
      border: 1px solid #000;
      overflow: hidden;
    }
    
    .company-logo img {
      width: 100%;
      height: 100%;
      object-fit: contain;
    }

    .company-details {
      flex: 1;
      padding-left: 8px;
      jusitify-content: right;
    }

    .company-name {
      font-size: 14px;
      font-weight: bold;
      color: #000;
      margin-bottom: 2px;
    }

    .company-info {
      font-size: 6.5px;
      color: #333;
      line-height: 1.3;
    }

    .receipt-title-box {
      background: #e8f0fe;
      border: 1px solid #000;
      text-align: center;
      padding: 5px;
      margin: 5px 0;
    }

    .receipt-title {
      font-size: 12px;
      font-weight: bold;
      color: #000;
      letter-spacing: 0.8px;
    }

    /* Receipt Info Grid */
    .receipt-info-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 0;
      border: 1px solid #000;
      margin: 5px 0;
      font-size: 7px;
    }

    .info-cell {
      padding: 3px 5px;
      border: 0.5px solid #000;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .info-label {
      font-weight: bold;
      color: #000;
    }

    .info-value {
      color: #000;
      text-align: right;
    }

    /* Section Title */
    .section-title {
      background: #e8f0fe;
      border: 1px solid #000;
      padding: 3px 5px;
      font-size: 8px;
      font-weight: bold;
      text-transform: uppercase;
      margin: 5px 0 0 0;
    }

    /* Details Table */
    .details-table {
      width: 100%;
      border-collapse: collapse;
      border: 1px solid #000;
      font-size: 7px;
      margin-bottom: 5px;
    }

    .details-table td {
      padding: 3px 5px;
      border: 0.5px solid #000;
    }

    .details-table td:first-child {
      font-weight: bold;
      width: 38%;
      background: #f5f5f5;
    }

    /* Property Table */
    .property-table {
      width: 100%;
      border-collapse: collapse;
      border: 1px solid #000;
      font-size: 7px;
      margin-bottom: 5px;
    }

    .property-table td {
      padding: 3px 5px;
      border: 0.5px solid #000;
    }

    .property-table td:first-child {
      font-weight: bold;
      width: 38%;
      background: #f5f5f5;
    }

    .text-right {
      text-align: right !important;
    }

    /* Payment Summary Table */
    .payment-summary {
      width: 100%;
      border-collapse: collapse;
      border: 1px solid #000;
      font-size: 7px;
      margin: 5px 0;
    }

    .payment-summary td {
      padding: 3px 5px;
      border: 0.5px solid #000;
    }

    .payment-summary .label-cell {
      font-weight: bold;
      background: #f5f5f5;
      width: 60%;
    }

    .payment-summary .value-cell {
      text-align: right;
      font-weight: bold;
    }

    .payment-summary .highlight-row {
      background: #e8f0fe;
      font-weight: bold;
      font-size: 7.5px;
    }

    /* Issued By Section */
    .issued-by-table {
      width: 100%;
      border-collapse: collapse;
      border: 1px solid #000;
      font-size: 7px;
      margin-bottom: 5px;
    }

    .issued-by-table td {
      padding: 3px 5px;
      border: 0.5px solid #000;
    }

    .issued-by-table td:first-child {
      font-weight: bold;
      width: 38%;
      background: #f5f5f5;
    }

    /* Terms Box */
    .terms-box {
      border: 1px solid #000;
      padding: 5px;
      margin: 5px 0;
      background: #fffbeb;
      font-size: 6.5px;
      line-height: 1.4;
    }

    .terms-title {
      font-weight: bold;
      font-size: 8px;
      margin-bottom: 3px;
      color: #000;
      text-align: center;
      text-transform: uppercase;
    }

    .terms-list {
      margin-left: 10px;
    }

    .terms-list li {
      margin: 2px 0;
    }

    /* Bank Details */
    .bank-details-box {
      border: 1px solid #000;
      background: #f8f9fa;
      padding: 5px;
      margin: 5px 0;
    }

    .bank-title {
      font-size: 7px;
      font-weight: bold;
      text-align: center;
      margin-bottom: 3px;
      padding-bottom: 2px;
      border-bottom: 1px solid #000;
    }

    .bank-info {
      font-size: 6.5px;
      display: flex;
      justify-content: space-between;
      margin: 2px 0;
    }

    .bank-label {
      font-weight: bold;
    }

    /* Footer */
    .footer {
      border-top: 2px solid #000;
      padding-top: 4px;
      margin-top: 5px;
    }

    .footer-notice {
      text-align: center;
      font-size: 7px;
      font-weight: bold;
      margin-bottom: 3px;
      padding: 3px;
      background: #e8f0fe;
      border: 1px solid #000;
    }

    .footer-info {
      background: #f8f9fa;
      border: 1px solid #000;
      padding: 4px 5px;
      font-size: 6px;
      text-align: center;
      line-height: 1.4;
      margin-bottom: 3px;
    }

    .footer-info strong {
      font-weight: bold;
    }

    .disclaimer {
      font-size: 5.5px;
      color: #666;
      text-align: center;
      font-style: italic;
      padding: 2px;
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
      <div class="company-logo">
      <img src="${logoImage}" alt="Company Logo" />
    </div>
        <div class="company-details">
          <div class="company-name">SEVENSEAS RESIDENCE (PVT) LTD</div>
          <div class="company-info">
            <div>No. 387, Ground Floor, Athurugiriya Road, Hokandara, Malabe</div>
            <div>Tel: +94 117 65 56 66 / +94 117 65 56 66 | Email: info@sevenseasland.lk</div>
            <div>Web: www.sevenseasland.lk</div>
          </div>
        </div>
      </div>
    </div>

    <!-- Receipt Title -->
    <div class="receipt-title-box">
      <div class="receipt-title">REGULAR PAYMENT RECEIPT</div>
    </div>

    <!-- Receipt Info -->
    <div class="receipt-info-grid">
      <div class="info-cell">
        <span class="info-label">Receipt No</span>
        <span class="info-value">: ${paymentData.receiptNumber}</span>
      </div>
      <div class="info-cell">
        <span class="info-label">Date</span>
        <span class="info-value">: ${formatDate(paymentData.paymentDate)}</span>
      </div>
      <div class="info-cell" style="grid-column: 1 / -1;">
        <span class="info-label">Date & Time</span>
        <span class="info-value">: ${formatDate(paymentData.paymentDate)} ${formatTime(paymentData.paymentDate)}</span>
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
        <td>NIC / Passport No</td>
        <td>${paymentData.buyerNIC}</td>
      </tr>
      <tr>
        <td>Mobile Number</td>
        <td>${paymentData.buyerMobile}</td>
      </tr>
      <tr>
        <td>Email</td>
        <td>${paymentData.buyerEmail || 'N/A'}</td>
      </tr>
      <tr>
        <td>Address</td>
        <td>${paymentData.buyerAddress || 'N/A'}</td>
      </tr>
    </table>

    <!-- Property Details -->
    <div class="section-title">Property Details</div>
    <table class="property-table">
      <tr>
        <td>Project Name</td>
        <td>${paymentData.siteName}</td>
      </tr>
      <tr>
        <td>Lot No</td>
        <td>${paymentData.lotNumbers.join(', ')}</td>
      </tr>
      <tr>
        <td>Land Extent</td>
        <td>${paymentData.landExtent || 'N/A'}</td>
      </tr>
      <tr>
        <td>Plan No</td>
        <td>${paymentData.planNo || 'N/A'}</td>
      </tr>
    </table>

    <!-- Reservation Payment Details -->
    <div class="section-title">Regular Payment Details</div>
    <table class="payment-summary">
      <tr>
        <td class="label-cell">Payment Method</td>
        <td class="value-cell">${paymentData.paymentMethod.replace('_', ' ').toUpperCase()}</td>
      </tr>
      <tr>
        <td class="label-cell">Paid Amount (LKR)</td>
        <td class="value-cell">${formatCurrency(paymentData.paymentAmount)}</td>
      </tr>
      <tr>
        <td class="label-cell">Total Property Value (LKR)</td>
        <td class="value-cell">${formatCurrency(paymentData.propertyValue || 0)}</td>
      </tr>
      <tr>
        <td class="label-cell">Non-Refundable Amount (LKR)</td>
        <td class="value-cell">${formatCurrency(paymentData.nonRefundableFee || 0)}</td>
      </tr>
      <tr class="highlight-row">
        <td class="label-cell">Balance Payable (LKR)</td>
        <td class="value-cell">${formatCurrency(paymentData.balancePayable || 0)}</td>
      </tr>
      <tr>
        <td class="label-cell">Next Due Date</td>
        <td class="value-cell">${paymentData.nextDueDate}</td>
      </tr>
    </table>

    <!-- Issued By (Salesperson Details) -->
    <div class="section-title">Issued By (Salesperson Details)</div>
    <table class="issued-by-table">
      <tr>
        <td>Issued By</td>
        <td>${paymentData.issuedBy || paymentData.salesPerson || 'N/A'}</td>
      </tr>
      <tr>
        <td>Salesperson ID</td>
        <td>${paymentData.salesPerson || 'N/A'}</td>
      </tr>
      <tr>
        <td>Location</td>
        <td>${paymentData.location || paymentData.siteName}</td>
      </tr>
    </table>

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
    <div class="terms-box">
      <div class="terms-title">Additional Notes</div>
      <div style="margin-top: 3px;">${paymentData.notes}</div>
    </div>
    ` : ''}

    <!-- Terms & Conditions -->
    <div class="terms-box">
      <div class="terms-title">Terms & Conditions</div>
      <ol class="terms-list">
        <li>This receipt acknowledges the reservation payment for the above property.</li>
        <li>The reservation is valid for 14 days or until the above-mentioned date from the payment date.</li>
        <li>Failure to complete the full payment / down payment within this period may result in cancellation.</li>
        <li>All payments must be made to the official company bank account.</li>
        <li>Please keep this receipt for future reference.</li>
      </ol>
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
        <strong>Issued by Sevenseas Residence (PVT) Ltd</strong> | www.sevenseasland.lk<br>
        No. 387, Ground Floor, Athurugiriya Road, Hokandara, Malabe<br>
        Tel: +94 117 65 56 66 / +94 117 65 56 66 | Email: info@sevenseasland.lk
      </div>
      <div class="disclaimer">
        Receipt ID: ${paymentData.receiptNumber} | Generated: ${formatDate(new Date())} ${formatTime(new Date())}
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
    console.log('Generating receipt HTML with data:', paymentData);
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
  canvas.width = 874; // ~148mm @ 150dpi
  canvas.height = 1240; // ~210mm @ 150dpi
  const ctx = canvas.getContext('2d')!;

  // Helpers
  const formatCurrency = (amount: number) =>
    amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const formatDate = (date: Date) =>
    new Date(date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  const formatTime = (date: Date) =>
    new Date(date).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: true });

  // Background
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Border
  ctx.strokeStyle = '#000';
  ctx.lineWidth = 3;
  ctx.strokeRect(20, 20, 834, 1200);

  let y = 40;

  // ===== HEADER =====

// Header - Load and draw logo
const logo = new Image();
logo.crossOrigin = 'anonymous';
logo.src = '/New-Logo.jpg';

// Draw logo when loaded
logo.onload = () => {
  ctx.drawImage(logo, 45, y, 55, 55);
};

// Fallback: draw placeholder if logo fails
logo.onerror = () => {
  ctx.fillStyle = '#1e40af';
  ctx.fillRect(45, y, 55, 55);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 26px Arial';
  ctx.textAlign = 'center';
  ctx.fillText('SS', 72, y + 38);
};

ctx.fillStyle = '#000';
  ctx.textAlign = 'left';
  ctx.font = 'bold 15px Arial';
  ctx.fillText('SEVENSEAS RESIDENCE (PVT) LTD', 110, y + 18);
  ctx.font = '9px Arial';
  ctx.fillText('No. 387, Ground Floor, Athurugiriya Road, Hokandara, Malabe', 110, y + 35);
  ctx.fillText('Tel: +94 117 65 56 66 | Email: info@sevenseasland.lk | Web: www.sevenseasland.lk', 110, y + 50);

  y += 70;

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
  ctx.fillRect(45, y, 784, 30);
  ctx.strokeRect(45, y, 784, 30);
  ctx.fillStyle = '#000';
  ctx.font = 'bold 15px Arial';
  ctx.textAlign = 'center';
  ctx.fillText(`REGULAR PAYMENT RECEIPT`, 437, y + 20);
  y += 45;

  // ===== RECEIPT INFO =====
  const drawInfoCell = (x: number, y: number, w: number, h: number, label: string, value: string) => {
    ctx.strokeRect(x, y, w, h);
    ctx.fillStyle = '#000';
    ctx.font = 'bold 9px Arial';
    ctx.textAlign = 'left';
    ctx.fillText(label, x + 6, y + 14);
    ctx.font = '9px Arial';
    ctx.textAlign = 'right';
    ctx.fillText(value, x + w - 6, y + 14);
  };
  drawInfoCell(45, y, 392, 22, 'Receipt No', paymentData.receiptNumber);
  drawInfoCell(437, y, 392, 22, 'Date', formatDate(paymentData.paymentDate));
  y += 22;
  drawInfoCell(45, y, 784, 22, 'Date & Time', `${formatDate(paymentData.paymentDate)} ${formatTime(paymentData.paymentDate)}`);
  y += 35;

  // ===== SECTION HELPER =====
  const drawSectionTitle = (title: string) => {
    ctx.fillStyle = '#e8f0fe';
    ctx.fillRect(45, y, 784, 20);
    ctx.strokeRect(45, y, 784, 20);
    ctx.fillStyle = '#000';
    ctx.font = 'bold 10px Arial';
    ctx.textAlign = 'left';
    ctx.fillText(title, 55, y + 14);
    y += 22;
  };

  const drawRow = (label: string, value: string) => {
    ctx.fillStyle = '#f5f5f5';
    ctx.fillRect(45, y, 300, 20);
    ctx.strokeRect(45, y, 300, 20);
    ctx.strokeRect(345, y, 484, 20);
    ctx.fillStyle = '#000';
    ctx.font = 'bold 8.5px Arial';
    ctx.textAlign = 'left';
    ctx.fillText(label, 55, y + 13);
    ctx.font = '8.5px Arial';
    ctx.fillText(value || 'N/A', 355, y + 13);
    y += 20;
  };

  // ===== CUSTOMER DETAILS =====
  drawSectionTitle('CUSTOMER DETAILS');
  drawRow('Customer Name', paymentData.buyerName);
  drawRow('NIC / Passport No', paymentData.buyerNIC);
  drawRow('Mobile Number', paymentData.buyerMobile);
  drawRow('Email', paymentData.buyerEmail);
  drawRow('Address', paymentData.buyerAddress);
  y += 10;

  // ===== PROPERTY DETAILS =====
  drawSectionTitle('PROPERTY DETAILS');
  drawRow('Project Name', paymentData.siteName);
  drawRow('Lot No', paymentData.lotNumbers.join(', '));
  drawRow('Land Extent', paymentData.landExtent);
  drawRow('Plan No', paymentData.planNo);
  y += 10;

  // ===== PAYMENT DETAILS =====
  drawSectionTitle('REGULAR PAYMENT DETAILS');
  drawRow('Payment Method', paymentData.paymentMethod.replace('_', ' ').toUpperCase());
  drawRow('Paid Amount (LKR)', formatCurrency(paymentData.paymentAmount));
  drawRow('Total Property Value (LKR)', formatCurrency(paymentData.propertyValue || 0));
  drawRow('Non-Refundable Amount (LKR)', formatCurrency(paymentData.nonRefundableFee || 0));
  drawRow('Balance Payable (LKR)', formatCurrency(paymentData.balancePayable || 0));
  drawRow('Next Due Date', paymentData.nextDueDate);
  y += 10;

  // ===== SALES DETAILS =====
  drawSectionTitle('ISSUED BY (SALESPERSON DETAILS)');
  drawRow('Issued By', paymentData.issuedBy || paymentData.salesPerson);
  drawRow('Salesperson ID', paymentData.salesPerson);
  drawRow('Location', paymentData.location || paymentData.siteName);
  y += 10;

  // ===== BANK DETAILS =====
  ctx.fillStyle = '#f8f9fa';
  ctx.fillRect(45, y, 784, 75);
  ctx.strokeRect(45, y, 784, 75);
  ctx.fillStyle = '#000';
  ctx.font = 'bold 10px Arial';
  ctx.textAlign = 'center';
  ctx.fillText('Digital Bank Account Details', 437, y + 15);
  ctx.font = '9px Arial';
  ctx.textAlign = 'left';
  ctx.fillText('Bank Account Number : 107000526044', 60, y + 32);
  ctx.fillText('Bank / Branch Name : DFCC Bank / Gampaha', 60, y + 48);
  ctx.fillText('Beneficiary Name : Sevenseas Real Estate (Pvt) Ltd', 60, y + 64);
  y += 85;

  // ===== ADDITIONAL NOTES =====
  if (paymentData.notes) {
    ctx.fillStyle = '#fffbeb';
    ctx.fillRect(45, y, 784, 50);
    ctx.strokeRect(45, y, 784, 50);
    ctx.fillStyle = '#000';
    ctx.font = 'bold 10px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('ADDITIONAL NOTES', 437, y + 14);
    ctx.font = '8.5px Arial';
    ctx.textAlign = 'left';
    const notesLines = paymentData.notes.match(/.{1,100}/g) || [];
    notesLines.forEach((line: string, index: number) => {
      ctx.fillText(line, 60, y + 32 + index * 12);
    });
    y += 60;
  }

  // ===== TERMS & CONDITIONS =====
  const terms = [
    'This receipt acknowledges the reservation payment for the above property.',
    'The reservation is valid for 14 days or until the above-mentioned date from the payment date.',
    'Failure to complete the full payment / down payment within this period may result in cancellation.',
    'All payments must be made to the official company bank account.',
    'Please keep this receipt for future reference.',
  ];

  ctx.fillStyle = '#fffbeb';
  ctx.fillRect(45, y, 784, 100);
  ctx.strokeRect(45, y, 784, 100);
  ctx.fillStyle = '#000';
  ctx.font = 'bold 10px Arial';
  ctx.textAlign = 'center';
  ctx.fillText('TERMS & CONDITIONS', 437, y + 14);
  ctx.textAlign = 'left';
  ctx.font = '8px Arial';
  terms.forEach((t, i) => {
    ctx.fillText(`${i + 1}. ${t}`, 60, y + 32 + i * 15);
  });
  y += 220;

  // ===== SIGNATURES =====
  ctx.strokeStyle = '#000';
  ctx.lineWidth = 1;
  ctx.textAlign = 'center';
  const boxWidth = 240;
  const gap = 30;
  const startX = 60;

// ===== SIGNATURE SECTION: ONLY COMPANY SEAL =====
const sealWidth = 230;
const sealX = (canvas.width - sealWidth) / 2; // center horizontally
ctx.strokeStyle = '#888';
ctx.lineWidth = 0.6;
ctx.strokeRect(sealX, y, sealWidth, 60);

ctx.font = '8.5px Arial';
ctx.textAlign = 'center';
ctx.fillStyle = '#000';
ctx.fillText('COMPANY SEAL', sealX + sealWidth / 2, y + 35);


  y += 90;

  // ===== FOOTER =====
  ctx.fillStyle = '#f8f9fa';
  ctx.fillRect(45, y, 784, 55);
  ctx.strokeRect(45, y, 784, 55);
  ctx.fillStyle = '#000';
  ctx.font = 'bold 10px Arial';
  ctx.textAlign = 'center';
  ctx.fillText('Issued by Sevenseas Residence (PVT) Ltd | www.sevenseasland.lk', 437, y + 15);
  ctx.font = '8px Arial';
  ctx.fillText('No. 387, Ground Floor, Athurugiriya Road, Hokandara, Malabe', 437, y + 30);
  ctx.fillText('Tel: +94 117 65 56 66 | Email: info@sevenseasland.lk', 437, y + 45);

  y += 65;
  ctx.font = '7px Arial';
  ctx.fillStyle = '#666';
  ctx.fillText(
    `Receipt ID: ${paymentData.receiptNumber} | Generated: ${formatDate(new Date())} ${formatTime(new Date())}`,
    437,
    y + 10
  );

  return canvas;
};


export const downloadRegularReceiptCanvas = async (
  paymentData: any,
  filename: string = 'regular-receipt'
) => {
  try {
    const logo = new Image();
    logo.crossOrigin = 'anonymous';
    logo.src = '/New-Logo.jpg';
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