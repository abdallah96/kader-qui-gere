# 🚀 Déploiement sur Vercel avec Prisma et PostgreSQL

## 📋 Prérequis

1. **Compte Vercel** : [vercel.com](https://vercel.com)
2. **Base de données PostgreSQL** : Neon, Supabase, ou Railway
3. **GitHub/GitLab** : Pour connecter votre repository

## 🗄️ Étape 1: Configuration de la Base de Données

### Option A: Neon (Recommandé)
1. Allez sur [neon.tech](https://neon.tech)
2. Créez un nouveau projet
3. Copiez l'URL de connexion PostgreSQL
4. Notez l'URL pour l'étape suivante

### Option B: Supabase
1. Allez sur [supabase.com](https://supabase.com)
2. Créez un nouveau projet
3. Allez dans Settings > Database
4. Copiez l'URL de connexion

## 🔧 Étape 2: Configuration de Vercel

### 1. Connectez votre Repository
```bash
# Dans votre terminal
vercel login
vercel link
```

### 2. Configurez les Variables d'Environnement
```bash
# Dans Vercel Dashboard ou via CLI
vercel env add DATABASE_URL
vercel env add NEXTAUTH_SECRET
vercel env add NEXTAUTH_URL
```

**Variables à configurer :**
- `DATABASE_URL` : URL PostgreSQL de votre base de données
- `NEXTAUTH_SECRET` : Clé secrète (générez avec `openssl rand -base64 32`)
- `NEXTAUTH_URL` : URL de votre app Vercel (ex: `https://your-app.vercel.app`)

### 3. Déployez
```bash
vercel --prod
```

## 🗃️ Étape 3: Migration de la Base de Données

### 1. Créez la Migration Initiale
```bash
npx prisma migrate dev --name init
```

### 2. Déployez les Migrations
```bash
npx prisma migrate deploy
```

### 3. Générez le Client Prisma
```bash
npx prisma generate
```

## 🔐 Étape 4: Configuration de l'Authentification

### 1. Mettez à jour NextAuth
Assurez-vous que votre fichier `app/api/auth/[...nextauth]/route.ts` est configuré correctement.

### 2. Testez l'Authentification
1. Visitez votre app déployée
2. Créez un compte restaurant
3. Testez la connexion

## 📱 Étape 5: Configuration PWA

### 1. Vérifiez le Manifest
Le fichier `public/manifest.json` doit être correctement configuré.

### 2. Testez l'Installation
1. Ouvrez votre app sur mobile
2. Vérifiez que l'option "Ajouter à l'écran d'accueil" apparaît

## 🔄 Étape 6: Déploiement Continu

### Configuration GitHub Actions (Optionnel)
Créez `.github/workflows/deploy.yml` :

```yaml
name: Deploy to Vercel
on:
  push:
    branches: [main]
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: amondnet/vercel-action@v20
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.ORG_ID }}
          vercel-project-id: ${{ secrets.PROJECT_ID }}
```

## 🛠️ Commandes Utiles

```bash
# Développement local
npm run dev

# Build de production
npm run build

# Déploiement
vercel --prod

# Migration de base de données
npx prisma migrate deploy

# Génération du client Prisma
npx prisma generate

# Accès à Prisma Studio
npx prisma studio
```

## 🔍 Vérification du Déploiement

1. **Base de données** : Vérifiez la connexion
2. **Authentification** : Testez la création de compte et connexion
3. **PWA** : Vérifiez l'installation sur mobile
4. **Performance** : Vérifiez les métriques Vercel

## 🚨 Dépannage

### Erreur de Connexion Base de Données
- Vérifiez l'URL DATABASE_URL
- Assurez-vous que la base de données est accessible
- Vérifiez les migrations

### Erreur d'Authentification
- Vérifiez NEXTAUTH_SECRET
- Vérifiez NEXTAUTH_URL
- Regardez les logs Vercel

### Erreur de Build
- Vérifiez les dépendances
- Regardez les logs de build Vercel
- Testez en local avec `npm run build`

## 📞 Support

- **Vercel** : [vercel.com/support](https://vercel.com/support)
- **Prisma** : [prisma.io/docs](https://prisma.io/docs)
- **NextAuth** : [next-auth.js.org](https://next-auth.js.org)

## 🎉 Félicitations !

Votre app Kader Qui Gère est maintenant déployée et prête à être utilisée ! 