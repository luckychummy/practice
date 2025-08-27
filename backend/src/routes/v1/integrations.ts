import { Router, Request, Response } from 'express';
import { requireAuth } from '../../lib/auth';

export const integrationsRouter = Router();

// Evolution Boom gate system stub
integrationsRouter.post('/boom-gate/trigger', requireAuth(['MASTER', 'STAFF']), async (_req: Request, res: Response) => {
  res.json({ ok: true, ref: 'BOOMGATE-STUB-' + Date.now() });
});

// Channel managers (Booking.com, Expedia) webhooks stubs
integrationsRouter.post('/channel/booking', async (_req: Request, res: Response) => {
  res.json({ received: true });
});

// Power BI dataset API stub (already exposed via /reports/powerbi/* but add root here)
integrationsRouter.get('/powerbi/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok' });
});

