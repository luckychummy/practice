import { Router } from 'express';
import { parksRouter } from '../routes/v1/parks';
import { sitesRouter } from '../routes/v1/sites';
import { bookingsRouter } from '../routes/v1/bookings';
import { authRouter } from '../routes/v1/auth';
import { customersRouter } from '../routes/v1/customers';
import { paymentsRouter } from '../routes/v1/payments';
import { messagesRouter } from '../routes/v1/messages';
import { reportsRouter } from '../routes/v1/reports';
import { exportsRouter } from '../routes/v1/exports';
import { integrationsRouter } from '../routes/v1/integrations';

export const router = Router();

router.use('/auth', authRouter);
router.use('/parks', parksRouter);
router.use('/sites', sitesRouter);
router.use('/bookings', bookingsRouter);
router.use('/customers', customersRouter);
router.use('/payments', paymentsRouter);
router.use('/messages', messagesRouter);
router.use('/reports', reportsRouter);
router.use('/exports', exportsRouter);
router.use('/integrations', integrationsRouter);

