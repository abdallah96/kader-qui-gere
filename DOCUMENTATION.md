# K-Gère - Documentation Complète

## Table des Matières

1. [Vue d'ensemble](#vue-densemble)
2. [Rôles Utilisateurs](#rôles-utilisateurs)
3. [Authentification](#authentification)
4. [Fonctionnalités par Rôle](#fonctionnalités-par-rôle)
5. [Guide d'Utilisation](#guide-dutilisation)
6. [API Endpoints](#api-endpoints)
7. [Configuration](#configuration)
8. [Déploiement](#déploiement)

## Vue d'ensemble

K-Gère est une application de gestion de restaurant moderne et intuitive, conçue pour optimiser les opérations quotidiennes des établissements de restauration. L'application offre une gestion complète du menu, des commandes, du stock et des analytics avec un système de rôles sécurisé.

### Fonctionnalités Principales

- **Gestion Multi-Restaurants** : Support pour plusieurs restaurants avec isolation des données
- **Système de Rôles** : 4 niveaux d'accès (SUPER_ADMIN, ADMIN, WAITER, KITCHEN)
- **Gestion du Menu** : Création et modification des plats avec catégories
- **Gestion des Commandes** : Suivi en temps réel des commandes
- **Gestion du Stock** : Contrôle des niveaux de stock avec alertes
- **Analytics** : Tableaux de bord et rapports détaillés
- **Interface Responsive** : Optimisée pour desktop et mobile

## Rôles Utilisateurs

### 1. SUPER_ADMIN (Super Administrateur)

**Accès :** Contrôle global de l'application

**Permissions :**
- Créer et gérer tous les restaurants
- Créer des comptes administrateurs pour chaque restaurant
- Voir et gérer tous les utilisateurs de l'application
- Accès complet à toutes les fonctionnalités
- Supprimer des restaurants et utilisateurs

**Navigation :**
- Administration Globale
- Gestion des Utilisateurs
- Mon Profil

### 2. ADMIN (Administrateur)

**Accès :** Gestion de son restaurant assigné

**Permissions :**
- Gérer le menu de son restaurant
- Gérer les commandes et le stock
- Créer des comptes serveur et cuisine
- Voir les analytics de son restaurant
- Gérer les paramètres du restaurant

**Navigation :**
- Tableau de bord
- Menu
- Commandes
- Analytics
- Stock
- Utilisateurs (de son restaurant)
- Paramètres
- Mon Profil

### 3. WAITER (Serveur)

**Accès :** Opérations de service

**Permissions :**
- Consulter le menu
- Créer et gérer les commandes
- Voir les analytics
- Consulter le stock
- Mettre à jour le statut des commandes

**Navigation :**
- Tableau de bord
- Menu
- Commandes
- Analytics
- Stock
- Mon Profil

### 4. KITCHEN (Cuisine)

**Accès :** Opérations de cuisine

**Permissions :**
- Consulter le menu
- Voir les commandes
- Gérer le stock
- Voir les analytics
- Mettre à jour le statut des commandes

**Navigation :**
- Tableau de bord
- Menu
- Commandes
- Analytics
- Stock
- Mon Profil

## Authentification

### Connexion

1. **Accès à la page de connexion :** `/auth/signin`
2. **Champs requis :**
   - Email
   - Mot de passe
3. **Sécurité :**
   - Sessions JWT sécurisées
   - Expiration automatique après 30 jours
   - Protection CSRF intégrée

### Création de Comptes

#### Pour SUPER_ADMIN
- Seul le SUPER_ADMIN initial peut créer de nouveaux restaurants
- **Créer le SUPER_ADMIN initial :**
  ```bash
  chmod +x scripts/create-super-admin.sh
  ./scripts/create-super-admin.sh
  ```
- Le script génère automatiquement :
  - Email : `superadmin@k-gere.com`
  - Mot de passe : Généré automatiquement (12 caractères sécurisés)
  - **IMPORTANT** : Notez le mot de passe affiché, il ne sera plus visible après

#### Pour ADMIN
- Les SUPER_ADMIN peuvent créer des comptes ADMIN
- Chaque ADMIN est automatiquement assigné à un restaurant

#### Pour WAITER/KITCHEN
- Les ADMIN peuvent créer des comptes WAITER et KITCHEN
- Automatiquement assignés au restaurant de l'ADMIN

### Récupération de Mot de Passe
- Contactez votre administrateur pour réinitialiser votre mot de passe
- Pas de récupération automatique pour des raisons de sécurité

## Fonctionnalités par Rôle

### SUPER_ADMIN

#### Gestion des Restaurants
- **Créer un restaurant :**
  1. Aller dans "Administration Globale"
  2. Cliquer sur "Ajouter un restaurant"
  3. Remplir les informations :
     - Nom du restaurant
     - Identifiant unique (slug)
     - Informations de l'administrateur
  4. Valider la création

- **Supprimer un restaurant :**
  1. Sélectionner le restaurant
  2. Confirmer la suppression
  3. Toutes les données associées sont supprimées

#### Gestion des Utilisateurs
- Voir tous les utilisateurs de l'application
- Créer des comptes ADMIN pour chaque restaurant
- Supprimer des utilisateurs

### ADMIN

#### Gestion du Menu
- **Ajouter un plat :**
  1. Aller dans "Menu"
  2. Cliquer sur "Nouveau plat"
  3. Remplir les informations :
     - Nom du plat
     - Description
     - Prix
     - Catégorie
     - Stock initial
     - Niveaux d'alerte
  4. Sauvegarder

- **Modifier un plat :**
  1. Cliquer sur le plat à modifier
  2. Modifier les informations
  3. Sauvegarder

- **Supprimer un plat :**
  1. Sélectionner le plat
  2. Confirmer la suppression

#### Gestion des Commandes
- Voir toutes les commandes du restaurant
- Mettre à jour le statut des commandes
- Voir l'historique des commandes

#### Gestion du Stock
- Voir les niveaux de stock
- Mettre à jour les quantités
- Configurer les alertes de stock

#### Gestion des Utilisateurs
- Créer des comptes WAITER et KITCHEN
- Voir les utilisateurs de son restaurant
- Supprimer des utilisateurs

### WAITER

#### Prise de Commandes
1. **Créer une commande :**
   - Aller dans "Commandes"
   - Cliquer sur "Nouvelle commande"
   - Sélectionner les plats
   - Spécifier les quantités
   - Valider la commande

2. **Suivre les commandes :**
   - Voir le statut en temps réel
   - Mettre à jour le statut si nécessaire

#### Consultation du Menu
- Voir tous les plats disponibles
- Voir les prix et descriptions
- Vérifier la disponibilité

### KITCHEN

#### Gestion des Commandes
- Voir les nouvelles commandes
- Mettre à jour le statut de préparation
- Marquer les commandes comme prêtes

#### Gestion du Stock
- Voir les niveaux de stock
- Mettre à jour les quantités utilisées
- Recevoir des alertes de stock bas

## Guide d'Utilisation

### Interface Utilisateur

#### Navigation
- **Desktop :** Navigation horizontale avec sections organisées
- **Mobile :** Menu hamburger avec navigation verticale
- **Sections :** Opérations et Administration clairement séparées

#### Thème
- **Mode sombre/clair** automatique selon les préférences système
- **Couleurs cohérentes** : Orange pour les actions principales, bleu pour les liens

#### Responsive Design
- Optimisé pour tous les écrans
- Interface tactile pour mobile
- Navigation adaptative

### Tableau de Bord

#### Métriques Principales
- **Commandes du jour** : Nombre et montant total
- **Plats populaires** : Top 5 des plats commandés
- **Stock critique** : Alertes de stock bas
- **Performance** : Graphiques de tendances

#### Actions Rapides
- Créer une nouvelle commande
- Voir les commandes en cours
- Accéder au menu
- Gérer le stock

### Gestion du Menu

#### Structure
- **Catégories** : Organisation logique des plats
- **Informations détaillées** : Prix, description, disponibilité
- **Images** : Support pour les photos des plats
- **Stock** : Gestion intégrée des quantités

#### Fonctionnalités
- **Recherche** : Trouver rapidement un plat
- **Filtres** : Par catégorie, disponibilité, prix
- **Tri** : Par nom, prix, popularité

### Gestion des Commandes

#### Workflow
1. **Création** : Sélection des plats et quantités
2. **Validation** : Vérification des prix et disponibilité
3. **Préparation** : Transmission à la cuisine
4. **Livraison** : Mise à jour du statut
5. **Finalisation** : Clôture de la commande

#### Statuts
- **En attente** : Commande créée
- **En préparation** : Cuisine en cours
- **Prête** : Prête à être servie
- **Livrée** : Commande terminée
- **Annulée** : Commande annulée

### Gestion du Stock

#### Surveillance
- **Niveaux actuels** : Quantités en stock
- **Seuils d'alerte** : Configuration personnalisée
- **Mouvements** : Historique des entrées/sorties
- **Prévisions** : Estimation des besoins

#### Actions
- **Ajouter du stock** : Entrées de marchandises
- **Retirer du stock** : Consommation
- **Ajuster** : Corrections d'inventaire
- **Alertes** : Notifications automatiques

## API Endpoints

### Authentification
- `POST /api/auth/signup` - Créer un restaurant (SUPER_ADMIN)
- `POST /api/auth/[...nextauth]` - Authentification NextAuth

### Restaurants
- `GET /api/restaurants` - Lister les restaurants
- `POST /api/restaurants` - Créer un restaurant (SUPER_ADMIN)
- `DELETE /api/restaurants/[id]` - Supprimer un restaurant (SUPER_ADMIN)

### Utilisateurs
- `GET /api/users` - Lister les utilisateurs (ADMIN/SUPER_ADMIN)
- `POST /api/users` - Créer un utilisateur (ADMIN/SUPER_ADMIN)
- `DELETE /api/users/[id]` - Supprimer un utilisateur (ADMIN/SUPER_ADMIN)

### Menu
- `GET /api/menu-items` - Lister les plats
- `POST /api/menu-items` - Créer un plat (ADMIN)
- `PUT /api/menu-items/[id]` - Modifier un plat (ADMIN)
- `DELETE /api/menu-items/[id]` - Supprimer un plat (ADMIN)

### Commandes
- `GET /api/orders` - Lister les commandes
- `POST /api/orders` - Créer une commande
- `PUT /api/orders/[id]` - Modifier une commande
- `DELETE /api/orders/[id]` - Supprimer une commande

### Stock
- `GET /api/stock-movements` - Historique des mouvements
- `POST /api/stock-movements` - Créer un mouvement

### Analytics
- `GET /api/analytics` - Données générales
- `GET /api/analytics/enhanced` - Données détaillées

## Configuration

### Variables d'Environnement

```env
# Base de données
DATABASE_URL="postgresql://..."

# NextAuth
NEXTAUTH_SECRET="your-secret-key"
NEXTAUTH_URL="http://localhost:3000"

# Production
NODE_ENV="production"
```

### Base de Données

#### Schéma Principal
- **Users** : Utilisateurs et rôles
- **Restaurants** : Informations des restaurants
- **MenuItems** : Plats du menu
- **Categories** : Catégories de plats
- **Orders** : Commandes
- **OrderItems** : Items des commandes
- **StockMovements** : Mouvements de stock

#### Relations
- Un restaurant peut avoir plusieurs utilisateurs
- Un utilisateur appartient à un restaurant
- Un restaurant peut avoir plusieurs plats
- Une commande peut contenir plusieurs plats

### Sécurité

#### Authentification
- **JWT Tokens** : Sessions sécurisées
- **Hachage des mots de passe** : bcrypt avec salt
- **Protection CSRF** : Intégrée à NextAuth
- **Expiration automatique** : 30 jours

#### Autorisation
- **Vérification des rôles** : À chaque requête API
- **Isolation des données** : Par restaurant
- **Validation des entrées** : Sanitisation automatique

## Déploiement

### Environnement Local

1. **Cloner le repository**
   ```bash
   git clone <repository-url>
   cd kader-qui-gere
   ```

2. **Installer les dépendances**
   ```bash
   npm install
   ```

3. **Configurer l'environnement**
   ```bash
   cp env.example .env.local
   # Éditer .env.local avec vos paramètres
   ```

4. **Configurer la base de données**
   ```bash
   npx prisma migrate dev
   npx prisma generate
   ```

5. **Créer le SUPER_ADMIN initial**
   ```bash
   chmod +x scripts/create-super-admin.sh
   ./scripts/create-super-admin.sh
   ```

6. **Lancer l'application**
   ```bash
   npm run dev
   ```

### Production (Vercel)

1. **Préparer le déploiement**
   ```bash
   npm run build
   ```

2. **Configurer Vercel**
   - Connecter le repository GitHub
   - Configurer les variables d'environnement
   - Déployer automatiquement

3. **Configurer la base de données**
   ```bash
   npx prisma migrate deploy
   ```

4. **Créer le SUPER_ADMIN**
   ```bash
   chmod +x scripts/create-super-admin.sh
   ./scripts/create-super-admin.sh
   ```

### Maintenance

#### Sauvegarde
- **Base de données** : Sauvegarde automatique quotidienne
- **Logs** : Rotation automatique des logs
- **Monitoring** : Surveillance des performances

#### Mises à Jour
- **Automatiques** : Déploiement continu via GitHub
- **Manuelles** : Via l'interface Vercel
- **Rollback** : Possibilité de revenir en arrière

## Support et Contact

### Problèmes Courants

#### Connexion
- **Mot de passe oublié** : Contactez votre administrateur
- **Compte bloqué** : Vérifiez vos tentatives de connexion
- **Session expirée** : Reconnectez-vous

#### Performance
- **Lenteur** : Vérifiez votre connexion internet
- **Erreurs** : Rafraîchissez la page
- **Données manquantes** : Vérifiez vos permissions

### Contact
- **Support technique** : Via les issues GitHub
- **Administrateur** : Contactez votre SUPER_ADMIN
- **Documentation** : Ce fichier et les guides dans le repository

---

**Version :** 1.0.0  
**Dernière mise à jour :** Décembre 2024  
**Auteur :** Équipe K-Gère 