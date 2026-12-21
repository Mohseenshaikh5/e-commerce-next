import { NextRequest } from 'next/server';
import { revalidatePath } from 'next/cache';
import { settingsService, updateStoreSettingsSchema } from '@/server/modules/settings';
import { requireAdminSession } from '@/server/modules/auth';
import { successResponse, validateBody } from '@/server/lib';
import { withErrorHandler } from '@/server/middleware';

export const dynamic = 'force-dynamic';

export const GET = withErrorHandler(async (_request: NextRequest) => {
  const settings = await settingsService.getSettings();
  return successResponse(settings);
});

export const PATCH = withErrorHandler(async (request: NextRequest) => {
  requireAdminSession();
  const body = await validateBody(updateStoreSettingsSchema, request);
  const updated = await settingsService.updateSettings(body);
  revalidatePath('/', 'layout');
  return successResponse(updated);
});
