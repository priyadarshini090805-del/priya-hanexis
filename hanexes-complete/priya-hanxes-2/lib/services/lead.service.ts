import { prisma } from '@/lib/prisma';

export class LeadService {
  static async createLead(
    userId: string,
    data: {
      firstName: string;
      lastName?: string;
      email: string;
      phone?: string;
      company?: string;
      tags?: string[];
    }
  ) {
    return prisma.lead.create({
      data: {
        userId,
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        phone: data.phone,
        company: data.company,
        tags: data.tags,
        status: 'NEW',
      },
    });
  }

  static async getLeads(userId: string, status?: string) {
    return prisma.lead.findMany({
      where: {
        userId,
        ...(status && { status }),
      },
      include: {
        activities: {
          orderBy: { createdAt: 'desc' },
          take: 5,
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  static async getLead(userId: string, leadId: string) {
    const lead = await prisma.lead.findUnique({
      where: { id: leadId },
      include: {
        activities: {
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!lead || lead.userId !== userId) {
      throw new Error('Lead not found');
    }

    return lead;
  }

  static async updateLead(
    userId: string,
    leadId: string,
    data: {
      firstName?: string;
      lastName?: string;
      email?: string;
      phone?: string;
      company?: string;
      status?: string;
      tags?: string[];
    }
  ) {
    const lead = await prisma.lead.findUnique({
      where: { id: leadId },
    });

    if (!lead || lead.userId !== userId) {
      throw new Error('Lead not found');
    }

    return prisma.lead.update({
      where: { id: leadId },
      data,
      include: {
        activities: {
          orderBy: { createdAt: 'desc' },
        },
      },
    });
  }

  static async deleteLead(userId: string, leadId: string) {
    const lead = await prisma.lead.findUnique({
      where: { id: leadId },
    });

    if (!lead || lead.userId !== userId) {
      throw new Error('Lead not found');
    }

    await prisma.lead.delete({
      where: { id: leadId },
    });
  }

  static async addActivity(
    userId: string,
    leadId: string,
    type: string,
    description: string
  ) {
    const lead = await prisma.lead.findUnique({
      where: { id: leadId },
    });

    if (!lead || lead.userId !== userId) {
      throw new Error('Lead not found');
    }

    return prisma.leadActivity.create({
      data: {
        leadId,
        type,
        description,
      },
    });
  }

  static async getActivities(userId: string, leadId: string) {
    const lead = await prisma.lead.findUnique({
      where: { id: leadId },
    });

    if (!lead || lead.userId !== userId) {
      throw new Error('Lead not found');
    }

    return prisma.leadActivity.findMany({
      where: { leadId },
      orderBy: { createdAt: 'desc' },
    });
  }

  static async tagLead(userId: string, leadId: string, tags: string[]) {
    const lead = await prisma.lead.findUnique({
      where: { id: leadId },
    });

    if (!lead || lead.userId !== userId) {
      throw new Error('Lead not found');
    }

    return prisma.lead.update({
      where: { id: leadId },
      data: {
        tags: [...(lead.tags || []), ...tags],
      },
    });
  }

  static async searchLeads(userId: string, query: string) {
    return prisma.lead.findMany({
      where: {
        userId,
        OR: [
          { firstName: { contains: query, mode: 'insensitive' } },
          { lastName: { contains: query, mode: 'insensitive' } },
          { email: { contains: query, mode: 'insensitive' } },
          { company: { contains: query, mode: 'insensitive' } },
        ],
      },
      orderBy: { createdAt: 'desc' },
    });
  }
}
