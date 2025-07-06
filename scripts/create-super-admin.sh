#!/bin/bash

echo "🔐 Création du Super Administrateur pour K-Gère"
echo "================================================"

# Check if .env exists
if [ ! -f .env ]; then
    echo "❌ Fichier .env non trouvé. Veuillez d'abord configurer votre environnement."
    exit 1
fi

# Generate a secure password
SUPER_ADMIN_PASSWORD=$(openssl rand -base64 12 | tr -d "=+/" | cut -c1-12)
SUPER_ADMIN_EMAIL="superadmin@k-gere.com"
SUPER_ADMIN_NAME="Super Administrateur"

echo "📧 Email: $SUPER_ADMIN_EMAIL"
echo "🔑 Mot de passe: $SUPER_ADMIN_PASSWORD"
echo ""

# Create the super admin user using Node.js
node -e "
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function createSuperAdmin() {
  try {
    const hashedPassword = await bcrypt.hash('$SUPER_ADMIN_PASSWORD', 12);
    
    const superAdmin = await prisma.user.upsert({
      where: { email: '$SUPER_ADMIN_EMAIL' },
      update: {
        password: hashedPassword,
        name: '$SUPER_ADMIN_NAME',
        role: 'SUPER_ADMIN'
      },
      create: {
        email: '$SUPER_ADMIN_EMAIL',
        name: '$SUPER_ADMIN_NAME',
        role: 'SUPER_ADMIN',
        password: hashedPassword
      }
    });
    
    console.log('✅ Super Administrateur créé avec succès!');
    console.log('📧 Email:', superAdmin.email);
    console.log('👤 Nom:', superAdmin.name);
    console.log('🔑 Mot de passe: $SUPER_ADMIN_PASSWORD');
    console.log('');
    console.log('⚠️  IMPORTANT: Notez ce mot de passe, il ne sera plus affiché!');
    
  } catch (error) {
    console.error('❌ Erreur lors de la création:', error.message);
  } finally {
    await prisma.\$disconnect();
  }
}

createSuperAdmin();
"

echo ""
echo "🎉 Super Administrateur créé avec succès!"
echo ""
echo "📋 Informations de connexion :"
echo "   Email: $SUPER_ADMIN_EMAIL"
echo "   Mot de passe: $SUPER_ADMIN_PASSWORD"
echo ""
echo "⚠️  IMPORTANT:"
echo "   - Notez ce mot de passe dans un endroit sûr"
echo "   - Changez-le après votre première connexion"
echo "   - Ce mot de passe ne sera plus affiché"
echo ""
echo "🚀 Vous pouvez maintenant vous connecter à l'application!" 