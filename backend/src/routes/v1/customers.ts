import { Router, Request, Response } from 'express';
import { pool } from '../../index';

export const customersRouter = Router();

customersRouter.post('/', async (req: Request, res: Response) => {
  const { firstName, lastName, email, phone } = req.body;
  const r = await pool.query(
    'INSERT INTO customers (first_name, last_name, email, phone) VALUES ($1,$2,$3,$4) RETURNING *',
    [firstName, lastName, email, phone]
  );
  res.status(201).json(r.rows[0]);
});

customersRouter.get('/', async (_req: Request, res: Response) => {
  const r = await pool.query('SELECT * FROM customers ORDER BY created_at DESC LIMIT 100');
  res.json(r.rows);
});

