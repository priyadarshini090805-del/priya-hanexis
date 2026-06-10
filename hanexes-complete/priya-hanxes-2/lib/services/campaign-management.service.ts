import { prisma } from '@/lib/prisma';
import { queue } from '@/lib/queue';

export class CampaignManagementService {
  static async createCampaign(
    userId: string,
    name: string,
    description?: string,
    workflowId?: string
  ) {
    const campaign = await prisma.campaign.create({
      data: {
        userId,
        name,
        description: description || '',
        workflowId,
        status: 'DRAFT',
      },
    });

    return campaign;
  }

  static async addLeadsToCampaign(campaignId: string, leadIds: string[]) {
    return await prisma.campaignLead.createMany({
      data: leadIds.map(leadId => ({ campaignId, leadId })),
      skipDuplicates: true,
    });
  }

  static async startCampaign(userId: string, campaignId: string) {
    const campaign = await prisma.campaign.findFirst({
      where: { id: campaignId, userId },
    });

    if (!campaign) throw new Error('Campaign not found');
    if (campaign.status !== 'DRAFT') throw new Error('Campaign must be in DRAFT status');

    const updated = await prisma.campaign.update({
      where: { id: campaignId },
      data: { status: 'RUNNING', startedAt: new Date() },
    });

    await queue.outreachQueue.add('campaign-start', {
      campaignId,
      userId,
    });

    return updated;
  }

  static async pauseCampaign(userId: string, campaignId: string) {
    const campaign = await prisma.campaign.findFirst({
      where: { id: campaignId, userId },
    });

    if (!campaign) throw new Error('Campaign not found');

    return await prisma.campaign.update({
      where: { id: campaignId },
      data: { status: 'PAUSED' },
    });
  }

  static async resumeCampaign(userId: string, campaignId: string) {
    const campaign = await prisma.campaign.findFirst({
      where: { id: campaignId, userId },
    });

    if (!campaign) throw new Error('Campaign not found');

    const updated = await prisma.campaign.update({
      where: { id: campaignId },
      data: { status: 'RUNNING' },
    });

    await queue.outreachQueue.add('campaign-resume', {
      campaignId,
      userId,
    });

    return updated;
  }

  static async stopCampaign(userId: string, campaignId: string) {
    const campaign = await prisma.campaign.findFirst({
      where: { id: campaignId, userId },
    });

    if (!campaign) throw new Error('Campaign not found');

    return await prisma.campaign.update({
      where: { id: campaignId },
      data: { status: 'COMPLETED', completedAt: new Date() },
    });
  }

  static async getCampaignLeads(campaignId: string) {
    return await prisma.campaignLead.findMany({
      where: { campaignId },
      include: { lead: true },
    });
  }

  static async getCampaignStats(campaignId: string) {
    const leads = await prisma.campaignLead.findMany({
      where: { campaignId },
    });

    const activities = await prisma.activity.findMany({
      where: { campaignId },
    });

    return {
      totalLeads: leads.length,
      contacted: activities.filter(a => a.type === 'CONTACTED').length,
      responded: activities.filter(a => a.type === 'RESPONDED').length,
      converted: activities.filter(a => a.type === 'CONVERTED').length,
      bounced: activities.filter(a => a.type === 'BOUNCED').length,
    };
  }

  static async updateCampaignSettings(
    userId: string,
    campaignId: string,
    settings: Record<string, any>
  ) {
    const campaign = await prisma.campaign.findFirst({
      where: { id: campaignId, userId },
    });

    if (!campaign) throw new Error('Campaign not found');

    return await prisma.campaign.update({
      where: { id: campaignId },
      data: {
        settings: { ...campaign.settings, ...settings },
      },
    });
  }

  static async deleteCampaign(userId: string, campaignId: string) {
    const campaign = await prisma.campaign.findFirst({
      where: { id: campaignId, userId },
    });

    if (!campaign) throw new Error('Campaign not found');
    if (campaign.status !== 'DRAFT') throw new Error('Only draft campaigns can be deleted');

    await prisma.campaignLead.deleteMany({ where: { campaignId } });
    await prisma.campaign.delete({ where: { id: campaignId } });
  }

  static async duplicateCampaign(userId: string, campaignId: string) {
    const campaign = await prisma.campaign.findFirst({
      where: { id: campaignId, userId },
      include: { leads: true },
    });

    if (!campaign) throw new Error('Campaign not found');

    const newCampaign = await prisma.campaign.create({
      data: {
        userId,
        name: `${campaign.name} (Copy)`,
        description: campaign.description,
        workflowId: campaign.workflowId,
        status: 'DRAFT',
      },
    });

    if (campaign.leads.length > 0) {
      await prisma.campaignLead.createMany({
        data: campaign.leads.map(cl => ({
          campaignId: newCampaign.id,
          leadId: cl.leadId,
        })),
      });
    }

    return newCampaign;
  }
}
