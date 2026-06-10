import { NextRequest } from 'next/server';
import { successResponse } from '@/lib/response';

export async function POST(request: NextRequest) {
  return successResponse(null, 'Logged out successfully');
}
