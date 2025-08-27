import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { Request, Response, NextFunction } from 'express';
import { pool } from '../index';

export type JwtPayload = {
  sub: string;
  role: 'MASTER' | 'STAFF' | 'CUSTOMER';
};

export function signJwt(payload: JwtPayload): string {
  const secret = process.env.JWT_SECRET || 'dev_secret_change_me';
  return jwt.sign(payload, secret, { expiresIn: '12h' });
}

export function verifyJwt(token: string): JwtPayload | null {
  try {
    const secret = process.env.JWT_SECRET || 'dev_secret_change_me';
    return jwt.verify(token, secret) as JwtPayload;
  } catch {
    return null;
  }
}

export function requireAuth(roles?: Array<JwtPayload['role']>) {
  return (req: Request, res: Response, next: NextFunction) => {
    const header = req.headers.authorization;
    if (!header || !header.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    const token = header.slice('Bearer '.length);
    const payload = verifyJwt(token);
    if (!payload) {
      return res.status(401).json({ error: 'Invalid token' });
    }
    if (roles && roles.length > 0 && !roles.includes(payload.role)) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    // attach to request
    (req as any).auth = payload;
    next();
  };
}

export async function hashPassword(plain: string): Promise<string> {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(plain, salt);
}

export async function verifyPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

export async function logAudit(
  actorType: 'staff' | 'customer' | 'system',
  actorId: string | null,
  action: string,
  resourceType?: string,
  resourceId?: string,
  metadata?: unknown
) {
  await pool.query(
    'INSERT INTO audit_logs (actor_type, actor_id, action, resource_type, resource_id, metadata) VALUES ($1,$2,$3,$4,$5,$6)',
    [actorType, actorId, action, resourceType ?? null, resourceId ?? null, metadata ?? null]
  );
}

