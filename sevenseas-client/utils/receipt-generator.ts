import html2canvas from 'html2canvas';

// Receipt template with inline styles for better html2canvas compatibility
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
    return `LKR ${amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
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
<div style="font-family: Arial, sans-serif; width: 760px; margin: 0; padding: 20px; color: #333; line-height: 1.4; background: white;">
  <div style="border: 2px solid #4a7c39; padding: 20px; background: white;">
    
    <!-- Header -->
    <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 3px solid #4a7c39; padding-bottom: 15px; margin-bottom: 25px;">
      <div style="display: flex; align-items: center;">
        <div style="width: 80px; height: 80px; margin-right: 15px; background: #4a7c39; display: flex; align-items: center; justify-content: center; color: white; font-size: 24px; font-weight: bold;">
          SS
        </div>
        <div style="color: #4a7c39;">
          <h1 style="margin: 0; font-size: 28px; font-weight: bold;">sevenseas</h1>
          <p style="margin: 2px 0; font-size: 14px;">Real Estate (Pvt) Ltd</p>
          <p style="margin: 2px 0; font-size: 14px;">Land Development & Property Sales</p>
        </div>
      </div>
      <div style="text-align: right; color: #4a7c39;">
        <h2 style="margin: 0; font-size: 24px; font-weight: bold;">PAYMENT RECEIPT</h2>
        <p style="margin: 2px 0; font-size: 12px;">Receipt No: <strong>${paymentData.receiptNumber}</strong></p>
        <p style="margin: 2px 0; font-size: 12px;">Date: <strong>${formatDate(paymentData.paymentDate)}</strong></p>
        <p style="margin: 2px 0; font-size: 12px;">Time: <strong>${formatTime(paymentData.paymentDate)}</strong></p>
      </div>
    </div>

    <!-- Title -->
    <div style="text-align: center; border: 2px solid #4a7c39; background: #4a7c39; color: white; padding: 12px; margin: 25px 0; font-weight: bold; font-size: 20px; text-transform: uppercase;">
      Payment Confirmation
    </div>

    <!-- Amount Box -->
    <div style="text-align: center; border: 3px solid #4a7c39; background: #4a7c39; color: white; padding: 20px; margin: 25px 0;">
      <h2 style="margin: 0; font-size: 18px; font-weight: normal;">Amount Received</h2>
      <div style="font-size: 36px; font-weight: bold; margin: 10px 0;">${formatCurrency(paymentData.paymentAmount)}</div>
      <p style="margin: 0;">Payment Type: ${paymentData.paymentType.toUpperCase()}</p>
    </div>

    <!-- Customer & Payment Info Grid -->
    <div style="display: flex; gap: 20px; margin: 20px 0;">
      <div style="flex: 1; border: 1px solid #ddd; padding: 15px; border-radius: 5px; background: #f9f9f9;">
        <h3 style="margin: 0 0 10px 0; color: #4a7c39; font-size: 16px; border-bottom: 1px solid #4a7c39; padding-bottom: 5px;">Customer Information</h3>
        <div style="display: flex; justify-content: space-between; margin: 8px 0; font-size: 14px;">
          <span style="font-weight: bold; color: #555;">Name:</span>
          <span style="color: #333;">${paymentData.buyerName}</span>
        </div>
        <div style="display: flex; justify-content: space-between; margin: 8px 0; font-size: 14px;">
          <span style="font-weight: bold; color: #555;">Mobile:</span>
          <span style="color: #333;">${paymentData.buyerMobile}</span>
        </div>
        <div style="display: flex; justify-content: space-between; margin: 8px 0; font-size: 14px;">
          <span style="font-weight: bold; color: #555;">NIC:</span>
          <span style="color: #333;">${paymentData.buyerNIC}</span>
        </div>
      </div>

      <div style="flex: 1; border: 1px solid #ddd; padding: 15px; border-radius: 5px; background: #f9f9f9;">
        <h3 style="margin: 0 0 10px 0; color: #4a7c39; font-size: 16px; border-bottom: 1px solid #4a7c39; padding-bottom: 15px;">Payment Details</h3>
        <div style="display: flex; justify-content: space-between; margin: 8px 0; font-size: 14px;">
          <span style="font-weight: bold; color: #555;">Method:</span>
          <span style="color: #333;">${paymentData.paymentMethod.replace('_', ' ').toUpperCase()}</span>
        </div>
        <div style="display: flex; justify-content: space-between; margin: 8px 0; font-size: 14px;">
          <span style="font-weight: bold; color: #555;">Type:</span>
          <span style="color: #333;">${paymentData.paymentType.toUpperCase()}</span>
        </div>
        ${paymentData.installmentNumber ? `
        <div style="display: flex; justify-content: space-between; margin: 8px 0; font-size: 14px;">
          <span style="font-weight: bold; color: #555;">Installment:</span>
          <span style="color: #333;">#${paymentData.installmentNumber}</span>
        </div>
        ` : ''}
      </div>
    </div>

    <!-- Property Info -->
    <div style="background: #f0f8f0; border: 1px solid #4a7c39; padding: 15px; margin: 20px 0; border-radius: 5px;">
      <div style="display: flex; justify-content: space-between; margin: 8px 0; font-size: 14px;">
        <span style="font-weight: bold; color: #555;">Project Site:</span>
        <span style="color: #333;">${paymentData.siteName}</span>
      </div>
      <div style="margin: 10px 0;">
        <span style="font-weight: bold; color: #555;">Lot Numbers:</span>
        <div style="margin-top: 10px;">
          ${paymentData.lotNumbers.map(lotNum => `<span style="background: #4a7c39; color: white; padding: 4px 12px; border-radius: 15px; font-size: 12px; font-weight: bold; margin-right: 8px;">Lot ${lotNum}</span>`).join('')}
        </div>
      </div>
    </div>

    ${paymentData.notes ? `
    <!-- Notes -->
    <div style="background: #fff8e1; border: 1px solid #ffb74d; border-radius: 5px; padding: 15px; margin: 20px 0;">
      <h3 style="margin: 0 0 10px 0; color: #f57c00;">Additional Notes</h3>
      <p style="margin: 0;">${paymentData.notes}</p>
    </div>
    ` : ''}

    <!-- Signature Section -->
    <div style="margin-top: 40px; display: flex; justify-content: space-between;">
      <div style="text-align: center; width: 200px;">
        <div style="border-top: 1px solid #333; margin-top: 40px; padding-top: 5px; font-size: 12px;">Received By</div>
      </div>
      <div style="border: 2px dashed #ccc; width: 120px; height: 80px; margin: 20px auto; display: flex; align-items: center; justify-content: center; font-size: 10px; color: #999;">
        Company Seal
      </div>
      <div style="text-align: center; width: 200px;">
        <div style="border-top: 1px solid #333; margin-top: 40px; padding-top: 5px; font-size: 12px;">Authorized Signature</div>
      </div>
    </div>

    <!-- Footer -->
    <div style="margin-top: 30px; font-size: 12px;">
      <div style="background-color: #4a7c39; color: white; padding: 15px; text-align: center; border-radius: 5px; margin: 20px 0; font-size: 13px; line-height: 1.6;">
        <strong>sevenseas Real Estate (Pvt) Ltd</strong><br>
        No 374/B, Vidyaloka Mawatha, Hokandara South, Hokandara<br>
        Contact: 0777 577 299 | 0117 134 455 | sevenseas7777@icloud.com
      </div>
      <div style="font-size: 10px; margin-top: 15px; border-top: 1px solid #ccc; padding-top: 10px; display: flex; justify-content: space-between; color: #666;">
        <div>This is a computer-generated receipt and does not require a signature for validation</div>
        <div>Receipt ID: ${paymentData.receiptNumber} | Generated: ${formatDate(new Date())} ${formatTime(new Date())}</div>
      </div>
    </div>
    
  </div>
</div>`;
};

// Function to convert HTML to image and download
export const downloadReceiptAsImage = async (
  paymentData: any,
  filename: string = 'payment-receipt'
) => {
  try {
    // Create a visible but off-screen container for proper rendering
    const container = document.createElement('div');
    
    // Set up container styles for proper rendering
    Object.assign(container.style, {
      position: 'absolute',
      left: '-9999px',
      top: '0px',
      width: '800px',
      height: 'auto',
      fontFamily: 'Arial, sans-serif',
      backgroundColor: 'white',
      color: '#333',
      lineHeight: '1.4',
      visibility: 'visible', // Keep visible for html2canvas
      opacity: '1'
    });
    
    // Generate and set content
    container.innerHTML = generateReceiptHTML(paymentData);
    
    // Add to DOM
    document.body.appendChild(container);

    // Wait for content to render and fonts to load
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Force layout calculation
    const rect = container.getBoundingClientRect();
    const actualHeight = Math.max(container.scrollHeight, container.offsetHeight, 800);
    
    console.log('Debug - Container info:', {
      innerHTML: container.innerHTML.length > 0 ? 'Has content' : 'No content',
      dimensions: { width: rect.width, height: actualHeight },
      scrollHeight: container.scrollHeight,
      offsetHeight: container.offsetHeight
    });

    // Capture with html2canvas using better options
    const canvas = await html2canvas(container, {
      allowTaint: true,
      useCORS: true,
      backgroundColor: '#ffffff',
      logging: false,
      scale: 2, // Higher resolution
      width: 800,
      height: actualHeight,
      scrollX: 0,
      scrollY: 0,
      windowWidth: 800,
      windowHeight: actualHeight,
      ignoreElements: (element: any) => {
        // Don't ignore any elements
        return false;
      }
    } as any);

    // Clean up DOM
    if (container.parentNode) {
      document.body.removeChild(container);
    }

    console.log('Canvas created:', {
      width: canvas.width,
      height: canvas.height,
      hasData: canvas.toDataURL().length > 1000
    });

    // Convert and download
    return new Promise<void>((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (!blob) {
          reject(new Error('Failed to create blob from canvas'));
          return;
        }
        
        console.log('Blob created:', blob.size, 'bytes');
        
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        
        link.href = url;
        link.download = `${filename}.jpg`;
        link.style.display = 'none';
        
        document.body.appendChild(link);
        link.click();
        
        // Clean up
        setTimeout(() => {
          if (link.parentNode) {
            document.body.removeChild(link);
          }
          URL.revokeObjectURL(url);
          resolve();
        }, 100);
        
      }, 'image/jpeg', 0.95);
    });

  } catch (error) {
    console.error('Receipt generation error:', error);
    throw new Error('Failed to generate receipt: ' + (error instanceof Error ? error.message : String(error)));
  }
};

// Alternative canvas-based receipt generator
export const generateReceiptCanvas = (paymentData: any): HTMLCanvasElement => {
  const canvas = document.createElement('canvas');
  canvas.width = 800;
  canvas.height = 1000;
  const ctx = canvas.getContext('2d')!;

  // Set background
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Set default font
  ctx.font = '16px Arial, sans-serif';
  ctx.fillStyle = '#333333';

  let y = 80;

  // Header
  ctx.fillStyle = '#4a7c39';
  ctx.fillRect(40, y, 720, 3);
  y += 30;

  // Company name
  ctx.fillStyle = '#4a7c39';
  ctx.font = 'bold 28px Arial';
  ctx.fillText('sevenseas', 40, y);
  y += 25;

  ctx.font = '14px Arial';
  ctx.fillText('Real Estate (Pvt) Ltd', 40, y);
  y += 30;

  // Receipt title on the right
  ctx.textAlign = 'right';
  ctx.font = 'bold 24px Arial';
  ctx.fillText('PAYMENT RECEIPT', 760, y - 55);
  
  ctx.font = '12px Arial';
  ctx.fillText(`Receipt No: ${paymentData.receiptNumber}`, 760, y - 30);
  ctx.fillText(`Date: ${paymentData.paymentDate.toDateString()}`, 760, y - 10);

  y += 50;

  // Title box
  ctx.fillStyle = '#4a7c39';
  ctx.fillRect(40, y, 720, 50);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 20px Arial';
  ctx.textAlign = 'center';
  ctx.fillText('PAYMENT CONFIRMATION', 400, y + 32);

  y += 80;

  // Amount box
  ctx.fillStyle = '#4a7c39';
  ctx.fillRect(200, y, 400, 80);
  ctx.fillStyle = '#ffffff';
  ctx.font = '18px Arial';
  ctx.fillText('Amount Received', 400, y + 25);
  ctx.font = 'bold 32px Arial';
  ctx.fillText(`LKR ${paymentData.paymentAmount.toLocaleString()}`, 400, y + 55);

  y += 120;

  // Customer info
  ctx.fillStyle = '#333333';
  ctx.font = 'bold 16px Arial';
  ctx.textAlign = 'left';
  ctx.fillText('Customer Information', 40, y);
  y += 25;

  ctx.font = '14px Arial';
  ctx.fillText(`Name: ${paymentData.buyerName}`, 40, y);
  y += 20;
  ctx.fillText(`Mobile: ${paymentData.buyerMobile}`, 40, y);
  y += 20;
  ctx.fillText(`NIC: ${paymentData.buyerNIC}`, 40, y);
  y += 40;

  // Payment details
  ctx.font = 'bold 16px Arial';
  ctx.fillText('Payment Details', 40, y);
  y += 25;

  ctx.font = '14px Arial';
  ctx.fillText(`Method: ${paymentData.paymentMethod.replace('_', ' ').toUpperCase()}`, 40, y);
  y += 20;
  ctx.fillText(`Type: ${paymentData.paymentType.toUpperCase()}`, 40, y);
  y += 20;

  if (paymentData.installmentNumber) {
    ctx.fillText(`Installment: #${paymentData.installmentNumber}`, 40, y);
    y += 20;
  }

  y += 20;

  // Property info
  ctx.font = 'bold 16px Arial';
  ctx.fillText('Property Information', 40, y);
  y += 25;

  ctx.font = '14px Arial';
  ctx.fillText(`Project Site: ${paymentData.siteName}`, 40, y);
  y += 20;
  ctx.fillText(`Lot Numbers: ${paymentData.lotNumbers.join(', ')}`, 40, y);
  y += 40;

  // Notes if any
  if (paymentData.notes) {
    ctx.font = 'bold 16px Arial';
    ctx.fillText('Notes', 40, y);
    y += 25;
    ctx.font = '14px Arial';
    ctx.fillText(paymentData.notes, 40, y);
    y += 40;
  }

  // Footer
  y = canvas.height - 120;
  ctx.fillStyle = '#4a7c39';
  ctx.fillRect(40, y, 720, 60);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 14px Arial';
  ctx.textAlign = 'center';
  ctx.fillText('sevenseas Real Estate (Pvt) Ltd', 400, y + 20);
  ctx.font = '12px Arial';
  ctx.fillText('No 374/B, Vidyaloka Mawatha, Hokandara South, Hokandara', 400, y + 35);
  ctx.fillText('Contact: 0777 577 299 | 0117 134 455 | sevenseas7777@icloud.com', 400, y + 50);

  return canvas;
};

// Download receipt using canvas method (more reliable)
export const downloadReceiptAsImageCanvas = async (
  paymentData: any,
  filename: string = 'payment-receipt'
) => {
  try {
    const canvas = generateReceiptCanvas(paymentData);
    
    return new Promise<void>((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (!blob) {
          reject(new Error('Failed to create canvas blob'));
          return;
        }
        
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${filename}.jpg`;
        link.style.display = 'none';
        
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
    console.error('Canvas receipt generation error:', error);
    throw new Error('Failed to generate canvas receipt');
  }
};

// Generate a unique receipt number
export const generateReceiptNumber = () => {
  const now = new Date();
  const year = now.getFullYear().toString().slice(-2);
  const month = (now.getMonth() + 1).toString().padStart(2, '0');
  const day = now.getDate().toString().padStart(2, '0');
  const random = Math.floor(Math.random() * 9999).toString().padStart(4, '0');
  return `SS${year}${month}${day}${random}`;
};