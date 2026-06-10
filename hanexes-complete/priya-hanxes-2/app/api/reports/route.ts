import { NextRequest } from 'next/server';
import { verifyAuth } from '@/lib/auth/verify';
import { successResponse, errorResponse } from '@/lib/response';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const payload = await verifyAuth(request);
    const reports = await prisma.report.findMany({
      where: { userId: payload.id },
      orderBy: { createdAt: 'desc' },
    });

    return successResponse({ reports });
  } catch (error: any) {
    return errorResponse(error.message, 500);
  }
}
