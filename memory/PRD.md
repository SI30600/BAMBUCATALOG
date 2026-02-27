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
- **Page Outils Dev** avec liens rapides et générateur de lien Avis Google
- **Section Favoris** sur la page d'accueil
- Interface 100% en français
- Badge "Solution informatique" en bas à droite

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
- ✅ Page Outils Dev avec liens rapides
- ✅ Générateur de lien Avis Google avec Place ID
- ✅ Section "Mes Favoris" sur la page d'accueil
- ✅ Descriptions et titres en français
- ✅ Badge "Solution informatique"
- ✅ Design cyberpunk "Tokyo Maker Night"

## What's Been Implemented
### Date: 26-27 Feb 2026

**Backend (FastAPI)**
- API `/api/themes` - 6 thèmes avec descriptions FR
- API `/api/categories` - 11 catégories avec descriptions FR
- API `/api/models` - Catalogue avec 28+ modèles
- API `/api/download/{id}` - Téléchargement STL avec échelle
- API `/api/generate/qrcode` - Génération QR code 3D
- API `/api/generate/keychain` - Génération porte-clés STL
- API `/api/generate/nfc-google` - Génération support NFC avis Google
- API `/api/generate/nfc-wifi` - Génération support NFC WiFi
- API `/api/generate/alpine-grille` - Génération pièces Alpine

**Frontend (React)**
- Page d'accueil avec:
  - Sélection de thème (6 cartes)
  - Section "Mes Favoris" (NFC Google, NFC WiFi, Outils Dev, Alpine)
  - Raccourcis rapides (QR Code, Porte-clés, Catalogue)
- Page catalogue avec 11 catégories
- Générateurs: QR Code, Porte-clés, NFC Google, NFC WiFi, Alpine
- Page Outils Dev:
  - Liens: Unit.link, GitHub, EnBizCard, Place ID Finder
  - Générateur lien Avis Google (avec copie)
  - Services email rapides (ProtonMail, Gmail, Tutanota, Yahoo, Zoho)
  - Workflow recommandé
- Design cyberpunk avec fonts Orbitron/Rajdhani
- Badge "Solution informatique" en bas à droite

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
10. Outils Dev
11. QR Codes 3D

## Architecture
```
/app/
├── backend/
│   └── server.py (FastAPI - génération STL, APIs)
├── frontend/
│   ├── public/
│   │   └── index.html (titre + badge personnalisés)
│   └── src/
│       ├── App.js (React - toutes les pages)
│       ├── App.css
│       └── index.css
└── memory/
    └── PRD.md
```

## Pages disponibles
- `/` - Accueil avec thèmes et favoris
- `/catalog?theme=xxx` - Catalogue filtré
- `/generator/qrcode` - Générateur QR Code
- `/generator/keychain` - Générateur Porte-clés
- `/generator/nfc-google` - Générateur NFC Avis Google
- `/generator/nfc-wifi` - Générateur NFC WiFi
- `/generator/alpine-grille` - Générateur Pièces Alpine
- `/tools/dev` - Outils Dev et liens utiles

## Prioritized Backlog

### P0 - Critical (Done)
- ✅ Sélection de thème
- ✅ Catalogue avec filtres
- ✅ Téléchargement STL
- ✅ Générateurs (QR code, porte-clés, NFC, Alpine)
- ✅ Page Outils Dev
- ✅ Section Favoris
- ✅ Interface française

### P1 - High Priority (Next)
- [ ] Génération de vraies grilles avec motif mesh
- [ ] Loader STL pour prévisualiser les vrais fichiers
- [ ] Intégration API Thingiverse/Printables

### P2 - Medium Priority
- [ ] Dimensions exactes pour pièces Alpine
- [ ] Système de favoris persistant (localStorage)

## Notes Techniques
- Les STL générés sont des formes basiques (MVP)
- Les modèles du catalogue sont des données statiques
- Config NFC WiFi format: `WIFI:T:WPA2;S:SSID;P:PASSWORD;;`
- Lien Avis Google: `https://search.google.com/local/writereview?placeid=XXXXX`

## Next Tasks
1. Ajouter dimensions exactes des pièces Alpine A610
2. Créer vrai générateur de grille avec pattern mesh
3. Intégrer API externe pour plus de modèles
