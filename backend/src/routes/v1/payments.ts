import { Router, Request, Response } from 'express';
import { pool } from '../../index';
import { requireAuth, logAudit } from '../../lib/auth';

export const paymentsRouter = Router();

// CommWeb stub: create a payment intent and immediately mark succeeded (prototype)
paymentsRouter.post('/charge', async (req: Request, res: Response) => {
  const { bookingId, amountCents, method = 'credit_card' } = req.body;
  if (!bookingId || !amountCents) {
    return res.status(400).json({ error: 'bookingId and amountCents required' });
  }
  const { rows } = await pool.query(
    'INSERT INTO payments (booking_id, method, amount_cents, status, provider_ref) VALUES ($1,$2,$3,$4,$5) RETURNING *',
    [bookingId, method, amountCents, 'succeeded', 'COMM-STUB-' + Date.now()]
  );
  await logAudit('system', null, 'payment_succeeded', 'booking', bookingId, { amountCents });
  res.status(201).json(rows[0]);
});

// List payments for a booking (staff only)
paymentsRouter.get('/booking/:bookingId', requireAuth(['MASTER', 'STAFF']), async (req: Request, res: Response) => {
  const { bookingId } = req.params;
  const r = await pool.query('SELECT * FROM payments WHERE booking_id=$1 ORDER BY created_at DESC', [bookingId]);
  res.json(r.rows);
});

