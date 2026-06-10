import { NextRequest } from 'next/server';
import { verifyAuth } from '@/lib/auth/verify';
import { successResponse, errorResponse } from '@/lib/response';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    const payload = await verifyAuth(request);
    const body = await request.json();
    const { reportId, format } = body;

    if (!reportId || !format) {
      return errorResponse('Missing required fields', 400);
    }

    const report = await prisma.report.findFirst({
      where: { id: reportId, userId: payload.id },
    });

    if (!report) {
      return errorResponse('Report not found', 404);
    }

    let content: string;
    let contentType: string;
    let filename: string;

    if (format === 'csv') {
      content = generateCSV(report);
      contentType = 'text/csv';
      filename = `report-${reportId}.csv`;
    } else if (format === 'pdf') {
      content = generatePDF(report);
      contentType = 'application/pdf';
      filename = `report-${reportId}.pdf`;
    } else {
      return errorResponse('Invalid format', 400);
    }

    return new Response(content, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Content-Disposition': `attachment; filename="${filename}"`,
      },
    });
  } catch (error: any) {
    return errorResponse(error.message, 500);
  }
}

function generateCSV(report: any): string {
  const headers = ['Date', 'Metric', 'Value'];
  const rows = [headers];
  
  rows.push([
    new Date(report.createdAt).toISOString(),
    report.type,
    report.name,
  ]);

  return rows.map(row => row.join(',')).join('\n');
}

function generatePDF(report: any): string {
  return `%PDF-1.4
1 0 obj
<< /Type /Catalog /Pages 2 0 R >>
endobj
2 0 obj
<< /Type /Pages /Kids [3 0 R] /Count 1 >>
endobj
3 0 obj
<< /Type /Page /Parent 2 0 R /Resources << /Font << /F1 4 0 R >> >> /MediaBox [0 0 612 792] /Contents 5 0 R >>
endobj
4 0 obj
<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>
endobj
5 0 obj
<< /Length 44 >>
stream
BT
/F1 12 Tf
50 750 Td
(${report.name}) Tj
ET
endstream
endobj
xref
0 6
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
0000000250 00000 n 
0000000333 00000 n 
trailer
<< /Size 6 /Root 1 0 R >>
startxref
425
%%EOF`;
}
