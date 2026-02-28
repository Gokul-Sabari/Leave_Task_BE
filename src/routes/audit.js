const express = require('express')
const router = express.Router()
const auditController = require('../controllers/auditController')
const { authMiddleware, authorize } = require('../middleware/auth')

router.use(authMiddleware)
router.use(authorize('hr_admin'))

router.get('/logs', auditController.getAuditLogs)

module.exports = router