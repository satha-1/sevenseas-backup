import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Download } from "lucide-react";
import { useProjectFeasibilityCalculations, type ProjectFeasibilityInputs } from "@/hooks/use-project-feasibility-calculations";
import { useSiteCosts } from "@/hooks/use-site-costs";
import type { Site } from "@/types/Site";
import React, { useEffect, useState } from "react";
import { useProjectEstimationCalculations } from "@/hooks/use-project-estimation-calculations";
import CommonResultsDisplay from "./results-display-common";
import ResultsDisplaySpecific from "./results-display-specific";
import ProjectInformationDisplay from "./project-infomation-display";
import CalculationComparison from "./calculation-comparison";
import html2pdf from 'html2pdf.js';

interface SiteAnalysisProps {
    site: Site;
    mode: "estimation" | "feasibility" | "comparison";
}

// Helper functions (outside component)
function getReportTemplate(mode: "estimation" | "feasibility" | "comparison") {
  const titleMap = {
    feasibility: "PROJECT FEASIBILITY REPORT",
    estimation: "PROJECT DEVELOPMENT ESTIMATION REPORT",
    comparison: "PROJECT COST COMPARISON REPORT"
  };

  const typeMap = {
    feasibility: "Feasibility Analysis",
    estimation: "Development Estimation",
    comparison: "Cost Comparison"
  };

  return `
  <!DOCTYPE html>
  <html lang="en">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Sevenseas Real Estate - Report</title>
    <style>
      @page { size: A4; margin: 0; }
      * { box-sizing: border-box; margin: 5; padding: 5; }
      body { font-family: 'Segoe UI', 'Calibri', 'Arial', sans-serif; color: #1a1a1a; background-color: #f0f4f8; line-height: 1.4; }
      .page-container { width: 210mm; height: 297mm; margin: 0 auto; background: white; padding: 8mm 8mm 8mm 8mm; box-shadow: 0 2px 20px rgba(0,0,0,0.1); display: flex; flex-direction: column; }
      .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 3px solid #1e3a8a; padding-bottom: 8px; margin-bottom: 8px; }
      .logo-container { display: flex; align-items: center; gap: 8px; }
      .logo { width: 85px; height: 60px; object-fit: contain; }
      .company-name { color: #1e40af; }
      .company-name h1 { margin: 0; font-size: 18px; font-weight: 600; letter-spacing: -0.5px; }
      .company-name p { margin: 1px 0 0 0; font-size: 10px; color: #64748b; font-weight: 500; }
      .header-badge { background: linear-gradient(135deg, #1e40af 0%, #3b82f6 100%); color: white; padding: 8px 12px; border-radius: 4px; text-align: center; box-shadow: 0 2px 8px rgba(30, 64, 175, 0.2); }
      .header-badge p { margin: 0; font-size: 10px; font-weight: 600; letter-spacing: 0.3px; }
      .header-badge em { font-style: normal; font-size: 9px; opacity: 0.9; display: block; margin-top: 1px; }
      .title { text-align: center; background: linear-gradient(135deg, #1e40af 0%, #3b82f6 100%); color: white; padding: 10px 12px; margin: 8px 0 6px 0; font-weight: 600; font-size: 14px; letter-spacing: 0.5px; border-radius: 2px; box-shadow: 0 2px 8px rgba(30, 64, 175, 0.15); }
      .report-meta { display: flex; justify-content: space-between; align-items: center; padding: 4px 0; font-size: 8px; color: #64748b; border-bottom: 1px solid #e2e8f0; margin-bottom: 5px; }
      .report-id { font-family: 'Consolas', monospace; font-weight: 600; color: #475569; }
      .section-title { background: linear-gradient(to right, #e0e7ff 0%, #f8fafc 100%); text-align: center; padding: 6px 8px; margin: 6px 0 4px 0; font-weight: 600; font-size: 10px; letter-spacing: 0.8px; text-transform: uppercase; color: #1e40af; border-left: 4px solid #2563eb; }
      table { width: 100%; border-collapse: collapse; margin-bottom: 6px; font-size: 8.5px; background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 2px; overflow: hidden; }
      table, th, td { border: 1px solid #e2e8f0; }
      th, td { padding: 5px 8px; vertical-align: middle; }
      th { background: linear-gradient(to bottom, #dbeafe 0%, #e0e7ff 100%); text-align: center; font-weight: 600; font-size: 8px; color: #1e40af; text-transform: uppercase; letter-spacing: 0.3px; }
      td { font-size: 8px; color: #334155; }
      td:first-child { font-weight: 500; color: #1e293b; }
      td strong { font-weight: 600; color: #1e293b; }
      .num { text-align: right; font-family: 'Consolas', 'Courier New', monospace; font-weight: 500; color: #1e293b; }
      .category-row { background: linear-gradient(to right, #3b82f6 0%, #60a5fa 100%); color: white; font-weight: 600; text-align: left; page-break-inside: avoid; }
      .category-row td { vertical-align: middle; padding: 5px 8px; color: white; font-size: 8px; text-transform: uppercase; letter-spacing: 0.5px; }
      .subtotal-row { background: linear-gradient(to right, #1e40af 0%, #2563eb 100%); color: white; font-weight: 700; page-break-inside: avoid; }
      .subtotal-row td { vertical-align: middle; padding: 5px 8px; color: white; font-size: 8px; }
      .highlight-row { background-color: #eff6ff; page-break-inside: avoid; }
      .footer { margin-top: auto; padding-top: 8px; page-break-inside: avoid; }
      .date-section { text-align: right; margin: 5px 0 6px 0; font-size: 8px; }
      .date-section p { margin: 1px 0; color: #1e293b; font-weight: 600; }
      .date-section small { font-size: 7px; color: #64748b; font-weight: 500; }
      .contact-bar { background: linear-gradient(135deg, #1e3a8a 0%, #1e40af 100%); color: white; padding: 6px 8px; text-align: center; border-radius: 2px; margin: 6px 0; font-size: 7px; line-height: 1.4; page-break-inside: avoid; }
      .contact-bar strong { font-weight: 600; color: #dbeafe; }
      .disclaimer { font-size: 7px; margin-top: 5px; margin-bottom: 5px; border-top: 2px solid #e2e8f0; padding-top: 5px; padding-bottom: 5px;  display: flex; justify-content: space-between; align-items: center; color: #64748b; page-break-inside: avoid; }
      .disclaimer div:last-child { font-family: 'Consolas', monospace; font-weight: 600; color: #475569; }
      table { page-break-inside: avoid; }
      tbody { page-break-inside: avoid; }
      thead { display: table-header-group; }
      @media print { body { margin: 0; padding: 0; background-color: #ffffff; } .page-container { width: 210mm; height: 297mm; margin: 0; box-shadow: none; page-break-after: always; } }
    </style>
  </head>
  <body>
    <div class="page-container">
      <div class="header">
        <div class="logo-container">
          <img class="logo" src="data:image/png;base64,LOGO_BASE64" alt="Seven Seas Logo" />
          <div class="company-name">
            <h1>sevenseas</h1>
            <p>Residence (Pvt) Ltd</p>
          </div>
        </div>
        <div class="header-badge">
          <p>Sevenseas Real Estate</p>
          <em>${typeMap[mode]}</em>
        </div>
      </div>
      <div class="report-meta">
        <div class="report-id">Report ID: {{ReportID}}</div>
        <div><strong>Issue Date:</strong> {{ReportDate}}</div>
      </div>
      <div class="title">${titleMap[mode]} - {{ProjectName}}</div>
      <div class="section-title">Project Information</div>
      <table>
        <tr><td><strong>Project Name</strong></td><td>{{ProjectName}}</td></tr>
        <tr><td><strong>Location</strong></td><td>{{ProjectLocation}}</td></tr>
        <tr><td><strong>Category</strong></td><td>{{ProjectCategory}}</td></tr>
        <tr class="highlight-row"><td><strong>Land Perch Purchasing Price</strong></td><td class="num"><strong>{{LandPerchPurchasingPrice}}</strong></td></tr>
        <tr class="highlight-row"><td><strong>Total Land Purchasing Value</strong></td><td class="num"><strong>{{TotalLandPurchasingValue}}</strong></td></tr>
      </table>
      <div class="section-title">Land Allocation Breakdown</div>
      <table>
        <thead>
          <tr>
            <th style="text-align: left;">Description</th>
            <th style="width: 30%;">Area (Perch)</th>
          </tr>
        </thead>
        <tbody>
          <tr><td><strong>Total Land Extent</strong></td><td class="num">{{TotalLandExtent}}</td></tr>
          <tr><td>Non-Salable Area</td><td class="num">{{NonSalableArea}}</td></tr>
          <tr><td>Common Reserve Area</td><td class="num">{{CommonReserveArea}}</td></tr>
          <tr class="highlight-row"><td><strong>Salable Area</strong></td><td class="num"><strong>{{SalableArea}}</strong></td></tr>
        </tbody>
      </table>
      <div class="section-title">Comprehensive Cost Structure</div>
      <table>
        <thead>
          <tr>
            <th style="text-align: left;">Category / Item</th>
            <th style="width: 18%;">Type</th>
            <th style="width: 22%;">Amount (LKR)</th>
            <th style="width: 12%;">% Share</th>
          </tr>
        </thead>
        <tbody>
          {{CostBreakdownRows}}
          <tr class="subtotal-row">
            <td colspan="2"><strong>TOTAL PROJECT COST</strong></td>
            <td class="num"><strong>{{TotalProjectCost}}</strong></td>
            <td class="num"><strong>100%</strong></td>
          </tr>
        </tbody>
      </table>
      <div class="section-title">Cost Breakdown Details</div>
      <table>
        <tbody>
          <tr><td><strong>Cost of Purchase</strong></td><td class="num">{{CostOfPurchaseAmount}}</td></tr>
          <tr><td><strong>Development Cost</strong></td><td class="num">{{DevelopmentCostAmount}}</td></tr>
          <tr><td><strong>Approval & Survey Cost</strong></td><td class="num">{{ApprovalSurveyCostAmount}}</td></tr>
          <tr><td><strong>Utilities Cost</strong></td><td class="num">{{UtilitiesCostAmount}}</td></tr>
          <tr><td><strong>Travelling Cost</strong></td><td class="num">{{TravellingCostAmount}}</td></tr>
          <tr><td><strong>Sales & Advertising Cost</strong></td><td class="num">{{SalesAdvertisingCostAmount}}</td></tr>
          <tr><td><strong>Admin Cost</strong></td><td class="num">{{AdminCostAmount}}</td></tr>
          <tr><td><strong>Government Tax & Levy</strong></td><td class="num">{{GovernmentTaxLevyCostAmount}}</td></tr>
          <tr class="highlight-row"><td><strong>Total Land Development Expenses</strong></td><td class="num"><strong>{{TotalLandDevelopmentExpenses}}</strong></td></tr>
        </tbody>
      </table>
      <div class="section-title">Financial Performance Analysis</div>
      <table>
        <tbody>
          <tr><td><strong>Total Sale Value</strong></td><td class="num">{{TotalSaleValue}}</td></tr>
          <tr><td><strong>Discount ({{DiscountPercentage}}%)</strong></td><td class="num">({{DiscountAmount}})</td></tr>
          <tr class="highlight-row"><td><strong>Net Sale Income (After Discount)</strong></td><td class="num"><strong>{{AfterDiscountSaleIncome}}</strong></td></tr>
          <tr class="highlight-row"><td><strong>Total Net Profit</strong></td><td class="num"><strong>{{TotalNetProfit}}</strong></td></tr>
        </tbody>
      </table>
      <table style="margin-top: 8px;">
        <thead>
          <tr>
            <th style="text-align: left;">Key Performance Indicator</th>
            <th style="width: 30%;">Value</th>
          </tr>
        </thead>
        <tbody>
          <tr class="highlight-row"><td><strong>Return on Investment (ROI)</strong></td><td class="num"><strong>{{ROI}}%</strong></td></tr>
          <tr class="highlight-row"><td><strong>Profit Margin</strong></td><td class="num"><strong>{{ProfitMargin}}%</strong></td></tr>
          <tr><td><strong>Cost per Perch Developed</strong></td><td class="num">{{CostPerPerchDeveloped}}</td></tr>
        </tbody>
      </table>
      ${mode === "feasibility" ? `
      <div class="section-title">Feasibility Analysis Summary</div>
      <table>
        <tbody>
          <tr><td><strong>Development Period</strong></td><td>{{DevelopmentPeriod}} months</td></tr>
          <tr><td><strong>Sales Period</strong></td><td>{{SalesPeriod}} months</td></tr>
          <tr><td><strong>Total Project Duration</strong></td><td>{{TotalProjectDuration}} months</td></tr>
          <tr class="highlight-row"><td><strong>Feasibility Status</strong></td><td><strong>{{FeasibilityStatus}}</strong></td></tr>
        </tbody>
      </table>
      ` : mode === "estimation" ? `
      <div class="section-title">Estimation Details</div>
      <table>
        <tbody>
          <tr><td><strong>Cost of Purchase Per Unit</strong></td><td class="num">{{CostOfPurchasePerUnit}}</td></tr>
          <tr><td><strong>Average Development Cost Per Perch</strong></td><td class="num">{{AvgDevCostPerPerch}}</td></tr>
          <tr><td><strong>Estimated Timeline</strong></td><td>{{EstimatedTimeline}} months</td></tr>
          <tr class="highlight-row"><td><strong>Estimation Confidence Level</strong></td><td><strong>{{ConfidenceLevel}}</strong></td></tr>
        </tbody>
      </table>
      ` : `
      <div class="section-title">Comparison Analysis - Cost Breakdown</div>
      <table>
        <thead>
          <tr>
            <th style="text-align: left;">Cost Item</th>
            <th style="width: 22%;">Feasibility</th>
            <th style="width: 22%;">Estimation</th>
            <th style="width: 18%;">Difference</th>
          </tr>
        </thead>
        <tbody>
          <tr><td>Cost of Purchase</td><td class="num">{{FeasCostOfPurchase}}</td><td class="num">{{EstCostOfPurchase}}</td><td class="num">{{DiffCostOfPurchase}}</td></tr>
          <tr><td>Development Cost</td><td class="num">{{FeasDevelopmentCost}}</td><td class="num">{{EstDevelopmentCost}}</td><td class="num">{{DiffDevelopmentCost}}</td></tr>
          <tr><td>Approval & Survey Cost</td><td class="num">{{FeasApprovalCost}}</td><td class="num">{{EstApprovalCost}}</td><td class="num">{{DiffApprovalCost}}</td></tr>
          <tr><td>Utilities Cost</td><td class="num">{{FeasUtilitiesCost}}</td><td class="num">{{EstUtilitiesCost}}</td><td class="num">{{DiffUtilitiesCost}}</td></tr>
          <tr><td>Travelling Cost</td><td class="num">{{FeasTravellingCost}}</td><td class="num">{{EstTravellingCost}}</td><td class="num">{{DiffTravellingCost}}</td></tr>
          <tr><td>Sales & Advertising Cost</td><td class="num">{{FeasSalesAdvCost}}</td><td class="num">{{EstSalesAdvCost}}</td><td class="num">{{DiffSalesAdvCost}}</td></tr>
          <tr><td>Admin Cost</td><td class="num">{{FeasAdminCost}}</td><td class="num">{{EstAdminCost}}</td><td class="num">{{DiffAdminCost}}</td></tr>
          <tr><td>Government Tax & Levy</td><td class="num">{{FeasTaxLevy}}</td><td class="num">{{EstTaxLevy}}</td><td class="num">{{DiffTaxLevy}}</td></tr>
          <tr class="subtotal-row"><td>Total Project Cost</td><td class="num">{{FeasTotalCost}}</td><td class="num">{{EstTotalCost}}</td><td class="num">{{DiffTotalCost}}</td></tr>
        </tbody>
      </table>
      <div class="section-title">Comparison Analysis - Financial Metrics</div>
      <table>
        <thead>
          <tr>
            <th style="text-align: left;">Metric</th>
            <th style="width: 22%;">Feasibility</th>
            <th style="width: 22%;">Estimation</th>
            <th style="width: 18%;">Difference</th>
          </tr>
        </thead>
        <tbody>
          <tr><td>Selling Price Total</td><td class="num">{{FeasSellingPrice}}</td><td class="num">{{EstSellingPrice}}</td><td class="num">{{DiffSellingPrice}}</td></tr>
          <tr><td>After Discount Sale Income</td><td class="num">{{FeasAfterDiscount}}</td><td class="num">{{EstAfterDiscount}}</td><td class="num">{{DiffAfterDiscount}}</td></tr>
          <tr><td>Total Net Profit</td><td class="num">{{FeasNetProfit}}</td><td class="num">{{EstNetProfit}}</td><td class="num">{{DiffNetProfit}}</td></tr>
          <tr><td>Return on Investment (ROI)</td><td class="num">{{FeasROI}}%</td><td class="num">{{EstROI}}%</td><td class="num">{{DiffROI}}%</td></tr>
          <tr class="highlight-row"><td>Profit Margin</td><td class="num">{{FeasProfitMargin}}%</td><td class="num">{{EstProfitMargin}}%</td><td class="num">{{DiffProfitMargin}}%</td></tr>
        </tbody>
      </table>
      <div class="section-title">Comparison Summary</div>
      <table>
        <tbody>
          <tr><td><strong>Overall Variance Percentage</strong></td><td class="num"><strong>{{VariancePercentage}}%</strong></td></tr>
          <tr><td><strong>Total Cost Difference</strong></td><td class="num"><strong>{{CostDifference}}</strong></td></tr>
          <tr><td><strong>ROI Difference</strong></td><td class="num"><strong>{{ROIDifference}}%</strong></td></tr>
          <tr class="highlight-row"><td><strong>Recommended Approach</strong></td><td><strong>{{RecommendedApproach}}</strong></td></tr>
        </tbody>
      </table>
      `}
      <div class="footer">
        <div class="date-section">
          <p>{{ReportDate}}</p>
          <small>Date of Issue</small>
        </div>
        <div class="contact-bar">
          <strong>HEAD OFFICE:</strong> No 387B, Vipulasara Mawatha, Hokandara South, Hokandara<br>
          <strong>BRANCH OFFICE:</strong> No 387, Athurugiriya Road, Hokandara North, Hokandara, Malabe<br>
          <strong>Contact:</strong> 0777 877 666 | 0777 15 555 | 070 3777 000 | 070 3777 666 | 0117 655 566<br>
          <strong>Email:</strong> sevenseasresidence@outlook.com | info@sevenseasislands.lk | <strong>Web:</strong> www.sevenseasislands.lk
        </div>
        <div class="disclaimer">
          <div>This is a computer-generated report for internal assessment purposes only</div>
          <div>Report ID: {{ReportID}}</div>
        </div>
      </div>
    </div>
  </body>
  </html>`;
}

function generateReportHTML(template: string, data: Record<string, string | number>) {
    let html = template;
    for (const key in data) {
        const regex = new RegExp(`{{${key}}}`, "g");
        html = html.replace(regex, `${data[key]}`);
    }
    return html;
}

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
          resolve(dataURL.split(',')[1]);
      };
      img.onerror = reject;
      img.src = src;
  });
};

async function downloadPDFReport(html: string, filename: string) {
  try {
      let logoBase64 = '';
      try {
          logoBase64 = await getImageAsBase64('/New-Logo.png');
      } catch (error) {
          console.warn('Could not load logo:', error);
      }

      html = html.replace('LOGO_BASE64', logoBase64);

      const container = document.createElement('div');
      container.innerHTML = html;
      container.style.position = 'absolute';
      container.style.left = '-9999px';
      container.style.top = '-9999px';
      container.style.width = '210mm'; // Full A4 width (no reduction)
      container.style.background = 'white';
      container.style.padding = '0 0 20mm 0'; // 20mm bottom padding to prevent content reaching page end
      container.style.boxSizing = 'border-box';
      document.body.appendChild(container);

      const [{ default: jsPDF }, { default: html2canvas }] = await Promise.all([
          import('jspdf'),
          import('html2canvas')
      ]);

      const canvas = await html2canvas(container, {
          useCORS: true,
          allowTaint: true,
          logging: false,
          width: container.scrollWidth,
          height: container.scrollHeight
      });

      document.body.removeChild(container);

      const pdf = new jsPDF('p', 'mm', 'a4');
      const pageWidth = 210;
      const pageHeight = 297;
      const footerHeight = 20; // mm
      const footerY = pageHeight - footerHeight;

      const imgWidth = pageWidth;
      const imgHeight = (canvas.height * pageWidth) / canvas.width;
      const imgData = canvas.toDataURL('image/png');

      // Add footer to all pages
      const addFooter = (pageNum: number) => {
          pdf.setFontSize(7);
          pdf.setDrawColor(200, 200, 200);
          pdf.line(10, footerY + 2, 200, footerY + 2); // Line separator
          
          pdf.setTextColor(100, 100, 100);
          pdf.text(`Page ${pageNum}`, 10, footerY + 6);
          pdf.text(`${new Date().toLocaleDateString('en-GB')}`, 100, footerY + 6, { align: 'center' });
          pdf.text(`Sevenseas Residence (Pvt) Ltd`, 200, footerY + 6, { align: 'right' });
      };

      if (imgHeight <= pageHeight - footerHeight) {
          pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
          addFooter(1);
          pdf.save(filename);
      } else {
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

              const pixelsPerMM = canvas.height / imgHeight;
              const pageHeightPixels = (pageHeight - footerHeight) * pixelsPerMM;

              while (yPosition * pixelsPerMM < canvas.height) {
                  if (pageNumber > 0) {
                      pdf.addPage();
                  }

                  const remainingPixels = canvas.height - (yPosition * pixelsPerMM);
                  const sectionHeightPixels = Math.min(pageHeightPixels, remainingPixels);

                  canvasElement.width = canvas.width;
                  canvasElement.height = sectionHeightPixels;

                  ctx.fillStyle = '#ffffff';
                  ctx.fillRect(0, 0, canvasElement.width, canvasElement.height);

                  ctx.drawImage(
                      canvas,
                      0, yPosition * pixelsPerMM,
                      canvas.width, sectionHeightPixels,
                      0, 0,
                      canvasElement.width, sectionHeightPixels
                  );

                  const sectionImgData = canvasElement.toDataURL('image/png');
                  const sectionHeightMM = sectionHeightPixels / pixelsPerMM;

                  pdf.addImage(
                      sectionImgData,
                      'PNG',
                      0,
                      0,
                      imgWidth,
                      sectionHeightMM
                  );

                  // Add footer to each page
                  addFooter(pageNumber + 1);

                  yPosition += pageHeight - footerHeight;
                  pageNumber++;
              }

              pdf.save(filename);
          };

          img.src = imgData;
      }
  } catch (error) {
      console.error('Error generating PDF:', error);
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

const formatCurrencyPlain = (amount: number) => {
    return amount.toLocaleString('en-LK', {
        style: 'currency',
        currency: 'LKR',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });
};

export const SiteAnalysis: React.FC<SiteAnalysisProps> = ({ site, mode }) => {
    const { costs, loading: costsLoading } = useSiteCosts(site.id);
    const [showResults, setShowResults] = useState(false);

    const [inputs, setInputs] = useState<ProjectFeasibilityInputs>({
        projectName: site.name || "",
        projectLocation: site.address || "",
        implementedDate: site.createdAt ? new Date(site.createdAt).toISOString().split('T')[0] : "",
        category: "",
        developmentPeriod: 0,
        salesPeriod: 0,
        landExtent: site.landExtent || site.size || 0,
        nonSaleable: site.nonSaleable || 0,
        ownershipOfCompany: site.ownership || 0,
        costOfCapital: 0,
        feasibility: {
            costOfPurchase: 0,
            developmentCost: 0,
            approvalSurveyCost: 0,
            utilitiesCost: 0,
            travellingCost: 0,
            salesAdvertisingCost: 0,
            adminCost: 0,
            governmentTaxLevy: 0,
        },
        estimation: {
            costOfPurchase: 0,
            developmentCost: 0,
            approvalSurveyCost: 0,
            utilitiesCost: 0,
            travellingCost: 0,
            salesAdvertisingCost: 0,
            adminCost: 0,
            governmentTaxLevy: 0,
        },
        totalLandPurchasingValue: site.totalLandPurchasingValue || 0,
        landPerchPurchasingPrice: 0,
        averageSalePricePerPerch: site.avgSalePricePerPerch || 0,
        discountPercentage: site.discountPercentage || 0,
    });

    useEffect(() => {
        setInputs({
            projectName: site.name || "",
            projectLocation: site.address || "",
            implementedDate: site.createdAt ? new Date(site.createdAt).toISOString().split('T')[0] : "",
            category: "",
            developmentPeriod: 0,
            salesPeriod: 0,
            landExtent: site.landExtent || site.size || 0,
            nonSaleable: site.nonSaleable || 0,
            ownershipOfCompany: site.ownership || 0,
            costOfCapital: 0,
            feasibility: {
                costOfPurchase: 0,
                developmentCost: 0,
                approvalSurveyCost: 0,
                utilitiesCost: 0,
                travellingCost: 0,
                salesAdvertisingCost: 0,
                adminCost: 0,
                governmentTaxLevy: 0,
            },
            estimation: {
                costOfPurchase: 0,
                developmentCost: 0,
                approvalSurveyCost: 0,
                utilitiesCost: 0,
                travellingCost: 0,
                salesAdvertisingCost: 0,
                adminCost: 0,
                governmentTaxLevy: 0,
            },
            totalLandPurchasingValue: site.totalLandPurchasingValue || 0,
            landPerchPurchasingPrice: 0,
            averageSalePricePerPerch: site.avgSalePricePerPerch || 0,
            discountPercentage: site.discountPercentage || 0,
        });

        setShowResults(false);
    }, [site.id, site.name, site.address, site.landExtent, site.size, site.nonSaleable, site.ownership, site.totalLandPurchasingValue, site.avgSalePricePerPerch, site.discountPercentage, site.createdAt]);

    const feasibilityResults = useProjectFeasibilityCalculations(inputs);
    const estimationResults = useProjectEstimationCalculations(inputs);

    const handleCalculate = () => {
        const num = (v: any) => (typeof v === "number" ? v : Number(v) || 0);

        const zero = {
            costOfPurchase: 0,
            developmentCost: 0,
            approvalSurveyCost: 0,
            utilitiesCost: 0,
            travellingCost: 0,
            salesAdvertisingCost: 0,
            adminCost: 0,
            governmentTaxLevy: 0,
        };

        const FEAS_MAP: Record<string, keyof typeof zero> = {
            "COST OF PURCHASE": "costOfPurchase",
            "DEVELOPMENT COST": "developmentCost",
            "APPROVAL & SURVEY COST": "approvalSurveyCost",
            "UTILITIES": "utilitiesCost",
            "TRAVELLING": "travellingCost",
            "COST OF SALES / ADVERTISING": "salesAdvertisingCost",
            "COST OF ADMIN": "adminCost",
            "GOVERNMENT TAX & LEVY": "governmentTaxLevy"
        };

        const feasibilityTotals = (costs ?? []).reduce((acc, c) => {
            const key = FEAS_MAP[c?.costCategory as string];
            if (key) acc[key] += num(c?.amount);
            return acc;
        }, { ...zero });

        const estimationTotals = (site?.developmentCost ?? []).reduce((acc, c) => {
            const key = FEAS_MAP[c?.category as string];
            if (key) acc[key] += num(c?.amount);
            return acc;
        }, { ...zero });

        setInputs(prev => ({
            ...prev,
            feasibility: {
                ...prev.feasibility,
                ...feasibilityTotals,
            },
            estimation: {
                ...prev.estimation,
                ...estimationTotals,
            },
        }));

        setShowResults(true);
    };

    const handleDownloadFeasibilityReport = () => {
    // Generate dynamic cost breakdown rows from actual costs data
    let costBreakdownRows = '';
    let currentCategory = '';

    if (costs.length > 0) {
        costs.forEach(cost => {
            // Add category header if it's a new category
            if (cost.costCategory !== currentCategory) {
                costBreakdownRows += `<tr class="category-row"><td colspan="4">${cost.costCategory}</td></tr>`;
                currentCategory = cost.costCategory;
            }

            // Calculate percentage of total cost
            const percentage = feasibilityResults.totalProjectCost > 0 ? (cost.amount / feasibilityResults.totalProjectCost) * 100 : 0;

            // Add cost row
            costBreakdownRows += `
                <tr>
                    <td>${cost.costCategory}</td>
                    <td>${cost.costType || 'N/A'}</td>
                    <td class="num">${formatCurrencyPlain(cost.amount)}</td>
                    <td class="num">${percentage.toFixed(2)}%</td>
                </tr>`;
        });
    } else {
        // Fallback to calculated totals if no individual cost items
        const costItems = [
            { name: 'Cost of Purchase', amount: feasibilityResults.costOfPurchaseAmount, percentage: feasibilityResults.costOfPurchasePercentage },
            { name: 'Development Cost', amount: feasibilityResults.developmentCostAmount, percentage: feasibilityResults.developmentCostPercentage },
            { name: 'Approval and Survey Cost', amount: feasibilityResults.approvalSurveyCostAmount, percentage: feasibilityResults.approvalSurveyCostPercentage },
            { name: 'Utilities Cost', amount: feasibilityResults.utilitiesCostAmount, percentage: feasibilityResults.utilitiesCostPercentage },
            { name: 'Travelling Cost', amount: feasibilityResults.travellingCostAmount, percentage: feasibilityResults.travellingCostPercentage },
            { name: 'Sales & Advertising Cost', amount: feasibilityResults.salesAdvertisingCostAmount, percentage: feasibilityResults.salesAdvertisingCostPercentage },
            { name: 'Admin Cost', amount: feasibilityResults.adminCostAmount, percentage: feasibilityResults.adminCostPercentage },
            { name: 'Government Tax & Levy', amount: feasibilityResults.governmentTaxLevyCostAmount, percentage: feasibilityResults.governmentTaxLevyCostPercentage }
        ];

        costItems.forEach(item => {
            if (item.amount > 0) {
                costBreakdownRows += `
                    <tr>
                        <td>${item.name}</td>
                        <td>Calculated Total</td>
                        <td class="num">${formatCurrencyPlain(item.amount)}</td>
                        <td class="num">${item.percentage.toFixed(2)}%</td>
                    </tr>`;
            }
        });
    }

    const reportData: Record<string, string | number> = {
        ProjectName: inputs.projectName || "Site Project",
        ProjectLocation: inputs.projectLocation || "N/A",
        ProjectCategory: inputs.category || "Site Development",
        LandPerchPurchasingPrice: formatCurrencyPlain(feasibilityResults.landPerchPurchasingPrice),
        TotalLandPurchasingValue: formatCurrencyPlain(inputs.totalLandPurchasingValue),
        TotalLandExtent: inputs.landExtent.toFixed(2),
        NonSalableArea: feasibilityResults.nonSaleableExtent.toFixed(2),
        CommonReserveArea: feasibilityResults.commonReserveArea.toFixed(2),
        SalableArea: feasibilityResults.sellableExtent.toFixed(2),
        CostBreakdownRows: costBreakdownRows,
        TotalProjectCost: formatCurrencyPlain(feasibilityResults.totalProjectCost),
        TotalSaleValue: formatCurrencyPlain(feasibilityResults.totalSellingPrice),
        DiscountPercentage: inputs.discountPercentage.toFixed(1),
        DiscountAmount: formatCurrencyPlain(feasibilityResults.totalSellingPrice * (inputs.discountPercentage / 100)),
        AfterDiscountSaleIncome: formatCurrencyPlain(feasibilityResults.afterDiscountSaleIncome),
        TotalNetProfit: formatCurrencyPlain(feasibilityResults.totalNetProfit),
        ROI: feasibilityResults.returnOnInvestment.toFixed(2),
        ProfitMargin: feasibilityResults.profitMargin.toFixed(2),
        CostPerPerchDeveloped: formatCurrencyPlain(feasibilityResults.costPerPerchDeveloped),
        ReportDate: new Date().toLocaleDateString('en-GB'),
        ReportID: `SFR-${Date.now()}`,
        // Add detailed cost breakdown data
        CostOfPurchaseAmount: formatCurrencyPlain(feasibilityResults.costOfPurchaseAmount),
        DevelopmentCostAmount: formatCurrencyPlain(feasibilityResults.developmentCostAmount),
        ApprovalSurveyCostAmount: formatCurrencyPlain(feasibilityResults.approvalSurveyCostAmount),
        UtilitiesCostAmount: formatCurrencyPlain(feasibilityResults.utilitiesCostAmount),
        TravellingCostAmount: formatCurrencyPlain(feasibilityResults.travellingCostAmount),
        SalesAdvertisingCostAmount: formatCurrencyPlain(feasibilityResults.salesAdvertisingCostAmount),
        AdminCostAmount: formatCurrencyPlain(feasibilityResults.adminCostAmount),
        GovernmentTaxLevyCostAmount: formatCurrencyPlain(feasibilityResults.governmentTaxLevyCostAmount),
        TotalLandDevelopmentExpenses: formatCurrencyPlain(feasibilityResults.totalLandDevelopmentExpenses),
    };

    // Add mode-specific data to reportData
    if (mode === "feasibility") {
        Object.assign(reportData, {
            DevelopmentPeriod: inputs.developmentPeriod,
            SalesPeriod: inputs.salesPeriod,
            TotalProjectDuration: inputs.developmentPeriod + inputs.salesPeriod,
            FeasibilityStatus: feasibilityResults.totalNetProfit > 0 ? "FEASIBLE" : "NOT FEASIBLE",
        });
    } else if (mode === "estimation") {
        Object.assign(reportData, {
            CostOfPurchasePerUnit: formatCurrencyPlain(feasibilityResults.costOfPurchaseAmount / (inputs.landExtent || 1)),
            AvgDevCostPerPerch: formatCurrencyPlain(feasibilityResults.developmentCostAmount / (inputs.landExtent || 1)),
            EstimatedTimeline: inputs.developmentPeriod + inputs.salesPeriod,
            ConfidenceLevel: "High",
        });
    } else if (mode === "comparison") {
        const costDiff = feasibilityResults.totalProjectCost - estimationResults.totalProjectCost;
        
        // Cost differences
        const diffCostOfPurchase = feasibilityResults.costOfPurchaseAmount - estimationResults.costOfPurchaseAmount;
        const diffDevelopmentCost = feasibilityResults.developmentCostAmount - estimationResults.developmentCostAmount;
        const diffApprovalCost = feasibilityResults.approvalSurveyCostAmount - estimationResults.approvalSurveyCostAmount;
        const diffUtilitiesCost = feasibilityResults.utilitiesCostAmount - estimationResults.utilitiesCostAmount;
        const diffTravellingCost = feasibilityResults.travellingCostAmount - estimationResults.travellingCostAmount;
        const diffSalesAdvCost = feasibilityResults.salesAdvertisingCostAmount - estimationResults.salesAdvertisingCostAmount;
        const diffAdminCost = feasibilityResults.adminCostAmount - estimationResults.adminCostAmount;
        const diffTaxLevy = feasibilityResults.governmentTaxLevyCostAmount - estimationResults.governmentTaxLevyCostAmount;
        
        // Financial differences
        const diffSellingPrice = feasibilityResults.totalSellingPrice - estimationResults.totalSellingPrice;
        const diffAfterDiscount = feasibilityResults.afterDiscountSaleIncome - estimationResults.afterDiscountSaleIncome;
        const diffNetProfit = feasibilityResults.totalNetProfit - estimationResults.totalNetProfit;
        const diffROI = feasibilityResults.returnOnInvestment - estimationResults.returnOnInvestment;
        const diffProfitMargin = feasibilityResults.profitMargin - estimationResults.profitMargin;
        
        Object.assign(reportData, {
            // Feasibility costs
            FeasCostOfPurchase: formatCurrencyPlain(feasibilityResults.costOfPurchaseAmount),
            FeasDevelopmentCost: formatCurrencyPlain(feasibilityResults.developmentCostAmount),
            FeasApprovalCost: formatCurrencyPlain(feasibilityResults.approvalSurveyCostAmount),
            FeasUtilitiesCost: formatCurrencyPlain(feasibilityResults.utilitiesCostAmount),
            FeasTravellingCost: formatCurrencyPlain(feasibilityResults.travellingCostAmount),
            FeasSalesAdvCost: formatCurrencyPlain(feasibilityResults.salesAdvertisingCostAmount),
            FeasAdminCost: formatCurrencyPlain(feasibilityResults.adminCostAmount),
            FeasTaxLevy: formatCurrencyPlain(feasibilityResults.governmentTaxLevyCostAmount),
            FeasTotalCost: formatCurrencyPlain(feasibilityResults.totalProjectCost),
            
            // Estimation costs
            EstCostOfPurchase: formatCurrencyPlain(estimationResults.costOfPurchaseAmount),
            EstDevelopmentCost: formatCurrencyPlain(estimationResults.developmentCostAmount),
            EstApprovalCost: formatCurrencyPlain(estimationResults.approvalSurveyCostAmount),
            EstUtilitiesCost: formatCurrencyPlain(estimationResults.utilitiesCostAmount),
            EstTravellingCost: formatCurrencyPlain(estimationResults.travellingCostAmount),
            EstSalesAdvCost: formatCurrencyPlain(estimationResults.salesAdvertisingCostAmount),
            EstAdminCost: formatCurrencyPlain(estimationResults.adminCostAmount),
            EstTaxLevy: formatCurrencyPlain(estimationResults.governmentTaxLevyCostAmount),
            EstTotalCost: formatCurrencyPlain(estimationResults.totalProjectCost),
            
            // Cost differences
            DiffCostOfPurchase: formatCurrencyPlain(diffCostOfPurchase),
            DiffDevelopmentCost: formatCurrencyPlain(diffDevelopmentCost),
            DiffApprovalCost: formatCurrencyPlain(diffApprovalCost),
            DiffUtilitiesCost: formatCurrencyPlain(diffUtilitiesCost),
            DiffTravellingCost: formatCurrencyPlain(diffTravellingCost),
            DiffSalesAdvCost: formatCurrencyPlain(diffSalesAdvCost),
            DiffAdminCost: formatCurrencyPlain(diffAdminCost),
            DiffTaxLevy: formatCurrencyPlain(diffTaxLevy),
            DiffTotalCost: formatCurrencyPlain(costDiff),
            
            // Financial metrics - Feasibility
            FeasSellingPrice: formatCurrencyPlain(feasibilityResults.totalSellingPrice),
            FeasAfterDiscount: formatCurrencyPlain(feasibilityResults.afterDiscountSaleIncome),
            FeasNetProfit: formatCurrencyPlain(feasibilityResults.totalNetProfit),
            FeasROI: feasibilityResults.returnOnInvestment.toFixed(2),
            FeasProfitMargin: feasibilityResults.profitMargin.toFixed(2),
            
            // Financial metrics - Estimation
            EstSellingPrice: formatCurrencyPlain(estimationResults.totalSellingPrice),
            EstAfterDiscount: formatCurrencyPlain(estimationResults.afterDiscountSaleIncome),
            EstNetProfit: formatCurrencyPlain(estimationResults.totalNetProfit),
            EstROI: estimationResults.returnOnInvestment.toFixed(2),
            EstProfitMargin: estimationResults.profitMargin.toFixed(2),
            
            // Financial differences
            DiffSellingPrice: formatCurrencyPlain(diffSellingPrice),
            DiffAfterDiscount: formatCurrencyPlain(diffAfterDiscount),
            DiffNetProfit: formatCurrencyPlain(diffNetProfit),
            DiffROI: diffROI.toFixed(2),
            DiffProfitMargin: diffProfitMargin.toFixed(2),
            
            // Comparison summary
            VariancePercentage: ((costDiff / (estimationResults.totalProjectCost || 1)) * 100).toFixed(2),
            CostDifference: formatCurrencyPlain(costDiff),
            ROIDifference: (feasibilityResults.returnOnInvestment - estimationResults.returnOnInvestment).toFixed(2),
            RecommendedApproach: Math.abs(costDiff) < (estimationResults.totalProjectCost || 1) * 0.1 ? "Both approaches are similar" : costDiff < 0 ? "Feasibility approach recommended" : "Estimation approach recommended",
        });
    }

    const html = generateReportHTML(getReportTemplate(mode), reportData);
    downloadPDFReport(html, `Site-${mode.charAt(0).toUpperCase() + mode.slice(1)}-Report-${site.name}-${Date.now()}.pdf`);
};
    return (
        <div className="h-full w-full p-6">
            <ScrollArea className="h-full">
                <div className="space-y-6">
                    {/* Header */}
                    <div className="text-center space-y-2">
                        <h2 className="text-2xl font-bold">{mode === "feasibility" ? `Project Feasibility Calculator` : mode === "estimation" ? `Project Development Calculator` : `Cost Comparisan`}</h2>
                        <p className="text-muted-foreground">{site.name} - {site.city}</p>
                    </div>

                    {/* Project Information */}
                    <ProjectInformationDisplay inputs={inputs} site={site} mode={mode} />

                    {/* Calculate Button */}
                    <div className="flex justify-center gap-4">
                        <Button onClick={handleCalculate} size="lg">
                            {mode === "feasibility" ? `Calculate Project Feasibility` : mode === "estimation" ? `Calculate Project Estimation` : `Calculate Cost Comparison`}
                        </Button>
                    </div>

                    {/* Results */}
                    {showResults && (
                        <div className="space-y-6">
                            {/* Project Information Results */}
                            <CommonResultsDisplay inputs={inputs} results={feasibilityResults} />

                            {/* Cost Breakdown Results */}
                            {mode === "estimation" && <ResultsDisplaySpecific results={estimationResults} type="Estimation" />}

                            {/* Financial Results */}
                            {mode === "feasibility" && <ResultsDisplaySpecific results={feasibilityResults} type="Feasibility" />}

                            {/* Comparison Results */}
                            {mode === "comparison" && <CalculationComparison feasibilityResults={feasibilityResults} estimationResults={estimationResults} />}

                            {/* Download Button */}
                            <div className="flex justify-center">
                                <Button onClick={handleDownloadFeasibilityReport} variant="outline" size="lg">
                                    <Download className="w-full h-4 mr-2" />
                                    Download PDF Report
                                </Button>
                            </div>
                        </div>
                    )}
                </div>
            </ScrollArea>
        </div>
    );
};
