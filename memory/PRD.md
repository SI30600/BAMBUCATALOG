# Bambu 3D Catalog - PRD (Product Requirements Document)

## Original Problem Statement
L'utilisateur possède une imprimante 3D Bambu Lab A1 combo et souhaite une application catalogue de modèles 3D avec:
- Sélection de thème à l'ouverture (manga, dragons, japonais, dessins animés cultes, sci-fi)
- Catalogue par catégorie (porte-clés, miniatures, jouets, pièces mécaniques, décorations)
- Prévisualisation 3D de chaque modèle
- Personnalisation des dimensions avant téléchargement
- Téléchargement de fichiers STL prêts pour Bambu Studio
- Générateur de QR codes 3D et porte-clés personnalisés
- **Objets connectés NFC** pour avis Google et connexion WiFi (produits de revente)
- **Pièces automobiles Alpine** (A310, GTA, A610) - grilles arrière entre feux, etc.
- Pas de système de paiement ni de comptes utilisateurs
- Interface en français

## User Personas
1. **Maker/Créateur 3D** - Propriétaire de Bambu Lab A1 combo cherchant des modèles à imprimer
2. **Collecteur** - Personne intéressée par les figurines manga/dragons/anime
3. **Commerçant** - Utilise les supports NFC pour collecter des avis Google
4. **Passionné Alpine** - Cherche des pièces de remplacement pour voitures classiques

## Core Requirements (Static)
- ✅ Interface de sélection de thème à l'ouverture
- ✅ Catalogue de modèles 3D avec filtrage par catégorie
- ✅ Prévisualisation 3D animée (wireframe cube)
- ✅ Personnalisation des dimensions (sliders)
- ✅ Téléchargement de fichiers STL
- ✅ Générateur de QR codes 3D
- ✅ Générateur de porte-clés personnalisés
- ✅ Générateur NFC Avis Google
- ✅ Générateur NFC Connexion WiFi
- ✅ Générateur Pièces Alpine (grilles, caches, enjoliveurs)
- ✅ Design cyberpunk "Tokyo Maker Night"
- ✅ Interface 100% en français

## What's Been Implemented
### Date: 26-27 Feb 2026

**Backend (FastAPI)**
- API `/api/themes` - 6 thèmes disponibles
- API `/api/categories` - 10 catégories (dont NFC et Auto)
- API `/api/models` - Catalogue avec 28+ modèles
- API `/api/download/{id}` - Téléchargement STL avec échelle
- API `/api/generate/qrcode` - Génération QR code 3D
- API `/api/generate/keychain` - Génération porte-clés STL
- API `/api/generate/nfc-google` - Génération support NFC avis Google
- API `/api/generate/nfc-wifi` - Génération support NFC WiFi
- API `/api/generate/alpine-grille` - Génération pièces Alpine

**Frontend (React)**
- Page d'accueil avec sélection de thème
- Page catalogue avec 10 catégories
- Générateur QR Code 3D
- Générateur Porte-clés
- Générateur NFC Avis Google (avec astuce Place ID)
- Générateur NFC WiFi (avec config string NFC)
- Générateur Pièces Alpine (A310, GTA, A610)
- Design cyberpunk avec fonts Orbitron/Rajdhani

**Catégories disponibles:**
1. Porte-clés
2. Miniatures & Jouets
3. Pièces Mécaniques
4. Décorations
5. Outils & Utilitaires
6. NFC Avis Google
7. NFC Connexion WiFi
8. Pièces Alpine
9. Pièces Auto
10. QR Codes 3D

## Architecture
```
/app/
├── backend/
│   └── server.py (FastAPI - génération STL, APIs)
├── frontend/
│   └── src/
│       ├── App.js (React - toutes les pages et générateurs)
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
- ✅ Générateurs (QR code, porte-clés, NFC, Alpine)

### P1 - High Priority (Next)
- [ ] Génération de vraies grilles avec motif mesh (pas juste un cube)
- [ ] Loader STL pour prévisualiser les vrais fichiers
- [ ] Intégration API Thingiverse/Printables
- [ ] Génération de vrais QR codes 3D

### P2 - Medium Priority
- [ ] Dimensions exactes pour pièces Alpine (mesures réelles)
- [ ] Système de favoris (localStorage)
- [ ] Export vers Bambu Studio

### P3 - Low Priority
- [ ] Mode clair/sombre
- [ ] Comptes utilisateurs
- [ ] Plus de modèles Alpine (tableaux de bord, boutons, etc.)

## Notes Techniques
- Les STL générés sont des formes basiques (MVP)
- Les modèles du catalogue sont des données statiques
- La prévisualisation 3D utilise un canvas 2D animé
- Config NFC WiFi format: `WIFI:T:WPA2;S:SSID;P:PASSWORD;;`

## Next Tasks
1. Ajouter dimensions exactes des pièces Alpine A610
2. Créer vrai générateur de grille avec pattern mesh
3. Intégrer API externe pour plus de modèles
