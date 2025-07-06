import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth-helpers'

export async function GET(request: NextRequest) {
  try {
    const user = await requireAuth()
    const { searchParams } = new URL(request.url)
    const category = searchParams.get('category')
    const search = searchParams.get('search')
    const available = searchParams.get('available')

    const where: any = {
      restaurantId: user.restaurantId // Only show items from the user's restaurant
    }

    if (category && category !== 'ALL') {
      where.category = {
        name: category
      }
    }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } }
      ]
    }

    if (available === 'true') {
      where.isAvailable = true
    }

    const menuItems = await prisma.menuItem.findMany({
      where,
      include: {
        category: true
      },
      orderBy: {
        name: 'asc'
      }
    })

    return NextResponse.json(menuItems)
  } catch (error) {
    console.error('Error fetching menu items:', error)
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }
    return NextResponse.json(
      { error: 'Failed to fetch menu items' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireAuth()
    const body = await request.json()
    const { 
      name, 
      description, 
      price, 
      categoryId, 
      stockLevel, 
      minStockLevel,
      maxStockLevel,
      unit,
      isAvailable = true 
    } = body

    if (!name || !price || !categoryId) {
      return NextResponse.json(
        { error: 'Missing required fields: name, price, and categoryId are required' },
        { status: 400 }
      )
    }

    if (!user.restaurantId) {
      return NextResponse.json(
        { error: 'Restaurant ID is required to create a menu item.' },
        { status: 400 }
      )
    }

    const menuItem = await prisma.menuItem.create({
      data: {
        name,
        description,
        price: parseInt(price),
        categoryId: String(categoryId),
        restaurantId: user.restaurantId,
        stockLevel: stockLevel ? parseInt(stockLevel) : 0,
        minStockLevel: minStockLevel ? parseInt(minStockLevel) : 10,
        maxStockLevel: maxStockLevel ? parseInt(maxStockLevel) : 100,
        unit: unit || 'pièces',
        isAvailable
      },
      include: {
        category: true
      }
    })

    return NextResponse.json(menuItem, { status: 201 })
  } catch (error) {
    console.error('Error creating menu item:', error)
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }
    return NextResponse.json(
      { error: 'Failed to create menu item' },
      { status: 500 }
    )
  }
} 