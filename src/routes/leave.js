const express = require('express')
const router = express.Router()
const leaveController = require('../controllers/leaveController')
const { authMiddleware, authorize } = require('../middleware/auth')

router.use(authMiddleware)

router.post('/', leaveController.createLeaveRequest)
router.get('/', leaveController.getLeaveRequests)
router.put('/:id/review', leaveController.reviewLeaveRequest)

module.exports = router