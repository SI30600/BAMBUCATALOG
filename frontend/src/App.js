import React, { useState, useEffect, useRef } from "react";
import { BrowserRouter, Routes, Route, useNavigate, useSearchParams } from "react-router-dom";
import { 
  Key, Gamepad2, Cog, Sparkles, Wrench, QrCode, 
  Download, Heart, Search, ArrowLeft, ChevronRight,
  Loader2, RefreshCw, Scale3D, Layers, Box as BoxIcon, RotateCcw,
  Star, Wifi, Car, Terminal, ExternalLink, Mail, Github, CreditCard, MapPin, Link, Copy, Check
} from "lucide-react";
import axios from "axios";
import "@/App.css";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Icon mapping
const CATEGORY_ICONS = {
  keychain: Key,
  miniature: Gamepad2,
  mechanical: Cog,
  decoration: Sparkles,
  tools: Wrench,
  qrcode: QrCode,
  nfc_google: Star,
  nfc_wifi: Wifi,
  auto_alpine: Car,
  auto_parts: Car,
  dev_tools: Terminal,
};

// 3D Preview Component - Pure CSS/Canvas based
const Model3DPreview = ({ isRotating = true }) => {
  const canvasRef = useRef(null);
  const animationRef = useRef(null);
  const rotationRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;
    const centerX = width / 2;
    const centerY = height / 2;
    const size = Math.min(width, height) * 0.25;
    
    const drawCube = (rotation) => {
      ctx.clearRect(0, 0, width, height);
      
      // Background gradient
      const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, width/2);
      gradient.addColorStop(0, 'rgba(0, 240, 255, 0.05)');
      gradient.addColorStop(1, 'transparent');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);
      
      // Grid
      ctx.strokeStyle = '#27272A';
      ctx.lineWidth = 1;
      for (let i = 0; i <= 10; i++) {
        const x = (width / 10) * i;
        const y = (height / 10) * i;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
      
      // 3D Cube wireframe
      const cos = Math.cos(rotation);
      const sin = Math.sin(rotation);
      const cosY = Math.cos(rotation * 0.5);
      const sinY = Math.sin(rotation * 0.5);
      
      // Cube vertices
      const vertices = [
        [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
        [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]
      ];
      
      // Project vertices to 2D
      const projected = vertices.map(([x, y, z]) => {
        // Rotate around Y axis
        const x1 = x * cos - z * sin;
        const z1 = x * sin + z * cos;
        // Rotate around X axis
        const y1 = y * cosY - z1 * sinY;
        const z2 = y * sinY + z1 * cosY;
        // Perspective projection
        const scale = 2 / (3 + z2);
        return [centerX + x1 * size * scale, centerY + y1 * size * scale];
      });
      
      // Draw edges
      const edges = [
        [0, 1], [1, 2], [2, 3], [3, 0],
        [4, 5], [5, 6], [6, 7], [7, 4],
        [0, 4], [1, 5], [2, 6], [3, 7]
      ];
      
      ctx.strokeStyle = '#00F0FF';
      ctx.lineWidth = 2;
      ctx.shadowColor = '#00F0FF';
      ctx.shadowBlur = 10;
      
      edges.forEach(([i, j]) => {
        ctx.beginPath();
        ctx.moveTo(projected[i][0], projected[i][1]);
        ctx.lineTo(projected[j][0], projected[j][1]);
        ctx.stroke();
      });
      
      // Draw vertices
      ctx.fillStyle = '#BD00FF';
      ctx.shadowColor = '#BD00FF';
      projected.forEach(([x, y]) => {
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fill();
      });
      
      ctx.shadowBlur = 0;
    };
    
    const animate = () => {
      if (isRotating) {
        rotationRef.current += 0.02;
      }
      drawCube(rotationRef.current);
      animationRef.current = requestAnimationFrame(animate);
    };
    
    animate();
    
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isRotating]);

  return (
    <div className="w-full h-full flex items-center justify-center relative">
      <canvas
        ref={canvasRef}
        width={400}
        height={400}
        className="max-w-full max-h-full"
      />
      <div className="absolute bottom-4 right-4 flex items-center gap-2 text-zinc-500 text-xs">
        <RotateCcw className="w-4 h-4" />
        <span>Rotation auto</span>
      </div>
    </div>
  );
};

// Theme Selection Page
const ThemeSelector = () => {
  const navigate = useNavigate();
  const [themes, setThemes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchThemes = async () => {
      try {
        const response = await axios.get(`${API}/themes`);
        setThemes(response.data);
      } catch (error) {
        console.error("Error fetching themes:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchThemes();
  }, []);

  const handleThemeSelect = (themeId) => {
    navigate(`/catalog?theme=${themeId}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-void flex items-center justify-center">
        <Loader2 className="w-12 h-12 text-cyan-400 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-void">
      {/* Header */}
      <header className="p-6 md:p-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-cyan-500 to-purple-600 flex items-center justify-center">
              <Layers className="w-6 h-6 text-black" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight neon-cyan">BAMBU CATALOG</h1>
              <p className="text-zinc-500 text-sm tracking-widest uppercase">Modèles 3D • Prêts à imprimer</p>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="px-6 md:px-8 py-12">
        <div className="max-w-7xl mx-auto text-center">
          <h2 className="text-4xl md:text-6xl font-bold mb-4 tracking-tight">
            <span className="text-white">Choisissez votre </span>
            <span className="neon-purple">thème</span>
          </h2>
          <p className="text-zinc-400 text-lg md:text-xl max-w-2xl mx-auto mb-12">
            Explorez notre catalogue de modèles 3D organisés par univers. 
            Téléchargez les fichiers STL directement pour votre Bambu Lab.
          </p>
        </div>
      </section>

      {/* Theme Grid */}
      <section className="px-6 md:px-8 pb-20">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {themes.map((theme, index) => (
            <button
              key={theme.id}
              data-testid={`theme-card-${theme.id}`}
              onClick={() => handleThemeSelect(theme.id)}
              className="group relative overflow-hidden rounded-2xl h-72 card-hover border border-zinc-800"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              {/* Background Image */}
              <div 
                className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-110"
                style={{ backgroundImage: `url(${theme.image_url})` }}
              />
              
              {/* Gradient Overlay */}
              <div className="absolute inset-0 theme-card-overlay" />
              
              {/* Colored Border Accent */}
              <div 
                className="absolute bottom-0 left-0 right-0 h-1 opacity-0 group-hover:opacity-100 transition-opacity"
                style={{ background: theme.color }}
              />
              
              {/* Content */}
              <div className="absolute bottom-0 left-0 right-0 p-6 text-left">
                <h3 className="text-2xl font-bold text-white mb-2 font-['Space_Grotesk']">
                  {theme.name_fr}
                </h3>
                <p className="text-zinc-400 text-sm line-clamp-2">
                  {theme.description}
                </p>
                <div className="flex items-center gap-2 mt-4 text-cyan-400 opacity-0 group-hover:opacity-100 transition-opacity">
                  <span className="text-sm uppercase tracking-wider">Explorer</span>
                  <ChevronRight className="w-4 h-4" />
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Stats Bar */}
      <section className="px-6 md:px-8 pb-12">
        <div className="max-w-7xl mx-auto glass rounded-xl border border-zinc-800 p-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <div>
              <div className="text-3xl font-bold neon-cyan">500+</div>
              <div className="text-xs uppercase tracking-widest text-zinc-500">Modèles</div>
            </div>
            <div>
              <div className="text-3xl font-bold neon-purple">6</div>
              <div className="text-xs uppercase tracking-widest text-zinc-500">Thèmes</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-white">STL</div>
              <div className="text-xs uppercase tracking-widest text-zinc-500">Format</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-pink-500">100%</div>
              <div className="text-xs uppercase tracking-widest text-zinc-500">Gratuit</div>
            </div>
          </div>
        </div>
      </section>

      {/* Favorites Section */}
      <section className="px-6 md:px-8 pb-16">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
            <Heart className="w-6 h-6 text-pink-500" />
            Mes Favoris
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* NFC Avis Google */}
            <button
              data-testid="fav-nfc-google"
              onClick={() => navigate("/generator/nfc-google")}
              className="glass rounded-xl border border-yellow-500/30 p-5 text-left hover:border-yellow-500 hover:bg-yellow-500/5 transition-all group"
            >
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-lg bg-yellow-500/20 flex items-center justify-center">
                  <Star className="w-5 h-5 text-yellow-400" />
                </div>
                <div>
                  <h3 className="font-bold text-white">NFC Avis Google</h3>
                  <p className="text-zinc-500 text-xs">Collectez des avis clients</p>
                </div>
              </div>
              <p className="text-zinc-400 text-sm">
                Créez des supports NFC pour rediriger vos clients vers vos avis Google en un tap
              </p>
            </button>

            {/* NFC WiFi */}
            <button
              data-testid="fav-nfc-wifi"
              onClick={() => navigate("/generator/nfc-wifi")}
              className="glass rounded-xl border border-green-500/30 p-5 text-left hover:border-green-500 hover:bg-green-500/5 transition-all group"
            >
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-lg bg-green-500/20 flex items-center justify-center">
                  <Wifi className="w-5 h-5 text-green-400" />
                </div>
                <div>
                  <h3 className="font-bold text-white">NFC Connexion WiFi</h3>
                  <p className="text-zinc-500 text-xs">Tap & Connect</p>
                </div>
              </div>
              <p className="text-zinc-400 text-sm">
                Permettez à vos clients de se connecter au WiFi instantanément
              </p>
            </button>

            {/* Outils Dev */}
            <button
              data-testid="fav-dev-tools"
              onClick={() => navigate("/tools/dev")}
              className="glass rounded-xl border border-orange-500/30 p-5 text-left hover:border-orange-500 hover:bg-orange-500/5 transition-all group"
            >
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-lg bg-orange-500/20 flex items-center justify-center">
                  <Terminal className="w-5 h-5 text-orange-400" />
                </div>
                <div>
                  <h3 className="font-bold text-white">Outils Dev</h3>
                  <p className="text-zinc-500 text-xs">Liens & générateurs</p>
                </div>
              </div>
              <p className="text-zinc-400 text-sm">
                Unit.link, GitHub, Place ID Finder, création email rapide
              </p>
            </button>

            {/* Grilles Alpine */}
            <button
              data-testid="fav-alpine"
              onClick={() => navigate("/generator/alpine-grille")}
              className="glass rounded-xl border border-blue-500/30 p-5 text-left hover:border-blue-500 hover:bg-blue-500/5 transition-all group"
            >
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center">
                  <Car className="w-5 h-5 text-blue-400" />
                </div>
                <div>
                  <h3 className="font-bold text-white">Pièces Alpine</h3>
                  <p className="text-zinc-500 text-xs">A310, GTA, A610</p>
                </div>
              </div>
              <p className="text-zinc-400 text-sm">
                Grilles arrière, caches feux, enjoliveurs pour votre Alpine
              </p>
            </button>
          </div>

          {/* Quick Access Row */}
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              data-testid="fav-qrcode"
              onClick={() => navigate("/generator/qrcode")}
              className="flex items-center gap-2 px-4 py-2 rounded-lg glass border border-zinc-800 text-zinc-400 hover:border-purple-500 hover:text-purple-400 transition-all"
            >
              <QrCode className="w-4 h-4" />
              <span className="text-sm">QR Code 3D</span>
            </button>
            <button
              data-testid="fav-keychain"
              onClick={() => navigate("/generator/keychain")}
              className="flex items-center gap-2 px-4 py-2 rounded-lg glass border border-zinc-800 text-zinc-400 hover:border-cyan-500 hover:text-cyan-400 transition-all"
            >
              <Key className="w-4 h-4" />
              <span className="text-sm">Porte-clés</span>
            </button>
            <button
              data-testid="fav-catalog-nfc"
              onClick={() => navigate("/catalog?theme=all")}
              className="flex items-center gap-2 px-4 py-2 rounded-lg glass border border-zinc-800 text-zinc-400 hover:border-zinc-600 hover:text-white transition-all"
            >
              <Layers className="w-4 h-4" />
              <span className="text-sm">Voir tout le catalogue</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

// Catalog Page
const CatalogPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const themeParam = searchParams.get("theme") || "all";
  
  const [models, setModels] = useState([]);
  const [categories, setCategories] = useState([]);
  const [themes, setThemes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedModel, setSelectedModel] = useState(null);
  const [scale, setScale] = useState(1.0);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [modelsRes, categoriesRes, themesRes] = await Promise.all([
          axios.get(`${API}/models`, { params: { theme: themeParam, category: selectedCategory } }),
          axios.get(`${API}/categories`),
          axios.get(`${API}/themes`)
        ]);
        setModels(modelsRes.data);
        setCategories(categoriesRes.data);
        setThemes(themesRes.data);
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [themeParam, selectedCategory]);

  const currentTheme = themes.find(t => t.id === themeParam);

  const filteredModels = models.filter(model => 
    searchQuery === "" || model.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleDownload = async (modelId) => {
    try {
      const response = await axios.get(`${API}/download/${modelId}`, {
        params: { scale },
        responseType: "blob"
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `model_${modelId}.stl`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Download error:", error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-void flex items-center justify-center">
        <Loader2 className="w-12 h-12 text-cyan-400 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-void">
      {/* Header */}
      <header className="p-6 md:p-8 border-b border-zinc-800">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <button
              data-testid="back-to-themes"
              onClick={() => navigate("/")}
              className="flex items-center gap-2 text-zinc-400 hover:text-cyan-400 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span className="text-sm uppercase tracking-wider">Retour aux thèmes</span>
            </button>
            
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-cyan-500 to-purple-600 flex items-center justify-center">
                <Layers className="w-5 h-5 text-black" />
              </div>
              <span className="text-xl font-bold neon-cyan hidden md:block">BAMBU CATALOG</span>
            </div>
          </div>

          {/* Theme Title */}
          <div className="flex items-center gap-4 mb-6">
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
              {currentTheme?.name_fr || "Tous les modèles"}
            </h1>
            {currentTheme && (
              <div 
                className="w-4 h-4 rounded-full"
                style={{ background: currentTheme.color }}
              />
            )}
          </div>

          {/* Search Bar */}
          <div className="relative max-w-md">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-zinc-500" />
            <input
              data-testid="search-input"
              type="text"
              placeholder="Rechercher un modèle..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 rounded-lg input-cyber"
            />
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto p-6 md:p-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar - Categories */}
          <aside className="lg:w-64 flex-shrink-0">
            <h3 className="text-xs uppercase tracking-widest text-zinc-500 mb-4">Catégories</h3>
            <div className="space-y-2">
              <button
                data-testid="category-all"
                onClick={() => setSelectedCategory(null)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                  selectedCategory === null 
                    ? "bg-cyan-500/10 border border-cyan-500/50 text-cyan-400" 
                    : "glass border border-zinc-800 text-zinc-400 hover:border-zinc-700"
                }`}
              >
                <BoxIcon className="w-5 h-5" />
                <span className="text-sm">Tous</span>
              </button>
              
              {categories.map((category) => {
                const Icon = CATEGORY_ICONS[category.id] || BoxIcon;
                return (
                  <button
                    key={category.id}
                    data-testid={`category-${category.id}`}
                    onClick={() => setSelectedCategory(category.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                      selectedCategory === category.id 
                        ? "bg-cyan-500/10 border border-cyan-500/50 text-cyan-400" 
                        : "glass border border-zinc-800 text-zinc-400 hover:border-zinc-700"
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="text-sm">{category.name_fr}</span>
                  </button>
                );
              })}
            </div>

            {/* Generator Section */}
            <div className="mt-8">
              <h3 className="text-xs uppercase tracking-widest text-zinc-500 mb-4">Générateurs</h3>
              <div className="space-y-2">
                <button
                  data-testid="generator-qrcode"
                  onClick={() => navigate("/generator/qrcode")}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-lg glass border border-zinc-800 text-zinc-400 hover:border-purple-500 hover:text-purple-400 transition-all"
                >
                  <QrCode className="w-5 h-5" />
                  <span className="text-sm">QR Code 3D</span>
                </button>
                <button
                  data-testid="generator-keychain"
                  onClick={() => navigate("/generator/keychain")}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-lg glass border border-zinc-800 text-zinc-400 hover:border-purple-500 hover:text-purple-400 transition-all"
                >
                  <Key className="w-5 h-5" />
                  <span className="text-sm">Porte-clés</span>
                </button>
              </div>
            </div>

            {/* NFC Generators Section */}
            <div className="mt-8">
              <h3 className="text-xs uppercase tracking-widest text-zinc-500 mb-4">Objets Connectés NFC</h3>
              <div className="space-y-2">
                <button
                  data-testid="generator-nfc-google"
                  onClick={() => navigate("/generator/nfc-google")}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-lg glass border border-zinc-800 text-zinc-400 hover:border-yellow-500 hover:text-yellow-400 transition-all"
                >
                  <Star className="w-5 h-5" />
                  <span className="text-sm">NFC Avis Google</span>
                </button>
                <button
                  data-testid="generator-nfc-wifi"
                  onClick={() => navigate("/generator/nfc-wifi")}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-lg glass border border-zinc-800 text-zinc-400 hover:border-green-500 hover:text-green-400 transition-all"
                >
                  <Wifi className="w-5 h-5" />
                  <span className="text-sm">NFC Connexion WiFi</span>
                </button>
              </div>
            </div>

            {/* Auto Parts Section */}
            <div className="mt-8">
              <h3 className="text-xs uppercase tracking-widest text-zinc-500 mb-4">Automobile Alpine</h3>
              <div className="space-y-2">
                <button
                  data-testid="generator-alpine-grille"
                  onClick={() => navigate("/generator/alpine-grille")}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-lg glass border border-zinc-800 text-zinc-400 hover:border-blue-500 hover:text-blue-400 transition-all"
                >
                  <Car className="w-5 h-5" />
                  <span className="text-sm">Grille Alpine</span>
                </button>
              </div>
            </div>

            {/* Dev Tools Section */}
            <div className="mt-8">
              <h3 className="text-xs uppercase tracking-widest text-zinc-500 mb-4">Outils Dev</h3>
              <div className="space-y-2">
                <button
                  data-testid="dev-tools-link"
                  onClick={() => navigate("/tools/dev")}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-lg glass border border-zinc-800 text-zinc-400 hover:border-orange-500 hover:text-orange-400 transition-all"
                >
                  <Terminal className="w-5 h-5" />
                  <span className="text-sm">Outils & Liens</span>
                </button>
              </div>
            </div>
          </aside>

          {/* Main Content - Models Grid */}
          <main className="flex-1">
            <div className="flex items-center justify-between mb-6">
              <p className="text-zinc-500 text-sm">
                {filteredModels.length} modèle{filteredModels.length !== 1 ? "s" : ""} trouvé{filteredModels.length !== 1 ? "s" : ""}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredModels.map((model) => (
                <div
                  key={model.id}
                  data-testid={`model-card-${model.id}`}
                  className="group glass rounded-xl border border-zinc-800 overflow-hidden card-hover cursor-pointer"
                  onClick={() => setSelectedModel(model)}
                >
                  {/* Thumbnail */}
                  <div className="relative h-48 overflow-hidden bg-zinc-900">
                    {model.thumbnail_url ? (
                      <img
                        src={model.thumbnail_url}
                        alt={model.name}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <BoxIcon className="w-16 h-16 text-zinc-700" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                    
                    {/* Badge */}
                    <div className="absolute top-3 left-3">
                      <span className="badge">{model.category}</span>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-4">
                    <h3 className="text-lg font-bold text-white mb-1 font-['Space_Grotesk'] line-clamp-1">
                      {model.name}
                    </h3>
                    <p className="text-zinc-500 text-sm line-clamp-2 mb-4">
                      {model.description}
                    </p>

                    {/* Stats */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-1 text-zinc-500 text-sm">
                          <Heart className="w-4 h-4" />
                          <span>{model.likes}</span>
                        </div>
                        <div className="flex items-center gap-1 text-zinc-500 text-sm">
                          <Download className="w-4 h-4" />
                          <span>{model.downloads}</span>
                        </div>
                      </div>
                      
                      <button
                        data-testid={`download-btn-${model.id}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDownload(model.id);
                        }}
                        className="px-3 py-1.5 rounded-lg btn-primary text-xs"
                      >
                        STL
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </main>
        </div>
      </div>

      {/* Model Detail Modal */}
      {selectedModel && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          onClick={() => setSelectedModel(null)}
        >
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" />
          
          <div 
            className="relative w-full max-w-4xl glass rounded-2xl border border-zinc-800 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="grid md:grid-cols-2">
              {/* 3D Preview */}
              <div className="h-80 md:h-[500px] canvas-container border-b md:border-b-0 md:border-r border-zinc-800">
                <Model3DPreview />
              </div>

              {/* Details */}
              <div className="p-6 md:p-8">
                <button
                  data-testid="close-modal"
                  onClick={() => setSelectedModel(null)}
                  className="absolute top-4 right-4 text-zinc-500 hover:text-white"
                >
                  ✕
                </button>

                <span className="badge mb-4 inline-block">{selectedModel.category}</span>
                <h2 className="text-2xl md:text-3xl font-bold text-white mb-2">
                  {selectedModel.name}
                </h2>
                <p className="text-zinc-400 mb-6">{selectedModel.description}</p>

                {/* Stats */}
                <div className="flex items-center gap-6 mb-8">
                  <div className="flex items-center gap-2">
                    <Heart className="w-5 h-5 text-pink-500" />
                    <span className="text-white font-bold">{selectedModel.likes}</span>
                    <span className="text-zinc-500 text-sm">likes</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Download className="w-5 h-5 text-cyan-400" />
                    <span className="text-white font-bold">{selectedModel.downloads}</span>
                    <span className="text-zinc-500 text-sm">téléchargements</span>
                  </div>
                </div>

                {/* Scale Control */}
                <div className="mb-6">
                  <label className="text-xs uppercase tracking-widest text-zinc-500 mb-2 block">
                    Échelle
                  </label>
                  <div className="flex items-center gap-4">
                    <Scale3D className="w-5 h-5 text-zinc-500" />
                    <input
                      data-testid="scale-slider"
                      type="range"
                      min={0.5}
                      max={3}
                      step={0.1}
                      value={scale}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value);
                        if (!isNaN(val)) setScale(val);
                      }}
                      className="flex-1 accent-cyan-500"
                    />
                    <span className="text-cyan-400 font-mono w-16 text-right">{scale.toFixed(1)}x</span>
                  </div>
                </div>

                {/* Download Button */}
                <button
                  data-testid="download-stl-button"
                  onClick={() => handleDownload(selectedModel.id)}
                  className="w-full py-4 rounded-lg btn-primary text-lg flex items-center justify-center gap-3"
                >
                  <Download className="w-6 h-6" />
                  Télécharger STL
                </button>

                <p className="text-zinc-600 text-xs text-center mt-4">
                  Fichier prêt pour Bambu Studio
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// QR Code Generator Page
const QRCodeGenerator = () => {
  const navigate = useNavigate();
  const [text, setText] = useState("");
  const [size, setSize] = useState(50);
  const [depth, setDepth] = useState(2);
  const [baseHeight, setBaseHeight] = useState(2);
  const [generating, setGenerating] = useState(false);

  const handleGenerate = async () => {
    if (!text.trim()) return;
    
    setGenerating(true);
    try {
      const response = await axios.post(
        `${API}/generate/qrcode`,
        { text, size, depth, base_height: baseHeight },
        { responseType: "blob" }
      );
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `qrcode_${text.replace(/[^a-z0-9]/gi, "_")}.stl`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Generation error:", error);
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="min-h-screen bg-void">
      {/* Header */}
      <header className="p-6 md:p-8 border-b border-zinc-800">
        <div className="max-w-4xl mx-auto">
          <button
            data-testid="back-to-catalog"
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-zinc-400 hover:text-cyan-400 transition-colors mb-6"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="text-sm uppercase tracking-wider">Retour</span>
          </button>
          
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
            Générateur <span className="neon-purple">QR Code 3D</span>
          </h1>
          <p className="text-zinc-400 mt-2">
            Créez un QR code personnalisé en 3D, prêt à imprimer
          </p>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-6 md:p-8">
        <div className="grid md:grid-cols-2 gap-8">
          {/* Preview */}
          <div className="h-80 md:h-[400px] glass rounded-xl border border-zinc-800 canvas-container">
            <Model3DPreview />
          </div>

          {/* Controls */}
          <div className="space-y-6">
            {/* Text Input */}
            <div>
              <label className="text-xs uppercase tracking-widest text-zinc-500 mb-2 block">
                Contenu du QR Code
              </label>
              <input
                data-testid="qrcode-text-input"
                type="text"
                placeholder="URL ou texte..."
                value={text}
                onChange={(e) => setText(e.target.value)}
                className="w-full px-4 py-3 rounded-lg input-cyber"
              />
            </div>

            {/* Size */}
            <div>
              <label className="text-xs uppercase tracking-widest text-zinc-500 mb-2 block">
                Taille: {size}mm
              </label>
              <input
                data-testid="qrcode-size-slider"
                type="range"
                min="30"
                max="100"
                value={size}
                onChange={(e) => setSize(parseInt(e.target.value))}
                className="w-full accent-cyan-500"
              />
            </div>

            {/* Depth */}
            <div>
              <label className="text-xs uppercase tracking-widest text-zinc-500 mb-2 block">
                Profondeur: {depth}mm
              </label>
              <input
                data-testid="qrcode-depth-slider"
                type="range"
                min="1"
                max="5"
                step="0.5"
                value={depth}
                onChange={(e) => setDepth(parseFloat(e.target.value))}
                className="w-full accent-purple-500"
              />
            </div>

            {/* Base Height */}
            <div>
              <label className="text-xs uppercase tracking-widest text-zinc-500 mb-2 block">
                Hauteur base: {baseHeight}mm
              </label>
              <input
                data-testid="qrcode-base-slider"
                type="range"
                min="1"
                max="5"
                step="0.5"
                value={baseHeight}
                onChange={(e) => setBaseHeight(parseFloat(e.target.value))}
                className="w-full accent-pink-500"
              />
            </div>

            {/* Generate Button */}
            <button
              data-testid="generate-qrcode-button"
              onClick={handleGenerate}
              disabled={!text.trim() || generating}
              className="w-full py-4 rounded-lg btn-primary text-lg flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {generating ? (
                <Loader2 className="w-6 h-6 animate-spin" />
              ) : (
                <Download className="w-6 h-6" />
              )}
              {generating ? "Génération..." : "Générer & Télécharger STL"}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
};

// Keychain Generator Page
const KeychainGenerator = () => {
  const navigate = useNavigate();
  const [text, setText] = useState("");
  const [width, setWidth] = useState(60);
  const [height, setHeight] = useState(25);
  const [depth, setDepth] = useState(3);
  const [holeDiameter, setHoleDiameter] = useState(4);
  const [generating, setGenerating] = useState(false);

  const handleGenerate = async () => {
    if (!text.trim()) return;
    
    setGenerating(true);
    try {
      const response = await axios.post(
        `${API}/generate/keychain`,
        { text, width, height, depth, hole_diameter: holeDiameter },
        { responseType: "blob" }
      );
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `keychain_${text.replace(/[^a-z0-9]/gi, "_")}.stl`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Generation error:", error);
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="min-h-screen bg-void">
      {/* Header */}
      <header className="p-6 md:p-8 border-b border-zinc-800">
        <div className="max-w-4xl mx-auto">
          <button
            data-testid="back-to-catalog-keychain"
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-zinc-400 hover:text-cyan-400 transition-colors mb-6"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="text-sm uppercase tracking-wider">Retour</span>
          </button>
          
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
            Générateur <span className="neon-cyan">Porte-clés</span>
          </h1>
          <p className="text-zinc-400 mt-2">
            Créez un porte-clés personnalisé avec votre texte
          </p>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-6 md:p-8">
        <div className="grid md:grid-cols-2 gap-8">
          {/* Preview */}
          <div className="h-80 md:h-[400px] glass rounded-xl border border-zinc-800 canvas-container">
            <Model3DPreview />
          </div>

          {/* Controls */}
          <div className="space-y-6">
            {/* Text Input */}
            <div>
              <label className="text-xs uppercase tracking-widest text-zinc-500 mb-2 block">
                Texte du porte-clés
              </label>
              <input
                data-testid="keychain-text-input"
                type="text"
                placeholder="Votre texte..."
                value={text}
                onChange={(e) => setText(e.target.value)}
                className="w-full px-4 py-3 rounded-lg input-cyber"
                maxLength={20}
              />
              <p className="text-zinc-600 text-xs mt-1">{text.length}/20 caractères</p>
            </div>

            {/* Dimensions */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs uppercase tracking-widest text-zinc-500 mb-2 block">
                  Largeur: {width}mm
                </label>
                <input
                  data-testid="keychain-width-slider"
                  type="range"
                  min="40"
                  max="100"
                  value={width}
                  onChange={(e) => setWidth(parseInt(e.target.value))}
                  className="w-full accent-cyan-500"
                />
              </div>
              <div>
                <label className="text-xs uppercase tracking-widest text-zinc-500 mb-2 block">
                  Hauteur: {height}mm
                </label>
                <input
                  data-testid="keychain-height-slider"
                  type="range"
                  min="15"
                  max="50"
                  value={height}
                  onChange={(e) => setHeight(parseInt(e.target.value))}
                  className="w-full accent-cyan-500"
                />
              </div>
            </div>

            {/* Depth */}
            <div>
              <label className="text-xs uppercase tracking-widest text-zinc-500 mb-2 block">
                Épaisseur: {depth}mm
              </label>
              <input
                data-testid="keychain-depth-slider"
                type="range"
                min="2"
                max="6"
                step="0.5"
                value={depth}
                onChange={(e) => setDepth(parseFloat(e.target.value))}
                className="w-full accent-purple-500"
              />
            </div>

            {/* Hole Diameter */}
            <div>
              <label className="text-xs uppercase tracking-widest text-zinc-500 mb-2 block">
                Diamètre trou: {holeDiameter}mm
              </label>
              <input
                data-testid="keychain-hole-slider"
                type="range"
                min="3"
                max="8"
                step="0.5"
                value={holeDiameter}
                onChange={(e) => setHoleDiameter(parseFloat(e.target.value))}
                className="w-full accent-pink-500"
              />
            </div>

            {/* Generate Button */}
            <button
              data-testid="generate-keychain-button"
              onClick={handleGenerate}
              disabled={!text.trim() || generating}
              className="w-full py-4 rounded-lg btn-primary text-lg flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {generating ? (
                <Loader2 className="w-6 h-6 animate-spin" />
              ) : (
                <Download className="w-6 h-6" />
              )}
              {generating ? "Génération..." : "Générer & Télécharger STL"}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
};

// NFC Google Reviews Generator Page
const NFCGoogleGenerator = () => {
  const navigate = useNavigate();
  const [businessName, setBusinessName] = useState("");
  const [googlePlaceId, setGooglePlaceId] = useState("");
  const [shape, setShape] = useState("card");
  const [width, setWidth] = useState(85);
  const [height, setHeight] = useState(55);
  const [depth, setDepth] = useState(3);
  const [nfcSlotDiameter, setNfcSlotDiameter] = useState(25);
  const [generating, setGenerating] = useState(false);

  const handleGenerate = async () => {
    if (!businessName.trim()) return;
    
    setGenerating(true);
    try {
      const response = await axios.post(
        `${API}/generate/nfc-google`,
        { 
          business_name: businessName, 
          google_place_id: googlePlaceId,
          shape,
          width, 
          height, 
          depth, 
          nfc_slot_diameter: nfcSlotDiameter 
        },
        { responseType: "blob" }
      );
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `nfc_google_${businessName.replace(/[^a-z0-9]/gi, "_")}.stl`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Generation error:", error);
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="min-h-screen bg-void">
      {/* Header */}
      <header className="p-6 md:p-8 border-b border-zinc-800">
        <div className="max-w-4xl mx-auto">
          <button
            data-testid="back-from-nfc-google"
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-zinc-400 hover:text-cyan-400 transition-colors mb-6"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="text-sm uppercase tracking-wider">Retour</span>
          </button>
          
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
            Générateur <span className="text-yellow-400">NFC Avis Google</span>
          </h1>
          <p className="text-zinc-400 mt-2">
            Créez un support NFC pour collecter des avis Google - un tap et vos clients laissent un avis !
          </p>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-6 md:p-8">
        <div className="grid md:grid-cols-2 gap-8">
          {/* Preview */}
          <div className="h-80 md:h-[450px] glass rounded-xl border border-zinc-800 canvas-container">
            <Model3DPreview />
          </div>

          {/* Controls */}
          <div className="space-y-5">
            {/* Business Name */}
            <div>
              <label className="text-xs uppercase tracking-widest text-zinc-500 mb-2 block">
                Nom du commerce
              </label>
              <input
                data-testid="nfc-google-business-input"
                type="text"
                placeholder="Ma Boutique, Mon Restaurant..."
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                className="w-full px-4 py-3 rounded-lg input-cyber"
              />
            </div>

            {/* Google Place ID (optional) */}
            <div>
              <label className="text-xs uppercase tracking-widest text-zinc-500 mb-2 block">
                Google Place ID (optionnel)
              </label>
              <input
                data-testid="nfc-google-placeid-input"
                type="text"
                placeholder="ChIJ..."
                value={googlePlaceId}
                onChange={(e) => setGooglePlaceId(e.target.value)}
                className="w-full px-4 py-3 rounded-lg input-cyber"
              />
              <p className="text-zinc-600 text-xs mt-1">Pour programmer le tag NFC</p>
            </div>

            {/* Shape Selection */}
            <div>
              <label className="text-xs uppercase tracking-widest text-zinc-500 mb-2 block">
                Forme
              </label>
              <div className="flex gap-3">
                {["card", "circle", "stand"].map((s) => (
                  <button
                    key={s}
                    data-testid={`nfc-google-shape-${s}`}
                    onClick={() => setShape(s)}
                    className={`flex-1 py-2 px-3 rounded-lg border text-sm uppercase tracking-wider transition-all ${
                      shape === s 
                        ? "border-yellow-500 bg-yellow-500/10 text-yellow-400" 
                        : "border-zinc-700 text-zinc-500 hover:border-zinc-600"
                    }`}
                  >
                    {s === "card" ? "Carte" : s === "circle" ? "Rond" : "Support"}
                  </button>
                ))}
              </div>
            </div>

            {/* Dimensions */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs uppercase tracking-widest text-zinc-500 mb-2 block">
                  Largeur: {width}mm
                </label>
                <input
                  data-testid="nfc-google-width-slider"
                  type="range"
                  min="50"
                  max="120"
                  value={width}
                  onChange={(e) => setWidth(parseInt(e.target.value))}
                  className="w-full accent-yellow-500"
                />
              </div>
              <div>
                <label className="text-xs uppercase tracking-widest text-zinc-500 mb-2 block">
                  Hauteur: {height}mm
                </label>
                <input
                  data-testid="nfc-google-height-slider"
                  type="range"
                  min="30"
                  max="100"
                  value={height}
                  onChange={(e) => setHeight(parseInt(e.target.value))}
                  className="w-full accent-yellow-500"
                />
              </div>
            </div>

            {/* NFC Slot */}
            <div>
              <label className="text-xs uppercase tracking-widest text-zinc-500 mb-2 block">
                Diamètre emplacement NFC: {nfcSlotDiameter}mm
              </label>
              <input
                data-testid="nfc-google-slot-slider"
                type="range"
                min="20"
                max="35"
                value={nfcSlotDiameter}
                onChange={(e) => setNfcSlotDiameter(parseInt(e.target.value))}
                className="w-full accent-orange-500"
              />
            </div>

            {/* Generate Button */}
            <button
              data-testid="generate-nfc-google-button"
              onClick={handleGenerate}
              disabled={!businessName.trim() || generating}
              className="w-full py-4 rounded-lg bg-yellow-500 text-black font-bold uppercase tracking-wider hover:bg-yellow-400 transition-all text-lg flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {generating ? (
                <Loader2 className="w-6 h-6 animate-spin" />
              ) : (
                <Download className="w-6 h-6" />
              )}
              {generating ? "Génération..." : "Générer & Télécharger STL"}
            </button>

            {/* Info Box */}
            <div className="glass rounded-lg border border-yellow-500/30 p-4 mt-4">
              <h4 className="text-yellow-400 font-bold text-sm mb-2 flex items-center gap-2">
                <Star className="w-4 h-4" />
                Astuce Pro
              </h4>
              <p className="text-zinc-400 text-xs">
                Programmez votre tag NFC avec le lien: <br/>
                <code className="text-yellow-300">https://search.google.com/local/writereview?placeid=VOTRE_PLACE_ID</code>
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

// NFC WiFi Generator Page
const NFCWifiGenerator = () => {
  const navigate = useNavigate();
  const [ssid, setSsid] = useState("");
  const [password, setPassword] = useState("");
  const [securityType, setSecurityType] = useState("WPA2");
  const [shape, setShape] = useState("card");
  const [width, setWidth] = useState(85);
  const [height, setHeight] = useState(55);
  const [depth, setDepth] = useState(3);
  const [nfcSlotDiameter, setNfcSlotDiameter] = useState(25);
  const [generating, setGenerating] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleGenerate = async () => {
    if (!ssid.trim()) return;
    
    setGenerating(true);
    try {
      const response = await axios.post(
        `${API}/generate/nfc-wifi`,
        { 
          ssid, 
          password,
          security_type: securityType,
          shape,
          width, 
          height, 
          depth, 
          nfc_slot_diameter: nfcSlotDiameter 
        },
        { responseType: "blob" }
      );
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `nfc_wifi_${ssid.replace(/[^a-z0-9]/gi, "_")}.stl`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Generation error:", error);
    } finally {
      setGenerating(false);
    }
  };

  // Generate WiFi config string for NFC programming
  const wifiConfigString = `WIFI:T:${securityType};S:${ssid};P:${password};;`;

  return (
    <div className="min-h-screen bg-void">
      {/* Header */}
      <header className="p-6 md:p-8 border-b border-zinc-800">
        <div className="max-w-4xl mx-auto">
          <button
            data-testid="back-from-nfc-wifi"
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-zinc-400 hover:text-cyan-400 transition-colors mb-6"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="text-sm uppercase tracking-wider">Retour</span>
          </button>
          
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
            Générateur <span className="text-green-400">NFC Connexion WiFi</span>
          </h1>
          <p className="text-zinc-400 mt-2">
            Créez un support NFC pour connecter les téléphones au WiFi en un tap !
          </p>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-6 md:p-8">
        <div className="grid md:grid-cols-2 gap-8">
          {/* Preview */}
          <div className="h-80 md:h-[450px] glass rounded-xl border border-zinc-800 canvas-container">
            <Model3DPreview />
          </div>

          {/* Controls */}
          <div className="space-y-5">
            {/* SSID */}
            <div>
              <label className="text-xs uppercase tracking-widest text-zinc-500 mb-2 block">
                Nom du réseau WiFi (SSID)
              </label>
              <input
                data-testid="nfc-wifi-ssid-input"
                type="text"
                placeholder="MonWiFi"
                value={ssid}
                onChange={(e) => setSsid(e.target.value)}
                className="w-full px-4 py-3 rounded-lg input-cyber"
              />
            </div>

            {/* Password */}
            <div>
              <label className="text-xs uppercase tracking-widest text-zinc-500 mb-2 block">
                Mot de passe WiFi
              </label>
              <div className="relative">
                <input
                  data-testid="nfc-wifi-password-input"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg input-cyber pr-20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 text-xs uppercase"
                >
                  {showPassword ? "Masquer" : "Afficher"}
                </button>
              </div>
            </div>

            {/* Security Type */}
            <div>
              <label className="text-xs uppercase tracking-widest text-zinc-500 mb-2 block">
                Type de sécurité
              </label>
              <div className="flex gap-2">
                {["WPA2", "WPA", "WEP", "nopass"].map((sec) => (
                  <button
                    key={sec}
                    data-testid={`nfc-wifi-security-${sec}`}
                    onClick={() => setSecurityType(sec)}
                    className={`flex-1 py-2 px-2 rounded-lg border text-xs uppercase tracking-wider transition-all ${
                      securityType === sec 
                        ? "border-green-500 bg-green-500/10 text-green-400" 
                        : "border-zinc-700 text-zinc-500 hover:border-zinc-600"
                    }`}
                  >
                    {sec === "nopass" ? "Ouvert" : sec}
                  </button>
                ))}
              </div>
            </div>

            {/* Shape Selection */}
            <div>
              <label className="text-xs uppercase tracking-widest text-zinc-500 mb-2 block">
                Forme
              </label>
              <div className="flex gap-3">
                {["card", "circle", "keychain"].map((s) => (
                  <button
                    key={s}
                    data-testid={`nfc-wifi-shape-${s}`}
                    onClick={() => setShape(s)}
                    className={`flex-1 py-2 px-3 rounded-lg border text-sm uppercase tracking-wider transition-all ${
                      shape === s 
                        ? "border-green-500 bg-green-500/10 text-green-400" 
                        : "border-zinc-700 text-zinc-500 hover:border-zinc-600"
                    }`}
                  >
                    {s === "card" ? "Carte" : s === "circle" ? "Rond" : "Porte-clés"}
                  </button>
                ))}
              </div>
            </div>

            {/* Dimensions */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs uppercase tracking-widest text-zinc-500 mb-2 block">
                  Largeur: {width}mm
                </label>
                <input
                  data-testid="nfc-wifi-width-slider"
                  type="range"
                  min="50"
                  max="120"
                  value={width}
                  onChange={(e) => setWidth(parseInt(e.target.value))}
                  className="w-full accent-green-500"
                />
              </div>
              <div>
                <label className="text-xs uppercase tracking-widest text-zinc-500 mb-2 block">
                  Hauteur: {height}mm
                </label>
                <input
                  data-testid="nfc-wifi-height-slider"
                  type="range"
                  min="30"
                  max="100"
                  value={height}
                  onChange={(e) => setHeight(parseInt(e.target.value))}
                  className="w-full accent-green-500"
                />
              </div>
            </div>

            {/* NFC Slot */}
            <div>
              <label className="text-xs uppercase tracking-widest text-zinc-500 mb-2 block">
                Diamètre emplacement NFC: {nfcSlotDiameter}mm
              </label>
              <input
                data-testid="nfc-wifi-slot-slider"
                type="range"
                min="20"
                max="35"
                value={nfcSlotDiameter}
                onChange={(e) => setNfcSlotDiameter(parseInt(e.target.value))}
                className="w-full accent-teal-500"
              />
            </div>

            {/* Generate Button */}
            <button
              data-testid="generate-nfc-wifi-button"
              onClick={handleGenerate}
              disabled={!ssid.trim() || generating}
              className="w-full py-4 rounded-lg bg-green-500 text-black font-bold uppercase tracking-wider hover:bg-green-400 transition-all text-lg flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {generating ? (
                <Loader2 className="w-6 h-6 animate-spin" />
              ) : (
                <Download className="w-6 h-6" />
              )}
              {generating ? "Génération..." : "Générer & Télécharger STL"}
            </button>

            {/* WiFi Config Info */}
            {ssid && (
              <div className="glass rounded-lg border border-green-500/30 p-4 mt-4">
                <h4 className="text-green-400 font-bold text-sm mb-2 flex items-center gap-2">
                  <Wifi className="w-4 h-4" />
                  Configuration NFC
                </h4>
                <p className="text-zinc-400 text-xs mb-2">
                  Programmez votre tag NFC avec cette chaîne WiFi :
                </p>
                <code className="text-green-300 text-xs bg-zinc-900 p-2 rounded block break-all">
                  {wifiConfigString}
                </code>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

// Alpine Grille Generator Page
const AlpineGrilleGenerator = () => {
  const navigate = useNavigate();
  const [model, setModel] = useState("A610");
  const [partType, setPartType] = useState("grille_arriere");
  const [width, setWidth] = useState(200);
  const [height, setHeight] = useState(80);
  const [depth, setDepth] = useState(5);
  const [meshSize, setMeshSize] = useState(8);
  const [borderThickness, setBorderThickness] = useState(3);
  const [generating, setGenerating] = useState(false);

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      const response = await axios.post(
        `${API}/generate/alpine-grille`,
        { 
          model,
          part_type: partType,
          width, 
          height, 
          depth,
          mesh_size: meshSize,
          border_thickness: borderThickness
        },
        { responseType: "blob" }
      );
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `alpine_${model}_${partType}.stl`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Generation error:", error);
    } finally {
      setGenerating(false);
    }
  };

  const modelInfo = {
    A310: { years: "1971-1984", desc: "Berlinette V6" },
    GTA: { years: "1985-1991", desc: "V6 Turbo" },
    A610: { years: "1991-1995", desc: "V6 Turbo 250ch" }
  };

  const partTypes = [
    { id: "grille_arriere", name: "Grille arrière entre feux" },
    { id: "grille_ventilation", name: "Grille ventilation" },
    { id: "cache_feux", name: "Cache feux" },
    { id: "enjoliveur", name: "Enjoliveur roue" }
  ];

  return (
    <div className="min-h-screen bg-void">
      {/* Header */}
      <header className="p-6 md:p-8 border-b border-zinc-800">
        <div className="max-w-4xl mx-auto">
          <button
            data-testid="back-from-alpine"
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-zinc-400 hover:text-cyan-400 transition-colors mb-6"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="text-sm uppercase tracking-wider">Retour</span>
          </button>
          
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
            Générateur <span className="text-blue-400">Pièces Alpine</span>
          </h1>
          <p className="text-zinc-400 mt-2">
            Créez des pièces personnalisées pour votre Renault Alpine A310, GTA ou A610
          </p>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-6 md:p-8">
        <div className="grid md:grid-cols-2 gap-8">
          {/* Preview */}
          <div className="h-80 md:h-[500px] glass rounded-xl border border-zinc-800 canvas-container">
            <Model3DPreview />
          </div>

          {/* Controls */}
          <div className="space-y-5">
            {/* Model Selection */}
            <div>
              <label className="text-xs uppercase tracking-widest text-zinc-500 mb-2 block">
                Modèle Alpine
              </label>
              <div className="flex gap-2">
                {["A310", "GTA", "A610"].map((m) => (
                  <button
                    key={m}
                    data-testid={`alpine-model-${m}`}
                    onClick={() => setModel(m)}
                    className={`flex-1 py-3 px-3 rounded-lg border text-sm font-bold uppercase tracking-wider transition-all ${
                      model === m 
                        ? "border-blue-500 bg-blue-500/10 text-blue-400" 
                        : "border-zinc-700 text-zinc-500 hover:border-zinc-600"
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
              <p className="text-zinc-600 text-xs mt-2">
                {modelInfo[model].desc} ({modelInfo[model].years})
              </p>
            </div>

            {/* Part Type Selection */}
            <div>
              <label className="text-xs uppercase tracking-widest text-zinc-500 mb-2 block">
                Type de pièce
              </label>
              <div className="grid grid-cols-2 gap-2">
                {partTypes.map((pt) => (
                  <button
                    key={pt.id}
                    data-testid={`alpine-part-${pt.id}`}
                    onClick={() => setPartType(pt.id)}
                    className={`py-2 px-3 rounded-lg border text-xs uppercase tracking-wider transition-all text-left ${
                      partType === pt.id 
                        ? "border-blue-500 bg-blue-500/10 text-blue-400" 
                        : "border-zinc-700 text-zinc-500 hover:border-zinc-600"
                    }`}
                  >
                    {pt.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Dimensions */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs uppercase tracking-widest text-zinc-500 mb-2 block">
                  Largeur: {width}mm
                </label>
                <input
                  data-testid="alpine-width-slider"
                  type="range"
                  min="100"
                  max="400"
                  value={width}
                  onChange={(e) => setWidth(parseInt(e.target.value))}
                  className="w-full accent-blue-500"
                />
              </div>
              <div>
                <label className="text-xs uppercase tracking-widest text-zinc-500 mb-2 block">
                  Hauteur: {height}mm
                </label>
                <input
                  data-testid="alpine-height-slider"
                  type="range"
                  min="30"
                  max="200"
                  value={height}
                  onChange={(e) => setHeight(parseInt(e.target.value))}
                  className="w-full accent-blue-500"
                />
              </div>
            </div>

            {/* Depth & Mesh */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs uppercase tracking-widest text-zinc-500 mb-2 block">
                  Épaisseur: {depth}mm
                </label>
                <input
                  data-testid="alpine-depth-slider"
                  type="range"
                  min="2"
                  max="15"
                  value={depth}
                  onChange={(e) => setDepth(parseInt(e.target.value))}
                  className="w-full accent-purple-500"
                />
              </div>
              <div>
                <label className="text-xs uppercase tracking-widest text-zinc-500 mb-2 block">
                  Taille mailles: {meshSize}mm
                </label>
                <input
                  data-testid="alpine-mesh-slider"
                  type="range"
                  min="3"
                  max="20"
                  value={meshSize}
                  onChange={(e) => setMeshSize(parseInt(e.target.value))}
                  className="w-full accent-cyan-500"
                />
              </div>
            </div>

            {/* Border Thickness */}
            <div>
              <label className="text-xs uppercase tracking-widest text-zinc-500 mb-2 block">
                Épaisseur bordure: {borderThickness}mm
              </label>
              <input
                data-testid="alpine-border-slider"
                type="range"
                min="2"
                max="10"
                value={borderThickness}
                onChange={(e) => setBorderThickness(parseInt(e.target.value))}
                className="w-full accent-pink-500"
              />
            </div>

            {/* Generate Button */}
            <button
              data-testid="generate-alpine-button"
              onClick={handleGenerate}
              disabled={generating}
              className="w-full py-4 rounded-lg bg-blue-500 text-white font-bold uppercase tracking-wider hover:bg-blue-400 transition-all text-lg flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {generating ? (
                <Loader2 className="w-6 h-6 animate-spin" />
              ) : (
                <Download className="w-6 h-6" />
              )}
              {generating ? "Génération..." : "Générer & Télécharger STL"}
            </button>

            {/* Info Box */}
            <div className="glass rounded-lg border border-blue-500/30 p-4 mt-4">
              <h4 className="text-blue-400 font-bold text-sm mb-2 flex items-center gap-2">
                <Car className="w-4 h-4" />
                Info Impression
              </h4>
              <p className="text-zinc-400 text-xs">
                Recommandations pour pièces auto :<br/>
                • Filament PETG ou ABS pour résistance thermique<br/>
                • Remplissage 40-60% pour solidité<br/>
                • Orientation d'impression horizontale
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

// Dev Tools Page
const DevToolsPage = () => {
  const navigate = useNavigate();
  const [placeId, setPlaceId] = useState("");
  const [copied, setCopied] = useState(false);
  
  const googleReviewUrl = placeId 
    ? `https://search.google.com/local/writereview?placeid=${placeId}`
    : "";

  const handleCopy = () => {
    if (googleReviewUrl) {
      navigator.clipboard.writeText(googleReviewUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const devLinks = [
    {
      id: "unitlink",
      name: "Unit.link",
      description: "Création de liens NFC et modules Google",
      url: "https://unit.link/signup",
      icon: Link,
      color: "purple"
    },
    {
      id: "github",
      name: "GitHub",
      description: "Hébergement de code et modules",
      url: "https://github.com/signup",
      icon: Github,
      color: "zinc"
    },
    {
      id: "enbizcard",
      name: "EnBizCard",
      description: "Générateur de cartes de visite digitales",
      url: "https://enbizcard.vishnuraghav.com/",
      icon: CreditCard,
      color: "cyan"
    },
    {
      id: "placeid",
      name: "Place ID Finder",
      description: "Trouver le Place ID Google d'une entreprise",
      url: "https://developers.google.com/maps/documentation/javascript/examples/places-placeid-finder",
      icon: MapPin,
      color: "red"
    }
  ];

  const emailServices = [
    {
      id: "protonmail",
      name: "ProtonMail",
      description: "Email sécurisé et rapide",
      url: "https://account.proton.me/signup",
      time: "~2 min"
    },
    {
      id: "gmail",
      name: "Gmail",
      description: "Google Mail",
      url: "https://accounts.google.com/signup",
      time: "~3 min"
    },
    {
      id: "tutanota",
      name: "Tutanota",
      description: "Email chiffré allemand",
      url: "https://app.tuta.com/signup",
      time: "~2 min"
    },
    {
      id: "yahoo",
      name: "Yahoo Mail",
      description: "Email classique",
      url: "https://login.yahoo.com/account/create",
      time: "~2 min"
    },
    {
      id: "zoho",
      name: "Zoho Mail",
      description: "Email professionnel gratuit",
      url: "https://www.zoho.com/mail/signup.html",
      time: "~3 min"
    }
  ];

  const colorClasses = {
    purple: "border-purple-500/50 hover:border-purple-500 hover:bg-purple-500/10",
    zinc: "border-zinc-600 hover:border-zinc-500 hover:bg-zinc-800",
    cyan: "border-cyan-500/50 hover:border-cyan-500 hover:bg-cyan-500/10",
    red: "border-red-500/50 hover:border-red-500 hover:bg-red-500/10",
  };

  return (
    <div className="min-h-screen bg-void">
      {/* Header */}
      <header className="p-6 md:p-8 border-b border-zinc-800">
        <div className="max-w-4xl mx-auto">
          <button
            data-testid="back-from-devtools"
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-zinc-400 hover:text-cyan-400 transition-colors mb-6"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="text-sm uppercase tracking-wider">Retour</span>
          </button>
          
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
            <span className="text-orange-400">Outils Dev</span> & Liens Utiles
          </h1>
          <p className="text-zinc-400 mt-2">
            Accès rapide aux services pour la création de produits NFC
          </p>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-6 md:p-8 space-y-10">
        
        {/* Quick Links Section */}
        <section>
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <Link className="w-5 h-5 text-orange-400" />
            Liens Rapides
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {devLinks.map((link) => {
              const Icon = link.icon;
              return (
                <a
                  key={link.id}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid={`devlink-${link.id}`}
                  className={`glass rounded-xl border p-5 transition-all group ${colorClasses[link.color]}`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <Icon className="w-6 h-6 text-zinc-400 group-hover:text-white transition-colors" />
                      <div>
                        <h3 className="font-bold text-white">{link.name}</h3>
                        <p className="text-zinc-500 text-sm">{link.description}</p>
                      </div>
                    </div>
                    <ExternalLink className="w-4 h-4 text-zinc-600 group-hover:text-zinc-400" />
                  </div>
                </a>
              );
            })}
          </div>
        </section>

        {/* Google Review Link Generator */}
        <section>
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <Star className="w-5 h-5 text-yellow-400" />
            Générateur Lien Avis Google
          </h2>
          <div className="glass rounded-xl border border-yellow-500/30 p-6">
            <p className="text-zinc-400 text-sm mb-4">
              1. Trouvez votre Place ID avec le lien ci-dessus<br/>
              2. Collez-le ici pour générer le lien d'avis
            </p>
            
            <div className="space-y-4">
              <div>
                <label className="text-xs uppercase tracking-widest text-zinc-500 mb-2 block">
                  Place ID de l'entreprise
                </label>
                <input
                  data-testid="placeid-input"
                  type="text"
                  placeholder="ChIJ..."
                  value={placeId}
                  onChange={(e) => setPlaceId(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg input-cyber"
                />
              </div>

              {googleReviewUrl && (
                <div className="space-y-2">
                  <label className="text-xs uppercase tracking-widest text-zinc-500 block">
                    Lien généré
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      readOnly
                      value={googleReviewUrl}
                      className="flex-1 px-4 py-3 rounded-lg bg-zinc-900 border border-zinc-700 text-yellow-400 font-mono text-sm"
                    />
                    <button
                      data-testid="copy-review-link"
                      onClick={handleCopy}
                      className={`px-4 py-3 rounded-lg border font-bold uppercase text-sm transition-all ${
                        copied 
                          ? "bg-green-500 border-green-500 text-black" 
                          : "border-yellow-500 text-yellow-400 hover:bg-yellow-500 hover:text-black"
                      }`}
                    >
                      {copied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
                    </button>
                  </div>
                  <a
                    href={googleReviewUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-yellow-400 hover:text-yellow-300 text-sm mt-2"
                  >
                    <ExternalLink className="w-4 h-4" />
                    Tester le lien
                  </a>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Email Services Section */}
        <section>
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <Mail className="w-5 h-5 text-green-400" />
            Création Email Rapide
          </h2>
          <p className="text-zinc-500 text-sm mb-4">
            Services rapides pour créer une boîte mail (évite Microsoft qui est lent)
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {emailServices.map((service) => (
              <a
                key={service.id}
                href={service.url}
                target="_blank"
                rel="noopener noreferrer"
                data-testid={`email-${service.id}`}
                className="glass rounded-lg border border-zinc-800 p-4 hover:border-green-500/50 hover:bg-green-500/5 transition-all group"
              >
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-bold text-white">{service.name}</h3>
                  <span className="text-xs text-green-400 bg-green-500/10 px-2 py-1 rounded">
                    {service.time}
                  </span>
                </div>
                <p className="text-zinc-500 text-xs">{service.description}</p>
              </a>
            ))}
          </div>
        </section>

        {/* Pro Tips */}
        <section className="glass rounded-xl border border-orange-500/30 p-6">
          <h3 className="text-orange-400 font-bold mb-3 flex items-center gap-2">
            <Terminal className="w-5 h-5" />
            Workflow Recommandé
          </h3>
          <ol className="text-zinc-400 text-sm space-y-2 list-decimal list-inside">
            <li>Créer un compte <strong className="text-white">Unit.link</strong> pour gérer vos tags NFC</li>
            <li>Trouver le <strong className="text-white">Place ID</strong> de l'entreprise cliente</li>
            <li>Générer le lien d'avis Google avec l'outil ci-dessus</li>
            <li>Programmer le tag NFC avec ce lien</li>
            <li>Imprimer le support avec votre Bambu Lab</li>
            <li>Créer une carte de visite digitale avec <strong className="text-white">EnBizCard</strong> si besoin</li>
          </ol>
        </section>

      </main>
    </div>
  );
};

// Main App
function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<ThemeSelector />} />
          <Route path="/catalog" element={<CatalogPage />} />
          <Route path="/generator/qrcode" element={<QRCodeGenerator />} />
          <Route path="/generator/keychain" element={<KeychainGenerator />} />
          <Route path="/generator/nfc-google" element={<NFCGoogleGenerator />} />
          <Route path="/generator/nfc-wifi" element={<NFCWifiGenerator />} />
          <Route path="/generator/alpine-grille" element={<AlpineGrilleGenerator />} />
          <Route path="/tools/dev" element={<DevToolsPage />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;
