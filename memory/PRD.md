# Bambu 3D Catalog - PRD (Product Requirements Document)

## Original Problem Statement
L'utilisateur possède une imprimante 3D Bambu Lab A1 combo et souhaite une application catalogue de modèles 3D avec:
- Sélection de thème à l'ouverture (manga, dragons, japonais, dessins animés cultes, sci-fi)
- Catalogue par catégorie (porte-clés, miniatures, jouets, pièces mécaniques, décorations)
- Prévisualisation 3D de chaque modèle
- Personnalisation des dimensions avant téléchargement
- Téléchargement de fichiers STL prêts pour Bambu Studio
- Générateur de QR codes 3D et porte-clés personnalisés
- Pas de système de paiement ni de comptes utilisateurs
- Interface en français

## User Personas
1. **Maker/Créateur 3D** - Propriétaire de Bambu Lab A1 combo cherchant des modèles à imprimer
2. **Collecteur** - Personne intéressée par les figurines manga/dragons/anime
3. **Utilisateur Pratique** - Cherche des pièces mécaniques et outils fonctionnels

## Core Requirements (Static)
- ✅ Interface de sélection de thème à l'ouverture
- ✅ Catalogue de modèles 3D avec filtrage par catégorie
- ✅ Prévisualisation 3D animée (wireframe cube)
- ✅ Personnalisation des dimensions (slider d'échelle)
- ✅ Téléchargement de fichiers STL
- ✅ Générateur de QR codes 3D
- ✅ Générateur de porte-clés personnalisés
- ✅ Design cyberpunk "Tokyo Maker Night"
- ✅ Interface 100% en français

## What's Been Implemented
### Date: 26 Feb 2026

**Backend (FastAPI)**
- API `/api/themes` - 6 thèmes disponibles
- API `/api/categories` - 6 catégories
- API `/api/models` - Catalogue avec filtres
- API `/api/download/{id}` - Téléchargement STL avec échelle
- API `/api/generate/qrcode` - Génération QR code 3D
- API `/api/generate/keychain` - Génération porte-clés STL
- Génération de fichiers STL binaires valides

**Frontend (React)**
- Page d'accueil avec sélection de thème (6 cartes visuelles)
- Page catalogue avec sidebar catégories
- Barre de recherche fonctionnelle
- Modal de prévisualisation 3D avec cube wireframe animé
- Générateur QR Code avec contrôles (taille, profondeur, base)
- Générateur Porte-clés avec contrôles (dimensions, texte)
- Design cyberpunk avec fonts Orbitron/Rajdhani
- Couleurs néon cyan/violet sur fond noir

**Test Results**
- Backend: 100% success (17/17 endpoints)
- Frontend UI: 95% success
- Frontend Integration: 100% success

## Architecture
```
/app/
├── backend/
│   └── server.py (FastAPI - génération STL, APIs)
├── frontend/
│   └── src/
│       ├── App.js (React - toutes les pages)
│       ├── App.css (Styles spécifiques)
│       └── index.css (Styles globaux cyberpunk)
└── memory/
    └── PRD.md
```

## Prioritized Backlog

### P0 - Critical (Done)
- ✅ Sélection de thème
- ✅ Catalogue avec filtres
- ✅ Téléchargement STL
- ✅ Générateurs (QR code, porte-clés)

### P1 - High Priority (Next)
- [ ] Intégration API Thingiverse/Printables pour modèles réels
- [ ] Prévisualisation 3D de vrais fichiers STL (loader STL)
- [ ] Génération de vrais QR codes 3D (pas juste un cube)
- [ ] Génération de texte 3D extrudé pour porte-clés

### P2 - Medium Priority
- [ ] Système de favoris (localStorage)
- [ ] Historique de téléchargements
- [ ] Plus de thèmes et catégories
- [ ] Export vers Bambu Studio directement (si API disponible)

### P3 - Low Priority / Nice to Have
- [ ] Mode clair/sombre
- [ ] Système de compte utilisateur
- [ ] Partage de modèles entre utilisateurs
- [ ] Système de notation/avis

## Notes Techniques
- Les STL générés sont des cubes basiques (MVP)
- Les modèles du catalogue sont des données statiques (SAMPLE_MODELS)
- L'intégration Thingiverse retourne des données simulées
- La prévisualisation 3D utilise un canvas 2D (compatibilité React 19)

## Next Tasks
1. Implémenter loader STL pour prévisualiser de vrais modèles
2. Connecter à une vraie source de modèles (API Thingiverse)
3. Améliorer générateur QR code avec vrai QR code 3D
4. Ajouter texte 3D extrudé au générateur porte-clés
