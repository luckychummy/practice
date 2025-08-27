import { Router, Request, Response } from 'express';
import { pool } from '../../index';
import { requireAuth } from '../../lib/auth';

export const reportsRouter = Router();

// Occupancy by day for a park (prototype)
reportsRouter.get('/occupancy', requireAuth(['MASTER', 'STAFF']), async (req: Request, res: Response) => {
  const { parkId, start, end } = req.query as any;
  if (!parkId || !start || !end) return res.status(400).json({ error: 'parkId, start, end required' });
  const q = `
    WITH days AS (
      SELECT generate_series($2::date, $3::date, '1 day')::date AS day
    ), booked AS (
      SELECT date AS day, count(DISTINCT site_id) AS occupied
      FROM booking_items
      JOIN bookings b ON b.id = booking_id
      WHERE b.park_id = $1 AND date BETWEEN $2::date AND $3::date
      GROUP BY date
    ), total AS (
      SELECT count(*) AS total_sites FROM sites WHERE park_id = $1
    )
    SELECT d.day, coalesce(b.occupied, 0) AS occupied, t.total_sites
    FROM days d
    CROSS JOIN total t
    LEFT JOIN booked b ON b.day = d.day
    ORDER BY d.day
  `;
  const r = await pool.query(q, [parkId, start, end]);
  res.json(r.rows);
});

// Revenue summary (prototype)
reportsRouter.get('/revenue', requireAuth(['MASTER', 'STAFF']), async (_req: Request, res: Response) => {
  const q = `
    SELECT date_trunc('day', created_at) AS day, sum(amount_cents) AS revenue_cents
    FROM payments WHERE status='succeeded'
    GROUP BY 1 ORDER BY 1 DESC LIMIT 30
  `;
  const r = await pool.query(q);
  res.json(r.rows);
});

// Power BI API stub (same data as revenue, different route)
reportsRouter.get('/powerbi/revenue', async (_req: Request, res: Response) => {
  const q = `
    SELECT date_trunc('day', created_at) AS day, sum(amount_cents) AS revenue_cents
    FROM payments WHERE status='succeeded'
    GROUP BY 1 ORDER BY 1
  `;
  const r = await pool.query(q);
  res.json({ dataset: r.rows });
});

