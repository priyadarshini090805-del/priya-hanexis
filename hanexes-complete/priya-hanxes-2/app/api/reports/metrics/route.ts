import { NextRequest } from 'next/server';
import { verifyAuth } from '@/lib/auth/verify';
import { successResponse, errorResponse } from '@/lib/response';
import { AnalyticsAggregationService } from '@/lib/services/analytics-aggregation.service';

export async function GET(request: NextRequest) {
  try {
    const payload = await verifyAuth(request);
    const today = new Date();
    const thirtyDaysAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);

    const metrics = await AnalyticsAggregationService.calculateConversionFunnel(
      payload.id,
      thirtyDaysAgo,
      today
    );

    return successResponse(metrics);
  } catch (error: any) {
    return errorResponse(error.message, 500);
  }
}
