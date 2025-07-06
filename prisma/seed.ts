import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Starting database seed...')

  // Create restaurant first
  const restaurant = await prisma.restaurant.upsert({
    where: { id: '1' },
    update: {
      name: 'Restaurant K-Gère',
      slug: 'k-gere',
      description: 'Restaurant gastronomique français'
    },
    create: {
      id: '1',
      name: 'Restaurant K-Gère',
      slug: 'k-gere',
      description: 'Restaurant gastronomique français'
    }
  })

  console.log('✅ Restaurant created')

  // Create categories
  const categories = await Promise.all([
    prisma.category.upsert({
      where: { id: '1' },
      update: {},
      create: {
        id: '1',
        name: 'Entrées',
        description: 'Entrées et apéritifs',
        restaurantId: restaurant.id
      }
    }),
    prisma.category.upsert({
      where: { id: '2' },
      update: {},
      create: {
        id: '2',
        name: 'Plats',
        description: 'Plats principaux',
        restaurantId: restaurant.id
      }
    }),
    prisma.category.upsert({
      where: { id: '3' },
      update: {},
      create: {
        id: '3',
        name: 'Desserts',
        description: 'Desserts et pâtisseries',
        restaurantId: restaurant.id
      }
    }),
    prisma.category.upsert({
      where: { id: '4' },
      update: {},
      create: {
        id: '4',
        name: 'Boissons',
        description: 'Boissons et rafraîchissements',
        restaurantId: restaurant.id
      }
    })
  ])

  console.log('✅ Categories created')

  // Create menu items
  const menuItems = await Promise.all([
    prisma.menuItem.upsert({
      where: { id: '1' },
      update: {},
      create: {
        id: '1',
        name: 'Salade César',
        description: 'Laitue romaine, parmesan, croûtons, sauce césar',
        price: 1250,
        categoryId: '1',
        restaurantId: restaurant.id,
        isAvailable: true,
        stockLevel: 20,
        minStockLevel: 10,
        maxStockLevel: 50,
        unit: 'portions'
      }
    }),
    prisma.menuItem.upsert({
      where: { id: '2' },
      update: {},
      create: {
        id: '2',
        name: 'Steak Frites',
        description: 'Steak de bœuf, frites maison, sauce au poivre',
        price: 2400,
        categoryId: '2',
        restaurantId: restaurant.id,
        isAvailable: true,
        stockLevel: 15
      }
    }),
    prisma.menuItem.upsert({
      where: { id: '3' },
      update: {},
      create: {
        id: '3',
        name: 'Poulet Rôti',
        description: 'Poulet fermier rôti, légumes de saison',
        price: 1850,
        categoryId: '2',
        restaurantId: restaurant.id,
        isAvailable: true,
        stockLevel: 12
      }
    }),
    prisma.menuItem.upsert({
      where: { id: '4' },
      update: {},
      create: {
        id: '4',
        name: 'Tiramisu',
        description: 'Dessert italien classique',
        price: 850,
        categoryId: '3',
        restaurantId: restaurant.id,
        isAvailable: true,
        stockLevel: 10
      }
    }),
    prisma.menuItem.upsert({
      where: { id: '5' },
      update: {},
      create: {
        id: '5',
        name: 'Eau Minérale',
        description: 'Eau minérale naturelle 50cl',
        price: 350,
        categoryId: '4',
        restaurantId: restaurant.id,
        isAvailable: true,
        stockLevel: 50
      }
    }),
    prisma.menuItem.upsert({
      where: { id: '6' },
      update: {},
      create: {
        id: '6',
        name: 'Vin Rouge',
        description: 'Verre de vin rouge de la maison',
        price: 600,
        categoryId: '4',
        restaurantId: restaurant.id,
        isAvailable: true,
        stockLevel: 30
      }
    })
  ])

  console.log('✅ Menu items created')

  // Create users with hashed passwords
  const hashedPassword = await bcrypt.hash('password123', 12)
  const superAdminPassword = await bcrypt.hash('superadmin123', 12)
  
  const users = await Promise.all([
    // Super Admin (no restaurant assigned)
    prisma.user.upsert({
      where: { email: 'superadmin@k-gere.com' },
      update: {},
      create: {
        email: 'superadmin@k-gere.com',
        name: 'Super Administrateur',
        role: 'SUPER_ADMIN',
        password: superAdminPassword
      }
    }),
    prisma.user.upsert({
      where: { email: 'waiter@restaurant.com' },
      update: {},
      create: {
        email: 'waiter@restaurant.com',
        name: 'Serveur',
        role: 'WAITER',
        password: hashedPassword,
        restaurantId: restaurant.id
      }
    }),
    prisma.user.upsert({
      where: { email: 'kitchen@restaurant.com' },
      update: {},
      create: {
        email: 'kitchen@restaurant.com',
        name: 'Cuisine',
        role: 'KITCHEN',
        password: hashedPassword,
        restaurantId: restaurant.id
      }
    }),
    prisma.user.upsert({
      where: { email: 'admin@restaurant.com' },
      update: {},
      create: {
        email: 'admin@restaurant.com',
        name: 'Administrateur',
        role: 'ADMIN',
        password: hashedPassword,
        restaurantId: restaurant.id
      }
    })
  ])

  console.log('✅ Users created')

  // Create some sample orders
  const orders = await Promise.all([
    prisma.order.create({
      data: {
        tableNumber: 5,
        customerName: 'Jean Dupont',
        status: 'PENDING',
        total: 4550,
        userId: users[0].id,
        restaurantId: restaurant.id,
        orderItems: {
          create: [
            {
              quantity: 2,
              price: 2400,
              notes: 'Bleu',
              menuItemId: '2'
            },
            {
              quantity: 2,
              price: 350,
              menuItemId: '5'
            }
          ]
        }
      }
    }),
    prisma.order.create({
      data: {
        tableNumber: 3,
        status: 'PREPARING',
        total: 3200,
        userId: users[0].id,
        restaurantId: restaurant.id,
        orderItems: {
          create: [
            {
              quantity: 1,
              price: 1850,
              notes: 'Sans gluten',
              menuItemId: '3'
            },
            {
              quantity: 1,
              price: 1250,
              menuItemId: '1'
            },
            {
              quantity: 1,
              price: 600,
              menuItemId: '6'
            }
          ]
        }
      }
    })
  ])

  console.log('✅ Sample orders created')

  console.log('🎉 Database seeded successfully!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  }) 