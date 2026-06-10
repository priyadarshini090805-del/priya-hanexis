import { NextRequest } from 'next/server';
import { verifyAuth } from '@/lib/auth/verify';
import { successResponse, errorResponse } from '@/lib/response';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const payload = await verifyAuth(request);
    const searchParams = request.nextUrl.searchParams;
    const status = searchParams.get('status');

    const executions = await prisma.workflowExecution.findMany({
      where: {
        workflow: { userId: payload.id },
        ...(status && { status }),
      },
      include: { workflow: true, campaign: true, lead: true },
      orderBy: { startedAt: 'desc' },
      take: 50,
    });

    return successResponse(executions);
  } catch (error: any) {
    return errorResponse(error.message, 500);
  }
}
