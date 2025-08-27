import { Router, Request, Response } from 'express';
import { pool } from '../../index';
import { requireAuth } from '../../lib/auth';

export const parksRouter = Router();

parksRouter.get('/', async (_req: Request, res: Response) => {
  const r = await pool.query('SELECT * FROM holiday_parks ORDER BY name');
  res.json(r.rows);
});

parksRouter.post('/', requireAuth(['MASTER']), async (req: Request, res: Response) => {
  const { name, code } = req.body;
  const r = await pool.query(
    'INSERT INTO holiday_parks (name, code) VALUES ($1,$2) RETURNING *',
    [name, code]
  );
  res.status(201).json(r.rows[0]);
});

