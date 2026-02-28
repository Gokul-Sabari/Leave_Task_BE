const prisma = require('../config/prisma')

const getAuditLogs = async (req, res) => {
  try {
    const logs = await prisma.auditLog.findMany({
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true
          }
        }
      },
      orderBy: {
        performedAt: 'desc'
      },
      take: 100 // Limit to last 100 logs
    })

    res.json(logs)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

module.exports = {
  getAuditLogs
}