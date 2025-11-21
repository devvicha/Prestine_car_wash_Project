/**
 * PDF Generator Utility
 * Generates PDF transcripts from call transcriptions
 */

import jsPDF from 'jspdf';
import { Transcription } from '../hooks/useWebSocket';

export function generateTranscriptPDF(transcriptions: Transcription[], sessionId?: string) {
  const doc = new jsPDF();

  // Add title
  doc.setFontSize(18);
  doc.text('Call Transcript', 20, 20);

  // Add session info
  doc.setFontSize(10);
  doc.text(`Session ID: ${sessionId || 'N/A'}`, 20, 30);
  doc.text(`Date: ${new Date().toLocaleString()}`, 20, 36);
  doc.text(`Total Transcriptions: ${transcriptions.length}`, 20, 42);

  // Add line separator
  doc.line(20, 46, 190, 46);

  // Add transcriptions
  let yPosition = 54;
  const lineHeight = 6;
  const maxWidth = 170;
  const pageHeight = doc.internal.pageSize.height;

  doc.setFontSize(10);

  transcriptions.forEach((trans, index) => {
    // Check if we need a new page
    if (yPosition > pageHeight - 30) {
      doc.addPage();
      yPosition = 20;
    }

    // Role label
    let roleLabel = '';
    let roleColor: [number, number, number] = [0, 0, 0];

    switch (trans.role) {
      case 'user':
        roleLabel = '👤 Customer:';
        roleColor = [0, 102, 204]; // Blue
        break;
      case 'agent':
        roleLabel = '🤖 Agent:';
        roleColor = [0, 153, 0]; // Green
        break;
      case 'system':
        roleLabel = '⚙️ System:';
        roleColor = [153, 153, 153]; // Gray
        break;
    }

    // Print role label in color
    doc.setTextColor(...roleColor);
    doc.setFont('helvetica', 'bold');
    doc.text(roleLabel, 20, yPosition);

    // Print timestamp
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(100, 100, 100);
    const timeStr = new Date(trans.timestamp).toLocaleTimeString();
    doc.text(timeStr, 180, yPosition, { align: 'right' });

    yPosition += lineHeight;

    // Print text (handle multi-line)
    doc.setFontSize(10);
    doc.setTextColor(0, 0, 0);
    doc.setFont('helvetica', 'normal');

    const lines = doc.splitTextToSize(trans.text, maxWidth);
    lines.forEach((line: string) => {
      if (yPosition > pageHeight - 30) {
        doc.addPage();
        yPosition = 20;
      }
      doc.text(line, 20, yPosition);
      yPosition += lineHeight;
    });

    // Add space between transcriptions
    yPosition += 4;
  });

  // Generate filename with timestamp
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const filename = `transcript-${sessionId || timestamp}.pdf`;

  // Download the PDF
  doc.save(filename);

  console.log(`📄 PDF generated: ${filename}`);
  return filename;
}
