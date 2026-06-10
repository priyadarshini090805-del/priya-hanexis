import { prisma } from '@/lib/prisma';

export class AnalyticsService {
  static async getKPISummary(userId: string) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const leads = await prisma.lead.findMany({ where: { userId } });
    const campaigns = await prisma.campaign.findMany({ where: { userId } });
    const messages = await prisma.scheduledMessage.findMany({
      where: { campaign: { userId } },
    });

    const totalLeads = leads.length;
    const newLeadsToday = leads.filter(
      (l) => l.createdAt >= today
    ).length;

    const contactedLeads = leads.filter((l) => l.status === 'CONTACTED').length;
    const qualifiedLeads = leads.filter((l) => l.status === 'QUALIFIED').length;
    const convertedLeads = leads.filter((l) => l.status === 'CONVERTED').length;

    const conversionRate =
      totalLeads > 0 ? ((convertedLeads / totalLeads) * 100).toFixed(2) : '0';

    const activeCampaigns = campaigns.filter((c) => c.status === 'RUNNING').length;
    const completedCampaigns = campaigns.filter((c) => c.status === 'COMPLETED').length;

    const messagesSent = messages.filter((m) => m.status === 'SENT').length;
    const messagesOpened = messages.filter((m) => m.openedAt !== null).length;
    const messagesClicked = messages.filter((m) => m.clickedAt !== null).length;

    const openRate =
      messagesSent > 0 ? ((messagesOpened / messagesSent) * 100).toFixed(2) : '0';
    const clickRate =
      messagesSent > 0 ? ((messagesClicked / messagesSent) * 100).toFixed(2) : '0';

    return {
      totalLeads,
      newLeadsToday,
      contactedLeads,
      qualifiedLeads,
      convertedLeads,
      conversionRate: parseFloat(conversionRate as string),
      activeCampaigns,
      completedCampaigns,
      messagesSent,
      messagesOpened,
      messagesClicked,
      openRate: parseFloat(openRate as string),
      clickRate: parseFloat(clickRate as string),
    };
  }

  static async getCampaignMetrics(userId: string) {
    const campaigns = await prisma.campaign.findMany({
      where: { userId },
      include: {
        leads: true,
        messages: true,
      },
    });

    return campaigns.map((campaign) => ({
      id: campaign.id,
      name: campaign.name,
      status: campaign.status,
      totalLeads: campaign.leads.length,
      messagesSent: campaign.messages.length,
      messagesOpened: campaign.messages.filter((m) => m.openedAt).length,
      messagesClicked: campaign.messages.filter((m) => m.clickedAt).length,
      openRate:
        campaign.messages.length > 0
          ? ((campaign.messages.filter((m) => m.openedAt).length /
              campaign.messages.length) *
              100).toFixed(2)
          : '0',
    }));
  }

  static async getLeadFunnel(userId: string) {
    const leads = await prisma.lead.findMany({ where: { userId } });

    const statuses = ['NEW', 'CONTACTED', 'QUALIFIED', 'CONVERTED', 'LOST'];
    const funnel = statuses.map((status) => {
      const count = leads.filter((l) => l.status === status).length;
      return {
        status,
        count,
        percentage: leads.length > 0 ? ((count / leads.length) * 100).toFixed(2) : '0',
      };
    });

    return funnel;
  }

  static async exportAnalytics(
    userId: string,
    dateFrom: Date,
    dateTo: Date
  ): Promise<string> {
    const leads = await prisma.lead.findMany({
      where: {
        userId,
        createdAt: {
          gte: dateFrom,
          lte: dateTo,
        },
      },
    });

    const campaigns = await prisma.campaign.findMany({
      where: {
        userId,
        createdAt: {
          gte: dateFrom,
          lte: dateTo,
        },
      },
      include: {
        leads: true,
        messages: true,
      },
    });

    let csv = 'Type,Name/Email,Count,Status\n';

    leads.forEach((lead) => {
      csv += `Lead,"${lead.email}",1,${lead.status}\n`;
    });

    campaigns.forEach((campaign) => {
      csv += `Campaign,"${campaign.name}",${campaign.leads.length},${campaign.status}\n`;
    });

    return csv;
  }

  static async getAnalyticsRange(
    userId: string,
    dateFrom: Date,
    dateTo: Date
  ) {
    const leads = await prisma.lead.findMany({
      where: {
        userId,
        createdAt: {
          gte: dateFrom,
          lte: dateTo,
        },
      },
    });

    const campaigns = await prisma.campaign.findMany({
      where: {
        userId,
        createdAt: {
          gte: dateFrom,
          lte: dateTo,
        },
      },
    });

    return {
      period: { from: dateFrom, to: dateTo },
      totalLeads: leads.length,
      totalCampaigns: campaigns.length,
      leadsAdded: leads.length,
      campaignsLaunched: campaigns.length,
    };
  }
}
