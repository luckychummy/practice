import { Router, Request, Response } from 'express';
import { pool } from '../../index';

export const sitesRouter = Router();

sitesRouter.get('/', async (req: Request, res: Response) => {
  const { parkId } = req.query as { parkId?: string };
  const r = parkId
    ? await pool.query('SELECT * FROM sites WHERE park_id=$1 ORDER BY site_number', [parkId])
    : await pool.query('SELECT * FROM sites ORDER BY site_number');
  res.json(r.rows);
});

