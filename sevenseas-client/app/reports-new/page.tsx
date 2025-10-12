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
    body {
      font-family: Arial, sans-serif;
      margin: 0;
      padding: 20px;
      color: #333;
      line-height: 1.4;
    }
    .container {
      max-width: 900px;
      margin: 0 auto;
      border: 1px solid #ccc;
      padding: 15px;
    }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 2px solid #4a7c39;
      padding-bottom: 10px;
      margin-bottom: 20px;
    }
    .logo-container { display: flex; align-items: center; }
    .logo { width: 60px; height: 60px; margin-right: 10px; }
    .company-name { color: #4a7c39; }
    .company-name h1 { margin: 0; font-size: 22px; font-weight: normal; }
    .company-name p { margin: 0; font-size: 13px; }
    .slogan {
      background-color: #4a7c39; color: white;
      padding: 8px 14px; border-radius: 5px; text-align: center;
    }
    .slogan p { margin: 0; font-size: 13px; }
    .title {
      text-align: center; border: 1px solid #333;
      padding: 6px; margin: 20px 0; font-weight: bold; font-size: 18px;
    }
    .section-title {
      background-color: #c2e0b2; text-align: center;
      padding: 6px; margin: 15px 0; font-weight: bold;
    }
    table {
      width: 100%; border-collapse: collapse; margin-bottom: 15px;
    }
    table, th, td { border: 1px solid #999; }
    th, td {
      padding: 6px; font-size: 13px;
    }
    th { background: #f2f6f2; text-align: center; }
    td.num { text-align: right; font-family: "Consolas", monospace; }
    .category-row {
      background-color: #e6f2e6;
      font-weight: bold;
      text-align: left;
    }
    .subtotal-row {
      background-color: #f9f9f9;
      font-weight: bold;
    }
    .footer {
      margin-top: 25px; font-size: 12px;
    }
    .contact-bar {
      background-color: #4a7c39; color: white;
      padding: 10px; text-align: center;
      border-radius: 5px; margin: 15px 0; font-size: 12px;
    }
    .disclaimer {
      font-size: 10px; margin-top: 5px;
      border-top: 1px solid #ccc; padding-top: 5px;
      display: flex; justify-content: space-between;
    }
    .date-section {
      text-align: right; margin: 20px 0; font-size: 12px;
    }
    .important-note {
      font-size: 12px; font-style: italic; margin: 10px 0;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div class="logo-container">
        <img class="logo" src="data:image/png;base64,LOGO_BASE64" alt="Seven Seas Logo" />
        <div class="company-name">
          <h1>sevenseas</h1>
          <p>Residence (Pvt) Ltd</p>
        </div>
      </div>
      <div class="slogan">
        <p>Sevenseas Real Estate</p>
        <p><em>Feasibility Report</em></p>
      </div>
    </div>
    <div class="title">Feasibility Report - {{ProjectName}}</div>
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
    <div class="section-title">Cost Breakdown</div>
    <table>
      <thead>
        <tr>
          <th>Category / Item</th>
          <th>Amount (LKR)</th>
          <th>% of Total</th>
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
        <tr class="subtotal-row"><td><strong>Total Project Cost</strong></td><td class="num">{{TotalProjectCost}}</td><td class="num">100%</td></tr>
      </tbody>
    </table>
    <div class="section-title">Sales & Profitability</div>
    <table>
      <tr><td><strong>Total Sale Value</strong></td><td class="num">{{TotalSaleValue}}</td></tr>
      <tr><td><strong>Discount ({{DiscountPercentage}}%)</strong></td><td class="num">{{DiscountAmount}}</td></tr>
      <tr><td><strong>After Discount Sale Income</strong></td><td class="num">{{AfterDiscountSaleIncome}}</td></tr>
      <tr><td><strong>Total Net Profit</strong></td><td class="num">{{TotalNetProfit}}</td></tr>
      <tr><td><strong>Return on Investment (ROI)</strong></td><td class="num">{{ROI}}%</td></tr>
      <tr><td><strong>Profit Margin</strong></td><td class="num">{{ProfitMargin}}%</td></tr>
      <tr><td><strong>Cost per Perch Developed</strong></td><td class="num">{{CostPerPerchDeveloped}}</td></tr>
    </table>
    <div class="footer">
      <div class="date-section">
        <p>{{ReportDate}}</p>
        <p><small>Date of Issue</small></p>
      </div>
      <div class="contact-bar">
        No 374/B, Vidyaloka Mawatha, Hokandara South, Hokandara.<br>
        Contact : 0777 577 299 | 0117 134 455 | sevenseas7777@icloud.com
      </div>
      <div class="disclaimer">
        <div>This is a computer-generated report and does not require a signature</div>
        <div>Report ID: {{ReportID}}</div>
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
      <Tabs defaultValue="initialization" className="w-full">
        <TabsList className="mb-6">
          <TabsTrigger value="initialization">Project Initialization</TabsTrigger>
          <TabsTrigger value="feasibility">Project Feasibility</TabsTrigger>
        </TabsList>
        <TabsContent value="initialization">
          <div className="space-y-8">
            <div className="text-center space-y-2">
              <h1 className="text-3xl font-bold">Land Development Calculator</h1>
              <p className="text-muted-foreground">
                Calculate profitability metrics for your land development project
              </p>
            </div>
            <LandDevelopmentForm
              inputs={inputs}
              onInputChange={handleInputChange}
              onCalculate={handleCalculate}
            />
            {showResults && (
              <LandDevelopmentResultsDisplay
                results={results}
                projectLocation={inputs.projectLocation}
                onDownloadReport={handleDownloadLandDevelopmentReport}
              />
            )}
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
                        { module: "analytics_reporting", submodule: "Reports New", action: "view" }
                      ]}
                    >
            <div className="flex-1 bg-white rounded-xl border flex items-center justify-center min-h-[400px]">
              {selectedSite ? (
                <SiteAnalysis site={selectedSite} />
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