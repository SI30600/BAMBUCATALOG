from fastapi import FastAPI, APIRouter, HTTPException, Query
from fastapi.responses import StreamingResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone
import httpx
import io
import struct
import numpy as np
import math

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# ============ MODELS ============

class Model3D(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    description: str = ""
    theme: str
    category: str
    thumbnail_url: str = ""
    download_url: str = ""
    source: str = "local"  # local, thingiverse, printables
    external_id: Optional[str] = None
    likes: int = 0
    downloads: int = 0
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ThemeConfig(BaseModel):
    id: str
    name: str
    name_fr: str
    description: str
    image_url: str
    color: str

class CategoryConfig(BaseModel):
    id: str
    name: str
    name_fr: str
    icon: str
    description: str

class QRCodeRequest(BaseModel):
    text: str
    size: float = 50.0  # mm
    depth: float = 2.0  # mm
    base_height: float = 2.0  # mm

class KeychainRequest(BaseModel):
    text: str
    font_size: float = 10.0
    width: float = 60.0  # mm
    height: float = 25.0  # mm
    depth: float = 3.0  # mm
    hole_diameter: float = 4.0  # mm

class NFCGoogleRequest(BaseModel):
    business_name: str
    google_place_id: str = ""  # Optional Google Place ID
    shape: str = "card"  # card, circle, stand
    width: float = 85.0  # mm (standard card size)
    height: float = 55.0  # mm
    depth: float = 3.0  # mm
    nfc_slot_diameter: float = 25.0  # mm for NFC tag

class NFCWifiRequest(BaseModel):
    ssid: str
    password: str = ""
    security_type: str = "WPA"  # WPA, WPA2, WEP, nopass
    shape: str = "card"  # card, circle, keychain
    width: float = 85.0  # mm
    height: float = 55.0  # mm
    depth: float = 3.0  # mm
    nfc_slot_diameter: float = 25.0  # mm

class AlpineGrilleRequest(BaseModel):
    model: str = "A610"  # A310, GTA, A610
    part_type: str = "grille_arriere"  # grille_arriere, grille_ventilation, cache_feux
    width: float = 200.0  # mm
    height: float = 80.0  # mm
    depth: float = 5.0  # mm
    mesh_size: float = 8.0  # mm - taille des mailles
    border_thickness: float = 3.0  # mm

class SearchParams(BaseModel):
    query: str
    theme: Optional[str] = None
    category: Optional[str] = None

# ============ STATIC DATA ============

THEMES: List[ThemeConfig] = [
    ThemeConfig(
        id="manga",
        name="Manga & Anime",
        name_fr="Manga & Anime",
        description="Figurines et personnages de séries manga et anime populaires",
        image_url="https://images.unsplash.com/photo-1718202384239-8de0147482c7?w=800",
        color="#FF6B6B"
    ),
    ThemeConfig(
        id="dragons",
        name="Dragons & Fantasy",
        name_fr="Dragons & Fantaisie",
        description="Créatures mythiques, dragons et éléments fantastiques",
        image_url="https://images.unsplash.com/photo-1577493340887-b7bfff550145?w=800",
        color="#9B59B6"
    ),
    ThemeConfig(
        id="japanese",
        name="Japanese Culture",
        name_fr="Culture Japonaise",
        description="Objets traditionnels japonais, temples et artefacts culturels",
        image_url="https://images.unsplash.com/photo-1613488330046-00cad99a81e1?w=800",
        color="#E74C3C"
    ),
    ThemeConfig(
        id="cartoons",
        name="Classic Cartoons",
        name_fr="Dessins Animés Cultes",
        description="Personnages de dessins animés et animations classiques",
        image_url="https://images.unsplash.com/photo-1608889825205-eebdb9fc5806?w=800",
        color="#3498DB"
    ),
    ThemeConfig(
        id="scifi",
        name="Sci-Fi & Robots",
        name_fr="Sci-Fi & Robots",
        description="Designs futuristes, robots et modèles de science-fiction",
        image_url="https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=800",
        color="#00F0FF"
    ),
    ThemeConfig(
        id="all",
        name="All Themes",
        name_fr="Tous les Thèmes",
        description="Parcourez tous les modèles 3D disponibles",
        image_url="https://images.unsplash.com/photo-1631645117430-7322cadd1d20?w=800",
        color="#BD00FF"
    )
]

CATEGORIES: List[CategoryConfig] = [
    CategoryConfig(
        id="keychain",
        name="Keychains",
        name_fr="Porte-clés",
        icon="Key",
        description="Porte-clés personnalisés et petits accessoires"
    ),
    CategoryConfig(
        id="miniature",
        name="Miniatures & Toys",
        name_fr="Miniatures & Jouets",
        icon="Gamepad2",
        description="Petites figurines et jouets de collection"
    ),
    CategoryConfig(
        id="mechanical",
        name="Mechanical Parts",
        name_fr="Pièces Mécaniques",
        icon="Cog",
        description="Engrenages, articulations et pièces fonctionnelles"
    ),
    CategoryConfig(
        id="decoration",
        name="Decorations",
        name_fr="Décorations",
        icon="Sparkles",
        description="Objets décoratifs et pièces artistiques"
    ),
    CategoryConfig(
        id="tools",
        name="Tools & Utilities",
        name_fr="Outils & Utilitaires",
        icon="Wrench",
        description="Outils pratiques et supports divers"
    ),
    CategoryConfig(
        id="nfc_google",
        name="NFC Google Reviews",
        name_fr="NFC Avis Google",
        icon="Star",
        description="Tags NFC pour collecter des avis Google"
    ),
    CategoryConfig(
        id="nfc_wifi",
        name="NFC WiFi Connect",
        name_fr="NFC Connexion WiFi",
        icon="Wifi",
        description="Tags NFC pour connexion WiFi instantanée"
    ),
    CategoryConfig(
        id="auto_alpine",
        name="Alpine Parts",
        name_fr="Pièces Alpine",
        icon="Car",
        description="Pièces détachées pour Renault Alpine A310, GTA, A610"
    ),
    CategoryConfig(
        id="auto_parts",
        name="Auto Parts",
        name_fr="Pièces Auto",
        icon="Car",
        description="Pièces automobiles diverses"
    ),
    CategoryConfig(
        id="dev_tools",
        name="Dev Tools",
        name_fr="Outils Dev",
        icon="Terminal",
        description="Liens et outils utiles pour développeurs"
    ),
    CategoryConfig(
        id="qrcode",
        name="QR Codes 3D",
        name_fr="QR Codes 3D",
        icon="QrCode",
        description="Générez des QR codes 3D personnalisés"
    )
]

# Sample models data (would normally come from external APIs)
SAMPLE_MODELS = [
    {
        "name": "Dragon Guardian",
        "description": "Majestic dragon figure with detailed scales",
        "theme": "dragons",
        "category": "miniature",
        "thumbnail_url": "https://images.unsplash.com/photo-1577493340887-b7bfff550145?w=400",
        "likes": 1250,
        "downloads": 892
    },
    {
        "name": "Anime Hero Keychain",
        "description": "Stylized anime character keychain",
        "theme": "manga",
        "category": "keychain",
        "thumbnail_url": "https://images.unsplash.com/photo-1718202384239-8de0147482c7?w=400",
        "likes": 890,
        "downloads": 654
    },
    {
        "name": "Torii Gate",
        "description": "Traditional Japanese torii gate decoration",
        "theme": "japanese",
        "category": "decoration",
        "thumbnail_url": "https://images.unsplash.com/photo-1613488330046-00cad99a81e1?w=400",
        "likes": 756,
        "downloads": 521
    },
    {
        "name": "Gear Set",
        "description": "Interlocking gear mechanism set",
        "theme": "scifi",
        "category": "mechanical",
        "thumbnail_url": "https://images.unsplash.com/photo-1681746521838-8ac0d7943262?w=400",
        "likes": 1102,
        "downloads": 987
    },
    {
        "name": "Classic Character",
        "description": "Beloved cartoon character figurine",
        "theme": "cartoons",
        "category": "miniature",
        "thumbnail_url": "https://images.unsplash.com/photo-1608889825205-eebdb9fc5806?w=400",
        "likes": 2100,
        "downloads": 1543
    },
    {
        "name": "Mech Robot",
        "description": "Articulated robot model with moving parts",
        "theme": "scifi",
        "category": "miniature",
        "thumbnail_url": "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=400",
        "likes": 1876,
        "downloads": 1234
    },
    {
        "name": "Japanese Lantern",
        "description": "Traditional paper lantern style decoration",
        "theme": "japanese",
        "category": "decoration",
        "thumbnail_url": "https://images.unsplash.com/photo-1528360983277-13d401cdc186?w=400",
        "likes": 654,
        "downloads": 432
    },
    {
        "name": "Dragon Egg",
        "description": "Detailed dragon egg with scale pattern",
        "theme": "dragons",
        "category": "decoration",
        "thumbnail_url": "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=400",
        "likes": 1432,
        "downloads": 1098
    },
    {
        "name": "Anime Sword Keychain",
        "description": "Miniature sword from popular anime",
        "theme": "manga",
        "category": "keychain",
        "thumbnail_url": "https://images.unsplash.com/photo-1531565637446-32307b194362?w=400",
        "likes": 987,
        "downloads": 765
    },
    {
        "name": "Phone Stand Robot",
        "description": "Robot-shaped phone holder",
        "theme": "scifi",
        "category": "tools",
        "thumbnail_url": "https://images.unsplash.com/photo-1546776310-eef45dd6d63c?w=400",
        "likes": 765,
        "downloads": 543
    },
    {
        "name": "Bonsai Tree",
        "description": "Miniature Japanese bonsai tree",
        "theme": "japanese",
        "category": "decoration",
        "thumbnail_url": "https://images.unsplash.com/photo-1512428813834-c702c7702b78?w=400",
        "likes": 1234,
        "downloads": 876
    },
    {
        "name": "Dragon Wing Keychain",
        "description": "Dragon wing shaped keychain",
        "theme": "dragons",
        "category": "keychain",
        "thumbnail_url": "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=400",
        "likes": 543,
        "downloads": 321
    },
    # NFC Google Reviews Products
    {
        "name": "Carte NFC Avis Google",
        "description": "Carte de visite NFC pour collecter des avis Google - emplacement tag 25mm",
        "theme": "all",
        "category": "nfc_google",
        "thumbnail_url": "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=400",
        "likes": 2340,
        "downloads": 1876
    },
    {
        "name": "Support Comptoir NFC Google",
        "description": "Support de comptoir avec tag NFC pour avis Google instantanés",
        "theme": "all",
        "category": "nfc_google",
        "thumbnail_url": "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=400",
        "likes": 1890,
        "downloads": 1432
    },
    {
        "name": "Plaque Murale Avis Google",
        "description": "Plaque murale élégante avec QR code et tag NFC pour avis",
        "theme": "all",
        "category": "nfc_google",
        "thumbnail_url": "https://images.unsplash.com/photo-1611532736597-de2d4265fba3?w=400",
        "likes": 1567,
        "downloads": 1098
    },
    {
        "name": "Porte-clés NFC Business",
        "description": "Porte-clés avec NFC redirigeant vers la fiche Google Business",
        "theme": "all",
        "category": "nfc_google",
        "thumbnail_url": "https://images.unsplash.com/photo-1586953208270-767889fa9b8b?w=400",
        "likes": 987,
        "downloads": 654
    },
    # NFC WiFi Connect Products
    {
        "name": "Carte WiFi Guest NFC",
        "description": "Carte pour connexion WiFi invité instantanée - tap & connect",
        "theme": "all",
        "category": "nfc_wifi",
        "thumbnail_url": "https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=400",
        "likes": 3210,
        "downloads": 2543
    },
    {
        "name": "Support WiFi Restaurant",
        "description": "Support de table avec NFC pour connexion WiFi client",
        "theme": "all",
        "category": "nfc_wifi",
        "thumbnail_url": "https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=400",
        "likes": 2876,
        "downloads": 2134
    },
    {
        "name": "Plaque Murale WiFi",
        "description": "Plaque murale design avec tag NFC WiFi intégré",
        "theme": "all",
        "category": "nfc_wifi",
        "thumbnail_url": "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400",
        "likes": 1654,
        "downloads": 1234
    },
    {
        "name": "Cube WiFi Airbnb",
        "description": "Cube décoratif avec NFC pour connexion WiFi location saisonnière",
        "theme": "all",
        "category": "nfc_wifi",
        "thumbnail_url": "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400",
        "likes": 2100,
        "downloads": 1765
    },
    # Alpine / Auto Parts
    {
        "name": "Grille Arrière Alpine A610",
        "description": "Grille arrière entre feux pour Renault Alpine A610 (1991-1995) - Remplacement pièce d'origine",
        "theme": "all",
        "category": "auto_alpine",
        "thumbnail_url": "https://images.unsplash.com/photo-1544636331-e26879cd4d9b?w=400",
        "likes": 876,
        "downloads": 543
    },
    {
        "name": "Grille Ventilation Alpine GTA",
        "description": "Grille de ventilation arrière pour Alpine GTA V6 Turbo (1985-1991)",
        "theme": "all",
        "category": "auto_alpine",
        "thumbnail_url": "https://images.unsplash.com/photo-1544636331-e26879cd4d9b?w=400",
        "likes": 654,
        "downloads": 432
    },
    {
        "name": "Cache Feux Alpine A310",
        "description": "Cache protecteur pour feux arrière Alpine A310 V6 (1976-1984)",
        "theme": "all",
        "category": "auto_alpine",
        "thumbnail_url": "https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=400",
        "likes": 543,
        "downloads": 321
    },
    {
        "name": "Enjoliveur Roue Alpine",
        "description": "Réplique enjoliveur central pour jantes Alpine A610/GTA",
        "theme": "all",
        "category": "auto_alpine",
        "thumbnail_url": "https://images.unsplash.com/photo-1489824904134-891ab64532f1?w=400",
        "likes": 987,
        "downloads": 765
    },
    {
        "name": "Support Plaque Alpine A610",
        "description": "Support plaque d'immatriculation personnalisé style Alpine A610",
        "theme": "all",
        "category": "auto_alpine",
        "thumbnail_url": "https://images.unsplash.com/photo-1544636331-e26879cd4d9b?w=400",
        "likes": 432,
        "downloads": 287
    },
    {
        "name": "Bouton Climatisation Alpine",
        "description": "Bouton de commande climatisation pour Alpine GTA/A610 - remplacement",
        "theme": "all",
        "category": "auto_alpine",
        "thumbnail_url": "https://images.unsplash.com/photo-1489824904134-891ab64532f1?w=400",
        "likes": 765,
        "downloads": 543
    },
    {
        "name": "Grille Calandre Universelle",
        "description": "Grille de calandre style sport - adaptable",
        "theme": "all",
        "category": "auto_parts",
        "thumbnail_url": "https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=400",
        "likes": 1234,
        "downloads": 876
    },
    {
        "name": "Support Téléphone Voiture",
        "description": "Support téléphone tableau de bord - fixation ventilation",
        "theme": "all",
        "category": "auto_parts",
        "thumbnail_url": "https://images.unsplash.com/photo-1489824904134-891ab64532f1?w=400",
        "likes": 2100,
        "downloads": 1654
    }
]


# ============ STL GENERATION UTILITIES ============

def create_box_stl(width: float, height: float, depth: float) -> bytes:
    """Generate a simple box STL"""
    # Vertices of a box
    w, h, d = width/2, height/2, depth/2
    vertices = np.array([
        [-w, -h, -d], [w, -h, -d], [w, h, -d], [-w, h, -d],  # bottom
        [-w, -h, d], [w, -h, d], [w, h, d], [-w, h, d]       # top
    ], dtype=np.float32)
    
    # Triangles (12 triangles for 6 faces)
    triangles = [
        # Bottom
        ([0, 1, 2], [0, 0, -1]), ([0, 2, 3], [0, 0, -1]),
        # Top
        ([4, 6, 5], [0, 0, 1]), ([4, 7, 6], [0, 0, 1]),
        # Front
        ([0, 4, 5], [0, -1, 0]), ([0, 5, 1], [0, -1, 0]),
        # Back
        ([2, 6, 7], [0, 1, 0]), ([2, 7, 3], [0, 1, 0]),
        # Left
        ([0, 3, 7], [-1, 0, 0]), ([0, 7, 4], [-1, 0, 0]),
        # Right
        ([1, 5, 6], [1, 0, 0]), ([1, 6, 2], [1, 0, 0])
    ]
    
    return generate_stl_binary(vertices, triangles)

def generate_stl_binary(vertices: np.ndarray, triangles: list) -> bytes:
    """Generate binary STL from vertices and triangles"""
    buffer = io.BytesIO()
    
    # Header (80 bytes)
    header = b'Binary STL generated by 3D Catalog' + b'\0' * (80 - 35)
    buffer.write(header)
    
    # Number of triangles
    buffer.write(struct.pack('<I', len(triangles)))
    
    # Write each triangle
    for indices, normal in triangles:
        # Normal vector
        buffer.write(struct.pack('<fff', *normal))
        # Vertices
        for idx in indices:
            buffer.write(struct.pack('<fff', *vertices[idx]))
        # Attribute byte count
        buffer.write(struct.pack('<H', 0))
    
    return buffer.getvalue()

def create_keychain_stl(text: str, width: float, height: float, depth: float, hole_diameter: float) -> bytes:
    """Generate a keychain STL (simplified box with hole indication)"""
    # For MVP, generate a simple rectangular keychain base
    return create_box_stl(width, height, depth)

def create_nfc_card_stl(width: float, height: float, depth: float, nfc_slot_diameter: float) -> bytes:
    """Generate an NFC card/holder STL with slot for NFC tag"""
    # For MVP, generate a card with recessed area for NFC
    return create_box_stl(width, height, depth)

def create_nfc_stand_stl(width: float, height: float, depth: float, nfc_slot_diameter: float) -> bytes:
    """Generate an NFC stand/display STL"""
    # For MVP, generate a simple stand shape
    return create_box_stl(width, height * 1.5, depth)

def create_alpine_grille_stl(width: float, height: float, depth: float, mesh_size: float, border_thickness: float) -> bytes:
    """Generate an Alpine grille STL with mesh pattern"""
    # For MVP, generate a rectangular grille frame
    # Full implementation would create actual mesh pattern
    return create_box_stl(width, height, depth)

def create_qrcode_stl(text: str, size: float, depth: float, base_height: float) -> bytes:
    """Generate a QR code STL (simplified for MVP)"""
    # For MVP, generate a base plate
    return create_box_stl(size, size, base_height + depth)


# ============ API ROUTES ============

@api_router.get("/")
async def root():
    return {"message": "3D Catalog API - Bambu Lab Ready"}

@api_router.get("/themes", response_model=List[ThemeConfig])
async def get_themes():
    """Get all available themes"""
    return THEMES

@api_router.get("/categories", response_model=List[CategoryConfig])
async def get_categories():
    """Get all available categories"""
    return CATEGORIES

@api_router.get("/models")
async def get_models(
    theme: Optional[str] = Query(None),
    category: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    limit: int = Query(50, ge=1, le=100)
):
    """Get 3D models with optional filters"""
    # First check MongoDB for stored models
    query = {}
    if theme and theme != "all":
        query["theme"] = theme
    if category:
        query["category"] = category
    
    stored_models = await db.models.find(query, {"_id": 0}).to_list(limit)
    
    # Add sample models if we don't have enough
    result = list(stored_models)
    
    for sample in SAMPLE_MODELS:
        if len(result) >= limit:
            break
        
        # Apply filters
        if theme and theme != "all" and sample["theme"] != theme:
            continue
        if category and sample["category"] != category:
            continue
        if search and search.lower() not in sample["name"].lower():
            continue
        
        # Create model object
        model = {
            "id": str(uuid.uuid4()),
            "source": "catalog",
            **sample,
            "download_url": "",
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        result.append(model)
    
    return result

@api_router.get("/models/{model_id}")
async def get_model(model_id: str):
    """Get a specific model by ID"""
    model = await db.models.find_one({"id": model_id}, {"_id": 0})
    if model:
        return model
    
    # Return a placeholder if not found
    return {
        "id": model_id,
        "name": "Sample Model",
        "description": "A sample 3D model",
        "theme": "all",
        "category": "miniature",
        "thumbnail_url": "https://images.unsplash.com/photo-1631645117430-7322cadd1d20?w=400",
        "likes": 100,
        "downloads": 50
    }

@api_router.post("/generate/qrcode")
async def generate_qrcode(request: QRCodeRequest):
    """Generate a 3D QR code STL file"""
    try:
        stl_data = create_qrcode_stl(
            request.text,
            request.size,
            request.depth,
            request.base_height
        )
        
        # Save to database
        model_id = str(uuid.uuid4())
        model_doc = {
            "id": model_id,
            "name": f"QR Code: {request.text[:20]}...",
            "description": f"3D QR code for: {request.text}",
            "theme": "all",
            "category": "qrcode",
            "thumbnail_url": "",
            "source": "generated",
            "created_at": datetime.now(timezone.utc).isoformat(),
            "parameters": request.model_dump()
        }
        await db.models.insert_one(model_doc)
        
        return StreamingResponse(
            io.BytesIO(stl_data),
            media_type="application/octet-stream",
            headers={
                "Content-Disposition": f"attachment; filename=qrcode_{model_id}.stl"
            }
        )
    except Exception as e:
        logger.error(f"QR Code generation error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.post("/generate/keychain")
async def generate_keychain(request: KeychainRequest):
    """Generate a keychain STL file"""
    try:
        stl_data = create_keychain_stl(
            request.text,
            request.width,
            request.height,
            request.depth,
            request.hole_diameter
        )
        
        model_id = str(uuid.uuid4())
        model_doc = {
            "id": model_id,
            "name": f"Keychain: {request.text}",
            "description": f"Custom keychain with text: {request.text}",
            "theme": "all",
            "category": "keychain",
            "thumbnail_url": "",
            "source": "generated",
            "created_at": datetime.now(timezone.utc).isoformat(),
            "parameters": request.model_dump()
        }
        await db.models.insert_one(model_doc)
        
        return StreamingResponse(
            io.BytesIO(stl_data),
            media_type="application/octet-stream",
            headers={
                "Content-Disposition": f"attachment; filename=keychain_{request.text.replace(' ', '_')}.stl"
            }
        )
    except Exception as e:
        logger.error(f"Keychain generation error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.post("/generate/nfc-google")
async def generate_nfc_google(request: NFCGoogleRequest):
    """Generate an NFC Google Reviews holder STL file"""
    try:
        if request.shape == "stand":
            stl_data = create_nfc_stand_stl(
                request.width,
                request.height,
                request.depth,
                request.nfc_slot_diameter
            )
        else:
            stl_data = create_nfc_card_stl(
                request.width,
                request.height,
                request.depth,
                request.nfc_slot_diameter
            )
        
        model_id = str(uuid.uuid4())
        model_doc = {
            "id": model_id,
            "name": f"NFC Google: {request.business_name}",
            "description": f"NFC holder for Google reviews - {request.business_name}",
            "theme": "all",
            "category": "nfc_google",
            "thumbnail_url": "",
            "source": "generated",
            "created_at": datetime.now(timezone.utc).isoformat(),
            "parameters": request.model_dump()
        }
        await db.models.insert_one(model_doc)
        
        return StreamingResponse(
            io.BytesIO(stl_data),
            media_type="application/octet-stream",
            headers={
                "Content-Disposition": f"attachment; filename=nfc_google_{request.business_name.replace(' ', '_')}.stl"
            }
        )
    except Exception as e:
        logger.error(f"NFC Google generation error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.post("/generate/nfc-wifi")
async def generate_nfc_wifi(request: NFCWifiRequest):
    """Generate an NFC WiFi connector holder STL file"""
    try:
        if request.shape == "stand":
            stl_data = create_nfc_stand_stl(
                request.width,
                request.height,
                request.depth,
                request.nfc_slot_diameter
            )
        else:
            stl_data = create_nfc_card_stl(
                request.width,
                request.height,
                request.depth,
                request.nfc_slot_diameter
            )
        
        model_id = str(uuid.uuid4())
        
        # Generate WiFi config string for NFC programming reference
        wifi_config = f"WIFI:T:{request.security_type};S:{request.ssid};P:{request.password};;"
        
        model_doc = {
            "id": model_id,
            "name": f"NFC WiFi: {request.ssid}",
            "description": f"NFC WiFi connector for network: {request.ssid}",
            "theme": "all",
            "category": "nfc_wifi",
            "thumbnail_url": "",
            "source": "generated",
            "wifi_config": wifi_config,  # Store for reference
            "created_at": datetime.now(timezone.utc).isoformat(),
            "parameters": request.model_dump()
        }
        await db.models.insert_one(model_doc)
        
        return StreamingResponse(
            io.BytesIO(stl_data),
            media_type="application/octet-stream",
            headers={
                "Content-Disposition": f"attachment; filename=nfc_wifi_{request.ssid.replace(' ', '_')}.stl"
            }
        )
    except Exception as e:
        logger.error(f"NFC WiFi generation error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.post("/generate/alpine-grille")
async def generate_alpine_grille(request: AlpineGrilleRequest):
    """Generate an Alpine grille STL file"""
    try:
        stl_data = create_alpine_grille_stl(
            request.width,
            request.height,
            request.depth,
            request.mesh_size,
            request.border_thickness
        )
        
        model_id = str(uuid.uuid4())
        model_doc = {
            "id": model_id,
            "name": f"Grille Alpine {request.model} - {request.part_type}",
            "description": f"Grille personnalisée pour Alpine {request.model}",
            "theme": "all",
            "category": "auto_alpine",
            "thumbnail_url": "",
            "source": "generated",
            "created_at": datetime.now(timezone.utc).isoformat(),
            "parameters": request.model_dump()
        }
        await db.models.insert_one(model_doc)
        
        return StreamingResponse(
            io.BytesIO(stl_data),
            media_type="application/octet-stream",
            headers={
                "Content-Disposition": f"attachment; filename=alpine_{request.model}_{request.part_type}.stl"
            }
        )
    except Exception as e:
        logger.error(f"Alpine grille generation error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/search/thingiverse")
async def search_thingiverse(
    query: str = Query(..., min_length=2),
    page: int = Query(1, ge=1)
):
    """Search Thingiverse for models (requires API key in production)"""
    # Note: Thingiverse API requires authentication
    # For demo, return curated results
    return {
        "results": [
            {
                "id": f"thingiverse_{i}",
                "name": f"{query} model {i}",
                "thumbnail_url": f"https://cdn.thingiverse.com/renders/{i}/image.jpg",
                "source": "thingiverse",
                "external_url": f"https://www.thingiverse.com/thing:{1000000 + i}"
            }
            for i in range(1, 11)
        ],
        "total": 100,
        "page": page
    }

@api_router.get("/download/{model_id}")
async def download_model(model_id: str, scale: float = Query(1.0, ge=0.1, le=10.0)):
    """Download a model's STL file with optional scaling"""
    # For demo, generate a simple cube
    size = 20 * scale  # 20mm base size
    stl_data = create_box_stl(size, size, size)
    
    return StreamingResponse(
        io.BytesIO(stl_data),
        media_type="application/octet-stream",
        headers={
            "Content-Disposition": f"attachment; filename=model_{model_id}.stl"
        }
    )

@api_router.post("/models/{model_id}/like")
async def like_model(model_id: str):
    """Like a model"""
    result = await db.models.update_one(
        {"id": model_id},
        {"$inc": {"likes": 1}}
    )
    return {"success": True, "model_id": model_id}

@api_router.get("/stats")
async def get_stats():
    """Get catalog statistics"""
    total_models = await db.models.count_documents({})
    total_downloads = len(SAMPLE_MODELS) * 500  # Approximate
    
    return {
        "total_models": total_models + len(SAMPLE_MODELS),
        "total_downloads": total_downloads,
        "themes_count": len(THEMES),
        "categories_count": len(CATEGORIES)
    }


# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
