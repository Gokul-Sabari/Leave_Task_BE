const prisma = require('../config/prisma')

const createLeaveRequest = async (req, res) => {
  try {
    const { start_date, end_date, leave_type, reason } = req.body
    const employeeId = req.user.id

    // Validate dates
    if (new Date(start_date) > new Date(end_date)) {
      return res.status(400).json({ error: 'Start date must be before end date' })
    }

    // Check for overlapping leave requests
    const overlapping = await prisma.leaveRequest.findFirst({
      where: {
        employeeId,
        status: { in: ['submitted', 'approved'] },
        AND: [
          { startDate: { lte: new Date(end_date) } },
          { endDate: { gte: new Date(start_date) } }
        ]
      }
    })

    if (overlapping) {
      return res.status(400).json({ error: 'Leave request overlaps with existing request' })
    }

    // Create leave request
    const leaveRequest = await prisma.leaveRequest.create({
      data: {
        employeeId,
        startDate: new Date(start_date),
        endDate: new Date(end_date),
        leaveType: leave_type,
        reason,
        status: 'submitted'
      },
      include: {
        employee: {
          select: {
            name: true,
            email: true,
            department: true
          }
        }
      }
    })

    // Create audit log
    await prisma.auditLog.create({
      data: {
        entityType: 'leave_request',
        entityId: leaveRequest.id,
        action: 'created',
        performedBy: employeeId,
        metadata: {
          leave_type,
          start_date,
          end_date
        }
      }
    })

    res.status(201).json(leaveRequest)
  } catch (error) {
    console.error('Create leave error:', error)
    res.status(500).json({ error: error.message })
  }
}

const getLeaveRequests = async (req, res) => {
  try {
    const { status } = req.query
    let whereClause = {}

    // Role-based filtering
    if (req.user.role === 'employee') {
      whereClause.employeeId = req.user.id
    } else if (req.user.role === 'manager') {
      // Managers see their direct reports
      const directReports = await prisma.employee.findMany({
        where: { managerId: req.user.id },
        select: { id: true }
      })
      const reportIds = directReports.map(r => r.id)
      whereClause.employeeId = { in: [...reportIds, req.user.id] }
    }
    // HR admins see all

    // Status filter
    if (status && status !== 'all') {
      whereClause.status = status
    }

    const leaveRequests = await prisma.leaveRequest.findMany({
      where: whereClause,
      include: {
        employee: {
          select: {
            id: true,
            name: true,
            email: true,
            department: true,
            managerId: true
          }
        },
        reviewer: {
          select: {
            id: true,
            name: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    res.json(leaveRequests)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

const reviewLeaveRequest = async (req, res) => {
  try {
    const { id } = req.params
    const { status, review_comment } = req.body
    const reviewerId = req.user.id

    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' })
    }

    // Get leave request with employee info
    const leaveRequest = await prisma.leaveRequest.findUnique({
      where: { id: parseInt(id) },
      include: {
        employee: true
      }
    })

    if (!leaveRequest) {
      return res.status(404).json({ error: 'Leave request not found' })
    }

    // Business Rule #2: Manager constraint
    if (req.user.role === 'manager') {
      const isDirectReport = leaveRequest.employee.managerId === reviewerId
      const isOwnRequest = leaveRequest.employeeId === reviewerId

      if (!isDirectReport || isOwnRequest) {
        return res.status(403).json({
          error: 'Managers can only approve/reject leave requests for their direct reports'
        })
      }
    }

    // Update leave request
    const updated = await prisma.leaveRequest.update({
      where: { id: parseInt(id) },
      data: {
        status,
        reviewedBy: reviewerId,
        reviewComment: review_comment,
        updatedAt: new Date()
      },
      include: {
        employee: {
          select: {
            name: true,
            email: true
          }
        }
      }
    })

    // Create audit log
    await prisma.auditLog.create({
      data: {
        entityType: 'leave_request',
        entityId: parseInt(id),
        action: status,
        performedBy: reviewerId,
        metadata: {
          comment: review_comment
        }
      }
    })

    res.json(updated)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

module.exports = {
  createLeaveRequest,
  getLeaveRequests,
  reviewLeaveRequest
}