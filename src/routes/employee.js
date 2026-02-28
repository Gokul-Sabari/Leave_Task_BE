const express = require('express')
const router = express.Router()
const employeeController = require('../controllers/employeeController')
const { authMiddleware, authorize } = require('../middleware/auth')

router.use(authMiddleware)

router.get('/', employeeController.getEmployees)
router.get('/:id', employeeController.getEmployeeById)

module.exports = router