import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth-helpers'

export async function GET(request: NextRequest) {
  try {
    const user = await requireAuth()
    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')
    const userId = searchParams.get('userId')

    const where: any = {
      restaurantId: user.restaurantId // Only show orders from the user's restaurant
    }

    if (status && status !== 'ALL') {
      where.status = status
    }

    if (userId) {
      where.userId = userId
    }

    const orders = await prisma.order.findMany({
      where,
      include: {
        user: {
          select: {
            name: true,
            role: true
          }
        },
        orderItems: {
          include: {
            menuItem: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    // Transform the data to match frontend expectations
    const transformedOrders = orders.map(order => ({
      id: order.id,
      orderNumber: `ORD-${order.id.slice(-6).toUpperCase()}`, // Create a more readable order number
      items: order.orderItems.map(item => ({
        id: item.id,
        name: item.menuItem.name,
        quantity: item.quantity,
        price: item.price,
        total: item.quantity * item.price
      })),
      total: order.total,
      status: order.status,
      createdAt: order.createdAt.toISOString(),
      updatedAt: order.updatedAt.toISOString(),
      tableNumber: order.tableNumber,
      customerName: order.customerName,
      notes: order.orderItems.find(item => item.notes)?.notes || '',
      user: order.user
    }))

    return NextResponse.json(transformedOrders)
  } catch (error) {
    console.error('Error fetching orders:', error)
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }
    return NextResponse.json(
      { error: 'Failed to fetch orders' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireAuth()
    const body = await request.json()
    const { tableNumber, customerName, items } = body

    // Use the authenticated user's ID
    const userId = user.id

    if (!items || items.length === 0) {
      return NextResponse.json(
        { error: 'Order must contain at least one item' },
        { status: 400 }
      )
    }

    // Validate all items have required fields
    for (const item of items) {
      if (!item.menuItemId || !item.quantity || !item.price) {
        return NextResponse.json(
          { error: 'Each item must have menuItemId, quantity, and price' },
          { status: 400 }
        )
      }
    }

    // Calculate total
    const total = items.reduce((sum: number, item: any) => {
      return sum + (item.price * item.quantity)
    }, 0)

    // Verify menu items exist and are available
    const menuItemIds = items.map((item: any) => item.menuItemId)
    const menuItems = await prisma.menuItem.findMany({
      where: {
        id: { in: menuItemIds },
        restaurantId: user.restaurantId ?? undefined
      }
    })

    if (menuItems.length !== menuItemIds.length) {
      return NextResponse.json(
        { error: 'Some menu items were not found or do not belong to your restaurant' },
        { status: 400 }
      )
    }

    // Check stock levels
    for (const item of items) {
      const menuItem = menuItems.find(mi => mi.id === item.menuItemId)
      if (!menuItem) {
        return NextResponse.json(
          { error: `Menu item ${item.menuItemId} not found` },
          { status: 400 }
        )
      }
      if (menuItem.stockLevel < item.quantity) {
        return NextResponse.json(
          { error: `Insufficient stock for ${menuItem.name}. Available: ${menuItem.stockLevel}, Requested: ${item.quantity}` },
          { status: 400 }
        )
      }
    }

    // Create order with items
    const order = await prisma.order.create({
      data: {
        tableNumber: tableNumber ? parseInt(tableNumber) : null,
        customerName,
        total,
        userId,
        restaurantId: user.restaurantId ?? undefined,
        status: 'PENDING',
        orderItems: {
          create: items.map((item: any) => ({
            quantity: item.quantity,
            price: item.price,
            notes: item.notes,
            menuItemId: item.menuItemId
          }))
        }
      } as any,
      include: {
        user: {
          select: {
            name: true,
            role: true
          }
        },
        orderItems: {
          include: {
            menuItem: true
          }
        }
      }
    })

    // Update stock levels
    for (const item of items) {
      await prisma.menuItem.update({
        where: { id: item.menuItemId },
        data: {
          stockLevel: {
            decrement: item.quantity
          }
        }
      })

      if (!user.restaurantId) {
        return NextResponse.json(
          { error: 'Restaurant ID is required to create a stock movement.' },
          { status: 400 }
        )
      }
      // Create stock movement record
      await prisma.stockMovement.create({
        data: {
          menuItemId: item.menuItemId,
          quantity: -item.quantity,
          type: 'SALE',
          reason: `Order ${order.id}`,
          userId: userId,
          restaurantId: user.restaurantId
        }
      })
    }

    return NextResponse.json(order, { status: 201 })
  } catch (error) {
    console.error('Error creating order:', error)
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }
    return NextResponse.json(
      { error: 'Failed to create order' },
      { status: 500 }
    )
  }
} 