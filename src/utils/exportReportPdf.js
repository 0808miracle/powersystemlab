import { jsPDF } from 'jspdf';

/**
 * Generates a clean, 1-page professional Engineering Protection Report PDF using jsPDF (0 external API).
 * Includes:
 * - Header: Power Systems Lab - Protection Report
 * - System/Simulation Context parameters
 * - Standard Table: Device, Rating, Fault Current, Trip Time, Result
 * - Selectivity Lab special: Big PASS/FAIL badge + CTI Table
 * - Footer: "Generated per IEC 60269/60898/60947-2 - For education, verify with manufacturer datasheet"
 * - Supports Web Share API on mobile, with fallback to direct PDF download.
 */
export async function exportProtectionReportPdf(data) {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const pageWidth = 210;
  const pageHeight = 297;
  const margin = 12;
  const contentWidth = pageWidth - margin * 2;

  const now = new Date();
  const dateStr = now.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  const timeStr = now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

  // -------------------------------------------------------------
  // 1. TOP HEADER BANNER (Dark Navy Gradient Aesthetic)
  // -------------------------------------------------------------
  doc.setFillColor(15, 23, 42); // #0F172A
  doc.rect(margin, margin, contentWidth, 24, 'F');

  // Accent Line at top of header
  doc.setFillColor(147, 51, 234); // Purple #9333EA
  doc.rect(margin, margin, contentWidth, 2, 'F');

  // Header Title
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text('Power Systems Lab - Protection Report', margin + 6, margin + 11);

  // Subtitle / Standard / Timestamp
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(203, 213, 225); // Slate 300
  const labTitle = data.labTitle || 'Protection & Discrimination Analysis';
  const standard = data.standard || 'IEC 60269 / IEC 60898-1 / IEC 60947-2 / IEEE 1584';
  doc.text(`${labTitle}  •  ${standard}`, margin + 6, margin + 18);

  // Date / Time on right
  doc.setFontSize(7.5);
  doc.setTextColor(148, 163, 184); // Slate 400
  doc.text(`Generated: ${dateStr} ${timeStr}`, pageWidth - margin - 6, margin + 18, { align: 'right' });

  let cursorY = margin + 29;

  // -------------------------------------------------------------
  // 2. SYSTEM & SIMULATION CONDITIONS BOX
  // -------------------------------------------------------------
  doc.setFillColor(248, 250, 252); // Slate 50
  doc.setDrawColor(226, 232, 240); // Slate 200
  doc.roundedRect(margin, cursorY, contentWidth, 18, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(51, 65, 85);
  doc.text('SIMULATION & OPERATING CONDITIONS', margin + 4, cursorY + 5.5);

  const sysParams = data.systemParams || [
    { label: 'System Voltage', value: '400 V (3-Phase) / 230 V (1-Phase)' },
    { label: 'Prospective Fault', value: `${data.faultCurrentA || 1000} A` },
    { label: 'Operating Frequency', value: '50 Hz' },
    { label: 'Ambient Temperature', value: '30 °C' }
  ];

  const colWidth = contentWidth / sysParams.length;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);

  sysParams.forEach((param, i) => {
    const x = margin + 4 + i * colWidth;
    doc.setTextColor(100, 116, 139);
    doc.text(param.label + ':', x, cursorY + 11);
    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'bold');
    doc.text(String(param.value), x, cursorY + 15);
    doc.setFont('helvetica', 'normal');
  });

  cursorY += 23;

  // -------------------------------------------------------------
  // 3. SELECTIVITY LAB: BIG PASS / FAIL BADGE
  // -------------------------------------------------------------
  if (data.isSelectivityLab) {
    const isPass = !!data.isSelective;
    const badgeHeight = 22;

    if (isPass) {
      doc.setFillColor(240, 253, 244); // Emerald 50
      doc.setDrawColor(34, 197, 94); // Emerald 500
    } else {
      doc.setFillColor(254, 242, 242); // Red 50
      doc.setDrawColor(239, 68, 68); // Red 500
    }

    doc.setLineWidth(0.8);
    doc.roundedRect(margin, cursorY, contentWidth, badgeHeight, 2.5, 2.5, 'FD');
    doc.setLineWidth(0.2);

    // Left Icon/Badge Box
    if (isPass) {
      doc.setFillColor(22, 163, 74); // Emerald 600
    } else {
      doc.setFillColor(220, 38, 38); // Red 600
    }
    doc.roundedRect(margin + 3, cursorY + 3, 38, badgeHeight - 6, 1.5, 1.5, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.text(isPass ? 'PASS' : 'FAIL', margin + 22, cursorY + 10, { align: 'center' });
    doc.setFontSize(6.5);
    doc.text(isPass ? '100% SELECTIVE' : 'MISCOORDINATED', margin + 22, cursorY + 14, { align: 'center' });

    // Verdict Text
    doc.setTextColor(isPass ? 21 : 153, isPass ? 128 : 27, isPass ? 61 : 27);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.text(data.verdictTitle || (isPass ? 'Full Series Discrimination Achieved' : 'Selectivity Failure Detected'), margin + 46, cursorY + 7.5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(51, 65, 85);
    const verdictMsg = data.verdictMessage || (isPass
      ? 'Downstream branch device successfully isolates the prospective fault current with sufficient CTI margin without tripping upstream feeder or service incomer.'
      : 'Upstream breaker trips simultaneously with or before downstream branch device. Unnecessary building/panel blackout occurs under fault conditions.');
    
    // Split text to fit width
    const splitText = doc.splitTextToSize(verdictMsg, contentWidth - 50);
    doc.text(splitText, margin + 46, cursorY + 12);

    cursorY += badgeHeight + 5;
  }

  // -------------------------------------------------------------
  // 4. MAIN RESULTS TABLE: Device, Rating, Fault Current, Trip Time, Result
  // -------------------------------------------------------------
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(15, 23, 42);
  doc.text('PROTECTION DEVICE OPERATING MATRIX', margin, cursorY);
  cursorY += 3;

  // Table Column Widths (Sum = contentWidth = 186mm)
  const cols = [
    { title: 'Device', width: 44, align: 'left' },
    { title: 'Rating / Curve', width: 44, align: 'left' },
    { title: 'Fault Current', width: 30, align: 'center' },
    { title: 'Trip Time', width: 34, align: 'center' },
    { title: 'Result', width: 34, align: 'center' }
  ];

  // Table Header Row
  doc.setFillColor(30, 41, 59); // Slate 800
  doc.rect(margin, cursorY, contentWidth, 7, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);

  let currentX = margin;
  cols.forEach(col => {
    const textX = col.align === 'center' ? currentX + col.width / 2 : currentX + 3;
    doc.text(col.title, textX, cursorY + 4.8, { align: col.align });
    currentX += col.width;
  });

  cursorY += 7;

  // Table Data Rows
  const rows = data.devices || [
    { device: 'Protection Device', rating: 'Standard Rating', faultCurrent: `${data.faultCurrentA || 1000} A`, tripTime: '0.020 s', result: 'CLEARED' }
  ];

  doc.setFontSize(7.5);
  rows.forEach((r, idx) => {
    const rowHeight = 7.5;
    const isEven = idx % 2 === 0;

    doc.setFillColor(isEven ? 255 : 248, isEven ? 255 : 250, isEven ? 255 : 252);
    doc.setDrawColor(226, 232, 240);
    doc.rect(margin, cursorY, contentWidth, rowHeight, 'FD');

    let x = margin;

    // Col 1: Device
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(15, 23, 42);
    doc.text(r.device, x + 3, cursorY + 5, { align: 'left' });
    x += cols[0].width;

    // Col 2: Rating
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(51, 65, 85);
    doc.text(r.rating, x + 3, cursorY + 5, { align: 'left' });
    x += cols[1].width;

    // Col 3: Fault Current
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(30, 41, 59);
    doc.text(r.faultCurrent, x + cols[2].width / 2, cursorY + 5, { align: 'center' });
    x += cols[2].width;

    // Col 4: Trip Time
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(2, 132, 199); // Sky 600
    doc.text(r.tripTime, x + cols[3].width / 2, cursorY + 5, { align: 'center' });
    x += cols[3].width;

    // Col 5: Result (Pill badge)
    const isSuccess = r.result.includes('PASS') || r.result.includes('CLEARED') || r.result.includes('INTACT') || r.result.includes('HOLD') || r.result.includes('OK') || r.result.includes('SAFE');
    const isWarning = r.result.includes('WARNING') || r.result.includes('OVERLOAD') || r.result.includes('ARCING');
    
    const pillW = 28;
    const pillH = 5;
    const pillX = x + (cols[4].width - pillW) / 2;
    const pillY = cursorY + 1.2;

    if (isSuccess) {
      doc.setFillColor(220, 252, 231); // Green 100
      doc.setDrawColor(187, 247, 208);
      doc.setTextColor(21, 128, 61);
    } else if (isWarning) {
      doc.setFillColor(254, 243, 199); // Amber 100
      doc.setDrawColor(253, 230, 138);
      doc.setTextColor(180, 83, 9);
    } else {
      doc.setFillColor(254, 226, 226); // Red 100
      doc.setDrawColor(254, 202, 202);
      doc.setTextColor(185, 28, 28);
    }

    doc.roundedRect(pillX, pillY, pillW, pillH, 1, 1, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.5);
    doc.text(r.result, x + cols[4].width / 2, cursorY + 4.8, { align: 'center' });
    doc.setFontSize(7.5);

    cursorY += rowHeight;
  });

  cursorY += 6;

  // -------------------------------------------------------------
  // 5. SELECTIVITY LAB: CTI & COORDINATION MARGINS TABLE
  // -------------------------------------------------------------
  if (data.isSelectivityLab || data.ctiTable) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(15, 23, 42);
    doc.text('COORDINATION TIME INTERVALS (CTI) & IEC DISCRIMINATION RATIOS', margin, cursorY);
    cursorY += 3;

    const ctiCols = [
      { title: 'Protection Pair', width: 66, align: 'left' },
      { title: 'Standard Requirement', width: 44, align: 'center' },
      { title: 'Calculated Margin', width: 44, align: 'center' },
      { title: 'Status', width: 32, align: 'center' }
    ];

    // CTI Table Header
    doc.setFillColor(71, 85, 105); // Slate 600
    doc.rect(margin, cursorY, contentWidth, 6.5, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7);

    let ctiX = margin;
    ctiCols.forEach(col => {
      const textX = col.align === 'center' ? ctiX + col.width / 2 : ctiX + 3;
      doc.text(col.title, textX, cursorY + 4.5, { align: col.align });
      ctiX += col.width;
    });

    cursorY += 6.5;

    const ctiRows = data.ctiTable || [
      { pair: 'Feeder MCCB vs Branch MCB', req: 'CTI ≥ 0.250 s', calc: '+0.300 s', status: 'PASS' },
      { pair: 'Main Service Fuse vs Feeder MCCB', req: 'IEC 60269 Ratio ≥ 1.6:1', calc: '1.60 : 1', status: 'PASS' },
      { pair: 'Thermal Energy Discrimination', req: 'I²t (Pre-arc up) > I²t (Total down)', calc: '120k > 35k A²s', status: 'PASS' }
    ];

    ctiRows.forEach((r, idx) => {
      const rowHeight = 6.5;
      const isEven = idx % 2 === 0;

      doc.setFillColor(isEven ? 255 : 248, isEven ? 255 : 250, isEven ? 255 : 252);
      doc.setDrawColor(226, 232, 240);
      doc.rect(margin, cursorY, contentWidth, rowHeight, 'FD');

      let x = margin;

      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42);
      doc.setFontSize(7.5);
      doc.text(r.pair, x + 3, cursorY + 4.5, { align: 'left' });
      x += ctiCols[0].width;

      doc.setFont('helvetica', 'normal');
      doc.setTextColor(51, 65, 85);
      doc.text(r.req, x + ctiCols[1].width / 2, cursorY + 4.5, { align: 'center' });
      x += ctiCols[1].width;

      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42);
      doc.text(r.calc, x + ctiCols[2].width / 2, cursorY + 4.5, { align: 'center' });
      x += ctiCols[2].width;

      const isPass = r.status.includes('PASS') || r.status.includes('OK') || r.status.includes('COMPLIANT');
      doc.setTextColor(isPass ? 22 : 220, isPass ? 163 : 38, isPass ? 74 : 38);
      doc.text(r.status, x + ctiCols[3].width / 2, cursorY + 4.5, { align: 'center' });

      cursorY += rowHeight;
    });

    cursorY += 5;
  }

  // -------------------------------------------------------------
  // 6. ENGINEERING NOTES / COMPLIANCE CLAUSES
  // -------------------------------------------------------------
  const notesBoxH = Math.min(38, pageHeight - margin - 16 - cursorY);
  if (notesBoxH > 18) {
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(203, 213, 225);
    doc.roundedRect(margin, cursorY, contentWidth, notesBoxH, 2, 2, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(30, 41, 59);
    doc.text('ENGINEERING STANDARDS & COMPLIANCE SUMMARY', margin + 4, cursorY + 5);

    const notes = data.engineeringNotes || [
      '• IEC 60947-2 Category B: Incorporates short-time delay (tsd = 0.3s) for downstream energy selectivity without nuisance tripping.',
      '• IEC 60898-1: MCB magnetic trip threshold guarantees sub-cycle (10ms) disconnection under branch prospective short-circuit.',
      '• IEC 60269-1 / 60269-2: High Rupturing Capacity (HRC) fuse ensures ultimate breaking capacity (Icu = 120kA) backing up the installation.'
    ];

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.8);
    doc.setTextColor(71, 85, 105);

    let noteY = cursorY + 9.5;
    notes.forEach(n => {
      if (noteY + 4 < cursorY + notesBoxH) {
        const splitN = doc.splitTextToSize(n, contentWidth - 8);
        doc.text(splitN, margin + 4, noteY);
        noteY += splitN.length * 3.5;
      }
    });
  }

  // -------------------------------------------------------------
  // 7. FOOTER (MANDATORY EXACT PHRASE)
  // -------------------------------------------------------------
  const footerY = pageHeight - margin - 4;

  // Thin separator line
  doc.setDrawColor(203, 213, 225); // Slate 300
  doc.line(margin, footerY - 4, pageWidth - margin, footerY - 4);

  // Exact requested footer string per Item 7
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6.5);
  doc.setTextColor(71, 85, 105); // Slate 600
  doc.text(
    'Preliminary educational output — NOT for construction or design. Independent approximation referencing published standard methods. Verify with official standards and a licensed engineer.',
    pageWidth / 2,
    footerY,
    { align: 'center' }
  );

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.0);
  doc.setTextColor(148, 163, 184); // Slate 400
  doc.text('Page 1 of 1  •  PowerSystemsLab Simulator', pageWidth - margin, footerY + 3.5, { align: 'right' });
  doc.text('Educational Study Output', margin, footerY + 3.5);

  // -------------------------------------------------------------
  // 8. DELIVERY: DOWNLOAD AS PDF / WEB SHARE API ON MOBILE
  // -------------------------------------------------------------
  const labSlug = (data.labId || 'Protection_Lab').toLowerCase().replace(/[^a-z0-9]/g, '_');
  const fileName = `Power_Systems_Lab_${labSlug}_Report.pdf`;

  const pdfBlob = doc.output('blob');
  const pdfFile = new File([pdfBlob], fileName, { type: 'application/pdf' });

  // On Mobile: Share using Web Share API if supported and files can be shared
  if (typeof navigator !== 'undefined' && navigator.canShare && navigator.canShare({ files: [pdfFile] })) {
    try {
      await navigator.share({
        files: [pdfFile],
        title: 'Power Systems Lab - Protection Report',
        text: `Electrical protection engineering report: ${data.labTitle || 'Protection Analysis'}.`
      });
      return { success: true, method: 'share' };
    } catch (err) {
      if (err.name !== 'AbortError') {
        doc.save(fileName);
        return { success: true, method: 'download' };
      }
      return { success: false, method: 'cancelled' };
    }
  } else {
    // Desktop or Web Share unsupported fallback: Direct PDF download
    doc.save(fileName);
    return { success: true, method: 'download' };
  }
}
