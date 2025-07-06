import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth-helpers'

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const currentUser = await requireAuth()
    
    // Only ADMIN users can delete other users
    if (currentUser.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'Only administrators can delete users' },
        { status: 403 }
      )
    }

    // Prevent users from deleting their own account
    if (currentUser.id === params.id) {
      return NextResponse.json(
        { error: 'You cannot delete your own account' },
        { status: 400 }
      )
    }

    // Check if user exists
    const userToDelete = await prisma.user.findUnique({
      where: {
        id: params.id
      }
    })

    if (!userToDelete) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    // Delete the user and all related data in a transaction
    await prisma.$transaction(async (tx) => {
      // First, get all orders created by this user
      const userOrders = await tx.order.findMany({
        where: { userId: params.id },
        select: { id: true }
      })

      // Delete all order items from these orders
      for (const order of userOrders) {
        await tx.orderItem.deleteMany({
          where: { orderId: order.id }
        })
      }

      // Delete all orders created by this user
      await tx.order.deleteMany({
        where: { userId: params.id }
      })

      // Delete all stock movements created by this user
      await tx.stockMovement.deleteMany({
        where: { userId: params.id }
      })

      // Now delete the user
      await tx.user.delete({
        where: { id: params.id }
      })
    })

    return NextResponse.json({ message: 'User deleted successfully' })
  } catch (error) {
    console.error('Error deleting user:', error)
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }
    
    // Handle Prisma foreign key constraint errors
    if (error instanceof Error && error.message.includes('Foreign key constraint failed')) {
      return NextResponse.json(
        { error: 'Cannot delete user because they have associated orders or stock movements' },
        { status: 400 }
      )
    }
    
    return NextResponse.json(
      { error: 'Failed to delete user' },
      { status: 500 }
    )
  }
} 