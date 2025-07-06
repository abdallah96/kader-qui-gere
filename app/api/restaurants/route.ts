import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth-helpers'
import bcrypt from 'bcryptjs'

export async function GET(request: NextRequest) {
  try {
    const currentUser = await requireAuth()
    
    // SUPER_ADMIN can see all restaurants, ADMIN can only see their own
    if (currentUser.role === 'SUPER_ADMIN') {
      const restaurants = await prisma.restaurant.findMany({
        where: { isActive: true },
        select: {
          id: true,
          name: true,
          slug: true,
          description: true,
          address: true,
          phone: true,
          email: true,
          logo: true,
          createdAt: true,
          updatedAt: true,
          _count: {
            select: {
              users: true,
              menuItems: true,
              orders: true
            }
          }
        },
        orderBy: { createdAt: 'desc' }
      })
      return NextResponse.json(restaurants)
    } else if (currentUser.role === 'ADMIN') {
      const restaurant = await prisma.restaurant.findUnique({
        where: { id: currentUser.restaurantId! },
        select: {
          id: true,
          name: true,
          slug: true,
          description: true,
          address: true,
          phone: true,
          email: true,
          logo: true,
          createdAt: true,
          updatedAt: true,
          _count: {
            select: {
              users: true,
              menuItems: true,
              orders: true
            }
          }
        }
      })
      return NextResponse.json(restaurant ? [restaurant] : [])
    } else {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 403 }
      )
    }
  } catch (error) {
    console.error('Error fetching restaurants:', error)
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }
    return NextResponse.json(
      { error: 'Failed to fetch restaurants' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const currentUser = await requireAuth()
    
    // Only SUPER_ADMIN can create new restaurants
    if (currentUser.role !== 'SUPER_ADMIN') {
      return NextResponse.json(
        { error: 'Only super administrators can create restaurants' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const { 
      restaurantName, 
      restaurantSlug, 
      adminName, 
      adminEmail, 
      adminPassword,
      description,
      address,
      phone,
      email
    } = body

    // Validate input
    if (!restaurantName || !restaurantSlug || !adminName || !adminEmail || !adminPassword) {
      return NextResponse.json(
        { error: 'Restaurant name, slug, admin name, email, and password are required' },
        { status: 400 }
      )
    }

    // Check if restaurant slug already exists
    const existingRestaurant = await prisma.restaurant.findUnique({
      where: { slug: restaurantSlug }
    })

    if (existingRestaurant) {
      return NextResponse.json(
        { error: 'This restaurant slug already exists' },
        { status: 400 }
      )
    }

    // Check if admin email already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: adminEmail }
    })

    if (existingUser) {
      return NextResponse.json(
        { error: 'This email is already in use' },
        { status: 400 }
      )
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(adminPassword, 12)

    // Create restaurant and admin user in a transaction
    const result = await prisma.$transaction(async (tx) => {
      // Create restaurant
      const restaurant = await tx.restaurant.create({
        data: {
          name: restaurantName,
          slug: restaurantSlug,
          description,
          address,
          phone,
          email
        }
      })

      // Create admin user
      const adminUser = await tx.user.create({
        data: {
          name: adminName,
          email: adminEmail,
          password: hashedPassword,
          role: 'ADMIN',
          restaurantId: restaurant.id
        }
      })

      return { restaurant, adminUser }
    })

    return NextResponse.json({
      message: 'Restaurant created successfully',
      restaurant: {
        id: result.restaurant.id,
        name: result.restaurant.name,
        slug: result.restaurant.slug
      }
    }, { status: 201 })

  } catch (error) {
    console.error('Error creating restaurant:', error)
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }
    return NextResponse.json(
      { error: 'Failed to create restaurant' },
      { status: 500 }
    )
  }
} 