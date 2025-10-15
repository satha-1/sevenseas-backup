import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Download } from "lucide-react";
import { useProjectFeasibilityCalculations, type ProjectFeasibilityInputs } from "@/hooks/use-project-feasibility-calculations";
import { useSiteCosts } from "@/hooks/use-site-costs";
import type { Site } from "@/types/Site";
import React, { useEffect, useState } from "react";

interface SiteAnalysisProps {
    site: Site;
}

export const SiteAnalysis: React.FC<SiteAnalysisProps> = ({ site }) => {
    const { costs, loading: costsLoading } = useSiteCosts(site.id);

    const [showResults, setShowResults] = useState(false);

    // Initialize inputs with site data and costs
    const [inputs, setInputs] = useState<ProjectFeasibilityInputs>({
        // Project Information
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
        costOfPurchase: 0,
        developmentCost: 0,
        approvalSurveyCost: 0,
        utilitiesCost: 0,
        travellingCost: 0,
        salesAdvertisingCost: 0,
        adminCost: 0,
        governmentTaxLevy: 0,
        totalLandPurchasingValue: site.totalLandPurchasingValue || 0,
        landPerchPurchasingPrice: 0, // Calculate from totalLandPurchasingValue / landExtent if needed
        averageSalePricePerPerch: site.avgSalePricePerPerch || 0,
        discountPercentage: site.discountPercentage || 0,
    });

    // Reinitialize inputs when site changes
    useEffect(() => {
        setInputs({
            // Project Information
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
            costOfPurchase: 0,
            developmentCost: 0,
            approvalSurveyCost: 0,
            utilitiesCost: 0,
            travellingCost: 0,
            salesAdvertisingCost: 0,
            adminCost: 0,
            governmentTaxLevy: 0,
            totalLandPurchasingValue: site.totalLandPurchasingValue || 0,
            landPerchPurchasingPrice: 0, // Calculate from totalLandPurchasingValue / landExtent if needed

            // Sale Information
            averageSalePricePerPerch: site.avgSalePricePerPerch || 0,
            discountPercentage: site.discountPercentage || 0,
        });

        // Reset results when site changes
        setShowResults(false);
    }, [site.id, site.name, site.address, site.landExtent, site.size, site.nonSaleable, site.ownership, site.totalLandPurchasingValue, site.avgSalePricePerPerch, site.discountPercentage, site.createdAt]);

    // Update inputs when costs data is loaded
    useEffect(() => {
        if (costs.length > 0) {
            setInputs(prev => {
                const updated = { ...prev };

                costs.forEach(cost => {

                    switch (cost.costCategory) {
                        case 'COST OF PURCHASE':
                            updated.costOfPurchase += cost.amount;
                            break;
                        case 'DEVELOPMENT COST':
                            updated.developmentCost += cost.amount;
                            break;
                        case 'APPROVAL & SURVEY COST':
                            updated.approvalSurveyCost += cost.amount;
                            break;
                        case 'UTILITIES':
                            updated.utilitiesCost += cost.amount;
                            break;
                        case 'TRAVELLING':
                            updated.travellingCost += cost.amount;
                            break;
                        case 'COST OF SALES / ADVERTISING':
                            updated.salesAdvertisingCost += cost.amount;
                            break;
                        case 'COST OF ADMIN':
                            updated.adminCost += cost.amount;
                            break;

                    }

                    setInputs(updated);



                });

                return updated;
            });
        }
    }, [costs]);

    console.log("inputs", inputs);


    const results = useProjectFeasibilityCalculations(inputs);



    const handleCalculate = () => {
        setShowResults(true);
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-LK', {
            style: 'currency',
            currency: 'LKR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(amount);
    };

    const formatCurrencyPlain = (amount: number): string => {
        return new Intl.NumberFormat('en-LK', {
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(amount);
    };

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
          font-family: 'Segoe UI', 'Calibri', 'Arial', sans-serif;
          color: #1a1a1a;
          background-color: #f0f4f8;
          line-height: 1.4;
        }
    
        .page-container {
          width: 210mm;
          height: 297mm;
          margin: 0 auto;
          background: white;
          padding: 15mm 15mm;
          box-shadow: 0 2px 20px rgba(0,0,0,0.1);
          display: flex;
          flex-direction: column;
        }
    
        /* Header */
        .header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-bottom: 3px solid #1e3a8a;
          padding-bottom: 12px;
          margin-bottom: 15px;
        }
    
        .logo-container {
          display: flex;
          align-items: center;
          gap: 12px;
        }
    
        .logo {
          width: 55px;
          height: 55px;
          object-fit: contain;
        }
    
        .company-name {
          color: #1e40af;
        }
    
        .company-name h1 {
          margin: 0;
          font-size: 22px;
          font-weight: 600;
          letter-spacing: -0.5px;
        }
    
        .company-name p {
          margin: 2px 0 0 0;
          font-size: 11px;
          color: #64748b;
          font-weight: 500;
        }
    
        .header-badge {
          background: linear-gradient(135deg, #1e40af 0%, #3b82f6 100%);
          color: white;
          padding: 10px 16px;
          border-radius: 4px;
          text-align: center;
          box-shadow: 0 2px 8px rgba(30, 64, 175, 0.2);
        }
    
        .header-badge p {
          margin: 0;
          font-size: 11px;
          font-weight: 600;
          letter-spacing: 0.3px;
        }
    
        .header-badge em {
          font-style: normal;
          font-size: 10px;
          opacity: 0.9;
          display: block;
          margin-top: 2px;
        }
    
        /* Title */
        .title {
          text-align: center;
          background: linear-gradient(135deg, #1e40af 0%, #3b82f6 100%);
          color: white;
          padding: 14px 16px;
          margin: 15px 0;
          font-weight: 600;
          font-size: 16px;
          letter-spacing: 0.5px;
          border-radius: 2px;
          box-shadow: 0 2px 8px rgba(30, 64, 175, 0.15);
        }
    
        /* Report Metadata */
        .report-meta {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 6px 0;
          font-size: 8.5px;
          color: #64748b;
          border-bottom: 1px solid #e2e8f0;
          margin-bottom: 8px;
        }
    
        .report-id {
          font-family: 'Consolas', monospace;
          font-weight: 600;
          color: #475569;
        }
    
        /* Section Headers */
        .section-title {
          background: linear-gradient(to right, #e0e7ff 0%, #f8fafc 100%);
          text-align: center;
          padding: 8px 12px;
          margin: 12px 0 8px 0;
          font-weight: 600;
          font-size: 11px;
          letter-spacing: 0.8px;
          text-transform: uppercase;
          color: #1e40af;
          border-left: 4px solid #2563eb;
        }
    
        /* Tables */
        table {
          width: 100%;
          border-collapse: collapse;
          margin-bottom: 10px;
          font-size: 9.5px;
          background-color: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 2px;
          overflow: hidden;
        }
    
        table, th, td {
          border: 1px solid #e2e8f0;
        }
    
        th, td {
          padding: 7px 10px;
          vertical-align: middle;
        }
    
        th {
          background: linear-gradient(to bottom, #dbeafe 0%, #e0e7ff 100%);
          text-align: center;
          font-weight: 600;
          font-size: 9.5px;
          color: #1e40af;
          text-transform: uppercase;
          letter-spacing: 0.3px;
        }
    
        td {
          font-size: 9.5px;
          color: #334155;
        }
    
        td:first-child {
          font-weight: 500;
          color: #1e293b;
        }
    
        td strong {
          font-weight: 600;
          color: #1e293b;
        }
    
        .num {
          text-align: right;
          font-family: 'Consolas', 'Courier New', monospace;
          font-weight: 500;
          color: #1e293b;
        }
    
        .category-row {
          background: linear-gradient(to right, #3b82f6 0%, #60a5fa 100%);
          color: white;
          font-weight: 600;
          text-align: left;
        }
    
        .category-row td {
          vertical-align: middle;
          padding: 6px 10px;
          color: white;
          font-size: 9px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
    
        .subtotal-row {
          background: linear-gradient(to right, #1e40af 0%, #2563eb 100%);
          color: white;
          font-weight: 700;
        }
    
        .subtotal-row td {
          vertical-align: middle;
          padding: 8px 10px;
          color: white;
          font-size: 10px;
        }
    
        .highlight-row {
          background-color: #eff6ff;
        }
    
        /* Footer */
        .footer {
          margin-top: auto;
          padding-top: 12px;
        }
    
        .date-section {
          text-align: right;
          margin: 8px 0 10px 0;
          font-size: 9px;
        }
    
        .date-section p {
          margin: 2px 0;
          color: #1e293b;
          font-weight: 600;
        }
    
        .date-section small {
          font-size: 8px;
          color: #64748b;
          font-weight: 500;
        }
    
        .contact-bar {
          background: linear-gradient(135deg, #1e3a8a 0%, #1e40af 100%);
          color: white;
          padding: 10px 12px;
          text-align: center;
          border-radius: 2px;
          margin: 10px 0;
          font-size: 8px;
          line-height: 1.6;
        }
    
        .contact-bar strong {
          font-weight: 600;
          color: #dbeafe;
        }
    
        .disclaimer {
          font-size: 8px;
          margin-top: 8px;
          border-top: 2px solid #e2e8f0;
          padding-top: 8px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          color: #64748b;
        }
    
        .disclaimer div:last-child {
          font-family: 'Consolas', monospace;
          font-weight: 600;
          color: #475569;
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
          <div class="logo-container">
            <img class="logo" src="data:image/png;base64,LOGO_BASE64" alt="Seven Seas Logo" />
            <div class="company-name">
              <h1>sevenseas</h1>
              <p>Residence (Pvt) Ltd</p>
            </div>
          </div>
          <div class="header-badge">
            <p>Sevenseas Real Estate</p>
            <em>Feasibility Analysis</em>
          </div>
        </div>
    
        <!-- Report Metadata -->
        <div class="report-meta">
          <div class="report-id">Report ID: {{ReportID}}</div>
          <div><strong>Issue Date:</strong> {{ReportDate}}</div>
        </div>
    
        <!-- Title -->
        <div class="title">PROJECT FEASIBILITY REPORT - {{ProjectName}}</div>
    
        <!-- Project Details -->
        <div class="section-title">Project Information</div>
        <table>
          <tr><td><strong>Project Name</strong></td><td>{{ProjectName}}</td></tr>
          <tr><td><strong>Location</strong></td><td>{{ProjectLocation}}</td></tr>
          <tr><td><strong>Category</strong></td><td>{{ProjectCategory}}</td></tr>
          <tr class="highlight-row"><td><strong>Land Perch Purchasing Price</strong></td><td class="num"><strong>{{LandPerchPurchasingPrice}}</strong></td></tr>
          <tr class="highlight-row"><td><strong>Total Land Purchasing Value</strong></td><td class="num"><strong>{{TotalLandPurchasingValue}}</strong></td></tr>
        </table>
    
        <!-- Land Details -->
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
    
        <!-- Cost Breakdown -->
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
    
        <!-- Sales & Profitability -->
        <div class="section-title">Financial Performance Analysis</div>
        <table>
          <tbody>
            <tr><td><strong>Total Sale Value</strong></td><td class="num">{{TotalSaleValue}}</td></tr>
            <tr><td><strong>Discount ({{DiscountPercentage}}%)</strong></td><td class="num">({{DiscountAmount}})</td></tr>
            <tr class="highlight-row"><td><strong>Net Sale Income (After Discount)</strong></td><td class="num"><strong>{{AfterDiscountSaleIncome}}</strong></td></tr>
            <tr class="highlight-row"><td><strong>Total Net Profit</strong></td><td class="num"><strong>{{TotalNetProfit}}</strong></td></tr>
          </tbody>
        </table>
    
        <!-- Key Performance Indicators -->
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
    
        <!-- Footer -->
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
            <div>This is a computer-generated feasibility report for internal assessment purposes only</div>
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
            });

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
                const percentage = results.totalProjectCost > 0 ? (cost.amount / results.totalProjectCost) * 100 : 0;
                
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
                { name: 'Cost of Purchase', amount: results.costOfPurchaseAmount, percentage: results.costOfPurchasePercentage },
                { name: 'Development Cost', amount: results.developmentCostAmount, percentage: results.developmentCostPercentage },
                { name: 'Approval and Survey Cost', amount: results.approvalSurveyCostAmount, percentage: results.approvalSurveyCostPercentage },
                { name: 'Utilities Cost', amount: results.utilitiesCostAmount, percentage: results.utilitiesCostPercentage },
                { name: 'Travelling Cost', amount: results.travellingCostAmount, percentage: results.travellingCostPercentage },
                { name: 'Sales & Advertising Cost', amount: results.salesAdvertisingCostAmount, percentage: results.salesAdvertisingCostPercentage },
                { name: 'Admin Cost', amount: results.adminCostAmount, percentage: results.adminCostPercentage },
                { name: 'Government Tax & Levy', amount: results.governmentTaxLevyCostAmount, percentage: results.governmentTaxLevyCostPercentage }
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

        const reportData = {
            ProjectName: inputs.projectName || "Site Feasibility Project",
            ProjectLocation: inputs.projectLocation || "N/A",
            ProjectCategory: inputs.category || "Site Development",
            LandPerchPurchasingPrice: formatCurrencyPlain(results.landPerchPurchasingPrice),
            TotalLandPurchasingValue: formatCurrencyPlain(inputs.totalLandPurchasingValue),
            TotalLandExtent: inputs.landExtent.toFixed(2),
            NonSalableArea: results.nonSaleableExtent.toFixed(2),
            CommonReserveArea: results.commonReserveArea.toFixed(2),
            SalableArea: results.sellableExtent.toFixed(2),
            CostBreakdownRows: costBreakdownRows,
            TotalProjectCost: formatCurrencyPlain(results.totalProjectCost),
            TotalSaleValue: formatCurrencyPlain(results.totalSellingPrice),
            DiscountPercentage: inputs.discountPercentage.toFixed(1),
            DiscountAmount: formatCurrencyPlain(results.totalSellingPrice * (inputs.discountPercentage / 100)),
            AfterDiscountSaleIncome: formatCurrencyPlain(results.afterDiscountSaleIncome),
            TotalNetProfit: formatCurrencyPlain(results.totalNetProfit),
            ROI: results.returnOnInvestment.toFixed(2),
            ProfitMargin: results.profitMargin.toFixed(2),
            CostPerPerchDeveloped: formatCurrencyPlain(results.costPerPerchDeveloped),
            ReportDate: new Date().toLocaleDateString('en-GB'),
            ReportID: `SFR-${Date.now()}`,
        };

        const html = generateReportHTML(reportTemplate, reportData);
        downloadPDFReport(html, `Site-Feasibility-Report-${site.name}-${Date.now()}.pdf`);
    };

    return (
        <div className="h-full w-full p-6">
            <ScrollArea className="h-full">
                <div className="space-y-6">
                    {/* Header */}
                    <div className="text-center space-y-2">
                        <h2 className="text-2xl font-bold">Project Feasibility Calculator</h2>
                        <p className="text-muted-foreground">{site.name} - {site.city}</p>
                    </div>

                    {/* Project Information */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg">Project Information</CardTitle>
                        </CardHeader>
                        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <Label>Name of the Project</Label>
                                <p className="text-sm font-medium p-2 bg-muted rounded">{inputs.projectName || 'N/A'}</p>
                            </div>
                            <div>
                                <Label>Initialized Date</Label>
                                <p className="text-sm font-medium p-2 bg-muted rounded">{inputs.implementedDate || 'N/A'}</p>
                            </div>
                            <div>
                                <Label>Project Location</Label>
                                <p className="text-sm font-medium p-2 bg-muted rounded">{inputs.projectLocation || 'N/A'}</p>
                            </div>
                            <div>
                                <Label>Land Extent (Perch)</Label>
                                <p className="text-sm font-medium p-2 bg-muted rounded">{inputs.landExtent}</p>
                            </div>
                            <div>
                                <Label>Non-Saleable (%)</Label>
                                <p className="text-sm font-medium p-2 bg-muted rounded">{inputs.nonSaleable}</p>
                            </div>
                            <div>
                                <Label>Ownership of Company (%)</Label>
                                <p className="text-sm font-medium p-2 bg-muted rounded">{inputs.ownershipOfCompany}</p>
                            </div>
                            <div>
                                <Label>Total Land Purchasing Value </Label>
                                <p className="text-sm font-medium p-2 bg-muted rounded">{inputs.totalLandPurchasingValue}</p>
                            </div>
                        </CardContent>
                    </Card>



                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg">Sale Information</CardTitle>
                        </CardHeader>
                        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <Label>Average Sale Price Per Perch</Label>
                                <p className="text-sm font-medium p-2 bg-muted rounded">{formatCurrency(inputs.averageSalePricePerPerch)}</p>
                            </div>
                            <div>
                                <Label>Discount Percentage (%)</Label>
                                <p className="text-sm font-medium p-2 bg-muted rounded">{inputs.discountPercentage}%</p>
                            </div>
                        </CardContent>
                    </Card>





                    {/* Cost Breakdown */}

                    {costsLoading ? (
                        <p>Loading cost breakdown...</p>
                    ) : (
                        <div className="space-y-4">
                            <h3 className="text-lg font-semibold">Cost Breakdown</h3>
                            {costs.length > 0 ? (
                                costs.map((cost, index) => (
                                    <Card key={index} className="border border-muted-foreground/10">
                                        <CardHeader>
                                            <CardTitle className="text-base">{cost.costCategory} - {cost.costType}</CardTitle>
                                        </CardHeader>
                                        <CardContent className="space-y-1">
                                            <div className="flex gap-x-2">
                                                <span className="font-medium">Amount:</span>
                                                <span>{formatCurrency(cost.amount)}</span>
                                            </div>

                                        </CardContent>
                                    </Card>
                                ))
                            ) : (
                                <p className="text-muted-foreground">No costs available for this site.</p>
                            )}
                        </div>
                    )}

                    {/* Calculate Button */}
                    <div className="flex justify-center gap-4">
                        <Button onClick={handleCalculate} size="lg">
                            Calculate Project Feasibility
                        </Button>
                        {showResults && (
                            <Button onClick={handleDownloadFeasibilityReport} variant="outline" size="lg">
                                <Download className="w-4 h-4 mr-2" />
                                Download PDF Report
                            </Button>
                        )}
                    </div>
                    {/* Results */}
                    {showResults && (
                        <div className="space-y-6">
                            {/* Project Information Results */}
                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-lg">Project Information</CardTitle>
                                </CardHeader>
                                <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="flex justify-between">
                                        <span className="font-medium">Name of the Project:</span>
                                        <span>{inputs.projectName || 'N/A'}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="font-medium">Location of Land:</span>
                                        <span>{inputs.projectLocation || 'N/A'}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="font-medium">Category:</span>
                                        <span>{inputs.category || 'N/A'}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="font-medium">Land Perch Purchasing Price:</span>
                                        <span>{formatCurrency(results.landPerchPurchasingPrice)}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="font-medium">Total Land Purchasing Value:</span>
                                        <span>{formatCurrency(inputs.totalLandPurchasingValue)}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="font-medium">Total Land Extent:</span>
                                        <span>{inputs.landExtent} perch</span>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Area Analysis Results */}
                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-lg">Area Analysis</CardTitle>
                                </CardHeader>
                                <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <div className="flex justify-between">
                                        <span className="font-medium">Non-Saleable Extent:</span>
                                        <span>{results.nonSaleableExtent.toFixed(2)} perch</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="font-medium">Common Reserve Area Extent:</span>
                                        <span>{results.commonReserveArea.toFixed(2)} perch</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="font-medium">Sellable Extent:</span>
                                        <span>{results.sellableExtent.toFixed(2)} perch</span>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Cost Breakdown Results */}
                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-lg">Cost Breakdown</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-3">
                                    <div className="flex justify-between p-2 bg-muted rounded">
                                        <span className="font-medium">Cost of Purchase:</span>
                                        <span>{formatCurrency(results.costOfPurchaseAmount)} ({results.costOfPurchasePercentage.toFixed(2)}%)</span>
                                    </div>
                                    <div className="flex justify-between p-2 bg-muted rounded">
                                        <span className="font-medium">Development Cost:</span>
                                        <span>{formatCurrency(results.developmentCostAmount)} ({results.developmentCostPercentage.toFixed(2)}%)</span>
                                    </div>
                                    <div className="flex justify-between p-2 bg-muted rounded">
                                        <span className="font-medium">Approval and Survey Cost:</span>
                                        <span>{formatCurrency(results.approvalSurveyCostAmount)} ({results.approvalSurveyCostPercentage.toFixed(2)}%)</span>
                                    </div>
                                    <div className="flex justify-between p-2 bg-muted rounded">
                                        <span className="font-medium">Utilities Cost:</span>
                                        <span>{formatCurrency(results.utilitiesCostAmount)} ({results.utilitiesCostPercentage.toFixed(2)}%)</span>
                                    </div>
                                    <div className="flex justify-between p-2 bg-muted rounded">
                                        <span className="font-medium">Travelling Cost:</span>
                                        <span>{formatCurrency(results.travellingCostAmount)} ({results.travellingCostPercentage.toFixed(2)}%)</span>
                                    </div>
                                    <div className="flex justify-between p-2 bg-muted rounded">
                                        <span className="font-medium">Cost of Sales / Advertising:</span>
                                        <span>{formatCurrency(results.salesAdvertisingCostAmount)} ({results.salesAdvertisingCostPercentage.toFixed(2)}%)</span>
                                    </div>
                                    <div className="flex justify-between p-2 bg-muted rounded">
                                        <span className="font-medium">Cost of Admin:</span>
                                        <span>{formatCurrency(results.adminCostAmount)} ({results.adminCostPercentage.toFixed(2)}%)</span>
                                    </div>
                                    <div className="flex justify-between p-2 bg-muted rounded">
                                        <span className="font-medium">Government Tax & Levy Cost:</span>
                                        <span>{formatCurrency(results.governmentTaxLevyCostAmount)} ({results.governmentTaxLevyCostPercentage.toFixed(2)}%)</span>
                                    </div>

                                    <div className="flex justify-between p-2 bg-muted rounded">
                                        <span className="font-medium">Total Land Purchasing Price:</span>
                                        <span>{formatCurrency(results.totalLandPurchasingPrice)} ({results.totalLandPurchasingPricePercentage.toFixed(2)}%)</span>
                                    </div>

                                    <div className="flex justify-between p-2 bg-primary/10 rounded font-semibold border-2 border-primary/20 mt-4">
                                        <span>Total Development Cost of Project:</span>
                                        <span>{formatCurrency(results.totalLandDevelopmentExpenses)}</span>
                                    </div>


                                    <div className="flex justify-between p-2 bg-primary/10 rounded font-semibold border-2 border-primary/20 mt-4">
                                        <span>Total Cost of Project:</span>
                                        <span>{formatCurrency(results.totalProjectCost)} (100%)</span>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Financial Results */}
                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-lg">Financial Analysis</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="p-4 bg-blue-50 rounded-lg">
                                            <p className="text-sm text-muted-foreground">Selling Price Total</p>
                                            <p className="text-xl font-bold text-blue-700">{formatCurrency(results.totalSellingPrice)}</p>
                                        </div>
                                        <div className="p-4 bg-indigo-50 rounded-lg">
                                            <p className="text-sm text-muted-foreground">After Discount Sale Income</p>
                                            <p className="text-xl font-bold text-indigo-700">{formatCurrency(results.afterDiscountSaleIncome)}</p>
                                        </div>
                                        <div className="p-4 bg-green-50 rounded-lg">
                                            <p className="text-sm text-muted-foreground">Total Net Profit</p>
                                            <p className="text-xl font-bold text-green-700">{formatCurrency(results.totalNetProfit)}</p>
                                        </div>
                                        <div className="p-4 bg-purple-50 rounded-lg">
                                            <p className="text-sm text-muted-foreground">Return on Investment (ROI)</p>
                                            <p className="text-xl font-bold text-purple-700">{results.returnOnInvestment.toFixed(2)}%</p>
                                        </div>
                                        <div className="p-4 bg-orange-50 rounded-lg">
                                            <p className="text-sm text-muted-foreground">Profit Margin</p>
                                            <p className="text-xl font-bold text-orange-700">{results.profitMargin.toFixed(2)}%</p>
                                        </div>
                                        <div className="p-4 bg-teal-50 rounded-lg">
                                            <p className="text-sm text-muted-foreground">Cost per Perch Developed</p>
                                            <p className="text-xl font-bold text-teal-700">{formatCurrency(results.costPerPerchDeveloped)}</p>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    )}
                </div>
            </ScrollArea>
        </div>
    );
};
