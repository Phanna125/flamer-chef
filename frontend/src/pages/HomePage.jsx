import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import {
  Search,
  Hash,
  Star,
  Clock,
  ChefHat,
  Heart,
  Dices,
  Camera,
  Upload,
  LoaderCircle,
} from 'lucide-react';
import { useRecipes } from '../hooks/useRecipes';
import { useFavorites } from '../hooks/useFavorites';
import './HomePage.css';

const LazyIngredientScanner = lazy(() => import('../components/IngredientScanner'));

const SUGGESTED_INGREDIENTS = ['សាច់ជ្រូក', 'សាច់មាន់', 'ទឹកដោះគោ', 'ស៊ុត', 'បន្លែផ្សេងៗ', 'ត្រី'];

export default function HomePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [inputValue, setInputValue] = useState('');
  const [scannerExpanded, setScannerExpanded] = useState(() => searchParams.get('scan') === '1');
  const [pendingScanAction, setPendingScanAction] = useState(null);
  const [isCardDragging, setIsCardDragging] = useState(false);

  const quickFileInputRef = useRef(null);
  const scannerSectionRef = useRef(null);

  const { recipes } = useRecipes();
  const { isFavorite, toggleFavorite } = useFavorites();
  const navigate = useNavigate();

  const scrollToScanner = useCallback(() => {
    requestAnimationFrame(() => {
      scannerSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }, []);

  useEffect(() => {
    if (searchParams.get('scan') === '1') {
      scrollToScanner();
      const nextParams = new URLSearchParams(searchParams);
      nextParams.delete('scan');
      setSearchParams(nextParams, { replace: true });
    }
  }, [searchParams, setSearchParams, scrollToScanner]);

  const playPop = () => {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(440, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.05);
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.1);
    } catch (_err) {
      // AudioContext unavailable
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (inputValue.trim()) {
      navigate(`/search?q=${encodeURIComponent(inputValue.trim())}`);
    }
  };

  const addSuggested = (ing) => {
    setInputValue(prev => prev ? `${prev}, ${ing}` : ing);
  };

  const handleOpenScanner = (action = { type: 'open' }) => {
    setPendingScanAction(action);
    setScannerExpanded(true);
    scrollToScanner();
  };

  const handleQuickFileChange = (event) => {
    const file = event.target.files?.[0];
    if (file) {
      handleOpenScanner({ type: 'file', file });
    }
    event.target.value = '';
  };

  const handleCompactDrop = (event) => {
    event.preventDefault();
    setIsCardDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      handleOpenScanner({ type: 'file', file });
    }
  };

  const handleSurpriseMe = () => {
    if (recipes.length === 0) return;
    const randomRecipe = recipes[Math.floor(Math.random() * recipes.length)];
    const audio = new Audio('data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=');
    audio.play().catch(() => {});
    navigate(`/recipe/${randomRecipe.id}`);
  };

  const navigateToCategory = (categoryEn) => {
    navigate(`/search?category=${encodeURIComponent(categoryEn)}`);
  };

  const featuredRecipes = recipes.slice(0, 4);

  return (
    <div className="home-container">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-background"></div>
        <div className="hero-content text-center">
          <h1 className="hero-title">តើក្នុងទូរទឹកកកអ្នកមានអ្វីខ្លះ?</h1>
          <p className="hero-subtitle">ស្វែងរកមុខម្ហូបថ្មីៗជារៀងរាល់ថ្ងៃជាមួយគ្រឿងផ្សំដែលអ្នកមានស្រាប់ ឬថតរូបជាមួយ Fridge Eye។</p>

          <form onSubmit={handleSearch} className="search-bar-pill">
            <Hash className="search-icon-left" size={20} />
            <input
              type="text"
              placeholder="ត្រី, គ្រឿងផ្សំ, បន្លែ..."
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
            />
            <button
              type="button"
              className="search-scan-btn"
              onClick={() => handleOpenScanner({ type: 'open' })}
              title="បើក Fridge Eye"
              aria-label="បើក Fridge Eye"
            >
              <Camera size={18} />
            </button>
            <button type="submit" className="search-btn-yellow">
              <Search size={16} /> ស្វែងរក
            </button>
          </form>

          <div className="suggested-tags-wrapper">
            <span>បញ្ចូលជាមួយ: </span>
            {SUGGESTED_INGREDIENTS.map(ing => (
              <button
                key={ing}
                type="button"
                className="suggested-tag-dark"
                onClick={() => addSuggested(ing)}
              >
                {ing}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Inline AI Ingredient Scanner (Code-split & ONNX loaded only on interaction) */}
      <section id="ai-scanner" ref={scannerSectionRef} className="container home-scanner-section">
        <input
          ref={quickFileInputRef}
          type="file"
          accept="image/*"
          className="home-hidden-input"
          onChange={handleQuickFileChange}
        />

        {!scannerExpanded ? (
          <div
            className={`home-scanner-compact glass-panel ${isCardDragging ? 'dragging' : ''}`}
            onDragOver={(e) => {
              e.preventDefault();
              setIsCardDragging(true);
            }}
            onDragLeave={() => setIsCardDragging(false)}
            onDrop={handleCompactDrop}
          >
            <div className="home-scanner-compact-copy">
              <h2>Fridge Eye</h2>
              <p>
                ថត ឬជ្រើសរូបភាពគ្រឿងផ្សំ ដើម្បីស្វែងរកមុខម្ហូបភ្លាមៗ
              </p>
            </div>

            <div className="home-scanner-compact-actions">
              <button
                type="button"
                className="btn-primary"
                onClick={() => quickFileInputRef.current?.click()}
              >
                <Upload size={18} />
                បង្ហោះរូបភាព
              </button>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => handleOpenScanner({ type: 'camera' })}
              >
                <Camera size={18} />
                បើកកាមេរ៉ា
              </button>
            </div>
          </div>
        ) : (
          <Suspense
            fallback={
              <div className="home-scanner-loading glass-panel">
                <LoaderCircle size={24} className="home-spin" />
                <span>កំពុងបើក Fridge Eye...</span>
              </div>
            }
          >
            <LazyIngredientScanner
              recipes={recipes}
              onCollapse={() => setScannerExpanded(false)}
              onDetectedQueryChange={(query) => {
                if (query) {
                  setInputValue(query);
                }
              }}
              initialAction={pendingScanAction}
              onInitialActionHandled={() => setPendingScanAction(null)}
            />
          </Suspense>
        )}
      </section>

      <section className="container promo-banners">
        <div
          className="promo-card promo-bg-ingredients promo-card-clickable"
          onClick={() => navigate('/search')}
        >
          <div className="promo-overlay"></div>
          <div className="promo-content">
            <span className="promo-tag">Explore All</span>
            <h2>រុករកមុខម្ហូបខ្មែរទាំងអស់</h2>
            <p>ស្វែងរកតាមកម្រិតងាយស្រួល ពេលវេលាចម្អិន និងប្រភេទម្ហូបជាច្រើន។</p>
            <Link
              to="/search"
              className="promo-action-btn"
              onClick={(e) => e.stopPropagation()}
              title="រុករកមុខម្ហូប"
            >
              <Search size={22} color="#000" />
            </Link>
          </div>
        </div>

        <div className="promo-card promo-bg-dish">
          <div className="promo-overlay"></div>
          <div className="promo-content">
            <span className="promo-tag">Surprise Me!</span>
            <h2>មិនដឹងញ៉ាំអីទេ?</h2>
            <p>ចុចប៊ូតុងខាងក្រោមដើម្បីទទួលបានមុខម្ហូបដោយចៃដន្យ!</p>
            <button className="promo-action-btn" onClick={handleSurpriseMe} title="អារម្មណ៍ល្អ">
              <Dices size={24} color="#000" />
            </button>
          </div>
        </div>
      </section>

      <section className="container categories-section">
        <h2 className="section-title text-center">ជ្រើសរើសតាមប្រភេទ</h2>
        <div className="categories-grid">
          <div className="category-item" onClick={() => navigateToCategory('Breakfast', 'អាហារពេលព្រឹក')}>
            <div className="category-icon bg-orange-light">🍳</div>
            <span className="category-name">អាហារពេលព្រឹក</span>
          </div>
          <div className="category-item" onClick={() => navigateToCategory('Soup & Stew', 'ស៊ុប')}>
            <div className="category-icon bg-blue-light">🍲</div>
            <span className="category-name">ស៊ុប</span>
          </div>
          <div className="category-item" onClick={() => navigateToCategory('Rice', 'បាយ')}>
            <div className="category-icon bg-yellow-light">🍚</div>
            <span className="category-name">បាយ</span>
          </div>
          <div className="category-item" onClick={() => navigateToCategory('Healthy', 'សុខភាព')}>
            <div className="category-icon bg-green-light">🥗</div>
            <span className="category-name">សុខភាព</span>
          </div>
          <div className="category-item" onClick={() => navigateToCategory('Snack', 'អាហារសម្រន់')}>
            <div className="category-icon bg-red-light">🍡</div>
            <span className="category-name">អាហារសម្រន់</span>
          </div>
        </div>
      </section>

      <section className="container featured-section">
        <div className="section-header-flex">
          <div>
            <h2 className="section-title">មុខម្ហូបពិសេសប្រចាំថ្ងៃ</h2>
            <p className="section-subtitle">មុខម្ហូបពេញនិយមនិងមានរស់ជាតិឆ្ងាញ់ប្រចាំថ្ងៃនេះ</p>
          </div>
          <Link to="/search" className="view-all-link">មើលទាំងអស់បន្ត →</Link>
        </div>

        <div className="recipes-grid">
          {featuredRecipes.map(recipe => (
            <div key={recipe.id} className="recipe-card-modern" onClick={() => navigate(`/recipe/${recipe.id}`)}>
              <div className="recipe-card-image" style={{ backgroundImage: `url("${encodeURI(recipe.image)}")` }}>
                <button
                  className="heart-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleFavorite(recipe.id);
                    playPop();
                  }}
                  style={{
                    background: isFavorite(recipe.id) ? 'var(--cartoon-primary)' : 'var(--cartoon-card-bg)',
                    color: isFavorite(recipe.id) ? '#fff' : 'var(--cartoon-secondary)',
                  }}
                >
                  <Heart size={16} fill={isFavorite(recipe.id) ? '#fff' : 'none'} />
                </button>
                <div className="card-tags">
                  <span className="tag-yellow">ថ្មីៗ</span>
                  <span className="tag-dark">{recipe.category}</span>
                </div>
              </div>
              <div className="recipe-card-content">
                <div className="stars">
                  {[...Array(5)].map((_, i) => <Star key={i} size={12} className="star-icon text-primary" fill={i < Math.floor(recipe.rating) ? "currentColor" : "none"} />)}
                  <span className="rating-text">{recipe.rating}</span>
                </div>
                <h3 className="recipe-title">{recipe.name.km} ({recipe.name.en})</h3>

                <div className="recipe-footer-meta">
                  <span className="meta-text"><Clock size={16} /> {recipe.cookTime} នាទី</span>
                  <span className="meta-text"><ChefHat size={16} /> {recipe.difficulty === 'easy' ? 'ងាយស្រួល' : recipe.difficulty === 'medium' ? 'មធ្យម' : 'ពិបាក'}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
