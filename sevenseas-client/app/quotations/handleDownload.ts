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
  }
}

// Generate HTML for a single page
const generatePageHTML = (pageNumber: number, totalPages: number, data: any, isFirstPage: boolean) => {
  const formatCurrency = (amount: number) =>
    `LKR ${amount.toLocaleString('en-LK', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  const formatDate = (date: Date | string) =>
    new Date(date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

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

  if (isFirstPage) {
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
        <div class="section-header">Lot Details</div>
        <div class="column-box">
          <table>
            <thead>
              <tr>
                <th>Lot Number</th>
                <th>Size</th>
                <th>Type</th>
                <th>Price</th>
              </tr>
            </thead>
            <tbody>
              ${data.lots.map((l: any) => `
                <tr>
                  <td>Lot ${l.lotNumber || l.id || 'N/A'}</td>
                  <td>${l.size ? `${l.size} ${l.sizeUnit || 'sqft'}` : 'N/A'}</td>
                  <td>${l.type || 'N/A'}</td>
                  <td>${formatCurrency(l.listingPrice || l.amount || 0)}</td>
                </tr>
              `).join('')}
            </tbody>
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
          ${data.discount ? `
          <tr>
            <td>Discount Amount</td>
            <td>- ${formatCurrency(data.discount || 0)}</td>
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

      ${data.installments && data.installments.length > 0 ? `
      <div class="section">
        <div class="section-header">Payment Plan Details</div>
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
            <tbody>
              ${data.installments.map((inst: any, idx: number) => `
                <tr>
                  <td>${inst.type || 'Installment'}</td>
                  <td>Installment ${idx + 1}</td>
                  <td>${formatCurrency(inst.amount || 0)}</td>
                  <td>${inst.date ? formatDate(inst.date) : 'N/A'}</td>
                </tr>
              `).join('')}
            </tbody>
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
  } else {
    contentHTML = `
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
    padding-top: 4px;
    padding-bottom: 16px;
    padding-left: 12px;
    border-radius: 6px 6px 0 0;
    font-size: 12px;
    font-weight: 600;
    display: flex;
    align-items: center;
    line-height: 1.3;
    margin-bottom: 0;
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
    padding-top: 4px;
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
    padding-top: 4px;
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

  .terms-section {
    background: white;
    border: 1px solid #c0c0c0;
    border-radius: 8px;
    overflow: hidden;
    margin-bottom: 10px;
  }

  .terms-content {
    padding: 10px 12px;
  }

  .terms-list {
    list-style: decimal;
    padding-left: 18px;      /* use padding instead of margin for proper bullet alignment */
    margin: 0;               /* remove margin to prevent layout shifts */
    font-size: 8px;
    color: #333;
    line-height: 1.6;
    counter-reset: item;     /* ensures clean numbering */
  }
  
  .terms-list li {
    position: relative;
    padding-left: 4px;       /* small gap between number and text */
    margin-bottom: 4px;
    padding-top: 4px;
  }
  
  /* Optional: for pixel-perfect alignment and consistent spacing of numbers */
  .terms-list li::marker {
    font-weight: 600;
    font-size: 8px;
    color: #000;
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

    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
    })

    const a4Width = 210
    const a4Height = 297

    // Generate and add Page 1
    const container1 = document.createElement('div')
    container1.style.position = 'absolute'
    container1.style.left = '-9999px'
    container1.style.width = '210mm'
    container1.innerHTML = generatePageHTML(1, 2, data, true)
    document.body.appendChild(container1)

    await new Promise(resolve => setTimeout(resolve, 500))

    const canvas1 = await html2canvas(container1, {
      scale: 2,
      useCORS: true,
      backgroundColor: '#ffffff',
      logging: false,
    } as any)

    document.body.removeChild(container1)

    const imageData1 = canvas1.toDataURL('image/png', 0.95)
    pdf.addImage(imageData1, 'PNG', 0, 0, a4Width, a4Height)

    // Generate and add Page 2
    pdf.addPage()

    const container2 = document.createElement('div')
    container2.style.position = 'absolute'
    container2.style.left = '-9999px'
    container2.style.width = '210mm'
    container2.innerHTML = generatePageHTML(2, 2, data, false)
    document.body.appendChild(container2)

    await new Promise(resolve => setTimeout(resolve, 500))

    const canvas2 = await html2canvas(container2, {
      scale: 2,
      useCORS: true,
      backgroundColor: '#ffffff',
      logging: false,
    } as any)

    document.body.removeChild(container2)

    const imageData2 = canvas2.toDataURL('image/png', 0.95)
    pdf.addImage(imageData2, 'PNG', 0, 0, a4Width, a4Height)

    pdf.save(`quotation-${data.quotationNumber}.pdf`)

    toast.success('Quotation downloaded successfully')
  } catch (error) {
    console.error('Quotation download error', error)
    toast.error('Failed to download quotation')
  }
}