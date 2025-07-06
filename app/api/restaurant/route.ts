import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth-helpers'

export async function DELETE(request: NextRequest) {
  try {
    const currentUser = await requireAuth()
    
    // Only ADMIN users can delete the restaurant
    if (currentUser.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'Only administrators can delete the restaurant' },
        { status: 403 }
      )
    }

    if (!currentUser.restaurantId) {
      return NextResponse.json(
        { error: 'Restaurant ID is required to delete the restaurant.' },
        { status: 400 }
      )
    }

    // Delete the restaurant (this will cascade delete all related data)
    await prisma.restaurant.delete({
      where: { id: currentUser.restaurantId }
    })

    return NextResponse.json({ message: 'Restaurant deleted successfully' })
  } catch (error) {
    console.error('Error deleting restaurant:', error)
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }
    return NextResponse.json(
      { error: 'Failed to delete restaurant' },
      { status: 500 }
    )
  }
} 