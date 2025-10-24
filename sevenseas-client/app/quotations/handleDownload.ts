import { format } from "date-fns"
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import toast from "react-hot-toast"

const logo = '/New-Logo.png';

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

// Generate HTML for quotation PDF
const generateQuotationHTML = (data: any) => {
  const formatCurrency = (amount: number) =>
    `LKR ${amount.toLocaleString('en-LK', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  const formatDate = (date: Date | string) =>
    new Date(date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

  return `
<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<style>
  @page { size: A4; margin: 0; }
  * { margin:0; padding:0; box-sizing:border-box; }
  body { font-family: Arial, sans-serif; background: #F9FAFB; line-height:1.4; color:#000; }
  .quotation-container { width: 210mm; min-height: 297mm; padding: 20mm; background: #fff; border-radius:12px; box-shadow:0 3px 8px rgba(0,0,0,0.1); }
  .header { display:flex; justify-content:space-between; align-items:center; margin-bottom:15px; }
  .company-logo { width:100px; height:70px; display:flex; justify-content:center; align-items:center; overflow:hidden; border:0.5px solid #000; flex-shrink:0; }
  .company-logo img { width:100%; height:100%; object-fit:contain; }
  .company-details { flex:1; padding-left:12px; }
  .company-name { font-size:16px; font-weight:bold; margin-bottom:4px; }
  .company-info { font-size:10px; color:#555; line-height:1.3; }
  .quotation-title-box { background:#D4AF37; text-align:center; padding:8px; margin:8px 0; border-radius:8px; }
  .quotation-title { font-size:14px; font-weight:bold; color:#000; letter-spacing:1px; }
  .section { margin-bottom:15px; }
  .section-title { font-size:11px; font-weight:bold; color:#000; border-bottom:2px solid #D4AF37; padding-bottom:3px; margin-bottom:6px; }
  .section-grid { display:grid; grid-template-columns: 1fr 1fr; gap:6px; font-size:10px; }
  .info-box { display:flex; justify-content:space-between; padding:6px; background:#F3F4F6; border-radius:6px; }
  .highlight { background:#D4AF37; color:#000; font-weight:bold; padding:6px; border-radius:6px; margin-top:6px; display:flex; justify-content:space-between; }
  .lots-list { margin:6px 0; }
  .lots-list ul { margin:0; padding-left:20px; }
  .lots-list li { margin-bottom:6px; font-size:10px; }
  .totals-table { width:100%; border-collapse:collapse; margin-top:8px; font-size:10px; }
  .totals-table th, .totals-table td { padding:8px; border:1px solid #ddd; text-align:left; }
  .totals-table th { background:#f3f3f3; font-weight:bold; }
  .notes-box { background:#F3F4F6; padding:8px; border-radius:8px; font-size:10px; margin-top:8px; }
  .footer { font-size:8px; color:#555; text-align:center; margin-top:12px; line-height:1.4; }
</style>
</head>
<body>
<div class="quotation-container">
  <div class="header">
    <div class="company-logo">
      <img src="${logo}" alt="Logo" onerror="this.style.display='none'" />
    </div>
    <div class="company-details">
      <div class="company-name">SEVENSEAS RESIDENCE (PVT) LTD</div>
      <div class="company-info">
        No. 387, Ground Floor, Athurugiriya Road, Hokandara, Malabe<br>
        Tel: +94 117 65 56 66 | Email: info@sevenseasland.lk<br>
        Web: www.sevenseasland.lk
      </div>
    </div>
  </div>

  <div class="quotation-title-box">
    <div class="quotation-title">QUOTATION</div>
  </div>

  <div class="section">
    <div class="section-title">Quotation Info</div>
    <div class="section-grid">
      <div class="info-box"><span>Quotation No</span><span>${data.quotationNumber}</span></div>
      <div class="info-box"><span>Issue Date</span><span>${formatDate(data.issueDate)}</span></div>
    </div>
  </div>

  <div class="section">
    <div class="section-title">Customer Details</div>
    <div class="section-grid">
      <div class="info-box"><span>Customer Name</span><span>${data.buyer.fullName || data.buyer.name || 'N/A'}</span></div>
      ${data.buyer.email ? `<div class="info-box"><span>Email</span><span>${data.buyer.email}</span></div>` : ''}
      ${data.buyer.mobile ? `<div class="info-box"><span>Mobile</span><span>${data.buyer.mobile}</span></div>` : ''}
    </div>
  </div>

  <div class="section">
    <div class="section-title">Property Details</div>
    <div class="section-grid">
      <div class="info-box"><span>Project Name</span><span>${typeof data.site === 'string' ? data.site : data.site.name || 'N/A'}</span></div>
      ${data.site.address ? `<div class="info-box"><span>Address</span><span>${data.site.address}</span></div>` : ''}
    </div>
  </div>

  <div class="section">
    <div class="section-title">Lot Details</div>
    <div class="lots-list">
      <ul>
        ${data.lots.map((l: any) => `<li>Lot ${l.lotNumber || l.id || 'N/A'} - ${formatCurrency(l.listingPrice || l.amount || 0)}</li>`).join('')}
      </ul>
    </div>
  </div>

  <div class="section">
    <div class="section-title">Payment Summary</div>
    <table class="totals-table">
      <tr><th>Total Payment</th><td>${formatCurrency(data.totalPayment || 0)}</td></tr>
      <tr><th>Down Payment</th><td>${formatCurrency(data.downPayment || 0)}</td></tr>
      <tr><th>Balance Payable</th><td>${formatCurrency((data.totalPayment || 0) - (data.downPayment || 0))}</td></tr>
    </table>
  </div>

  ${data.installments && data.installments.length > 0 ? `
  <div class="section">
    <div class="section-title">Installment Schedule</div>
    <div class="section-grid">
      ${data.installments.slice(0, 6).map((inst: any, idx: number) => `
        <div class="info-box"><span>Installment ${idx + 1}</span><span>${formatCurrency(inst.amount || 0)} ${inst.date ? `(${formatDate(inst.date)})` : ''}</span></div>
      `).join('')}
    </div>
  </div>
  ` : ''}

  ${data.notes ? `<div class="notes-box"><strong>Notes:</strong> ${data.notes}</div>` : ''}

  <div class="footer">
    <div>Prepared by: ${data.preparedBy || 'SevenSeas Residence'}</div>
    <div>Sevenseas Residence (PVT) Ltd • No. 387, Ground Floor, Athurugiriya Road, Hokandara, Malabe • Hotline: +94 117 65 56 66 • Email: info@sevenseasland.lk</div>
    <div>Quotation ID: ${data.quotationNumber} | Generated: ${formatDate(new Date())}</div>
  </div>
</div>
</body>
</html>
  `;
};

export const handleDownloadQuotation = async (agreement: any) => {
  try {
    const data = prepareQuotationData(agreement)

    // Create hidden container
    const container = document.createElement('div')
    container.style.position = 'absolute'
    container.style.left = '-9999px'
    container.style.width = '210mm'
    container.innerHTML = generateQuotationHTML(data)
    document.body.appendChild(container)

    // Wait for images and fonts to load
    await new Promise(resolve => setTimeout(resolve, 500))

    const canvas = await html2canvas(container, {
      scale: 2,
      useCORS: true,
      backgroundColor: '#ffffff',
      logging: false,
    } as any)

    document.body.removeChild(container)

    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
    })

    const a4Width = 210
    const heightMm = (canvas.height / canvas.width) * a4Width
    const imageData = canvas.toDataURL('image/png', 0.95)

    pdf.addImage(imageData, 'PNG', 0, 0, a4Width, heightMm)
    pdf.save(`quotation-${data.quotationNumber}.pdf`)

    toast.success('Quotation downloaded successfully')
  } catch (error) {
    console.error('Quotation download error', error)
    toast.error('Failed to download quotation')
  }
}