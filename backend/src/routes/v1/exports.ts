import { Router, Request, Response } from 'express';
import { pool } from '../../index';
import { requireAuth } from '../../lib/auth';

export const exportsRouter = Router();

// CSV export of bookings (prototype)
exportsRouter.get('/bookings.csv', requireAuth(['MASTER', 'STAFF']), async (_req: Request, res: Response) => {
  const r = await pool.query(`SELECT id, customer_id, park_id, site_id, check_in, check_out, status, total_cents FROM bookings ORDER BY created_at DESC LIMIT 500`);
  const header = Object.keys(r.rows[0] || { id: '', customer_id: '', park_id: '', site_id: '', check_in: '', check_out: '', status: '', total_cents: '' }).join(',');
  const lines = r.rows.map(row => Object.values(row).join(','));
  const csv = [header, ...lines].join('\n');
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="bookings.csv"');
  res.send(csv);
});

