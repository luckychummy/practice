import { Router, Request, Response } from 'express';
import { pool } from '../../index';
import { signJwt, verifyPassword, logAudit } from '../../lib/auth';

export const authRouter = Router();

authRouter.post('/login', async (req: Request, res: Response) => {
  const { email, password } = req.body as { email: string; password: string };
  const user = await pool.query('SELECT * FROM staff_users WHERE email=$1', [email]);
  if (user.rowCount === 0) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  const u = user.rows[0];
  const ok = await verifyPassword(password, u.password_hash);
  if (!ok) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  await pool.query('UPDATE staff_users SET last_login_at=now() WHERE id=$1', [u.id]);
  await logAudit('staff', u.id, 'login');
  const token = signJwt({ sub: u.id, role: u.role });
  res.json({ token, user: { id: u.id, email: u.email, role: u.role, name: u.name } });
});

