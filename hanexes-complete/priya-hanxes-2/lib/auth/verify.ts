import { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';

function getJWTSecret(): Uint8Array {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error(
      'FATAL: JWT_SECRET environment variable is required. ' +
      'Never use default/hardcoded secrets in production. ' +
      'Set JWT_SECRET to a cryptographically secure random string of at least 32 characters.'
    );
  }

  if (secret.length < 32) {
    throw new Error(
      'FATAL: JWT_SECRET must be at least 32 characters long. ' +
      'Current length: ' + secret.length
    );
  }

  return new TextEncoder().encode(secret);
}

export interface TokenPayload {
  id: string;
  email: string;
  role: string;
}

export async function verifyAuth(request: NextRequest): Promise<TokenPayload> {
  try {
    const authHeader = request.headers.get('authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      throw new Error('Missing or invalid authorization header');
    }

    const token = authHeader.slice(7);
    const secret = getJWTSecret();
    const verified = await jwtVerify(token, secret);

    if (!verified.payload.id || !verified.payload.email) {
      throw new Error('Invalid token payload');
    }

    return verified.payload as TokenPayload;
  } catch (error) {
    console.error('Auth verification failed:', error);
    throw new Error('Authentication failed');
  }
}
