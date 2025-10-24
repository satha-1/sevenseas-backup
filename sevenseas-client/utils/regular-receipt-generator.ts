import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

// Constants
const logo = '/New-Logo.png';
const backgroundImage = '/background.png';

// Receipt types
type ReceiptType = 'FULL PAYMENT RECEIPT' | 'INSTALLMENT PAYMENT RECEIPT' | 'RESERVATION RECEIPT';

export interface PaymentData {
  receiptTitle?: ReceiptType;
  receiptNumber: string;
  issueDate: string | Date;
  siteName: string;
  lotNumbers: string[];
  landExtent?: number;
  planNo?: string;
  buyerName: string;
  buyerAddress?: string;
  buyerNIC?: string;
  paymentMethod?: 'cheque' | 'cash' | 'online_transfer' | 'cash_deposit';
  totalContractValue?: number;
  paymentAmount?: number;
  balancePayable?: number;
  reservationValidTill?: string | Date;
  nextDueDate?: string | Date;
  preparedBy?: string;
  notes?: string;
  totalReceived?: number;
  outstanding?: number;
  eligibilityStatus?: 'Eligible' | 'Pending';
  dueAmount?: number;
  amountPaid?: number;
  arrears?: number;
  reference?: string;
  installmentNumber?: number;
  mobile?: string;
  propertyTotalValue?: number;
  totalDiscountAmount?: number;
  agreementId?: string;
}

const formatCurrency = (amount?: number | null): string =>
  `${Number(amount || 0).toLocaleString('en-LK', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const formatDate = (d?: Date | string | null): string =>
  d ? new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : 'N/A';

const formatTime = (d?: Date | string | null): string =>
  d ? new Date(d).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: true }) : '';

const validatePaymentData = (data: PaymentData, receiptTitle: ReceiptType): string[] => {
  const errors: string[] = [];
  const requiredFields: (keyof PaymentData)[] = ['buyerName', 'siteName', 'lotNumbers', 'receiptNumber', 'issueDate'];

  if (receiptTitle === 'RESERVATION RECEIPT') {
    requiredFields.push('paymentAmount', 'totalContractValue', 'reservationValidTill', 'buyerAddress', 'buyerNIC', 'paymentMethod');
    if (data.paymentMethod === 'cheque' && !data.reference) {
      errors.push('Reference number is required for cheque payments');
    }
  } else if (receiptTitle === 'FULL PAYMENT RECEIPT') {
    requiredFields.push('totalContractValue', 'totalReceived', 'outstanding', 'eligibilityStatus');
    if (data.outstanding && data.outstanding > 0) {
      errors.push('Outstanding must be 0 for Final Payment Receipt');
    }
  } else if (receiptTitle === 'INSTALLMENT PAYMENT RECEIPT') {
    requiredFields.push('dueAmount', 'amountPaid', 'installmentNumber');
  }

  requiredFields.forEach((field) => {
    if (data[field] === undefined || data[field] === null) {
      errors.push(`${field} is required`);
    }
  });

  if (data.buyerNIC && !/^\d{9}[vVxX]|\d{12}$/.test(data.buyerNIC)) {
    errors.push('Invalid NIC/Passport format');
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const issueDate = new Date(data.issueDate);
  issueDate.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);
  if (issueDate > tomorrow) {
    errors.push('Issue date cannot be more than one day in the future');
  }

  return errors;
};

const generateReceiptHTML = (paymentData: PaymentData): string => {
  const receiptTitle: ReceiptType = paymentData.receiptTitle || 'FULL PAYMENT RECEIPT';
  
  const receiptLabelMap: Record<ReceiptType, string> = {
    'FULL PAYMENT RECEIPT': 'Final Payment Receipt',
    'INSTALLMENT PAYMENT RECEIPT': 'Installment Payment Receipt',
    'RESERVATION RECEIPT': 'Reservation Payment Receipt',
  };
  const receiptLabel = receiptLabelMap[receiptTitle];

  let paymentRows = '';
  
  if (receiptTitle === 'FULL PAYMENT RECEIPT') {
    paymentRows = `
    <tr>
        <td>Sales Agreement No</td>
        <td>${paymentData.agreementId || 'N/A'}</td>
      </tr>
      <tr>
        <td>Installment No</td>
        <td>${paymentData.installmentNumber || 'N/A'}</td>
      </tr>
      <tr>
        <td>Total Amount</td>
        <td>${formatCurrency(paymentData.totalContractValue)}</td>
      </tr>
      <tr>
        <td>Total Amount Paid</td>
        <td>${formatCurrency(paymentData.totalReceived)}</td>
      </tr>
      <tr>
        <td>Paid Amount</td>
        <td>${formatCurrency(paymentData.amountPaid)}</td>
      </tr>
      <tr>
        <td>Outstanding</td>
        <td>${formatCurrency(paymentData.outstanding)}</td>
      </tr>
      <tr>
      <td><strong>Fully Paid</strong></td>
      </tr>
    `;
  } else if (receiptTitle === 'RESERVATION RECEIPT') {
    paymentRows = `
      ${paymentData.reference ? `
      <tr>
        <td>Cheque No</td>
        <td>${paymentData.reference}</td>
      </tr>` : ''}
      <tr>
        <td>Total Property Value (LKR)</td>
        <td>${formatCurrency(paymentData.propertyTotalValue)}</td>
      </tr>
      <tr>
        <td>Total Discount (LKR)</td>
        <td>${formatCurrency(paymentData.totalDiscountAmount)}</td>
      </tr>
      <tr>
        <td>Grand Total (LKR)</td>
        <td>${formatCurrency(paymentData.totalContractValue)}</td>
      </tr>
      <tr>
        <td>Advance Received (Non-Refundable):</td>
        <td>${formatCurrency(paymentData.paymentAmount)}</td>
      </tr>
      <tr>
        <td>Balance Payable (LKR):</td>
        <td>${formatCurrency(paymentData.balancePayable)}</td>
      </tr>
    `;
  } else if (receiptTitle === 'INSTALLMENT PAYMENT RECEIPT') {
    paymentRows = `
    <tr>
        <td>Sales Agreement No</td>
        <td>${paymentData.agreementId || 'N/A'}</td>
      </tr>
      <tr>
        <td>Installment No</td>
        <td>${paymentData.installmentNumber || 'N/A'}</td>
      </tr>
      <tr>
        <td>Total Amount</td>
        <td>${formatCurrency(paymentData.totalContractValue)}</td>
      </tr>
      <tr>
        <td>Total Amount Paid</td>
        <td>${formatCurrency(paymentData.totalReceived)}</td>
      </tr>
      <tr>
        <td>Paid Amount</td>
        <td>${formatCurrency(paymentData.amountPaid)}</td>
      </tr>
      <tr>
        <td>Balanced Amount</td>
        <td>${formatCurrency(paymentData.balancePayable)}</td>
      </tr>
      <tr>
        <td>Due/Overpaid</td>
        <td>${formatCurrency(paymentData.arrears)}</td>
      </tr>
    `;
  }

  const paymentMethodSection = (receiptTitle === 'RESERVATION RECEIPT' || receiptTitle === 'INSTALLMENT PAYMENT RECEIPT') && paymentData.paymentMethod ? `
    <div class="payment-method">
      Payment Method : <strong>${paymentData.paymentMethod.replace('_', ' ').toUpperCase()}</strong>
    </div>
  ` : '';

  const datesSection = `
    <div class="dates-section">
      ${paymentData.reservationValidTill ? `<div>Reservation Valid Till: <strong>${formatDate(paymentData.reservationValidTill)}</strong></div>` : ''}
      ${paymentData.nextDueDate ? `<div>Next Due Date: <strong>${formatDate(paymentData.nextDueDate)}</strong></div>` : ''}
    </div>
  `;

  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Reservation Payment Receipt</title>
      <style>
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }

        body {
          font-family: 'Poppins', 'Arial', sans-serif;
          background: white;
          padding: 0;
          margin: 0;
        }

        .page {
          width: 148mm;
          height: 210mm;
          margin: 0 auto;
          background-image: url('${backgroundImage}');
          background-size: cover;
          background-position: center;
          position: relative;
          overflow: hidden;
        }

        .header {
          width: 100%;
          height: 80px;
          position: relative;
        }

        .logo {
          position: absolute;
          top: 20px;
          left: 30px;
          width: 120px;
        }

        .company-header {
          position: absolute;
          top: 105px;
          left: 30px;
          z-index: 10;
        }

        .company-name {
          font-size: 11px;
          font-weight: 700;
          color: #000;
        }

        .company-address {
          font-size: 7px;
          color: #333;
          line-height: 1.4;
        }

        .receipt-header {
          position: absolute;
          top: 105px;
          right: 30px;
          text-align: right;
          z-index: 10;
        }

        .receipt-number {
          font-size: 9px;
          color: #555;
        }

        .receipt-date {
          font-size: 12px;
          font-weight: 600;
          color: #444;
        }

        .receipt-title {
          font-size: 15px;
          font-weight: 800;
          color: #000;
        }

        .content-area {
          position: relative;
          margin-top: 100px;
          padding: 0 30px;
          z-index: 10;
        }

        .two-column {
          display: flex;
          gap: 10px;
          margin-bottom: 15px;
        }

        .column {
          flex: 1;
          background: white;
          border: 1px solid #c0c0c0;
          border-radius: 8px;
          padding: 0;
          position: relative;
          overflow: hidden;
        }

        .section-header {
          background: linear-gradient(135deg, #d4a843 0%, #f4d56d 100%);
          color: white;
          padding: 6px 12px;
          border-radius: 6px 6px 0 0;
          font-size: 12px;
          font-weight: 600;
          margin-bottom: 0;
          display: flex;
          align-items: center;
        }
        
        .column-content {
          padding: 10px 12px;
        }

        .field-label {
          font-size: 8px;
          color: #333;
          margin-bottom: 2px;
          font-weight: 400;
        }

        .field-value {
          font-size: 10px;
          color: #000;
          font-weight: 700;
          margin-bottom: 10px;
          line-height: 1.3;
        }

        .payment-section {
          background: linear-gradient(135deg, #d4a843 0%, #f4d56d 100%);
          color: white;
          padding: 8px 16px;
          border-radius: 12px 12px 0 0;
          font-size: 13px;
          font-weight: 700;
          margin-bottom: 0;
          display: flex;
          align-items: center;
        }

        .payment-table-wrapper {
          border: 1px solid #d0d0d0;
          border-radius: 12px;
          overflow: hidden;
          margin-bottom: 15px;
        }

        .payment-table {
          width: 100%;
          border-collapse: collapse;
          background: transparent;
          margin: 0;
        }

        .payment-table td {
          padding: 8px 8px;
          border-bottom: 1px solid #d0d0d0;
          font-size: 10px;
          background: transparent;
        }

        .payment-table tr:last-child td {
          border-bottom: none;
        }

        .payment-table td:first-child {
          color: #555;
          font-weight: 400;
          width: 60%;
          border-right: 1px solid #d0d0d0;
        }

        .payment-table td:last-child {
          text-align: right;
          color: #000;
          font-weight: 700;
          border-right: none;
        }

        .payment-method {
          background: #e8e8e8;
          padding: 10px 16px;
          text-align: center;
          margin: 15px 0;
          border-radius: 0;
          font-size: 10px;
          font-weight: 400;
        }

        .payment-method strong {
          color: #000;
          font-weight: 700;
        }

        .dates-section {
          text-align: center;
          margin: 15px 0;
          font-size: 10px;
          line-height: 1.8;
          font-weight: 400;
        }

        .dates-section strong {
          color: #000;
          font-weight: 700;
        }

        .divider {
          width: 100%;
          height: 1px;
          background: #c0c0c0;
          margin: 15px 0;
        }

        .notes {
          font-size: 7.5px;
          line-height: 1;
          color: #444;
          text-align: center;
          padding: 0 8px;
          margin-bottom: 20px;
          font-weight: 400;
        }

        .footer {
          position: absolute;
          bottom: 0;
          left: 0;
          right: 0;
          width: 100%;
          height: 50px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 0 30px;
          z-index: 10;
        }

        .footer-content {
          display: flex;
          gap: 8px;
          color: white;
          font-size: 7.5px;
        }

        .footer-right {
          background: rgba(255,255,255,0.2);
          top: 10px;
          padding: 8px 10px;
          border-radius: 12px;
          font-size: 7px;
          color: white;
        }

        @media print {
          body {
            background: white;
          }
          .page {
            margin: 0;
          }
        }
      </style>
    </head>
    <body>
      <div class="page">
        <div class="header">
          <img src="${logo}" alt="Sevenseas Logo" class="logo">
          
          <div class="receipt-header">
            <div class="receipt-number">#${paymentData.receiptNumber}</div>
            <div class="receipt-date">${formatDate(paymentData.issueDate)}</div>
            <div class="receipt-title">${receiptLabel}</div>
          </div>
        </div>

        <div class="company-header">
          <div class="company-name">SEVENSEAS RESIDENCE (PVT) LTD</div>
          <div class="company-address">
            No. 387, Ground Floor, Athurugiriya Road,<br>
            Hokandara, Malabe<br>
            Tel: +94 117 65 56 66 | Email: info@sevenseasland.lk<br>
            Web: www.sevenseasland.lk
          </div>
        </div>

        <div class="content-area">
          <div class="two-column">
            <div class="column">
              <div class="section-header">Project Details</div>
              <div class="column-content">
                <div class="field-label">Project Name:</div>
                <div class="field-value">${paymentData.siteName}</div>
                <div class="field-label">Lot No:</div>
                <div class="field-value">${paymentData.lotNumbers.join(', ')}</div>
                ${paymentData.landExtent ? `
                <div class="field-label">Land Extent (Perches):</div>
                <div class="field-value">${paymentData.landExtent.toFixed(2)}</div>
                ` : ''}
                ${paymentData.planNo ? `
                <div class="field-label">Plan No:</div>
                <div class="field-value">${paymentData.planNo}</div>
                ` : ''}
              </div>
            </div>

            <div class="column">
              <div class="section-header">Customer Details</div>
              <div class="column-content">
                <div class="field-label">Customer Name:</div>
                <div class="field-value">${paymentData.buyerName}</div>
                <div class="field-label">Address:</div>
                <div class="field-value">${paymentData.buyerAddress}</div>
                <div class="field-label">NIC/Passport:</div>
                <div class="field-value">${paymentData.buyerNIC}</div>
                <div class="field-label">Contact No:</div>
                <div class="field-value">${paymentData.mobile}</div>
              </div>
            </div>
          </div>

          <div class="payment-table-wrapper">
            <div class="payment-section">Payment Details</div>
            <table class="payment-table">
              ${paymentRows}
            </table>
          </div>

          ${paymentMethodSection}
          ${datesSection}

          <div class="divider"></div>

          <div class="notes">
            This receipt acknowledges the reservation payment for the above property.<br>
            The reservation is valid for 14 days or the date mentioned under "Reservation Valid Till."<br>
            Failure to complete the full payment within this period may result in cancellation.<br>
            All payments must be made to the official company bank account.<br>
            Please keep this receipt for future reference.
          </div>
        </div>

        <div class="footer">
          <div class="footer-content">
            <span>Sevenseas Residence (Pvt) Ltd</span>
            <span>•</span>
            <span>Hotline: +94 XX XXX XXXX</span>
            <span>•</span>
            <span>info@sevenseas.lk</span>
          </div>
          <div class="footer-right">
            Page 1 of 1
          </div>
        </div>
      </div>
    </body>
    </html>
  `;
};

export const generateUnifiedReceiptCanvas = async (paymentData: PaymentData): Promise<HTMLCanvasElement> => {
  const receiptTitle: ReceiptType = paymentData.receiptTitle || 'FULL PAYMENT RECEIPT';
  const errors = validatePaymentData(paymentData, receiptTitle);
  if (errors.length > 0) {
    throw new Error(`Validation failed: ${errors.join(', ')}`);
  }

  const container = document.createElement('div');
  container.innerHTML = generateReceiptHTML(paymentData);
  container.style.position = 'absolute';
  container.style.top = '0';
  container.style.left = '0';
  container.style.width = '148mm';
  container.style.height = '210mm';
  container.style.opacity = '0';
  container.style.pointerEvents = 'none';
  document.body.appendChild(container);

  try {
    const receiptElement = container.querySelector('.page') as HTMLElement;
    const canvas = await html2canvas(receiptElement, {
      useCORS: true,
      logging: true,
      allowTaint: true,
      scale: 2,
    } as any);    
    return canvas;
  } finally {
    document.body.removeChild(container);
  }
};

const saveCanvasAsA5Pdf = (canvas: HTMLCanvasElement, filename = 'receipt', format: 'a5' | 'a4' = 'a5'): void => {
  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format });

  const paperSizes: Record<string, { width: number; height: number }> = {
    a5: { width: 148, height: 210 },
    a4: { width: 210, height: 297 },
  };
  const { width: pageWidthMm, height: pageHeightMm } = paperSizes[format];

  const imageData = canvas.toDataURL('image/png', 1.0);

  const marginMm = 0;
  const maxWidth = pageWidthMm - 2 * marginMm;
  const maxHeight = pageHeightMm - 2 * marginMm;

  const imgWidth = maxWidth;
  const imgHeight = (canvas.height / canvas.width) * imgWidth;

  const scale = imgHeight > maxHeight ? maxHeight / imgHeight : 1;
  const finalWidth = imgWidth * scale;
  const finalHeight = imgHeight * scale;

  const xOffset = (pageWidthMm - finalWidth) / 2;
  const yOffset = (pageHeightMm - finalHeight) / 2;

  pdf.addImage(imageData, 'PNG', xOffset, yOffset, finalWidth, finalHeight);
  pdf.save(`${filename}.pdf`);
};

export const downloadRegularReceiptCanvas = async (paymentData: PaymentData, filenamePrefix = 'receipt'): Promise<void> => {
  if (!paymentData.receiptTitle) paymentData.receiptTitle = 'FULL PAYMENT RECEIPT';
  const canvas = await generateUnifiedReceiptCanvas(paymentData);
  saveCanvasAsA5Pdf(canvas, filenamePrefix, 'a5');
};

export const downloadInstallmentReceiptCanvas = async (paymentData: PaymentData, filenamePrefix = 'receipt'): Promise<void> => {
  if (!paymentData.receiptTitle) paymentData.receiptTitle = 'INSTALLMENT PAYMENT RECEIPT';
  const canvas = await generateUnifiedReceiptCanvas(paymentData);
  saveCanvasAsA5Pdf(canvas, filenamePrefix, 'a5');
};

export const downloadReceiptAsImageCanvas = async (paymentData: PaymentData, filenamePrefix = 'receipt'): Promise<void> => {
  if (!paymentData.receiptTitle) paymentData.receiptTitle = 'RESERVATION RECEIPT';
  const canvas = await generateUnifiedReceiptCanvas(paymentData);
  saveCanvasAsA5Pdf(canvas, filenamePrefix, 'a5');
};