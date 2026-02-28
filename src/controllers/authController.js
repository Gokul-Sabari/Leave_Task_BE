const jwt = require('jsonwebtoken')
const prisma = require('../config/prisma')

const login = async (req, res) => {
  try {
    const { email } = req.body

    const user = await prisma.employee.findUnique({
      where: { email },
      include: {
        manager: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      }
    })

    if (!user) {
      return res.status(401).json({ 
        error: 'Invalid email',
        availableEmails: [
          'sarah.hr@company.com',
          'john.manager@company.com',
          'jane.manager@company.com',
          'alice.employee@company.com',
          'bob.employee@company.com',
          'charlie.employee@company.com',
          'diana.employee@company.com'
        ]
      })
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    )

    const { password: _, ...userWithoutPassword } = user

    res.json({
      message: 'Login successful',
      user: userWithoutPassword,
      token
    })
  } catch (error) {
    console.error('Login error:', error)
    res.status(500).json({ error: 'Login failed' })
  }
}

const getProfile = async (req, res) => {
  try {
    const user = await prisma.employee.findUnique({
      where: { id: req.user.id },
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
        }
      }
    })

    res.json(user)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

const getLoginEmails = async (req, res) => {
  try {
    const users = await prisma.employee.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        department: true,
        manager: {
          select: {
            name: true
          }
        }
      }
    })

    res.json(users)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

module.exports = {
  login,
  getProfile,
  getLoginEmails
}