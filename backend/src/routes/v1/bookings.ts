import { Router, Request, Response } from 'express';
import { pool } from '../../index';
import { requireAuth, logAudit } from '../../lib/auth';
import { generateBookingItems } from '../../lib/bookingItems';

export const bookingsRouter = Router();

// Basic availability search (prototype): returns sites not booked overlapping given range
bookingsRouter.get('/availability', async (req: Request, res: Response) => {
  const { parkId, checkIn, checkOut, type } = req.query as any;
  if (!parkId || !checkIn || !checkOut) {
    return res.status(400).json({ error: 'parkId, checkIn, checkOut required' });
  }
  const params: any[] = [parkId, checkIn, checkOut];
  let typeFilter = '';
  if (type) {
    params.push(type);
    typeFilter = ' AND s.type = $4';
  }
  const q = `
    SELECT s.* FROM sites s
    WHERE s.park_id = $1 ${typeFilter}
    AND NOT EXISTS (
      SELECT 1 FROM bookings b
      WHERE b.site_id = s.id
      AND b.status IN ('reserved','confirmed','checked_in')
      AND daterange(b.check_in, b.check_out, '[]') && daterange($2::date, $3::date, '[]')
    )
    ORDER BY s.site_number
  `;
  const r = await pool.query(q, params);
  res.json(r.rows);
});

// Create booking (prototype) - minimal validation
bookingsRouter.post('/', async (req: Request, res: Response) => {
  const {
    customerId,
    parkId,
    siteId,
    checkIn,
    checkOut,
    numAdults = 2,
    numChildren = 0,
    source = 'online'
  } = req.body;

  if (!customerId || !parkId || !siteId || !checkIn || !checkOut) {
    return res.status(400).json({ error: 'Missing required fields' });
  }
  const { rows } = await pool.query(
    `INSERT INTO bookings (customer_id, park_id, site_id, check_in, check_out, num_adults, num_children, source)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
    [customerId, parkId, siteId, checkIn, checkOut, numAdults, numChildren, source]
  );
  await generateBookingItems(rows[0].id);
  await logAudit('customer', customerId, 'booking_create', 'booking', rows[0].id);
  res.status(201).json(rows[0]);
});

bookingsRouter.get('/:id', async (req: Request, res: Response) => {
  const { id } = req.params;
  const r = await pool.query('SELECT * FROM bookings WHERE id=$1', [id]);
  if (r.rowCount === 0) return res.status(404).json({ error: 'Not found' });
  res.json(r.rows[0]);
});

bookingsRouter.patch('/:id/cancel', requireAuth(['MASTER', 'STAFF']), async (req: Request, res: Response) => {
  const { id } = req.params;
  const r = await pool.query('UPDATE bookings SET status=\'cancelled\', updated_at=now() WHERE id=$1 RETURNING *', [id]);
  if (r.rowCount === 0) return res.status(404).json({ error: 'Not found' });
  await logAudit('staff', (req as any).auth?.sub ?? null, 'booking_cancel', 'booking', id);
  res.json(r.rows[0]);
});

