const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcryptjs')

const prisma = new PrismaClient()

async function setupSuperAdmin() {
  try {
    console.log('🔧 Setting up SUPER_ADMIN user...')
    
    // Check if SUPER_ADMIN already exists
    const existingSuperAdmin = await prisma.user.findFirst({
      where: { role: 'SUPER_ADMIN' }
    })

    if (existingSuperAdmin) {
      console.log('✅ SUPER_ADMIN already exists:', existingSuperAdmin.email)
      return
    }

    // Create SUPER_ADMIN user
    const hashedPassword = await bcrypt.hash('admin123', 12)
    
    const superAdmin = await prisma.user.create({
      data: {
        name: 'Super Administrateur',
        email: 'admin@k-gere.com',
        password: hashedPassword,
        role: 'SUPER_ADMIN',
        restaurantId: null // SUPER_ADMIN doesn't belong to any restaurant
      }
    })

    console.log('✅ SUPER_ADMIN created successfully!')
    console.log('📧 Email:', superAdmin.email)
    console.log('🔑 Password: admin123')
    console.log('⚠️  Please change the password after first login!')

  } catch (error) {
    console.error('❌ Error setting up SUPER_ADMIN:', error)
  } finally {
    await prisma.$disconnect()
  }
}

setupSuperAdmin() 