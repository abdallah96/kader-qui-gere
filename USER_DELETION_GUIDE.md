# Guide de suppression des utilisateurs et restaurants

Ce guide explique comment supprimer des utilisateurs et des restaurants dans l'application K-Gère.

## 🔐 Permissions requises

- **Suppression d'utilisateurs** : Seuls les administrateurs (ADMIN) peuvent supprimer des utilisateurs
- **Suppression de restaurant** : Seuls les administrateurs (ADMIN) peuvent supprimer le restaurant
- **Création d'utilisateurs** : Seuls les administrateurs (ADMIN) peuvent créer de nouveaux utilisateurs

## 👤 Système de rôles

### Rôles disponibles
- **ADMIN** : Accès complet à toutes les fonctionnalités
- **WAITER** : Peut gérer les commandes et le menu (rôle par défaut)
- **KITCHEN** : Peut gérer les commandes et le stock

### Attribution des rôles
- **Nouveau restaurant** : Le premier utilisateur est automatiquement ADMIN
- **Nouveaux utilisateurs** : Par défaut WAITER, peuvent être promus par un ADMIN
- **Création manuelle** : Les admins peuvent créer des utilisateurs avec n'importe quel rôle

## 👥 Suppression d'utilisateurs

### Accès à la page de gestion des utilisateurs

1. Connectez-vous en tant qu'administrateur
2. Cliquez sur "Utilisateurs" dans la navigation (visible uniquement pour les admins)
3. Ou naviguez vers `/users`

### Création d'un nouvel utilisateur

1. Cliquez sur "Ajouter un utilisateur" dans la page de gestion
2. Remplissez le formulaire :
   - **Nom** : Nom complet de l'utilisateur
   - **Email** : Adresse email unique
   - **Mot de passe** : Minimum 6 caractères
   - **Rôle** : WAITER (par défaut), KITCHEN, ou ADMIN
3. Cliquez sur "Créer" pour ajouter l'utilisateur

### Procédure de suppression

1. **Voir la liste des utilisateurs** : La page affiche tous les utilisateurs actifs du restaurant
2. **Identifier l'utilisateur** : Chaque utilisateur affiche :
   - Nom et email
   - Rôle (Administrateur, Serveur, Cuisine)
   - Date de création
3. **Cliquer sur l'icône de suppression** : 🗑️ à côté de l'utilisateur
4. **Confirmer la suppression** : Une modal de confirmation apparaît
5. **Valider** : Cliquer sur "Supprimer" pour confirmer

### ⚠️ Restrictions de sécurité

- **Suppression définitive** : L'action est irréversible
- **Permissions admin** : Seuls les administrateurs peuvent supprimer des utilisateurs
- **Données associées** : La suppression d'un utilisateur supprime également :
  - Toutes ses commandes
  - Tous ses mouvements de stock
  - Tous les articles de commande associés

## 🏪 Suppression de restaurant

### Accès aux paramètres

1. Connectez-vous en tant qu'administrateur
2. Cliquez sur "Paramètres" dans la navigation (visible uniquement pour les admins)
3. Ou naviguez vers `/settings`

### Procédure de suppression

1. **Accéder à la zone de danger** : Section rouge en bas de la page
2. **Cliquer sur "Supprimer"** : Bouton rouge à côté de "Supprimer le restaurant"
3. **Confirmer la suppression** : Une modal de confirmation détaillée apparaît
4. **Lire les avertissements** : La modal liste tout ce qui sera supprimé
5. **Valider** : Cliquer sur "Supprimer définitivement"

### ⚠️ Données supprimées

La suppression du restaurant entraîne la suppression **définitive** de :

- ✅ Tous les utilisateurs
- ✅ Tous les articles du menu
- ✅ Toutes les commandes
- ✅ Toutes les données de stock
- ✅ Toutes les catégories
- ✅ Tous les mouvements de stock
- ✅ Tous les rapports quotidiens

### 🔒 Restrictions de sécurité

- **Permissions admin** : Seuls les administrateurs peuvent supprimer des restaurants
- **Redirection automatique** : Après suppression, redirection vers la page d'inscription
- **Suppression en cascade** : Toutes les données liées sont automatiquement supprimées

## 🏪 Gestion des restaurants

### Accès à la page de gestion des restaurants

1. Connectez-vous en tant qu'administrateur
2. Cliquez sur "Restaurants" dans la navigation (visible uniquement pour les admins)
3. Ou naviguez vers `/restaurants`

### Fonctionnalités disponibles

1. **Voir tous les restaurants** : Liste complète avec statistiques
2. **Modifier un restaurant** : Cliquer sur l'icône crayon ✏️
3. **Supprimer un restaurant** : Cliquer sur l'icône poubelle 🗑️

### Informations affichées

- Nom et identifiant du restaurant
- Statut (actif/inactif)
- Nombre d'utilisateurs, articles et commandes
- Description et coordonnées
- Date de création

### Modification d'un restaurant

1. Cliquer sur l'icône crayon ✏️
2. Modifier les champs souhaités :
   - Nom
   - Description
   - Adresse
   - Téléphone
   - Email
   - Statut actif/inactif
3. Cliquer sur "Modifier" pour sauvegarder

### Suppression d'un restaurant

1. Cliquer sur l'icône poubelle 🗑️
2. Confirmer la suppression dans la modal
3. Le restaurant et toutes ses données seront supprimés définitivement

## 🚨 Points importants

### Avant de supprimer

1. **Sauvegardez vos données** si nécessaire
2. **Vérifiez les permissions** : assurez-vous d'être administrateur
3. **Confirmez l'action** : les suppressions sont irréversibles

### En cas d'erreur

- **Erreur 403** : Vous n'avez pas les permissions d'administrateur
- **Erreur 404** : L'utilisateur ou le restaurant n'existe pas

### Récupération

- **Aucune récupération possible** : Les suppressions sont définitives
- **Pas de corbeille** : Les données ne peuvent pas être restaurées
- **Nouveau restaurant** : Pour recommencer, créez un nouveau restaurant

## 🔧 API Endpoints

### Suppression d'utilisateur
```
DELETE /api/users/[id]
```

### Suppression de restaurant
```
DELETE /api/restaurant
```

### Liste des utilisateurs
```
GET /api/users
```

### Création d'utilisateur
```
POST /api/users
```

### Gestion des restaurants
```
GET /api/restaurants
DELETE /api/restaurants/[id]
PUT /api/restaurants/[id]
```

## 📱 Interface utilisateur

- **Design responsive** : Fonctionne sur desktop et mobile
- **Modales de confirmation** : Évite les suppressions accidentelles
- **Indicateurs visuels** : Icônes et couleurs pour identifier les rôles
- **Messages d'erreur** : Feedback clair en cas de problème

---

**⚠️ ATTENTION** : Ces actions sont irréversibles. Assurez-vous de bien comprendre les conséquences avant de procéder. 