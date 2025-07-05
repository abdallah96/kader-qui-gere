import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')
    const userId = searchParams.get('userId')

    const where: any = {}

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
      orderNumber: order.id, // Use the ID as order number for now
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
      notes: order.orderItems.find(item => item.notes)?.notes || ''
    }))

    return NextResponse.json(transformedOrders)
  } catch (error) {
    console.error('Error fetching orders:', error)
    return NextResponse.json(
      { error: 'Failed to fetch orders' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { tableNumber, customerName, items, userId } = body

    if (!items || items.length === 0) {
      return NextResponse.json(
        { error: 'Order must contain at least one item' },
        { status: 400 }
      )
    }

    // Calculate total
    const total = items.reduce((sum: number, item: any) => {
      return sum + (item.price * item.quantity)
    }, 0)

    // Get user to get restaurantId
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { restaurantId: true }
    })

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    // Create order with items
    const order = await prisma.order.create({
      data: {
        tableNumber: tableNumber ? parseInt(tableNumber) : null,
        customerName,
        total,
        userId,
        restaurantId: user.restaurantId,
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
    }

    return NextResponse.json(order, { status: 201 })
  } catch (error) {
    console.error('Error creating order:', error)
    return NextResponse.json(
      { error: 'Failed to create order' },
      { status: 500 }
    )
  }
} 