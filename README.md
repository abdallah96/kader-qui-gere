# Kader Qui Gère - Système de Point de Vente Restaurant

Une application Progressive Web App (PWA) moderne pour la gestion de restaurant, construite avec React, Next.js, TailwindCSS et Prisma.

## 🚀 Fonctionnalités

### 👥 Gestion des Rôles
- **Serveur** : Créer des commandes, gérer les tables
- **Cuisine** : Voir et traiter les commandes en cours
- **Administrateur** : Accès complet à toutes les fonctionnalités

### 📋 Gestion des Commandes
- Création de nouvelles commandes avec interface intuitive
- Gestion des tables et clients
- Suivi du statut des commandes (En attente, En préparation, Prêt, Servi)
- Notes spéciales pour chaque article
- Calcul automatique des totaux en CFA
- Impression de reçus

### 🍽️ Gestion du Menu
- Ajout, modification et suppression d'articles
- Gestion des catégories (Entrées, Plats, Desserts, Boissons)
- Contrôle des stocks en temps réel
- Activation/désactivation d'articles
- Prix et descriptions détaillées

### 📊 Analytics et Rapports
- Tableau de bord avec métriques clés
- Évolution des ventes
- Articles les plus vendus
- Répartition par catégorie
- Activité récente
- Filtres par période (semaine, mois, trimestre, année)

### 📱 PWA (Progressive Web App)
- Installation sur mobile et desktop
- Fonctionnement hors ligne
- Interface responsive et moderne
- Navigation fluide

## 🏗️ Architecture Multi-Restaurants

### Structure de Données
- **Restaurant** : Chaque restaurant a son propre espace
- **Utilisateurs** : Liés à un restaurant spécifique
- **Menu & Commandes** : Isolés par restaurant
- **Analytics** : Données séparées par restaurant

### Sécurité
- Authentification par email/mot de passe
- Rôles utilisateur (Serveur, Cuisine, Admin)
- Données isolées entre restaurants
- Sessions sécurisées

## 🛠️ Technologies Utilisées

- **Frontend** : React 18, Next.js 14, TypeScript
- **Styling** : TailwindCSS, HeadlessUI
- **Base de données** : PostgreSQL (production), SQLite (développement)
- **Authentification** : NextAuth.js
- **PWA** : next-pwa
- **Icônes** : Heroicons
- **Charts** : Recharts

## 📦 Installation

### Prérequis
- Node.js 18+ 
- npm ou yarn
- PostgreSQL (pour la production)

### Développement Local

1. **Cloner le repository**
```bash
git clone <repository-url>
cd kader-qui-gere
```

2. **Installer les dépendances**
```bash
npm install
```

3. **Configurer la base de données locale**
```bash
# Créer le fichier .env
echo 'DATABASE_URL="file:./dev.db"' > .env

# Générer le client Prisma
npm run db:generate

# Créer et migrer la base de données
npm run db:push

# Peupler avec des données de test
npm run db:seed
```

4. **Lancer l'application**
```bash
npm run dev
```

L'application sera accessible sur `http://localhost:3000`

### Production

#### Option 1: Vercel + PostgreSQL (Recommandé)

1. **Base de données PostgreSQL**
   - Créer un compte sur [Neon](https://neon.tech) ou [Supabase](https://supabase.com)
   - Obtenir l'URL de connexion PostgreSQL

2. **Variables d'environnement**
```env
DATABASE_URL="postgresql://user:password@host:port/database"
NEXTAUTH_SECRET="your-secret-key-here"
NEXTAUTH_URL="https://your-domain.vercel.app"
```

3. **Déploiement Vercel**
   - Connecter votre repository GitHub à Vercel
   - Configurer les variables d'environnement
   - Déployer automatiquement

#### Option 2: Railway + PostgreSQL

1. **Créer un projet Railway**
2. **Ajouter PostgreSQL**
3. **Connecter le repository GitHub**
4. **Configurer les variables d'environnement**

#### Option 3: Docker + PostgreSQL

```dockerfile
# Dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

## 🗄️ Structure de la Base de Données

### Modèles Prisma
- **Restaurant** : Informations du restaurant
- **User** : Utilisateurs avec rôles et restaurant associé
- **Category** : Catégories de menu par restaurant
- **MenuItem** : Articles du menu avec prix en CFA
- **Order** : Commandes avec statut et total
- **OrderItem** : Articles dans une commande

## 📱 Utilisation

### Connexion
1. Créer un compte restaurant
2. Ajouter des utilisateurs avec rôles
3. Se connecter avec email/mot de passe

### Mode Serveur
- Créer de nouvelles commandes
- Ajouter des articles au panier
- Gérer les tables et clients
- Imprimer des reçus

### Mode Cuisine
- Voir les commandes en cours
- Mettre à jour le statut des commandes
- Voir les détails et notes spéciales

### Mode Administrateur
- Accès à toutes les fonctionnalités
- Gestion complète du menu
- Analytics et rapports
- Gestion des stocks
- Gestion des utilisateurs

## 🎨 Design

- **Interface moderne** : Design épuré et professionnel
- **Responsive** : Optimisé pour mobile, tablette et desktop
- **Accessible** : Respect des standards d'accessibilité
- **Thème français** : Interface entièrement en français
- **Devise CFA** : Prix en Francs CFA (XOF)
- **Couleurs** : Palette de couleurs restaurant (vert, orange, rouge)

## 🔧 Configuration

### Variables d'environnement
```env
# Base de données
DATABASE_URL="postgresql://user:password@host:port/database"

# Authentification
NEXTAUTH_SECRET="your-secret-key"
NEXTAUTH_URL="https://your-domain.com"

# PWA
NEXT_PUBLIC_APP_NAME="Kader Qui Gère"
NEXT_PUBLIC_APP_DESCRIPTION="Système de Point de Vente Restaurant"
```

### Personnalisation
- Modifiez `tailwind.config.js` pour changer les couleurs
- Ajoutez vos propres catégories dans le menu
- Personnalisez le manifest PWA dans `public/manifest.json`

## 🚀 Déploiement

### Vercel (Recommandé)
1. Connectez votre repository GitHub à Vercel
2. Configurez les variables d'environnement
3. Déployez automatiquement

### Autres plateformes
- **Railway** : Déploiement simple avec PostgreSQL
- **Netlify** : Avec fonctions serverless
- **Heroku** : Avec addon PostgreSQL
- **DigitalOcean** : App Platform avec managed database

## 📈 Améliorations Futures

- [x] Authentification sécurisée avec NextAuth.js
- [x] Architecture multi-restaurants
- [x] Base de données PostgreSQL
- [ ] Graphiques interactifs avec Recharts
- [ ] Notifications push pour les nouvelles commandes
- [ ] Gestion des réservations
- [ ] Intégration avec des systèmes de paiement
- [ ] Export de rapports PDF
- [ ] Mode sombre
- [ ] API REST complète
- [ ] Synchronisation hors ligne
- [ ] Gestion des stocks avancée

## 🤝 Contribution

1. Fork le projet
2. Créez une branche pour votre fonctionnalité
3. Committez vos changements
4. Poussez vers la branche
5. Ouvrez une Pull Request

## 📄 Licence

Ce projet est sous licence MIT. Voir le fichier `LICENSE` pour plus de détails.

## 📞 Support

Pour toute question ou problème :
- Ouvrez une issue sur GitHub
- Contactez l'équipe de développement

---

**Kader Qui Gère** - Simplifiez la gestion de votre restaurant ! 🍽️✨ 