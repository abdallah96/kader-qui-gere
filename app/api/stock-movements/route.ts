import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      include: { restaurant: true }
    });

    if (!user?.restaurantId) {
      return NextResponse.json({ error: 'Restaurant non trouvé' }, { status: 404 });
    }

    const { searchParams } = new URL(request.url);
    const menuItemId = searchParams.get('menuItemId');
    const type = searchParams.get('type');
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');

    const where: any = {
      restaurantId: user.restaurantId
    };

    if (menuItemId) where.menuItemId = menuItemId;
    if (type) where.type = type;
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = new Date(startDate);
      if (endDate) where.createdAt.lte = new Date(endDate);
    }

    const movements = await prisma.stockMovement.findMany({
      where,
      include: {
        menuItem: {
          select: { name: true, unit: true }
        },
        user: {
          select: { name: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    return NextResponse.json(movements);
  } catch (error) {
    console.error('Erreur lors de la récupération des mouvements de stock:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      include: { restaurant: true }
    });

    if (!user?.restaurantId) {
      return NextResponse.json({ error: 'Restaurant non trouvé' }, { status: 404 });
    }

    const body = await request.json();
    const { menuItemId, quantity, type, reason, notes } = body;

    if (!menuItemId || !quantity || !type) {
      return NextResponse.json({ error: 'Données manquantes' }, { status: 400 });
    }

    // Vérifier que l'article existe
    const menuItem = await prisma.menuItem.findUnique({
      where: { id: menuItemId, restaurantId: user.restaurantId }
    });

    if (!menuItem) {
      return NextResponse.json({ error: 'Article non trouvé' }, { status: 404 });
    }

    // Calculer le nouveau niveau de stock
    let newStockLevel = menuItem.stockLevel;
    if (type === 'RECEPTION' || type === 'ADJUSTMENT') {
      newStockLevel += quantity;
    } else if (type === 'SALE' || type === 'LOSS') {
      newStockLevel -= Math.abs(quantity);
    }

    // Créer le mouvement de stock et mettre à jour le niveau
    const [stockMovement] = await prisma.$transaction([
      prisma.stockMovement.create({
        data: {
          menuItemId,
          quantity: type === 'SALE' || type === 'LOSS' ? -Math.abs(quantity) : quantity,
          type,
          reason,
          notes,
          userId: user.id,
          restaurantId: user.restaurantId
        }
      }),
      prisma.menuItem.update({
        where: { id: menuItemId },
        data: { 
          stockLevel: newStockLevel,
          isAvailable: newStockLevel > 0
        }
      })
    ]);

    return NextResponse.json(stockMovement, { status: 201 });
  } catch (error) {
    console.error('Erreur lors de la création du mouvement de stock:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
} 