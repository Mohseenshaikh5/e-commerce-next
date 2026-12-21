import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { UserRole } from '@prisma/client';
import { getOptimizedCloudinaryUrl } from '@/lib/cloudinaryUrl';
import { POST, DELETE } from '@/app/api/upload/route';

const {
  uploadStreamMock,
  destroyMock,
  configMock,
  getSessionFromCookiesMock,
} = vi.hoisted(() => ({
  uploadStreamMock: vi.fn(),
  destroyMock: vi.fn(),
  configMock: vi.fn(),
  getSessionFromCookiesMock: vi.fn(),
}));

vi.mock('server-only', () => ({}));

vi.mock('cloudinary', () => ({
  v2: {
    config: configMock,
    uploader: {
      upload_stream: uploadStreamMock,
      destroy: destroyMock,
    },
  },
}));

vi.mock('@/server/modules/auth/session', async () => {
  const { ForbiddenError, UnauthorizedError } = await import(
    '@/server/lib/errors/AppError'
  );
  return {
    getSessionFromCookies: getSessionFromCookiesMock,
    isAdminRole: (role: UserRole) =>
      role === UserRole.OWNER ||
      role === UserRole.MANAGER ||
      role === UserRole.STAFF,
    requireAuthSession: () => {
      const s = getSessionFromCookiesMock();
      if (!s) throw new UnauthorizedError('Authentication required.');
      return s;
    },
    requireAdminSession: () => {
      const s = getSessionFromCookiesMock();
      if (!s) throw new UnauthorizedError('Authentication required.');
      if (
        s.role !== UserRole.OWNER &&
        s.role !== UserRole.MANAGER &&
        s.role !== UserRole.STAFF
      ) {
        throw new ForbiddenError('Admin privileges are required.');
      }
      return s;
    },
  };
});

function makeFormRequest(file?: File, ip = '127.0.0.1'): NextRequest {
  const formData = new FormData();
  if (file) {
    if (typeof file.arrayBuffer !== 'function') {
      const buf = new Uint8Array([1, 2, 3, 4]).buffer;
      Object.defineProperty(file, 'arrayBuffer', {
        value: async () => buf,
      });
    }
    formData.append('file', file);
  }
  const req = new NextRequest('http://localhost:3000/api/upload', {
    method: 'POST',
    headers: { 'x-forwarded-for': ip },
  });
  vi.spyOn(req, 'formData').mockResolvedValue(formData);
  return req;
}

describe('Cloudinary Delivery URL Optimization Helper', () => {
  it('inserts f_auto,q_auto and width variant after /upload/ for dreadyotn URLs', () => {
    const raw =
      'https://res.cloudinary.com/dreadyotn/image/upload/v1700000000/products/lip.jpg';

    expect(getOptimizedCloudinaryUrl(raw, 400)).toBe(
      'https://res.cloudinary.com/dreadyotn/image/upload/f_auto,q_auto,w_400,c_limit/v1700000000/products/lip.jpg'
    );
    expect(getOptimizedCloudinaryUrl(raw, 800)).toBe(
      'https://res.cloudinary.com/dreadyotn/image/upload/f_auto,q_auto,w_800,c_limit/v1700000000/products/lip.jpg'
    );
  });

  it('leaves local paths and non-Cloudinary URLs unchanged', () => {
    expect(getOptimizedCloudinaryUrl('/images/products/01_lipstick.png', 400)).toBe(
      '/images/products/01_lipstick.png'
    );
    expect(getOptimizedCloudinaryUrl(undefined, 400)).toBeUndefined();
  });
});

describe('/api/upload Cloudinary Route', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.CLOUDINARY_CLOUD_NAME = 'dreadyotn';
    process.env.CLOUDINARY_API_KEY = 'test_api_key';
    process.env.CLOUDINARY_API_SECRET = 'test_api_secret';
  });

  it('rejects unauthenticated requests (401) and non-admin customers (403)', async () => {
    getSessionFromCookiesMock.mockReturnValue(null);
    const file = new File([new Uint8Array([1, 2, 3])], 'serum.png', {
      type: 'image/png',
    });

    const unauthRes = await POST(makeFormRequest(file, '10.0.0.1'));
    expect(unauthRes.status).toBe(401);

    getSessionFromCookiesMock.mockReturnValue({
      userId: 'usr_cust',
      email: 'cust@example.com',
      role: UserRole.CUSTOMER,
    });
    const custRes = await POST(makeFormRequest(file, '10.0.0.2'));
    expect(custRes.status).toBe(403);

    const custDelRes = await DELETE(
      new NextRequest('http://localhost:3000/api/upload?publicId=products/abc', {
        method: 'DELETE',
        headers: { 'x-forwarded-for': '10.0.0.2' },
      })
    );
    expect(custDelRes.status).toBe(403);
  });

  it('rejects non-image files with 400', async () => {
    getSessionFromCookiesMock.mockReturnValue({
      userId: 'usr_admin',
      email: 'owner@glowandco.com',
      role: UserRole.OWNER,
    });

    const pdfFile = new File([new Uint8Array([37, 80, 68, 70])], 'doc.pdf', {
      type: 'application/pdf',
    });
    const res = await POST(makeFormRequest(pdfFile, '10.0.0.3'));
    const body = await res.json();

    expect(res.status).toBe(400);
    expect(body?.error?.message).toMatch(/unsupported file format/i);
    expect(uploadStreamMock).not.toHaveBeenCalled();
  });

  it('rejects oversized files (> 5MB) with 400', async () => {
    getSessionFromCookiesMock.mockReturnValue({
      userId: 'usr_admin',
      email: 'owner@glowandco.com',
      role: UserRole.OWNER,
    });

    const bigBuffer = new Uint8Array(5 * 1024 * 1024 + 10);
    const bigFile = new File([bigBuffer], 'huge.jpg', { type: 'image/jpeg' });

    const res = await POST(makeFormRequest(bigFile, '10.0.0.4'));
    const body = await res.json();

    expect(res.status).toBe(400);
    expect(body?.error?.message).toMatch(/5MB/i);
    expect(uploadStreamMock).not.toHaveBeenCalled();
  });

  it('uploads valid image buffer via upload_stream to products folder and returns { url, publicId }', async () => {
    getSessionFromCookiesMock.mockReturnValue({
      userId: 'usr_admin',
      email: 'owner@glowandco.com',
      role: UserRole.OWNER,
    });

    uploadStreamMock.mockImplementation((_opts, cb) => ({
      end: () => {
        cb(null, {
          secure_url:
            'https://res.cloudinary.com/dreadyotn/image/upload/v1700000000/products/glow_1.webp',
          public_id: 'products/glow_1',
        });
      },
    }));

    const imgFile = new File([new Uint8Array([1, 2, 3, 4])], 'serum.webp', {
      type: 'image/webp',
    });
    const res = await POST(makeFormRequest(imgFile, '10.0.0.5'));
    const body = await res.json();

    expect(res.status).toBe(201);
    expect(configMock).toHaveBeenCalledWith({
      cloud_name: 'dreadyotn',
      api_key: 'test_api_key',
      api_secret: 'test_api_secret',
      secure: true,
    });
    expect(uploadStreamMock).toHaveBeenCalledWith(
      { folder: 'products', resource_type: 'image' },
      expect.any(Function)
    );
    expect(body).toEqual({
      url: 'https://res.cloudinary.com/dreadyotn/image/upload/v1700000000/products/glow_1.webp',
      publicId: 'products/glow_1',
    });
  });

  it('deletes image via DELETE /api/upload for admin users', async () => {
    getSessionFromCookiesMock.mockReturnValue({
      userId: 'usr_admin',
      email: 'owner@glowandco.com',
      role: UserRole.OWNER,
    });
    destroyMock.mockResolvedValue({ result: 'ok' });

    const req = new NextRequest(
      'http://localhost:3000/api/upload?publicId=products%2Fglow_1',
      {
        method: 'DELETE',
        headers: { 'x-forwarded-for': '10.0.0.6' },
      }
    );
    const res = await DELETE(req);
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(destroyMock).toHaveBeenCalledWith('products/glow_1', {
      resource_type: 'image',
    });
    expect(body).toEqual({
      deleted: true,
      publicId: 'products/glow_1',
      result: 'ok',
    });
  });
});
