import { Router, Request, Response } from 'express';
import { pool } from '../../index';
import { requireAuth, logAudit } from '../../lib/auth';

export const messagesRouter = Router();

// Send message stub: record message and mark as sent
messagesRouter.post('/send', requireAuth(['MASTER', 'STAFF']), async (req: Request, res: Response) => {
  const { bookingId, customerId, channel, to, templateKey, body } = req.body;
  if (!channel || !to || !body) {
    return res.status(400).json({ error: 'channel, to, body required' });
  }
  const { rows } = await pool.query(
    `INSERT INTO messages (booking_id, customer_id, channel, to_address, template_key, body, cost_cents, status, provider_ref)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *`,
    [bookingId ?? null, customerId ?? null, channel, to, templateKey ?? null, body, 10, 'sent', 'TWILIO-SENDGRID-STUB']
  );
  await logAudit('staff', (req as any).auth?.sub ?? null, 'message_send', 'message', rows[0].id);
  res.status(201).json(rows[0]);
});

messagesRouter.get('/templates', requireAuth(['MASTER', 'STAFF']), async (_req: Request, res: Response) => {
  const r = await pool.query('SELECT * FROM message_templates ORDER BY created_at DESC');
  res.json(r.rows);
});

