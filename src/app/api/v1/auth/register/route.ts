import { NextRequest } from 'next/server';
import { authService, registerSchema } from '@/server/modules/auth';
import { checkRateLimit, successResponse, validateBody } from '@/server/lib';
import { withErrorHandler } from '@/server/middleware';

export const dynamic = 'force-dynamic';

export const POST = withErrorHandler(async (request: NextRequest) => {
  await checkRateLimit(request, { keyPrefix: 'auth-register', limit: 10, windowMs: 60_000 });
  const input = await validateBody(registerSchema, request);
  const user = await authService.register(input);
  return successResponse(user, undefined, 201);
});
