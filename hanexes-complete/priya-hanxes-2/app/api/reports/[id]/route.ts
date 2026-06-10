import { NextRequest, NextResponse } from 'next/server';
import { verifyAuth } from '@/lib/auth/verify';
import { successResponse, errorResponse } from '@/lib/response';
import { ReportsService } from '@/lib/services/reports.service';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await verifyAuth(request);
    if (!auth) {
      return NextResponse.json(errorResponse('Unauthorized'), { status: 401 });
    }

    const { id } = await params;
    const report = await ReportsService.getReport(auth.id, id);

    return NextResponse.json(successResponse('Report retrieved', { report }));
  } catch (error: any) {
    console.error('GET /api/reports/:id error:', error);
    return NextResponse.json(errorResponse(error.message), { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await verifyAuth(request);
    if (!auth) {
      return NextResponse.json(errorResponse('Unauthorized'), { status: 401 });
    }

    const { id } = await params;
    await ReportsService.deleteReport(auth.id, id);

    return NextResponse.json(successResponse('Report deleted'));
  } catch (error: any) {
    console.error('DELETE /api/reports/:id error:', error);
    return NextResponse.json(errorResponse(error.message), { status: 500 });
  }
}
