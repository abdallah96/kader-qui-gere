import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const category = searchParams.get('category')
    const search = searchParams.get('search')
    const available = searchParams.get('available')

    const where: any = {}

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
    return NextResponse.json(
      { error: 'Failed to fetch menu items' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { 
      name, 
      description, 
      price, 
      categoryId, 
      restaurantId, 
      stockLevel, 
      minStockLevel,
      maxStockLevel,
      unit,
      isAvailable = true 
    } = body

    if (!name || !price || !categoryId || !restaurantId) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    const menuItem = await prisma.menuItem.create({
      data: {
        name,
        description,
        price: parseInt(price),
        categoryId: String(categoryId),
        restaurantId: String(restaurantId),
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
    return NextResponse.json(
      { error: 'Failed to create menu item' },
      { status: 500 }
    )
  }
} 