const prisma = require('../config/prisma')

const getEmployees = async (req, res) => {
  try {
    let whereClause = {}

    // Role-based filtering
    if (req.user.role === 'employee') {
      // Employees see all employees but with limited data handled by select
    } else if (req.user.role === 'manager') {
      whereClause = {
        OR: [
          { managerId: req.user.id },
          { id: req.user.id }
        ]
      }
    }
    // HR admins see all

    const employees = await prisma.employee.findMany({
      where: whereClause,
      select: {
        id: true,
        name: true,
        email: true,
        department: true,
        role: true,
        manager: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      },
      orderBy: {
        name: 'asc'
      }
    })

    res.json(employees)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

const getEmployeeById = async (req, res) => {
  try {
    const { id } = req.params
    const employeeId = parseInt(id)

    // Check permissions
    if (req.user.role === 'employee' && req.user.id !== employeeId) {
      return res.status(403).json({ error: 'Can only view own profile' })
    }

    const employee = await prisma.employee.findUnique({
      where: { id: employeeId },
      include: {
        manager: {
          select: {
            id: true,
            name: true,
            email: true,
            department: true
          }
        },
        directReports: {
          select: {
            id: true,
            name: true,
            email: true,
            department: true
          }
        },
        leaveRequests: {
          where: req.user.role === 'employee' ? {} : undefined,
          orderBy: {
            createdAt: 'desc'
          }
        }
      }
    })

    if (!employee) {
      return res.status(404).json({ error: 'Employee not found' })
    }

    res.json(employee)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

module.exports = {
  getEmployees,
  getEmployeeById
}