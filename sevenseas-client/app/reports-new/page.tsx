"use client"

import React, { useState } from 'react'
import { LandDevelopmentForm } from '@/components/reports/land-development-form'
import { LandDevelopmentResultsDisplay } from '@/components/reports/land-development-results'
import {
  useLandDevelopmentCalculations,
  type LandDevelopmentInputs
} from '@/hooks/use-land-development-calculations'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { SiteList } from '@/components/reports/feasibility/site-list'
import { SiteAnalysisPlaceholder } from '@/components/reports/feasibility/site-analysis-placeholder'
import { SiteAnalysis } from '@/components/reports/feasibility/site-analysis'
import { useSites } from '@/hooks/use-sites'
import { RoleGuard } from '@/components/role-guard'

const reportTemplate = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Sevenseas Real Estate - Feasibility Report</title>
  <style>
    @page {
      size: A4;
      margin: 0;
    }

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }

    body {
      font-family: 'Arial', sans-serif;
      color: #000;
      background-color: #f5f5f5;
      line-height: 1.3;
    }

    .page-container {
      width: 210mm;
      height: 297mm;
      margin: 0 auto;
      background: white;
      padding: 10mm 12mm;
      box-shadow: 0 0 10px rgba(0,0,0,0.1);
      display: flex;
      flex-direction: column;
      border: 2px solid #000;
    }

    /* Header */
    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 8px 10px;
      border: 2px solid #000;
      margin-bottom: 8px;
      background-color: #fff;
    }
    
    .logo {
      height: 45px;
      object-fit: contain;
    }

    /* Title Section */
    .title {
      background-color: #fff;
      border: 2px solid #000;
      color: #000;
      text-align: center;
      font-weight: bold;
      font-size: 13px;
      padding: 8px 10px;
      margin-bottom: 6px;
      text-transform: uppercase;
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 32px;
    }

    .subtitle {
      background-color: #4a7c59;
      color: #fff;
      text-align: center;
      font-weight: bold;
      font-size: 11px;
      padding: 6px 10px;
      margin-bottom: 8px;
      border: 1px solid #000;
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 28px;
    }

    /* Section Headers */
    .section-title {
      background-color: #b8d4a8;
      color: #000;
      font-weight: bold;
      font-size: 10px;
      padding: 5px 8px;
      margin-top: 6px;
      margin-bottom: 4px;
      text-transform: uppercase;
      border: 1px solid #000;
      text-align: center;
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 24px;
    }

    /* Tables */
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 9px;
      margin-bottom: 6px;
      background-color: #ffffff;
      border: 2px solid #000;
    }

    table th, table td {
      border: 1px solid #000;
    }

    th {
      background-color: #e8f5e8;
      text-align: center;
      font-weight: bold;
      padding: 4px 5px;
      color: #000;
      font-size: 9px;
      vertical-align: middle;
    }

    td {
      padding: 5px 6px;
      vertical-align: middle;
    }

    td:first-child {
      width: 55%;
      font-weight: 500;
    }

    td strong {
      font-weight: bold;
    }

    .num {
      text-align: right;
      font-family: 'Courier New', monospace;
      font-weight: normal;
    }

    .category-row {
      background-color: #b8d4a8;
      font-weight: bold;
      font-size: 8.5px;
      text-transform: uppercase;
      text-align: center;
    }

    .category-row td {
      padding: 3px 5px;
    }

    .subtotal-row {
      background-color: #d4e8c8;
      font-weight: bold;
    }

    .subtotal-row td {
      padding: 4px 5px;
    }

    /* Date Section */
    .date-section {
      text-align: right;
      font-size: 9px;
      margin: 6px 0;
      font-weight: bold;
      padding-right: 5px;
    }

    /* Footer */
    .footer-wrapper {
      margin-top: auto;
      padding-top: 6px;
    }

    .footer {
      background-color: #4a7c59;
      color: #ffffff;
      padding: 6px;
      text-align: center;
      font-size: 8.5px;
      line-height: 1.4;
      border: 2px solid #000;
    }

    .footer a {
      color: #ffffff;
      text-decoration: none;
    }

    .disclaimer {
      text-align: center;
      font-size: 7.5px;
      color: #666;
      margin: 4px 0 0 0;
      padding: 2px;
      font-style: italic;
      border: 1px solid #ccc;
    }

    /* Two column layout for project details */
    .details-row {
      display: flex;
      gap: 8px;
      margin-bottom: 6px;
    }

    .details-col {
      flex: 1;
    }

    .details-col table {
      height: 100%;
    }

    /* Print Styles */
    @media print {
      body {
        margin: 0;
        padding: 0;
        background-color: #ffffff;
      }
      
      .page-container {
        width: 210mm;
        height: 297mm;
        margin: 0;
        box-shadow: none;
        page-break-after: always;
      }
    }
  </style>
</head>
<body>
  <div class="page-container">

    <!-- Header -->
    <div class="header">
      <img class="logo" src="data:image/png;base64,LOGO_BASE64" alt="Seven Seas Residence Logo" />
      <img class="logo" src="data:image/png;base64,LOGO_BASE64_RIGHT" alt="Seven Seas Real Estate Logo" />
    </div>

    <!-- Title -->
    <div class="title">
      Feasibility Report
    </div>

    <div class="subtitle">
      Project: {{ProjectName}} – Feasibility Analysis
    </div>

    <!-- Project Details -->
    <div class="section-title">Project Details</div>
    <table>
      <tr><td><strong>Project Name</strong></td><td>{{ProjectName}}</td></tr>
      <tr><td><strong>Location</strong></td><td>{{ProjectLocation}}</td></tr>
      <tr><td><strong>Category</strong></td><td>{{ProjectCategory}}</td></tr>
      <tr><td><strong>Total Land Extent</strong></td><td>{{TotalLandExtent}} perch</td></tr>
      <tr><td><strong>Non Salable Area</strong></td><td>{{NonSalableArea}} perch</td></tr>
      <tr><td><strong>Common Reserve Area</strong></td><td>{{CommonReserveArea}} perch</td></tr>
      <tr><td><strong>Salable Area</strong></td><td>{{SalableArea}} perch</td></tr>
    </table>

    <!-- Cost Breakdown -->
    <div class="section-title">Feasibility Cost Breakdown</div>
    <table>
      <thead>
        <tr>
          <th>Category / Item</th>
          <th style="width: 25%;">Amount (LKR)</th>
          <th style="width: 15%;">% of Total</th>
        </tr>
      </thead>
      <tbody>
        <tr class="category-row"><td colspan="3">COST OF PURCHASE</td></tr>
        <tr><td>Cost of Purchase</td><td class="num">{{CostOfPurchase}}</td><td class="num">{{CostOfPurchasePercentage}}%</td></tr>

        <tr class="category-row"><td colspan="3">DEVELOPMENT COST</td></tr>
        <tr><td>Development Cost</td><td class="num">{{DevelopmentCost}}</td><td class="num">{{DevelopmentCostPercentage}}%</td></tr>

        <tr class="category-row"><td colspan="3">APPROVAL & SURVEY</td></tr>
        <tr><td>Approval and Survey Cost</td><td class="num">{{ApprovalSurveyCost}}</td><td class="num">{{ApprovalSurveyCostPercentage}}%</td></tr>

        <tr class="category-row"><td colspan="3">UTILITIES</td></tr>
        <tr><td>Utilities Cost</td><td class="num">{{UtilitiesCost}}</td><td class="num">{{UtilitiesCostPercentage}}%</td></tr>

        <tr class="category-row"><td colspan="3">TRAVELLING</td></tr>
        <tr><td>Travelling Cost</td><td class="num">{{TravellingCost}}</td><td class="num">{{TravellingCostPercentage}}%</td></tr>

        <tr class="category-row"><td colspan="3">SALES & ADVERTISING</td></tr>
        <tr><td>Sales & Advertising Cost</td><td class="num">{{SalesAdvertisingCost}}</td><td class="num">{{SalesAdvertisingCostPercentage}}%</td></tr>

        <tr class="category-row"><td colspan="3">ADMIN & OPERATIONAL</td></tr>
        <tr><td>Admin Cost</td><td class="num">{{AdminCost}}</td><td class="num">{{AdminCostPercentage}}%</td></tr>

        <tr class="category-row"><td colspan="3">GOVERNMENT TAX & LEVY</td></tr>
        <tr><td>Government Tax & Levy</td><td class="num">{{GovernmentTaxLevy}}</td><td class="num">{{GovernmentTaxLevyPercentage}}%</td></tr>

        <tr class="subtotal-row"><td><strong>Total Project Cost</strong></td><td class="num"><strong>{{TotalProjectCost}}</strong></td><td class="num"><strong>100%</strong></td></tr>
      </tbody>
    </table>

    <!-- Sales & Profitability -->
    <div class="section-title">Sales & Profitability Analysis</div>
    <table>
      <tr><td><strong>Total Sale Value</strong></td><td class="num">{{TotalSaleValue}}</td></tr>
      <tr><td><strong>Discount ({{DiscountPercentage}}%)</strong></td><td class="num">{{DiscountAmount}}</td></tr>
      <tr><td><strong>After Discount Sale Income</strong></td><td class="num">{{AfterDiscountSaleIncome}}</td></tr>
      <tr><td><strong>Total Net Profit</strong></td><td class="num">{{TotalNetProfit}}</td></tr>
      <tr><td><strong>Return on Investment (ROI)</strong></td><td class="num">{{ROI}}%</td></tr>
      <tr><td><strong>Profit Margin</strong></td><td class="num">{{ProfitMargin}}%</td></tr>
      <tr><td><strong>Cost per Perch Developed</strong></td><td class="num">{{CostPerPerchDeveloped}}</td></tr>
    </table>

    <!-- Date -->
    <div class="date-section">
      <strong>Date:</strong> {{ReportDate}}
    </div>

    <!-- Footer -->
    <div class="footer-wrapper">
      <div class="footer">
        <strong>Contact:</strong> 0777 877 666 | 0777 15 555 | sevenseasresidence@outlook.com | sevenseasresidence/facebook.lk<br>
        <strong>No 387B, Vipulasara Mawatha, Hokandara South, Hokandara.</strong><br>
        No 387, Athurugiriya Road, Hokandara North, Hokandara, Malabe<br>
        Contact: 070 3777 000 | 070 3777 666 | 0117 655 566<br>
        Email: info@sevenseasislands.lk | Web: www.sevenseasislands.lk
      </div>

      <div class="disclaimer">
        This is a computer-generated report and does not require a signature. | Report ID: {{ReportID}}
      </div>
    </div>

  </div>
</body>
</html>
`;

function generateReportHTML(template: string, data: Record<string, string | number>) {
  let html = template;
  for (const key in data) {
    const regex = new RegExp(`{{${key}}}`, "g");
    html = html.replace(regex, `${data[key]}`);
  }
  return html;
}

// Function to convert image to base64
const getImageAsBase64 = (src: string): Promise<string> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(img, 0, 0);
      const dataURL = canvas.toDataURL('image/png');
      resolve(dataURL.split(',')[1]); // Return only the base64 part
    };
    img.onerror = reject;
    img.src = src;
  });
};

async function downloadPDFReport(html: string, filename: string) {
  try {
    // Load logo as base64
    let logoBase64 = '';
    try {
      logoBase64 = await getImageAsBase64('/logo.png');
    } catch (error) {
      console.warn('Could not load logo:', error);
    }

    // Replace logo placeholder in HTML
    html = html.replace('LOGO_BASE64', logoBase64);

    // Create a temporary container for the HTML
    const container = document.createElement('div');
    container.innerHTML = html;
    container.style.position = 'absolute';
    container.style.left = '-9999px';
    container.style.top = '-9999px';
    container.style.width = '190mm'; // A4 width minus margins (210mm - 20mm)
    container.style.background = 'white';
    container.style.padding = '10mm';
    container.style.boxSizing = 'border-box';
    document.body.appendChild(container);

    // Import jsPDF and html2canvas dynamically
    const [{ default: jsPDF }, { default: html2canvas }] = await Promise.all([
      import('jspdf'),
      import('html2canvas')
    ]);

    // Convert HTML to canvas
    const canvas = await html2canvas(container, {
      scale: 2,
      useCORS: true,
      allowTaint: true,
      backgroundColor: '#ffffff',
      logging: false,
      width: container.scrollWidth,
      height: container.scrollHeight
    } as any);

    // Remove temporary container
    document.body.removeChild(container);

    // Create PDF with margins
    const pdf = new jsPDF('p', 'mm', 'a4');

    const pageWidth = 210; // A4 width in mm
    const pageHeight = 297; // A4 height in mm
    const margin = 10; // 10mm margins on all sides
    const contentWidth = pageWidth - (2 * margin); // 190mm
    const contentHeight = pageHeight - (2 * margin); // 277mm

    const imgWidth = contentWidth;
    const imgHeight = (canvas.height * contentWidth) / canvas.width;

    const imgData = canvas.toDataURL('image/png');

    // Check if content fits in one page
    if (imgHeight <= contentHeight) {
      // Single page - just add the image with margins
      pdf.addImage(
        imgData,
        'PNG',
        margin,
        margin,
        imgWidth,
        imgHeight
      );
      // Download the PDF for single page
      pdf.save(filename);
    } else {
      // Multi-page - create separate canvas sections to avoid overlap
      const canvasElement = document.createElement('canvas');
      const ctx = canvasElement.getContext('2d');
      const img = new Image();

      if (!ctx) {
        console.error('Could not get canvas context');
        pdf.save(filename);
        return;
      }

      img.onload = () => {
        let yPosition = 0;
        let pageNumber = 0;

        const pixelsPerMM = canvas.height / imgHeight; // conversion factor
        const pageHeightPixels = contentHeight * pixelsPerMM;

        while (yPosition * pixelsPerMM < canvas.height) {
          if (pageNumber > 0) {
            pdf.addPage();
          }

          // Set canvas size for this page section
          const remainingPixels = canvas.height - (yPosition * pixelsPerMM);
          const sectionHeightPixels = Math.min(pageHeightPixels, remainingPixels);

          canvasElement.width = canvas.width;
          canvasElement.height = sectionHeightPixels;

          // Clear canvas and draw the specific section
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, canvasElement.width, canvasElement.height);

          ctx.drawImage(
            canvas,
            0, yPosition * pixelsPerMM, // source x, y
            canvas.width, sectionHeightPixels, // source width, height
            0, 0, // destination x, y
            canvasElement.width, sectionHeightPixels // destination width, height
          );

          // Add this section to PDF
          const sectionImgData = canvasElement.toDataURL('image/png');
          const sectionHeightMM = sectionHeightPixels / pixelsPerMM;

          pdf.addImage(
            sectionImgData,
            'PNG',
            margin,
            margin,
            imgWidth,
            sectionHeightMM
          );

          yPosition += contentHeight;
          pageNumber++;
        }

        // Download after all pages are processed
        pdf.save(filename);
      };

      img.src = imgData;
    }
  } catch (error) {
    console.error('Error generating PDF:', error);
    // Fallback to HTML download if PDF generation fails
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename.replace('.pdf', '.html');
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-LK', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

const initialInputs: LandDevelopmentInputs = {
  projectLocation: '',
  landExtent: 0,
  nonSaleablePercentage: 0,
  totalLandPurchasingValue: 0,
  ownershipOfCompany: 0,
  constructionDevelopment: 0,
  utilitiesPayments: 0,
  salesMarketingCost: 0,
  planningApprovalsCost: 0,
  adminOperational: 0,
  commonAreaDevelopment: 0,
  governmentTaxLevy: 0,
  averageSalePricePerPerch: 0,
  discountPercentage: 0,
}

const LandDevelopmentReportPage = () => {
  const [inputs, setInputs] = useState<LandDevelopmentInputs>(initialInputs)
  const [showResults, setShowResults] = useState(false)

  const results = useLandDevelopmentCalculations(inputs)

  const handleInputChange = (field: keyof LandDevelopmentInputs, value: string | number) => {
    setInputs(prev => ({ ...prev, [field]: value }))
    // Hide results when inputs change so user needs to recalculate
    if (showResults) {
      setShowResults(false)
    }
  }

  const handleCalculate = () => {
    setShowResults(true)
  }

  const handleDownloadLandDevelopmentReport = () => {
    const reportData = {
      ProjectName: inputs.projectLocation || "Land Development Project",
      ProjectLocation: inputs.projectLocation || "N/A",
      ProjectCategory: "Land Development",
      TotalLandExtent: inputs.landExtent.toFixed(2),
      NonSalableArea: results.nonSaleableExtent.toFixed(2),
      CommonReserveArea: results.commonReserveArea.toFixed(2),
      SalableArea: results.sellableExtent.toFixed(2),
      CostOfPurchase: formatCurrency(inputs.totalLandPurchasingValue),
      CostOfPurchasePercentage: ((inputs.totalLandPurchasingValue / results.totalLandCost) * 100).toFixed(2),
      DevelopmentCost: formatCurrency(inputs.constructionDevelopment),
      DevelopmentCostPercentage: ((inputs.constructionDevelopment / results.totalLandCost) * 100).toFixed(2),
      ApprovalSurveyCost: formatCurrency(inputs.planningApprovalsCost),
      ApprovalSurveyCostPercentage: ((inputs.planningApprovalsCost / results.totalLandCost) * 100).toFixed(2),
      UtilitiesCost: formatCurrency(inputs.utilitiesPayments),
      UtilitiesCostPercentage: ((inputs.utilitiesPayments / results.totalLandCost) * 100).toFixed(2),
      TravellingCost: formatCurrency(0),
      TravellingCostPercentage: "0.00",
      SalesAdvertisingCost: formatCurrency(inputs.salesMarketingCost),
      SalesAdvertisingCostPercentage: ((inputs.salesMarketingCost / results.totalLandCost) * 100).toFixed(2),
      AdminCost: formatCurrency(inputs.adminOperational),
      AdminCostPercentage: ((inputs.adminOperational / results.totalLandCost) * 100).toFixed(2),
      GovernmentTaxLevy: formatCurrency(inputs.governmentTaxLevy),
      GovernmentTaxLevyPercentage: ((inputs.governmentTaxLevy / results.totalLandCost) * 100).toFixed(2),
      TotalProjectCost: formatCurrency(results.totalLandCost),
      TotalSaleValue: formatCurrency(results.sellingPriceTotal),
      DiscountPercentage: inputs.discountPercentage.toFixed(1),
      DiscountAmount: formatCurrency(results.sellingPriceTotal * (inputs.discountPercentage / 100)),
      AfterDiscountSaleIncome: formatCurrency(results.afterDiscountSaleIncome),
      TotalNetProfit: formatCurrency(results.totalNetProfit),
      ROI: results.returnOnInvestment.toFixed(2),
      ProfitMargin: results.profitMargin.toFixed(2),
      CostPerPerchDeveloped: formatCurrency(results.costPerPerchDeveloped),
      ReportDate: new Date().toLocaleDateString('en-GB'),
      ReportID: `LDR-${Date.now()}`,
    };

    const html = generateReportHTML(reportTemplate, reportData);
    downloadPDFReport(html, `Land-Development-Report-${Date.now()}.pdf`);
  }

  const { sites, isLoading } = useSites();
  const [selectedSiteId, setSelectedSiteId] = useState<string | null>(null);
  const selectedSite = sites.find(site => site.id === selectedSiteId) || null;

  return (
    <div className="container mx-auto px-4 py-8">
      <Tabs defaultValue="estimation" className="w-full">
        <TabsList className="mb-6">
          <TabsTrigger value="estimation">Estimation Analysis</TabsTrigger>
          <TabsTrigger value="feasibility">Project Feasibility</TabsTrigger>
          <TabsTrigger value="comparison">Project Comparison</TabsTrigger>
        </TabsList>
        <TabsContent value="estimation">
          <div className="flex gap-6 min-h-[500px]">
            <SiteList
              sites={sites}
              selectedSiteId={selectedSiteId}
              onSelect={setSelectedSiteId}
            />
            <RoleGuard requiredPermission={[
              { module: "analytics_reporting", submodule: "Reports", action: "view" }
            ]}
            >
              <div className="flex-1 bg-white rounded-xl border flex items-center justify-center min-h-[400px]">
                {selectedSite ? (
                  <SiteAnalysis site={selectedSite} mode="estimation" />
                ) : (
                  <SiteAnalysisPlaceholder />
                )}
              </div>
            </RoleGuard>
          </div>
        </TabsContent>
        <TabsContent value="feasibility">
          <div className="flex gap-6 min-h-[500px]">
            <SiteList
              sites={sites}
              selectedSiteId={selectedSiteId}
              onSelect={setSelectedSiteId}
            />
            <RoleGuard requiredPermission={[
              { module: "analytics_reporting", submodule: "Reports", action: "view" }
            ]}
            >
              <div className="flex-1 bg-white rounded-xl border flex items-center justify-center min-h-[400px]">
                {selectedSite ? (
                  <SiteAnalysis site={selectedSite} mode="feasibility" />
                ) : (
                  <SiteAnalysisPlaceholder />
                )}
              </div>
            </RoleGuard>
          </div>
        </TabsContent>


        <TabsContent value="comparison">
          <div className="flex gap-6 min-h-[500px]">
            <SiteList
              sites={sites}
              selectedSiteId={selectedSiteId}
              onSelect={setSelectedSiteId}
            />
            <RoleGuard requiredPermission={[
              { module: "analytics_reporting", submodule: "Reports", action: "view" }
            ]}
            >
              <div className="flex-1 bg-white rounded-xl border flex items-center justify-center min-h-[400px]">
                {selectedSite ? (
                  <SiteAnalysis site={selectedSite} mode="comparison" />
                ) : (
                  <SiteAnalysisPlaceholder />
                )}
              </div>
            </RoleGuard>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}

export default LandDevelopmentReportPage