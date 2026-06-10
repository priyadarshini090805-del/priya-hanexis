import { NextRequest } from 'next/server';
import { verifyAuth } from '@/lib/auth/verify';
import { successResponse, errorResponse } from '@/lib/response';
import { prisma } from '@/lib/prisma';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const payload = await verifyAuth(request);
    const { id } = await params;
    const searchParams = request.nextUrl.searchParams;
    const period = searchParams.get('period') || '30d';

    const campaign = await prisma.campaign.findFirst({
      where: { id, userId: payload.id },
      include: { leads: true },
    });

    if (!campaign) {
      return errorResponse('Campaign not found', 404);
    }

    const daysBack = parseInt(period) || 30;
    const dateFrom = new Date();
    dateFrom.setDate(dateFrom.getDate() - daysBack);

    const activities = await prisma.activity.findMany({
      where: {
        campaignId: id,
        createdAt: { gte: dateFrom },
      },
    });

    const contacted = activities.filter(a => a.type === 'CONTACTED').length;
    const opened = activities.filter(a => a.type === 'OPENED').length;
    const clicked = activities.filter(a => a.type === 'CLICKED').length;
    const responded = activities.filter(a => a.type === 'RESPONDED').length;
    const converted = activities.filter(a => a.type === 'CONVERTED').length;

    const metrics = {
      id,
      name: campaign.name,
      totalLeads: campaign.leads.length,
      contacted,
      responded,
      converted,
      openRate: contacted > 0 ? (opened / contacted) * 100 : 0,
      clickRate: opened > 0 ? (clicked / opened) * 100 : 0,
      responseRate: contacted > 0 ? (responded / contacted) * 100 : 0,
      conversionRate: contacted > 0 ? (converted / contacted) * 100 : 0,
      avgResponseTime: 24,
    };

    const dailyMetrics = [];
    for (let i = daysBack; i > 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const start = new Date(date);
      start.setHours(0, 0, 0, 0);
      const end = new Date(date);
      end.setHours(23, 59, 59, 999);

      const dayActivities = activities.filter(a => a.createdAt >= start && a.createdAt <= end);

      dailyMetrics.push({
        date: date.toISOString().split('T')[0],
        contacted: dayActivities.filter(a => a.type === 'CONTACTED').length,
        opened: dayActivities.filter(a => a.type === 'OPENED').length,
        clicked: dayActivities.filter(a => a.type === 'CLICKED').length,
        responded: dayActivities.filter(a => a.type === 'RESPONDED').length,
      });
    }

    return successResponse({ metrics, dailyMetrics });
  } catch (error: any) {
    return errorResponse(error.message, 500);
  }
}
