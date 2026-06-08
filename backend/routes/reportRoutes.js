import express from 'express';
import { exportMarketingReportCsv, exportMarketingReportPdf, getMarketingReport } from '../controllers/reportController.js';
import { requireAuth } from '../middlewares/authMiddleware.js';
const router = express.Router();
router.use(requireAuth);
router.get('/marketing', getMarketingReport);
router.get('/marketing/csv', exportMarketingReportCsv);
router.get('/marketing/pdf', exportMarketingReportPdf);
export default router;
