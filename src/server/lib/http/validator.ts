import 'server-only';
import { z, ZodTypeAny } from 'zod';
import { ValidationError } from '../errors/AppError';

export async function validateBody<TSchema extends ZodTypeAny>(
  schema: TSchema,
  request: Request
): Promise<z.infer<TSchema>> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    throw new ValidationError('Invalid JSON body');
  }

  const result = schema.safeParse(body);
  if (!result.success) {
    const errorDetails = result.error.errors.map((err) => ({
      field: err.path.join('.'),
      message: err.message,
      code: err.code,
    }));
    throw new ValidationError('Request validation failed', errorDetails);
  }

  return result.data as z.infer<TSchema>;
}

export function validateQuery<TSchema extends ZodTypeAny>(
  schema: TSchema,
  searchParams: URLSearchParams | Record<string, string | string[] | undefined>
): z.infer<TSchema> {
  const queryObj: Record<string, unknown> = {};

  if (searchParams instanceof URLSearchParams) {
    searchParams.forEach((val, key) => {
      queryObj[key] = val;
    });
  } else {
    Object.assign(queryObj, searchParams);
  }

  const result = schema.safeParse(queryObj);
  if (!result.success) {
    const errorDetails = result.error.errors.map((err) => ({
      field: err.path.join('.'),
      message: err.message,
      code: err.code,
    }));
    throw new ValidationError('Query parameters validation failed', errorDetails);
  }

  return result.data as z.infer<TSchema>;
}
