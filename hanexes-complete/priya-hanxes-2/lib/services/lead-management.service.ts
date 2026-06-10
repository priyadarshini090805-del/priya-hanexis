import { prisma } from '@/lib/prisma';

export class LeadManagementService {
  static async createLead(
    userId: string,
    data: {
      firstName: string;
      lastName: string;
      email: string;
      company?: string;
      phone?: string;
      title?: string;
      location?: string;
    }
  ) {
    const lead = await prisma.lead.create({
      data: {
        userId,
        ...data,
        status: 'NEW',
      },
    });

    return lead;
  }

  static async updateLead(userId: string, leadId: string, data: Record<string, any>) {
    const lead = await prisma.lead.findFirst({
      where: { id: leadId, userId },
    });

    if (!lead) throw new Error('Lead not found');

    return await prisma.lead.update({
      where: { id: leadId },
      data,
    });
  }

  static async deleteLead(userId: string, leadId: string) {
    const lead = await prisma.lead.findFirst({
      where: { id: leadId, userId },
    });

    if (!lead) throw new Error('Lead not found');

    await prisma.activity.deleteMany({ where: { leadId } });
    await prisma.lead.delete({ where: { id: leadId } });
  }

  static async getLead(userId: string, leadId: string) {
    const lead = await prisma.lead.findFirst({
      where: { id: leadId, userId },
      include: { activities: { orderBy: { createdAt: 'desc' }, take: 20 } },
    });

    if (!lead) throw new Error('Lead not found');

    return lead;
  }

  static async getAllLeads(userId: string, filters?: { status?: string; tag?: string }) {
    return await prisma.lead.findMany({
      where: {
        userId,
        ...(filters?.status && { status: filters.status }),
        ...(filters?.tag && { tags: { has: filters.tag } }),
      },
      include: { activities: { take: 1, orderBy: { createdAt: 'desc' } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  static async addTag(userId: string, leadId: string, tag: string) {
    const lead = await this.getLead(userId, leadId);

    return await prisma.lead.update({
      where: { id: leadId },
      data: {
        tags: [...(lead.tags || []), tag],
      },
    });
  }

  static async removeTag(userId: string, leadId: string, tag: string) {
    const lead = await this.getLead(userId, leadId);

    return await prisma.lead.update({
      where: { id: leadId },
      data: {
        tags: (lead.tags || []).filter(t => t !== tag),
      },
    });
  }

  static async trackActivity(
    userId: string,
    leadId: string,
    campaignId: string | null,
    type: string,
    details?: Record<string, any>
  ) {
    const lead = await prisma.lead.findFirst({
      where: { id: leadId, userId },
    });

    if (!lead) throw new Error('Lead not found');

    const activity = await prisma.activity.create({
      data: {
        leadId,
        campaignId: campaignId || undefined,
        type,
        details: details || {},
      },
    });

    if (type === 'CONTACTED') {
      await this.updateLead(userId, leadId, { status: 'CONTACTED', lastContactedAt: new Date() });
    } else if (type === 'RESPONDED') {
      await this.updateLead(userId, leadId, { status: 'RESPONDED' });
    } else if (type === 'CONVERTED') {
      await this.updateLead(userId, leadId, { status: 'CONVERTED', convertedAt: new Date() });
    } else if (type === 'BOUNCED') {
      await this.updateLead(userId, leadId, { status: 'BOUNCED' });
    }

    return activity;
  }

  static async bulkImportLeads(userId: string, leadsData: any[]) {
    const created = await prisma.lead.createMany({
      data: leadsData.map(l => ({
        userId,
        firstName: l.firstName || '',
        lastName: l.lastName || '',
        email: l.email,
        company: l.company || null,
        phone: l.phone || null,
        title: l.title || null,
        location: l.location || null,
        status: 'NEW',
      })),
      skipDuplicates: true,
    });

    return created;
  }

  static async searchLeads(userId: string, query: string) {
    return await prisma.lead.findMany({
      where: {
        userId,
        OR: [
          { firstName: { contains: query, mode: 'insensitive' } },
          { lastName: { contains: query, mode: 'insensitive' } },
          { email: { contains: query, mode: 'insensitive' } },
          { company: { contains: query, mode: 'insensitive' } },
        ],
      },
      take: 20,
    });
  }

  static async getLeadsByStatus(userId: string, status: string) {
    return await prisma.lead.findMany({
      where: { userId, status },
      include: { activities: { take: 1 } },
    });
  }

  static async scoreLeads(userId: string) {
    const leads = await prisma.lead.findMany({
      where: { userId },
      include: { activities: true },
    });

    return leads.map(lead => ({
      ...lead,
      score: this.calculateLeadScore(lead),
    }));
  }

  private static calculateLeadScore(lead: any) {
    let score = 0;

    if (lead.status === 'NEW') score += 5;
    if (lead.status === 'CONTACTED') score += 15;
    if (lead.status === 'RESPONDED') score += 30;
    if (lead.status === 'CONVERTED') score += 100;

    score += (lead.activities?.length || 0) * 2;

    return Math.min(100, score);
  }
}
