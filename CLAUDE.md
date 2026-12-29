
# PORTFOLIO PLATFORM

## 1. Description
Développer une plateforme web de portfolio moderne,
professionnelle, responsive et administrable.

L'application possède deux espaces :
- Un espace public pour présenter le portfolio.
- Un espace administrateur pour gérer les contenus.

## 2. Architecture
Monorepo organisé en :
- apps/frontend
- apps/backend
- packages/shared

## 3. Stack technique

Frontend :
- React
- TypeScript
- Vite
- React Router
- TanStack Query

Backend :
- Node.js
- Express
- TypeScript
- Zod

Database :
- PostgreSQL
- Prisma ORM

## 4. Règles de développement

- Utiliser TypeScript strict.
- Respecter une architecture modulaire.
- Séparer controllers, services et routes.
- Valider toutes les données reçues par l'API.
- Centraliser les types et schémas partagés.
- Éviter la duplication du code.
- Respecter les principes SOLID.
- Gérer les erreurs de manière centralisée.
- Ne jamais exposer les variables sensibles.
- Ne jamais modifier le schéma de base de données
  sans expliquer les conséquences.

## 5. Sécurité

- Protéger les routes administrateur.
- Valider les entrées utilisateur.
- Hacher les mots de passe.
- Sécuriser les sessions.
- Vérifier les permissions.
- Ne jamais exposer les secrets dans Git.

## 6. Tests et qualité

- Tester les fonctionnalités développées.
- Vérifier les types TypeScript.
- Exécuter le lint.
- Vérifier le build frontend et backend.
- Corriger les erreurs avant de passer au module suivant.

## 7. Méthode de travail

Avant chaque développement :
1. Analyser le besoin.
2. Examiner le code existant.
3. Proposer un plan d'implémentation.
4. Attendre la validation pour les changements importants.
5. Développer progressivement.
6. Exécuter les tests.
7. Présenter les fichiers modifiés.