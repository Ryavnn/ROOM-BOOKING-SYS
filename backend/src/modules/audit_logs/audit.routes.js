import express from 'express';
import auditController from './audit.controller.js';
import authMiddleware from '../../middleware/authMiddleware.js';
import roleMiddleware from '../../middleware/roleMiddleware.js';

const router = express.Router();

// All audit endpoints require admin access
router.use(authMiddleware);
router.use(roleMiddleware(['admin']));

// Main audit log listing with filters
router.get('/', auditController.getAuditLogs.bind(auditController));

// Entity-specific audit trail
// NOTE: /entity must be declared before /:id if any param routes are added later
router.get('/entity/:entity_type/:entity_id', auditController.getEntityHistory.bind(auditController));

export default router;
