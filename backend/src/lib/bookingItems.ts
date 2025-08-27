import { pool } from '../index';

export async function generateBookingItems(bookingId: string) {
  const br = await pool.query('SELECT * FROM bookings WHERE id=$1', [bookingId]);
  if (br.rowCount === 0) return;
  const b = br.rows[0];
  const site = await pool.query('SELECT base_rate_cents FROM sites WHERE id=$1', [b.site_id]);
  const baseRate = site.rows[0]?.base_rate_cents ?? 0;
  const qr = await pool.query(
    `SELECT generate_series($1::date, ($2::date - interval '1 day')::date, '1 day')::date AS day`,
    [b.check_in, b.check_out]
  );
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    for (const row of qr.rows) {
      await client.query(
        'INSERT INTO booking_items (booking_id, site_id, nightly_rate_cents, date) VALUES ($1,$2,$3,$4) ON CONFLICT DO NOTHING',
        [bookingId, b.site_id, baseRate, row.day]
      );
    }
    const nights = qr.rowCount ?? 0;
    const total = (nights || 0) * baseRate;
    await client.query('UPDATE bookings SET total_cents=$1 WHERE id=$2', [total, bookingId]);
    await client.query('COMMIT');
  } catch (e) {
    await client.query('ROLLBACK');
    throw e;
  } finally {
    client.release();
  }
}

