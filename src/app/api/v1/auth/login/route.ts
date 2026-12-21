import { NextRequest } from 'next/server';
import { authService, loginSchema } from '@/server/modules/auth';
import { checkRateLimit, successResponse, validateBody } from '@/server/lib';
import { withErrorHandler } from '@/server/middleware';

export const dynamic = 'force-dynamic';

export const POST = withErrorHandler(async (request: NextRequest) => {
  await checkRateLimit(request, { keyPrefix: 'auth-login', limit: 15, windowMs: 60_000 });
  const input = await validateBody(loginSchema, request);
  const user = await authService.login(input);
  return successResponse(user);
});
