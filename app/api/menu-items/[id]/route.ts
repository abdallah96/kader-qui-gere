import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth-helpers'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await requireAuth()
    const menuItem = await prisma.menuItem.findUnique({
      where: { 
        id: params.id,
        restaurantId: user.restaurantId // Only allow access to items from the user's restaurant
      },
      include: {
        category: true
      }
    })

    if (!menuItem) {
      return NextResponse.json(
        { error: 'Menu item not found' },
        { status: 404 }
      )
    }

    return NextResponse.json(menuItem)
  } catch (error) {
    console.error('Error fetching menu item:', error)
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }
    return NextResponse.json(
      { error: 'Failed to fetch menu item' },
      { status: 500 }
    )
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await requireAuth()
    const body = await request.json()
    const { name, description, price, categoryId, stockLevel, isAvailable, minStockLevel, maxStockLevel, unit } = body

    // First verify the item exists and belongs to the user's restaurant
    const existingItem = await prisma.menuItem.findUnique({
      where: {
        id: params.id,
        restaurantId: user.restaurantId
      }
    })

    if (!existingItem) {
      return NextResponse.json(
        { error: 'Menu item not found' },
        { status: 404 }
      )
    }

    const updateData: any = {}
    
    if (name !== undefined) updateData.name = name
    if (description !== undefined) updateData.description = description
    if (price !== undefined) updateData.price = parseInt(price)
    if (categoryId !== undefined) updateData.categoryId = String(categoryId)
    if (stockLevel !== undefined) updateData.stockLevel = parseInt(stockLevel)
    if (minStockLevel !== undefined) updateData.minStockLevel = parseInt(minStockLevel)
    if (maxStockLevel !== undefined) updateData.maxStockLevel = parseInt(maxStockLevel)
    if (unit !== undefined) updateData.unit = unit
    if (isAvailable !== undefined) updateData.isAvailable = isAvailable

    const menuItem = await prisma.menuItem.update({
      where: { id: params.id },
      data: updateData,
      include: {
        category: true
      }
    })

    return NextResponse.json(menuItem)
  } catch (error) {
    console.error('Error updating menu item:', error)
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }
    return NextResponse.json(
      { error: 'Failed to update menu item' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await requireAuth()
    
    // First verify the item exists and belongs to the user's restaurant
    const existingItem = await prisma.menuItem.findUnique({
      where: {
        id: params.id,
        restaurantId: user.restaurantId
      }
    })

    if (!existingItem) {
      return NextResponse.json(
        { error: 'Menu item not found' },
        { status: 404 }
      )
    }

    await prisma.menuItem.delete({
      where: { id: params.id }
    })

    return NextResponse.json({ message: 'Menu item deleted successfully' })
  } catch (error) {
    console.error('Error deleting menu item:', error)
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }
    return NextResponse.json(
      { error: 'Failed to delete menu item' },
      { status: 500 }
    )
  }
} 