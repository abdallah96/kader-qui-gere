#!/bin/bash

echo "🚀 Configuration de Kader Qui Gère pour la production"
echo "=================================================="

# Check if .env exists
if [ ! -f .env ]; then
    echo "❌ Fichier .env non trouvé. Création..."
    cp env.example .env
    echo "✅ Fichier .env créé. Veuillez le configurer avec vos variables d'environnement."
fi

# Generate NextAuth secret
echo "🔐 Génération de la clé secrète NextAuth..."
NEXTAUTH_SECRET=$(openssl rand -base64 32)
echo "NEXTAUTH_SECRET généré: $NEXTAUTH_SECRET"

# Install dependencies
echo "📦 Installation des dépendances..."
npm install

# Generate Prisma client
echo "🗄️ Génération du client Prisma..."
npx prisma generate

echo ""
echo "✅ Configuration terminée !"
echo ""
echo "📋 Prochaines étapes :"
echo "1. Configurez votre base de données PostgreSQL (Neon, Supabase, etc.)"
echo "2. Mettez à jour le fichier .env avec :"
echo "   - DATABASE_URL=postgresql://..."
echo "   - NEXTAUTH_SECRET=$NEXTAUTH_SECRET"
echo "   - NEXTAUTH_URL=https://your-app.vercel.app"
echo "3. Déployez sur Vercel : vercel --prod"
echo "4. Exécutez les migrations : npx prisma migrate deploy"
echo ""
echo "📚 Consultez VERCEL_DEPLOYMENT.md pour plus de détails" 