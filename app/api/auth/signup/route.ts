import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';

export async function POST(request: NextRequest) {
  try {
    const { name, email, password, restaurantName } = await request.json();
    if (!name || !email || !password || !restaurantName) {
      return NextResponse.json({ error: 'Tous les champs sont requis.' }, { status: 400 });
    }
    // Check if user already exists
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return NextResponse.json({ error: 'Cet email est déjà utilisé.' }, { status: 400 });
    }
    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);
    const slug = restaurantName.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
    // Create restaurant and user in a transaction
    const result = await prisma.$transaction(async (tx) => {
      const restaurant = await tx.restaurant.create({
        data: {
          name: restaurantName,
          slug
        }
      });
      const user = await tx.user.create({
        data: {
          name,
          email,
          password: hashedPassword,
          role: 'ADMIN',
          restaurantId: restaurant.id
        }
      });
      return { user, restaurant };
    });
    return NextResponse.json({ message: 'Compte et restaurant créés avec succès.' }, { status: 201 });
  } catch (error) {
    console.error('Signup error:', error);
    return NextResponse.json({ error: 'Erreur lors de la création du compte.' }, { status: 500 });
  }
} 