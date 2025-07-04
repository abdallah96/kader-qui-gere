# 🚀 Guide de Déploiement Production

Ce guide vous explique comment déployer **Kader Qui Gère** en production pour que d'autres restaurants puissent l'utiliser.

## 📋 Prérequis

- Compte GitHub
- Compte Vercel (gratuit)
- Base de données PostgreSQL (Neon ou Supabase)

## 🗄️ Étape 1: Base de Données PostgreSQL

### Option A: Neon (Recommandé - Gratuit)

1. **Créer un compte** sur [neon.tech](https://neon.tech)
2. **Créer un projet** avec PostgreSQL
3. **Copier l'URL de connexion** :
   ```
   postgresql://user:password@host:port/database
   ```

### Option B: Supabase (Alternative)

1. **Créer un compte** sur [supabase.com](https://supabase.com)
2. **Créer un projet**
3. **Aller dans Settings > Database**
4. **Copier l'URL de connexion**

## 🌐 Étape 2: Déploiement Vercel

### 1. Préparer le Repository

```bash
# Pousser votre code sur GitHub
git add .
git commit -m "Production ready"
git push origin main
```

### 2. Connecter à Vercel

1. **Aller sur** [vercel.com](https://vercel.com)
2. **Se connecter** avec GitHub
3. **Cliquer** "New Project"
4. **Sélectionner** votre repository `kader-qui-gere`
5. **Cliquer** "Deploy"

### 3. Configurer les Variables d'Environnement

Dans Vercel, aller dans **Settings > Environment Variables** :

```env
# Base de données PostgreSQL
DATABASE_URL=postgresql://user:password@host:port/database

# Authentification NextAuth
NEXTAUTH_SECRET=votre-secret-tres-long-et-aleatoire
NEXTAUTH_URL=https://votre-app.vercel.app

# PWA
NEXT_PUBLIC_APP_NAME=Kader Qui Gère
NEXT_PUBLIC_APP_DESCRIPTION=Système de Point de Vente Restaurant
```

### 4. Redéployer

Après avoir ajouté les variables, **redéployer** l'application.

## 🗃️ Étape 3: Initialiser la Base de Données

### 1. Générer le Client Prisma

```bash
# Dans votre projet local
npm run db:generate
```

### 2. Créer les Tables

```bash
# Pousser le schéma vers la base de données
npx prisma db push
```

### 3. Créer un Restaurant de Test

```bash
# Créer un script pour ajouter un restaurant
npx tsx -e "
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function createTestRestaurant() {
  const hashedPassword = await bcrypt.hash('admin123', 10)
  
  const restaurant = await prisma.restaurant.create({
    data: {
      name: 'Restaurant Test',
      slug: 'restaurant-test',
      description: 'Restaurant de démonstration',
      users: {
        create: {
          email: 'admin@restaurant.com',
          name: 'Administrateur',
          role: 'ADMIN',
          password: hashedPassword
        }
      }
    }
  })
  
  console.log('Restaurant créé:', restaurant)
}

createTestRestaurant()
"
```

## 🔐 Étape 4: Tester l'Authentification

1. **Aller sur** votre app Vercel
2. **Se connecter** avec :
   - Email: `admin@restaurant.com`
   - Mot de passe: `admin123`

## 📱 Étape 5: Installer comme PWA

1. **Ouvrir** l'app sur mobile/desktop
2. **Cliquer** "Installer" ou "Add to Home Screen"
3. **L'app fonctionne** maintenant hors ligne !

## 🏪 Étape 6: Ajouter des Restaurants

### Via l'Interface Admin

1. **Se connecter** en tant qu'admin
2. **Aller** dans les paramètres
3. **Créer** de nouveaux restaurants
4. **Ajouter** des utilisateurs pour chaque restaurant

### Via l'API

```bash
# Créer un nouveau restaurant
curl -X POST https://votre-app.vercel.app/api/restaurants \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Nouveau Restaurant",
    "slug": "nouveau-restaurant",
    "description": "Description du restaurant"
  }'
```

## 🔧 Configuration Avancée

### Domaine Personnalisé

1. **Acheter** un domaine (ex: `kader-qui-gere.com`)
2. **Dans Vercel** : Settings > Domains
3. **Ajouter** votre domaine
4. **Mettre à jour** `NEXTAUTH_URL`

### SSL/HTTPS

Vercel gère automatiquement le SSL. Pas de configuration nécessaire.

### Base de Données de Production

Pour une utilisation intensive, considérez :
- **Neon Pro** : Plus de ressources
- **Supabase Pro** : Fonctionnalités avancées
- **AWS RDS** : Pour les gros volumes

## 📊 Monitoring

### Vercel Analytics

1. **Activer** Vercel Analytics
2. **Voir** les performances
3. **Monitorer** les erreurs

### Base de Données

```bash
# Voir les logs de la base de données
npx prisma studio
```

## 🔄 Mises à Jour

### Déploiement Automatique

1. **Pousser** sur GitHub
2. **Vercel déploie** automatiquement
3. **Pas d'interruption** de service

### Migrations de Base de Données

```bash
# Créer une migration
npx prisma migrate dev --name nouvelle-fonctionnalite

# Déployer en production
npx prisma migrate deploy
```

## 🆘 Dépannage

### Erreurs Courantes

1. **Base de données non connectée**
   - Vérifier `DATABASE_URL`
   - Tester la connexion

2. **Authentification ne fonctionne pas**
   - Vérifier `NEXTAUTH_SECRET`
   - Vérifier `NEXTAUTH_URL`

3. **PWA ne s'installe pas**
   - Vérifier le manifest.json
   - Vérifier les icônes

### Support

- **GitHub Issues** : Pour les bugs
- **Vercel Support** : Pour le déploiement
- **Documentation Prisma** : Pour la base de données

## 🎉 Félicitations !

Votre app **Kader Qui Gère** est maintenant en production et peut être utilisée par d'autres restaurants !

### Prochaines Étapes

1. **Tester** toutes les fonctionnalités
2. **Ajouter** des restaurants clients
3. **Former** les utilisateurs
4. **Monitorer** l'utilisation
5. **Itérer** et améliorer

---

**Votre PWA est prête pour la production ! 🚀** 