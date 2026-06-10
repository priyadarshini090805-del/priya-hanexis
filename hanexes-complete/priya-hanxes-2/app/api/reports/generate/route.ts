import { NextRequest } from 'next/server';
import { verifyAuth } from '@/lib/auth/verify';
import { successResponse, errorResponse } from '@/lib/response';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    const payload = await verifyAuth(request);
    const body = await request.json();
    const { type, dateFrom, dateTo, format } = body;

    const report = await prisma.report.create({
      data: {
        userId: payload.id,
        type,
        format,
        dateFrom: dateFrom ? new Date(dateFrom) : undefined,
        dateTo: dateTo ? new Date(dateTo) : undefined,
        name: `${type} Report - ${new Date().toLocaleDateString()}`,
      },
    });

    return successResponse({
      report,
      downloadUrl: `/api/reports/${report.id}/download`,
    });
  } catch (error: any) {
    return errorResponse(error.message, 500);
  }
}
