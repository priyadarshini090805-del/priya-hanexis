import { NextRequest } from 'next/server';
import { verifyAuth } from '@/lib/auth/verify';
import { successResponse, errorResponse } from '@/lib/response';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const payload = await verifyAuth(request);

    const user = await prisma.user.findUnique({
      where: { id: payload.id },
      select: { name: true, email: true, settings: true },
    });

    if (!user) {
      return errorResponse('User not found', 404);
    }

    return successResponse({
      name: user.name || '',
      email: user.email,
      timezone: user.settings?.timezone || 'UTC',
      emailNotifications: user.settings?.emailNotifications !== false,
      weeklyReports: user.settings?.weeklyReports !== false,
      twoFactorEnabled: user.settings?.twoFactorEnabled || false,
    });
  } catch (error: any) {
    return errorResponse(error.message, 500);
  }
}

export async function PUT(request: NextRequest) {
  try {
    const payload = await verifyAuth(request);
    const body = await request.json();

    const user = await prisma.user.update({
      where: { id: payload.id },
      data: {
        name: body.name || undefined,
        settings: {
          timezone: body.timezone || 'UTC',
          emailNotifications: body.emailNotifications,
          weeklyReports: body.weeklyReports,
          twoFactorEnabled: body.twoFactorEnabled,
        },
      },
    });

    return successResponse(
      {
        name: user.name,
        email: user.email,
        timezone: user.settings?.timezone,
      },
      'Settings updated'
    );
  } catch (error: any) {
    return errorResponse(error.message, 500);
  }
}
