import { format } from "date-fns"
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import toast from "react-hot-toast"

const logo = '/New-Logo.png';
const backgroundImage = '/backgroundQA.png';

// Prepare a normalized quotation object with required fields for download
const prepareQuotationData = (agreement: any) => {
  const quotationNumber = agreement?.id || `Q-${Date.now().toString(36).toUpperCase()}`
  const issueDate = agreement?.createdAt ? new Date(agreement.createdAt) : new Date()
  const buyer = agreement?.buyerId || {}
  const site = agreement?.siteId || {}
  const lots = agreement?.lotIds || []
  const installments = agreement?.installments || []
  const totalPayment = agreement?.totalPayment || 0
  const downPayment = agreement?.downPayment || 0
  const preparedBy = typeof agreement.createdBy === 'string' ? agreement.createdBy : agreement.createdBy?.name || ''
  const averagePricePerPerch = agreement.averagePricePerPerch || 0;
  const discountAmount = agreement.discountAmount || 0;
  
  return {
    quotationNumber,
    issueDate,
    buyer,
    site,
    lots,
    installments,
    totalPayment,
    downPayment,
    preparedBy,
    notes: agreement?.notes || '',
    averagePricePerPerch,
    discountAmount,
    agreement,
  }
}

// Generate HTML for a single page
const generatePageHTML = (pageNumber: number, totalPages: number, data: any, pageType: 'first' | 'payment-plan' | 'last', paymentPlanRows?: string) => {
  const formatCurrency = (amount: number) => `LKR ${amount.toLocaleString('en-LK', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  const formatDate = (date: Date | string) => new Date(date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

  const totalPerches = data.lots.reduce((sum: number, lot: any) => {
    const perches = Number(lot.perches || lot.size || 0);
    return sum + perches;
  }, 0);

  const landValueRowsContent = `
    ${data.lots.map((lot: any) => {
      const perches = Number(lot.perches || lot.size || 0);
      const pricePerPerch = Number(lot.pricePerPerch || lot.listingPrice / (perches || 1) || 0);
      const landValue = perches * pricePerPerch;
      return `<tr>
        <td>${lot.lotNumber || 'N/A'}</td>
        <td>${perches.toFixed(1)}</td>
        <td>LKR ${pricePerPerch.toLocaleString("en-LK", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
        <td>LKR ${landValue.toLocaleString("en-LK", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
      </tr>`;
    }).join('')}
    ${data.discountAmount > 0 ? `
    <tr>
      <td>Discount (${data.agreement?.discountPercentage || 0}%)</td>
      <td></td><td></td>
      <td>- LKR ${data.discountAmount.toLocaleString("en-LK", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
    </tr>
    ` : ''}
    <tr class="total-row">
      <td>Total Lands Value</td>
      <td>${totalPerches.toFixed(1)}</td>
      <td>LKR ${data.averagePricePerPerch.toLocaleString("en-LK", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
      <td>LKR ${(totalPerches * data.averagePricePerPerch - data.discountAmount).toLocaleString("en-LK", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
    </tr>
  `;

  const headerHTML = `
    <div class="page-header">
      <img src="${logo}" alt="Sevenseas Logo" class="logo">
      
      <div class="quotation-header">
        <div class="quotation-number">#${data.quotationNumber}</div>
        <div class="quotation-date">${formatDate(data.issueDate)}</div>
        <div class="quotation-title">QUOTATION</div>
      </div>
      
      <div class="company-header">
        <div class="company-name">SEVENSEAS RESIDENCE (PVT) LTD</div>
        <div class="company-info">
          No. 387, Ground Floor, Athurugiriya Road,<br>
          Hokandara, Malabe<br>
          Tel: +94 117 65 56 66 | Email: info@sevenseasland.lk<br>
          Web: www.sevenseaslands.lk
        </div>
      </div>
    </div>
  `;

  const footerHTML = `
    <div class="footer">
      <div class="footer-content">
        <span>Sevenseas Residence (Pvt) Ltd</span>
        <span>•</span>
        <span>Hotline: +94 117 65 56 66</span>
        <span>•</span>
        <span>info@sevenseasland.lk</span>
      </div>
      <div class="footer-right">
        Page ${pageNumber} of ${totalPages}
      </div>
    </div>
  `;

  let contentHTML = '';

  if (pageType === 'first') {
    contentHTML = `
      <div class="divider"></div>

      <div class="two-column">
        <div class="column">
          <div class="section-header">Customer Details</div>
          <div class="column-content">
            <div class="field-label">Customer Name:</div>
            <div class="field-value">${data.buyer.fullName || data.buyer.name || 'N/A'}</div>
            ${data.buyer.address ? `
            <div class="field-label">Address:</div>
            <div class="field-value">${data.buyer.address}</div>
            ` : ''}
            ${data.buyer.nic ? `
            <div class="field-label">NIC/Passport:</div>
            <div class="field-value">${data.buyer.nic}</div>
            ` : ''}
            ${data.buyer.mobile ? `
            <div class="field-label">Contact Number:</div>
            <div class="field-value">${data.buyer.mobile}</div>
            ` : ''}
            ${data.buyer.email ? `
            <div class="field-label">Email Address:</div>
            <div class="field-value">${data.buyer.email}</div>
            ` : ''}
          </div>
        </div>

        <div class="column">
          <div class="section-header">Project Details</div>
          <div class="column-content">
            <div class="field-label">Project Name:</div>
            <div class="field-value">${typeof data.site === 'string' ? data.site : data.site.name || 'N/A'}</div>
            ${data.site.address ? `
            <div class="field-label">Address:</div>
            <div class="field-value">${data.site.address}</div>
            ` : ''}
            ${data.site.location ? `
            <div class="field-label">Location:</div>
            <div class="field-value">${data.site.location}</div>
            ` : ''}
          </div>
        </div>
      </div>

      ${data.lots && data.lots.length > 0 ? `
      <div class="section">
        <div class="section-header-table">Land Value Breakdown</div>
        <div class="column-box">
          <table>
            <thead>
              <tr>
                <th>Lot Number</th>
                <th>Perches</th>
                <th>Price per Perch</th>
                <th>Land Value</th>
              </tr>
            </thead>
            <tbody>${landValueRowsContent}</tbody>
          </table>
        </div>
      </div>
      ` : ''}

      <div class="payment-summary">
        <div class="section-header">Payment Summary</div>
        <table class="summary-table">
          <tr>
            <td>Total Land Value</td>
            <td>${formatCurrency(data.totalPayment || 0)}</td>
          </tr>
          ${data.discountAmount > 0 ? `
          <tr>
            <td>Discount Amount</td>
            <td>- ${formatCurrency(data.discountAmount || 0)}</td>
          </tr>
          ` : ''}
          <tr>
            <td>Grand Total</td>
            <td>${formatCurrency(data.totalPayment || 0)}</td>
          </tr>
          <tr>
            <td>Down Payment</td>
            <td>${formatCurrency(data.downPayment || 0)}</td>
          </tr>
          <tr>
            <td>Balance Payable</td>
            <td>${formatCurrency((data.totalPayment || 0) - (data.downPayment || 0))}</td>
          </tr>
        </table>
      </div>

      ${paymentPlanRows ? `
      <div class="section">
        <div class="section-header-table">Payment Plan Details</div>
        <div class="column-box">
          <table>
            <thead>
              <tr>
                <th>Type</th>
                <th>Installment #</th>
                <th>Amount</th>
                <th>Due Date</th>
              </tr>
            </thead>
            <tbody>${paymentPlanRows}</tbody>
          </table>
        </div>
      </div>
      ` : ''}

      ${data.notes ? `
      <div class="notes-box">
        <div class="notes-title">Notes:</div>
        <div>${data.notes}</div>
      </div>
      ` : ''}
    `;
  } else if (pageType === 'payment-plan') {
    contentHTML = `
      <div class="divider"></div>

      <div class="section">
        <div class="section-header-table">Payment Plan Details (Continued)</div>
        <div class="column-box">
          <table>
            <thead>
              <tr>
                <th>Type</th>
                <th>Installment #</th>
                <th>Amount</th>
                <th>Due Date</th>
              </tr>
            </thead>
            <tbody>${paymentPlanRows}</tbody>
          </table>
        </div>
      </div>
      <div class="divider"></div>

      <div class="bank-details">
        <div class="section-header">Bank Account Details</div>
        <div class="bank-content">
          <div class="bank-info">
            <strong>Bank Name:</strong> Commercial Bank of Ceylon PLC<br>
            <strong>Branch:</strong> Nugegoda<br>
            <strong>Account Name:</strong> Sevenseas Residence (Pvt) Ltd<br>
            <strong>Account Number:</strong> 1234567890<br><br>

            <em>Please use the quotation number as the payment reference when making bank transfers.</em>
          </div>
        </div>
      </div>

      <div class="signature-section">
        <div class="signature-box">
          <div class="signature-label">Prepared By</div>
          <div class="signature-line">${data.preparedBy || '_________________'}</div>
        </div>
        <div class="signature-box">
          <div class="signature-label">Customer Signature</div>
          <div class="signature-line">_________________</div>
        </div>
        <div class="signature-box">
          <div class="signature-label">Company Seal</div>
          <div class="signature-line">&nbsp;</div>
        </div>
      </div>
    `;
  }

  return `
<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<style>
  @page { size: A4; margin: 0; }
  * { margin:0; padding:0; box-sizing:border-box; }
  body { 
    font-family: 'Poppins', Arial, sans-serif; 
    background: white; 
    line-height: 1.4; 
    color: #000; 
  }
  
  .page {
    width: 210mm;
    height: 297mm;
    margin: 0 auto;
    background-image: url('${backgroundImage}');
    background-size: 102% 102%; 
    background-position: center;
    background-repeat: no-repeat;
    position: relative;
    padding: 20mm 10mm 60mm 10mm;
  }

  .page-header {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 150px;
    z-index: 5;
  }

  .logo {
    position: absolute;
    top: 10px;
    left: 70px;
    width: 120px;
  }

  .company-header {
    position: absolute;
    top: 100px;
    left: 70px;
    z-index: 10;
  }

  .company-name {
    font-size: 11px;
    font-weight: 700;
    color: #000;
  }

  .company-info {
    font-size: 7px;
    color: #333;
    line-height: 1.4;
  }

  .quotation-header {
    position: absolute;
    top: 105px;
    right: 70px;
    text-align: right;
    z-index: 10;
  }

  .quotation-number {
    font-size: 9px;
    color: #555;
  }

  .quotation-date {
    font-size: 12px;
    font-weight: 600;
    color: #444;
  }

  .quotation-title {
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

  .divider {
    width: 100%;
    height: 1px;
    background: #c0c0c0;
    margin: 8px 0;
  }

  .two-column {
    display: flex;
    gap: 10px;
    margin-bottom: 10px;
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

  .section {
    margin-bottom: 10px;
  }

  .section-header {
    background: #d4a843;
    color: white;
    padding-top: 6px;
    padding-bottom: 16px;
    padding-left: 12px;
    border-radius: 6px;
    font-size: 12px;
    font-weight: 600;
    display: flex;
    align-items: center;
    line-height: 1.3;
    margin-bottom: 0;
  }

  .section-header-table {
    color: black;
    padding-top: 6px;
    padding-bottom: 16px;
    padding-left: 12px;
    border: 1px solid #d4a843;
    border-radius: 6px 6px 6px 6px;
    font-size: 12px;
    font-weight: 600;
    line-height: 1.3;
    margin-bottom: 6px;
  }

  .column-content {
    padding: 8px 12px;
  }

  .field-label {
    font-size: 8px;
    color: #333;
    margin-bottom: 3px;
    font-weight: 400;
    line-height: 1.4;
  }

  .field-value {
    font-size: 9px;
    color: #000;
    font-weight: 700;
    margin-bottom: 6px;
    line-height: 1.4;
  }

  .column-box {
    background: white;
    border: 1px solid #c0c0c0;
    border-radius: 8px;
    overflow: hidden;
  }

  .payment-summary {
    background: white;
    border: 1px solid #c0c0c0;
    border-radius: 8px;
    overflow: hidden;
    margin-bottom: 10px;
  }

  table {
    width: 100%;
    border-collapse: collapse;
    background: white;
  }

  th {
    background: #d4a843;
    color: white;
    padding-top: 6px;
    padding-bottom: 16px;
    padding-left: 10px;
    font-size: 11px;
    font-weight: 600;
    text-align: left;
    border-bottom: 1px solid #c0c0c0;
    border-right: 1px solid #ffffff;
    line-height: 1.2;
  }

  th:last-child {
    border-right: none;
  }

  td {
    padding-top: 6px;
    padding-bottom: 12px;
    padding-left: 10px;
    padding-right: 10px;
    border-bottom: 1px solid #c0c0c0;
    border-right: 1px solid #e0e0e0;
    font-size: 10px;
    color: #333;
    font-weight: 400;
    vertical-align: middle;
    line-height: 1.2;
  }

  tr:last-child td {
    border-bottom: none;
  }

  td:last-child {
    border-right: none;
  }

  .total-row {
    font-weight: 700;
    background: #fff3cd;
  }

  .summary-table td:first-child {
    font-weight: 600;
    color: #000;
    width: 60%;
    border-right: 1px solid #c0c0c0;
  }

  .summary-table td:last-child {
    text-align: right;
    color: #000;
    font-weight: 400;
  }

  .notes-box {
    background: #f9fafb;
    border: 1px solid #c0c0c0;
    border-radius: 6px;
    padding: 8px;
    font-size: 8px;
    color: #333;
    line-height: 1.5;
    margin-bottom: 10px;
  }

  .notes-title {
    font-weight: 600;
    color: #000;
    margin-bottom: 4px;
    font-size: 9px;
  }

  .bank-details {
    background: white;
    border: 1px solid #c0c0c0;
    border-radius: 8px;
    overflow: hidden;
    margin-bottom: 20px;
  }

  .bank-content {
    padding: 10px 12px;
  }

  .bank-info {
    font-size: 8px;
    color: #333;
    line-height: 1.6;
  }

  .bank-info strong {
    color: #000;
    font-weight: 600;
  }

  .signature-section {
    display: flex;
    gap: 10px;
    margin-top: 25px;
    margin-bottom: 20px;
  }

  .signature-box {
    flex: 1;
    border: 1.5px dashed #999;
    padding: 20px 10px;
    border-radius: 4px;
    text-align: center;
    font-size: 8px;
    color: #999;
    font-style: italic;
    background: white;
    min-height: 80px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }

  .signature-label {
    font-weight: 600;
    margin-bottom: 10px;
  }

  .signature-line {
    border-top: 1px solid #666;
    margin: 0 10px;
    padding-top: 5px;
    font-size: 7px;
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
    z-index: 1000;
    background: transparent;
  }

  .footer-content {
    display: flex;
    gap: 8px;
    color: white;
    font-size: 7.5px;
  }

  .footer-right {
    padding: 8px 10px;
    font-size: 7px;
    color: white;
  }
</style>
</head>
<body>
<div class="page">
  ${headerHTML}
  <div class="content-area">
    ${contentHTML}
  </div>
  ${footerHTML}
</div>
</body>
</html>
  `;
};

export const handleDownloadQuotation = async (agreement: any) => {
  try {
    const data = prepareQuotationData(agreement)
    const formatCurrency = (amount: number) => `LKR ${amount.toLocaleString('en-LK', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    const formatDate = (date: Date | string) => new Date(date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

    // Calculate Land Value Breakdown rows
    const lotRows = data.lots.length;
    const discountRow = data.discountAmount > 0 ? 1 : 0;
    const totalRow = 1; // Always has a total row
    const landValueRowCount = lotRows + discountRow + totalRow;

    // Generate payment plan rows
    const allPaymentPlanRows = data.installments.map((inst: any, idx: number) => `
      <tr>
        <td>${inst.type || 'Installment'}</td>
        <td>Installment ${idx + 1}</td>
        <td>${formatCurrency(inst.amount || 0)}</td>
        <td>${inst.date ? formatDate(inst.date) : 'N/A'}</td>
      </tr>
    `).join('');

    const installmentCount = data.installments.length;
    
    // Calculate if we need page break based on combined rows
    const totalRowsOnFirstPage = landValueRowCount + installmentCount;
    const needsPageBreak = totalRowsOnFirstPage > 11;

    let pages: Array<{type: 'first' | 'payment-plan' | 'last', paymentPlanRows?: string}> = [];

    if (!needsPageBreak) {
      // All fits on first page
      pages = [
        { type: 'first', paymentPlanRows: allPaymentPlanRows }
      ];
    } else {
      // Calculate how many installment rows can fit on first page
      const availableRowsForInstallments = 11 - landValueRowCount;
      const firstPageInstallmentCount = Math.max(0, availableRowsForInstallments);

      const firstPageRows = data.installments.slice(0, firstPageInstallmentCount).map((inst: any, idx: number) => `
        <tr>
          <td>${inst.type || 'Installment'}</td>
          <td>Installment ${idx + 1}</td>
          <td>${formatCurrency(inst.amount || 0)}</td>
          <td>${inst.date ? formatDate(inst.date) : 'N/A'}</td>
        </tr>
      `).join('');

      const remainingRows = data.installments.slice(firstPageInstallmentCount).map((inst: any, idx: number) => `
        <tr>
          <td>${inst.type || 'Installment'}</td>
          <td>Installment ${idx + firstPageInstallmentCount + 1}</td>
          <td>${formatCurrency(inst.amount || 0)}</td>
          <td>${inst.date ? formatDate(inst.date) : 'N/A'}</td>
        </tr>
      `).join('');

      pages = [
        { type: 'first', paymentPlanRows: firstPageRows },
        { type: 'payment-plan', paymentPlanRows: remainingRows }
      ];
    }

    const totalPages = pages.length;

    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
    })

    const a4Width = 210
    const a4Height = 297

    for (let i = 0; i < pages.length; i++) {
      if (i > 0) pdf.addPage();

      const page = pages[i];
      const container = document.createElement('div')
      container.style.position = 'absolute'
      container.style.left = '-9999px'
      container.style.width = '210mm'
      container.innerHTML = generatePageHTML(i + 1, totalPages, data, page.type, page.paymentPlanRows)
      document.body.appendChild(container)

      await new Promise(resolve => setTimeout(resolve, 500))

      const canvas = await html2canvas(container, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
        logging: false,
      } as any)

      document.body.removeChild(container)

      const imageData = canvas.toDataURL('image/png', 0.95)
      pdf.addImage(imageData, 'PNG', 0, 0, a4Width, a4Height)
    }

    pdf.save(`quotation-${data.quotationNumber}.pdf`)

    toast.success('Quotation downloaded successfully')
  } catch (error) {
    console.error('Quotation download error', error)
    toast.error('Failed to download quotation')
  }
}