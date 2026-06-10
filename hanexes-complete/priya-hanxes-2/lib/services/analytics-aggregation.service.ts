import { prisma } from '@/lib/prisma';

export class AnalyticsAggregationService {
  static async aggregateDailyMetrics(userId: string, date?: Date): Promise<any> {
    const targetDate = date || new Date();
    targetDate.setHours(0, 0, 0, 0);
    
    const nextDay = new Date(targetDate);
    nextDay.setDate(nextDay.getDate() + 1);

    const leads = await prisma.lead.findMany({
      where: {
        userId,
        createdAt: { gte: targetDate, lt: nextDay },
      },
    });

    const campaigns = await prisma.campaign.findMany({
      where: {
        userId,
        createdAt: { gte: targetDate, lt: nextDay },
      },
      include: { messages: true, leads: true },
    });

    const messages = await prisma.scheduledMessage.findMany({
      where: {
        campaign: { userId },
        createdAt: { gte: targetDate, lt: nextDay },
      },
    });

    const analytics = await prisma.analytics.upsert({
      where: {
        userId_date: {
          userId,
          date: targetDate,
        },
      },
      update: {
        totalLeads: leads.length,
        newLeads: leads.length,
        contactedLeads: leads.filter(l => l.status === 'CONTACTED').length,
        qualifiedLeads: leads.filter(l => l.status === 'QUALIFIED').length,
        convertedLeads: leads.filter(l => l.status === 'CONVERTED').length,
        campaignsRun: campaigns.filter(c => c.status === 'RUNNING').length,
        messagesGenerated: messages.length,
      },
      create: {
        userId,
        date: targetDate,
        totalLeads: leads.length,
        newLeads: leads.length,
        contactedLeads: leads.filter(l => l.status === 'CONTACTED').length,
        qualifiedLeads: leads.filter(l => l.status === 'QUALIFIED').length,
        convertedLeads: leads.filter(l => l.status === 'CONVERTED').length,
        campaignsRun: campaigns.filter(c => c.status === 'RUNNING').length,
        messagesGenerated: messages.length,
        tokensUsed: 0,
      },
    });

    return analytics;
  }

  static async calculateConversionFunnel(userId: string, dateFrom?: Date, dateTo?: Date): Promise<any> {
    const from = dateFrom || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const to = dateTo || new Date();

    const leads = await prisma.lead.findMany({
      where: {
        userId,
        createdAt: { gte: from, lte: to },
      },
    });

    const statusCounts = {
      NEW: leads.filter(l => l.status === 'NEW').length,
      CONTACTED: leads.filter(l => l.status === 'CONTACTED').length,
      QUALIFIED: leads.filter(l => l.status === 'QUALIFIED').length,
      CONVERTED: leads.filter(l => l.status === 'CONVERTED').length,
      LOST: leads.filter(l => l.status === 'LOST').length,
    };

    return {
      funnel: [
        { stage: 'NEW', count: statusCounts.NEW, percentage: 100 },
        {
          stage: 'CONTACTED',
          count: statusCounts.CONTACTED,
          percentage: statusCounts.NEW > 0 ? (statusCounts.CONTACTED / statusCounts.NEW) * 100 : 0,
        },
        {
          stage: 'QUALIFIED',
          count: statusCounts.QUALIFIED,
          percentage: statusCounts.CONTACTED > 0 ? (statusCounts.QUALIFIED / statusCounts.CONTACTED) * 100 : 0,
        },
        {
          stage: 'CONVERTED',
          count: statusCounts.CONVERTED,
          percentage: statusCounts.QUALIFIED > 0 ? (statusCounts.CONVERTED / statusCounts.QUALIFIED) * 100 : 0,
        },
      ],
      totalLeads: leads.length,
      conversionRate: leads.length > 0 ? (statusCounts.CONVERTED / leads.length) * 100 : 0,
    };
  }

  static async calculateCampaignMetrics(userId: string, campaignId: string): Promise<any> {
    const campaign = await prisma.campaign.findUnique({
      where: { id: campaignId },
      include: {
        leads: true,
        messages: true,
      },
    });

    if (!campaign) {
      throw new Error('Campaign not found');
    }

    const sentMessages = campaign.messages.filter(m => m.status === 'SENT');
    const openedMessages = campaign.messages.filter(m => m.openedAt !== null);
    const clickedMessages = campaign.messages.filter(m => m.clickedAt !== null);

    return {
      campaignId: campaign.id,
      name: campaign.name,
      status: campaign.status,
      totalLeads: campaign.leads.length,
      totalMessages: campaign.messages.length,
      sentMessages: sentMessages.length,
      openedMessages: openedMessages.length,
      clickedMessages: clickedMessages.length,
      openRate: sentMessages.length > 0 ? (openedMessages.length / sentMessages.length) * 100 : 0,
      clickRate: sentMessages.length > 0 ? (clickedMessages.length / sentMessages.length) * 100 : 0,
      responseRate:
        campaign.leads.length > 0
          ? (campaign.leads.filter(l => l.status === 'CONTACTED').length / campaign.leads.length) * 100
          : 0,
    };
  }

  static async generateGrowthMetrics(userId: string, dateFrom: Date, dateTo: Date): Promise<any> {
    const analytics = await prisma.analytics.findMany({
      where: {
        userId,
        date: { gte: dateFrom, lte: dateTo },
      },
      orderBy: { date: 'asc' },
    });

    const firstDay = analytics[0];
    const lastDay = analytics[analytics.length - 1];

    return {
      period: { from: dateFrom, to: dateTo },
      startMetrics: firstDay,
      endMetrics: lastDay,
      growth: {
        leads: lastDay?.totalLeads || 0 - (firstDay?.totalLeads || 0),
        contacts: lastDay?.contactedLeads || 0 - (firstDay?.contactedLeads || 0),
        qualifications: lastDay?.qualifiedLeads || 0 - (firstDay?.qualifiedLeads || 0),
        conversions: lastDay?.convertedLeads || 0 - (firstDay?.convertedLeads || 0),
      },
      timeline: analytics.map(a => ({
        date: a.date,
        leads: a.totalLeads,
        contacts: a.contactedLeads,
        qualified: a.qualifiedLeads,
        converted: a.convertedLeads,
      })),
    };
  }

  static async calculateActivityMetrics(userId: string): Promise<any> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const activities = await prisma.leadActivity.findMany({
      where: {
        lead: { userId },
        createdAt: { gte: today },
      },
    });

    const activityTypes = activities.reduce(
      (acc: any, a: any) => {
        acc[a.type] = (acc[a.type] || 0) + 1;
        return acc;
      },
      {}
    );

    return {
      totalActivities: activities.length,
      activityBreakdown: activityTypes,
      activitiesPerLead: activities.length / (await prisma.lead.count({ where: { userId } })) || 0,
    };
  }

  static async getEngagementMetrics(userId: string, campaignId: string): Promise<any> {
    const messages = await prisma.scheduledMessage.findMany({
      where: { campaignId },
    });

    const engagementMetrics = {
      totalSent: messages.length,
      opened: messages.filter(m => m.openedAt).length,
      clicked: messages.filter(m => m.clickedAt).length,
      replied: messages.filter(m => m.status === 'REPLIED').length,
      bounced: messages.filter(m => m.status === 'BOUNCED').length,
    };

    return {
      ...engagementMetrics,
      openRate: engagementMetrics.totalSent > 0 ? (engagementMetrics.opened / engagementMetrics.totalSent) * 100 : 0,
      clickRate: engagementMetrics.totalSent > 0 ? (engagementMetrics.clicked / engagementMetrics.totalSent) * 100 : 0,
      replyRate: engagementMetrics.totalSent > 0 ? (engagementMetrics.replied / engagementMetrics.totalSent) * 100 : 0,
      bounceRate: engagementMetrics.totalSent > 0 ? (engagementMetrics.bounced / engagementMetrics.totalSent) * 100 : 0,
    };
  }
}
