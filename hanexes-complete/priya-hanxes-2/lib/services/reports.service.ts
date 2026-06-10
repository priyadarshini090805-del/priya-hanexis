import { prisma } from '@/lib/prisma';

export class ReportsService {
  static async createReport(
    userId: string,
    name: string,
    type: string,
    dateFrom: Date,
    dateTo: Date,
    data: any
  ) {
    const report = await prisma.report.create({
      data: {
        userId,
        name,
        type,
        dateFrom,
        dateTo,
        data: JSON.stringify(data),
      },
    });

    return report;
  }

  static async getReports(userId: string, limit: number = 20) {
    const reports = await prisma.report.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });

    return reports.map(r => ({
      ...r,
      data: JSON.parse(r.data),
    }));
  }

  static async getReport(userId: string, reportId: string) {
    const report = await prisma.report.findUnique({
      where: { id: reportId },
    });

    if (!report || report.userId !== userId) {
      throw new Error('Report not found');
    }

    return {
      ...report,
      data: JSON.parse(report.data),
    };
  }

  static async deleteReport(userId: string, reportId: string) {
    const report = await prisma.report.findUnique({
      where: { id: reportId },
    });

    if (!report || report.userId !== userId) {
      throw new Error('Report not found');
    }

    await prisma.report.delete({
      where: { id: reportId },
    });

    return { success: true, reportId };
  }

  static async generateCampaignReport(userId: string, campaignId: string) {
    const campaign = await prisma.campaign.findUnique({
      where: { id: campaignId },
      include: { leads: true },
    });

    if (!campaign || campaign.userId !== userId) {
      throw new Error('Campaign not found');
    }

    const report = await this.createReport(
      userId,
      `Campaign Report: ${campaign.name}`,
      'campaign',
      campaign.createdAt,
      new Date(),
      {
        campaign: {
          id: campaign.id,
          name: campaign.name,
          status: campaign.status,
        },
        stats: {
          totalLeads: campaign.leadCount,
          sentCount: campaign.sentCount,
          openRate:
            campaign.sentCount > 0
              ? ((campaign.openCount / campaign.sentCount) * 100).toFixed(2)
              : '0',
          replyRate:
            campaign.sentCount > 0
              ? ((campaign.replyCount / campaign.sentCount) * 100).toFixed(2)
              : '0',
        },
      }
    );

    return report;
  }

  static async generateLeadSummaryReport(userId: string) {
    const leads = await prisma.lead.groupBy({
      by: ['status'],
      where: { userId },
      _count: { id: true },
    });

    const total = await prisma.lead.count({ where: { userId } });

    const report = await this.createReport(
      userId,
      'Lead Summary Report',
      'leads_summary',
      new Date(),
      new Date(),
      {
        totalLeads: total,
        byStatus: leads.reduce((acc: any, item: any) => {
          acc[item.status] = item._count.id;
          return acc;
        }, {}),
      }
    );

    return report;
  }
}
