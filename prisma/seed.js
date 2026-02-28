const { PrismaClient } = require('@prisma/client')

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding database...')

  // Clear existing data
  await prisma.auditLog.deleteMany()
  await prisma.leaveRequest.deleteMany()
  await prisma.employee.deleteMany()

  // Create HR Admin
  const hrAdmin = await prisma.employee.create({
    data: {
      name: 'Sarah Johnson',
      email: 'sarah.hr@company.com',
      department: 'Human Resources',
      role: 'hr_admin',
    }
  })
  console.log('✓ Created HR Admin:', hrAdmin.email)

  // Create Managers
  const engineeringManager = await prisma.employee.create({
    data: {
      name: 'John Smith',
      email: 'john.manager@company.com',
      department: 'Engineering',
      role: 'manager',
    }
  })
  console.log('✓ Created Manager:', engineeringManager.email)

  const marketingManager = await prisma.employee.create({
    data: {
      name: 'Jane Davis',
      email: 'jane.manager@company.com',
      department: 'Marketing',
      role: 'manager',
    }
  })
  console.log('✓ Created Manager:', marketingManager.email)

  // Create Employees under Engineering
  const alice = await prisma.employee.create({
    data: {
      name: 'Alice Wonderland',
      email: 'alice.employee@company.com',
      department: 'Engineering',
      role: 'employee',
      managerId: engineeringManager.id,
    }
  })
  console.log('✓ Created Employee:', alice.email)

  const bob = await prisma.employee.create({
    data: {
      name: 'Bob Builder',
      email: 'bob.employee@company.com',
      department: 'Engineering',
      role: 'employee',
      managerId: engineeringManager.id,
    }
  })
  console.log('✓ Created Employee:', bob.email)

  // Create Employees under Marketing
  const charlie = await prisma.employee.create({
    data: {
      name: 'Charlie Brown',
      email: 'charlie.employee@company.com',
      department: 'Marketing',
      role: 'employee',
      managerId: marketingManager.id,
    }
  })
  console.log('✓ Created Employee:', charlie.email)

  const diana = await prisma.employee.create({
    data: {
      name: 'Diana Prince',
      email: 'diana.employee@company.com',
      department: 'Marketing',
      role: 'employee',
      managerId: marketingManager.id,
    }
  })
  console.log('✓ Created Employee:', diana.email)

  // Create Leave Requests
  const leave1 = await prisma.leaveRequest.create({
    data: {
      employeeId: alice.id,
      startDate: new Date('2024-07-01'),
      endDate: new Date('2024-07-05'),
      leaveType: 'annual',
      reason: 'Family vacation',
      status: 'submitted',
    }
  })

  const leave2 = await prisma.leaveRequest.create({
    data: {
      employeeId: bob.id,
      startDate: new Date('2024-06-15'),
      endDate: new Date('2024-06-16'),
      leaveType: 'sick',
      reason: 'Not feeling well',
      status: 'approved',
      reviewedBy: engineeringManager.id,
      reviewComment: 'Approved. Get well soon!',
    }
  })

  const leave3 = await prisma.leaveRequest.create({
    data: {
      employeeId: charlie.id,
      startDate: new Date('2024-06-20'),
      endDate: new Date('2024-06-22'),
      leaveType: 'annual',
      reason: 'Personal days',
      status: 'rejected',
      reviewedBy: marketingManager.id,
      reviewComment: 'Cannot approve due to project deadline',
    }
  })

  // Create Audit Logs
  await prisma.auditLog.createMany({
    data: [
      {
        entityType: 'leave_request',
        entityId: leave1.id,
        action: 'created',
        performedBy: alice.id,
        metadata: { leave_type: 'annual', start_date: '2024-07-01', end_date: '2024-07-05' }
      },
      {
        entityType: 'leave_request',
        entityId: leave2.id,
        action: 'created',
        performedBy: bob.id,
        metadata: { leave_type: 'sick', start_date: '2024-06-15', end_date: '2024-06-16' }
      },
      {
        entityType: 'leave_request',
        entityId: leave2.id,
        action: 'approved',
        performedBy: engineeringManager.id,
        metadata: { comment: 'Approved. Get well soon!' }
      },
      {
        entityType: 'leave_request',
        entityId: leave3.id,
        action: 'created',
        performedBy: charlie.id,
        metadata: { leave_type: 'annual', start_date: '2024-06-20', end_date: '2024-06-22' }
      },
      {
        entityType: 'leave_request',
        entityId: leave3.id,
        action: 'rejected',
        performedBy: marketingManager.id,
        metadata: { comment: 'Cannot approve due to project deadline' }
      }
    ]
  })

  console.log('\n✅ Seeding completed!')
  console.log('\n📧 Predefined Login Emails:')
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━')
  console.log('HR Admin:   sarah.hr@company.com')
  console.log('Manager:    john.manager@company.com (Engineering)')
  console.log('Manager:    jane.manager@company.com (Marketing)')
  console.log('Employee:   alice.employee@company.com (Engineering)')
  console.log('Employee:   bob.employee@company.com (Engineering)')
  console.log('Employee:   charlie.employee@company.com (Marketing)')
  console.log('Employee:   diana.employee@company.com (Marketing)')
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })