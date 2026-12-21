import { NextRequest } from 'next/server';
import { adminService } from '@/server/modules/admin';
import { requireAdminSession } from '@/server/modules/auth';
import { successResponse } from '@/server/lib';
import { withErrorHandler } from '@/server/middleware';

export const dynamic = 'force-dynamic';

export const GET = withErrorHandler(async (_request: NextRequest) => {
  requireAdminSession();
  const customers = await adminService.listCustomers();
  return successResponse(customers);
});
