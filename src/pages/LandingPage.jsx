import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChefHat, Search, Play, ArrowRight, Sparkles, Clock, CheckCircle2, SlidersHorizontal, BookOpen, ShieldCheck, Tv, Zap, Smile, Heart, Star } from 'lucide-react';
import { motion } from 'framer-motion';
import InteractiveScrollGuide from '../components/InteractiveScrollGuide';
import './LandingPage.css';

export default function LandingPage() {
  const [ingredientsInPot, setIngredientsInPot] = useState([]);
  const [isCooking, setIsCooking] = useState(false);
  const [recipeMatched, setRecipeMatched] = useState(false);

  const availableIngredients = [
    { id: 'beef', emoji: '🥩', label: 'Beef' },
    { id: 'broccoli', emoji: '🥦', label: 'Broccoli' },
    { id: 'garlic', emoji: '🧄', label: 'Garlic' }
  ];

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
    } catch (e) {}
  };

  const playDing = () => {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, ctx.currentTime); // A5
      osc.frequency.exponentialRampToValueAtTime(1760, ctx.currentTime + 0.1); // A6
      gain.gain.setValueAtTime(0.5, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.3);
    } catch (e) {}
  };

  const handleAddIngredient = (id) => {
    if (!ingredientsInPot.includes(id)) {
      playPop();
      const newIngredients = [...ingredientsInPot, id];
      setIngredientsInPot(newIngredients);
      
      if (newIngredients.length === 3) {
        setIsCooking(true);
        setTimeout(() => {
          setIsCooking(false);
          setRecipeMatched(true);
          playDing();
        }, 1500);
      }
    }
  };

  const resetMagicPot = () => {
    setIngredientsInPot([]);
    setRecipeMatched(false);
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15 }
    }
  };

  const itemVariants = {
    hidden: { y: 30, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { duration: 0.6, ease: "easeOut" }
    }
  };

  const cartoonSpring = {
    whileHover: { scale: 1.06, rotate: [-2, 2, -2, 0], y: -6 },
    whileTap: { scale: 0.94 },
    transition: { type: "spring", stiffness: 400, damping: 15 }
  };

  const pillSpring = {
    whileHover: { scale: 1.15, rotate: [-3, 3, -3, 0], y: -4 },
    whileTap: { scale: 0.9 },
    transition: { type: "spring", stiffness: 500, damping: 14 }
  };

  return (
    <div className="landing-container toon-world">
      {/* Background Cartoon Clouds, Sparkles & Food */}
      <div className="toon-cloud cloud-1">☁️</div>
      <div className="toon-cloud cloud-2">☁️</div>
      <div className="toon-star star-1">⭐</div>
      <div className="toon-star star-2">✨</div>
      <div className="toon-food food-1">🍕</div>
      <div className="toon-food food-2">🍩</div>
      <div className="toon-food food-3">🥑</div>
      <div className="toon-food food-4">🌮</div>
      <div className="toon-food food-5">🍣</div>
      <div className="toon-food food-6">🍳</div>

      {/* Cartoon Show Header / Hero Section */}
      <section className="landing-hero toon-hero">
        <motion.div 
          className="hero-blur-circle top-left toon-glow-1"
          animate={{ scale: [1, 1.25, 1], opacity: [0.5, 0.75, 0.5] }}
          transition={{ repeat: Infinity, duration: 6, ease: "easeInOut" }}
        />
        <motion.div 
          className="hero-blur-circle bottom-right toon-glow-2"
          animate={{ scale: [1, 1.3, 1], opacity: [0.5, 0.8, 0.5] }}
          transition={{ repeat: Infinity, duration: 8, ease: "easeInOut", delay: 1 }}
        />
        
        <div className="container hero-grid">
          <motion.div 
            className="landing-hero-content"
            initial="hidden"
            animate="visible"
            variants={containerVariants}
          >
            <motion.div 
              variants={itemVariants} 
              className="hero-badge toon-badge"
              whileHover={{ scale: 1.1, rotate: [-2, 2, -2, 0] }}
            >
              <Tv size={18} className="badge-icon toon-yellow" /> WELCOME TO THE COOKING SHOW! 📺
            </motion.div>

            <motion.h1 variants={itemVariants} className="landing-title toon-title">
              Cook Yummy Meals <br />
              <span className="text-gradient toon-gradient">In Your Kitchen Cartoon World! 🍔</span>
            </motion.h1>

            <motion.p variants={itemVariants} className="landing-subtitle toon-subtitle">
              Step into the fun, animated world of Flamer & Chef! Discover secret recipes, match ingredients from your fridge, and cook step-by-step with your 3D mascot friend, Chef Burger! 😋
            </motion.p>

            <motion.div variants={itemVariants} className="landing-actions">
              <motion.div {...cartoonSpring}>
                <Link to="/home" className="btn-primary-large toon-btn-primary" onClick={playPop}>
                  Start The Show! 🍿 <ArrowRight size={20} />
                </Link>
              </motion.div>
              <motion.div {...cartoonSpring}>
                <Link to="/search" className="btn-secondary-large toon-btn-secondary" onClick={playPop}>
                  <Search size={20} /> Search Recipes 🔍
                </Link>
              </motion.div>
            </motion.div>
          </motion.div>

          <motion.div 
            className="hero-lottie-wrapper toon-card-wrapper"
            style={{ position: 'relative' }}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.3 }}
          >
            <div className="magic-pot-container toon-box">
              <div className="toon-pop-tag top-right">SHOWTIME! 🌟</div>
              
              {!recipeMatched ? (
                <div className="magic-pot-interactive">
                  <h3 className="magic-pot-title">Toss ingredients in!</h3>
                  
                  <div className="ingredients-toss-area">
                    {availableIngredients.map(ing => (
                      <motion.button
                        key={ing.id}
                        className={`ingredient-toss-btn toon-pill ${ingredientsInPot.includes(ing.id) ? 'in-pot' : ''}`}
                        onClick={() => handleAddIngredient(ing.id)}
                        whileHover={!ingredientsInPot.includes(ing.id) ? { scale: 1.1, rotate: 5 } : {}}
                        whileTap={!ingredientsInPot.includes(ing.id) ? { scale: 0.9 } : {}}
                        disabled={ingredientsInPot.includes(ing.id)}
                      >
                        {ing.emoji} {ing.label}
                      </motion.button>
                    ))}
                  </div>

                  <motion.div 
                    className="the-pot"
                    animate={isCooking ? { 
                      rotate: [-10, 10, -10, 10, -5, 5, 0],
                      scale: [1, 1.1, 1.1, 1.1, 1]
                    } : {
                      y: [0, -10, 0]
                    }}
                    transition={isCooking ? { duration: 0.5, repeat: 3 } : { repeat: Infinity, duration: 3, ease: "easeInOut" }}
                  >
                    🍲
                    {ingredientsInPot.length > 0 && !isCooking && (
                      <div className="pot-count">{ingredientsInPot.length}/3</div>
                    )}
                    {isCooking && <div className="pot-fire">🔥</div>}
                  </motion.div>
                </div>
              ) : (
                <motion.div 
                  className="magic-pot-result"
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 300, damping: 20 }}
                >
                  <span className="badge-match toon-badge-match">100% MATCH! 🎉</span>
                  <h3 className="result-title">Beef & Broccoli Stir Fry</h3>
                  <div className="result-emojis">🥩 + 🥦 + 🧄 = 🤤</div>
                  <motion.button 
                    className="btn-primary toon-btn-primary cook-another-btn"
                    onClick={() => {
                      playPop();
                      resetMagicPot();
                    }}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    Cook Another! 🔄
                  </motion.button>
                </motion.div>
              )}
            </div>
          </motion.div>
        </div>

        {/* Playful 3D Interactive Scroll Guide Mascots */}
        <InteractiveScrollGuide targetSelector=".features-scroll-wrapper" position="left" />
        <InteractiveScrollGuide targetSelector=".features-scroll-wrapper" position="right" />
      </section>

      {/* Cartoon Episodes Feature Section */}
      <section className="features-scroll-wrapper toon-episodes">
        <div className="container">
          <motion.div 
            className="scroll-section-header text-center"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6 }}
          >
            <div className="section-eyebrow toon-eyebrow">🍿 TODAY'S EPISODES</div>
            <div className="toon-heading-wrapper">
              <span className="heading-sparkle left">✨</span>
              <h2 className="section-heading toon-heading">Explore Cartoon Show Features!</h2>
              <span className="heading-sparkle right">✨</span>
            </div>
          </motion.div>

          {/* Episode 01: The Fridge Match */}
          <motion.div 
            className="feature-split-row toon-row"
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.8 }}
          >
            <div className="feature-split-text">
              <div className="ep-title-wrapper">
                <motion.div 
                  className="feature-number-badge toon-badge-yellow comic-ep-badge"
                  whileHover={{ scale: 1.1, rotate: 5 }}
                >
                  EP 01
                </motion.div>
                <h3 className="feature-split-title toon-row-title comic-title">
                  Episode 1: The Secret Fridge Matcher 🧊✨
                </h3>
              </div>
              <p className="feature-split-desc">
                Got leftover pork, eggs, or chili in your fridge? Our cartoon magic engine matches what you have into delicious recipes instantly! No food waste, all fun!
              </p>
              
              <div className="feature-detail-list comic-list">
                <div className="detail-item">
                  <span className="lightning-icon">⚡</span>
                  <span><strong>Zero Waste Magic:</strong> Turn fridge leftovers into yummy feasts!</span>
                </div>
                <div className="detail-item">
                  <span className="lightning-icon">⚡</span>
                  <span><strong>Multi-Ingredient Search:</strong> Toss in anything you find in the kitchen!</span>
                </div>
                <div className="detail-item">
                  <span className="lightning-icon">⚡</span>
                  <span><strong>95% Match Score:</strong> Shows exact match power!</span>
                </div>
              </div>

              <div className="comic-pill-container mt-6">
                <div className="comic-ingredient-pills">
                  <span className="comic-pill">🥩 Pork</span>
                  <span className="comic-pill">🥦 Veggies</span>
                  <span className="comic-pill">🥚 Eggs</span>
                  <span className="comic-pill">🌶️ Chili</span>
                </div>
                <span className="comic-pill match-pill">95% MATCH! 🔥</span>
              </div>
            </div>

            <motion.div 
              className="feature-split-visual"
              whileHover={{ scale: 1.02 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              <div className="comic-card-wrapper floating-bobbing-slow">
                <div className="comic-hat-icon">👨‍🍳</div>
                <div className="comic-badges-stack">
                  <div className="comic-badge pink">MAGIC MATCH! ✨</div>
                  <div className="comic-badge yellow">95% MATCH SCORE! 🔥</div>
                </div>
                
                <div className="comic-search-box">
                  <div className="search-left">
                    <Search size={24} className="comic-search-icon" />
                    <span className="placeholder-text">Pork, Garlic, Soy Sauce...</span>
                  </div>
                  <div className="comic-clear-btn">✖</div>
                </div>

                <div className="comic-result-card">
                  <div className="comic-result-thumb" style={{backgroundImage: 'url("https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=300")'}}></div>
                  <div className="comic-result-info">
                    <h4>Stir-fried Pork with Garlic</h4>
                    <p>4 Ingredients matched + 15 mins prep</p>
                  </div>
                </div>

                {/* Decorative floating elements */}
                <div className="comic-sparkle s1">✨</div>
                <div className="comic-sparkle s2">✦</div>
                <div className="comic-sparkle s3">⭐</div>
              </div>
            </motion.div>
          </motion.div>

          {/* Episode 02: Hands-Free Timer Showdown */}
          <motion.div 
            className="feature-split-row reverse toon-row"
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.8 }}
          >
            <div className="feature-split-text">
              <motion.div 
                className="feature-number-badge toon-badge-orange"
                whileHover={{ scale: 1.2, rotate: 360 }}
                transition={{ type: "spring", stiffness: 200 }}
              >
                EP 02
              </motion.div>
              <h3 className="feature-split-title toon-row-title">Episode 2: Hands-Free Cooking Showdown! ⏱️</h3>
              <p className="feature-split-desc">
                Step into the spotlight! Cook hands-free with high-contrast text visible across the kitchen counter, live step countdown timers, and cheerful alert sounds!
              </p>

              <div className="feature-detail-list toon-list">
                <div className="detail-item">
                  <Clock size={20} className="toon-orange-icon" />
                  <span><strong>Live Step Timers:</strong> Automatic countdowns with cheerful alerts!</span>
                </div>
                <div className="detail-item">
                  <SlidersHorizontal size={20} className="toon-orange-icon" />
                  <span><strong>Step Progress Tracker:</strong> Check off steps as you master the recipe!</span>
                </div>
                <div className="detail-item">
                  <Smile size={20} className="toon-orange-icon" />
                  <span><strong>Distraction-Free Mode:</strong> Big, easy text for hands-free kitchen fun!</span>
                </div>
              </div>

              <div className="action-button-group mt-6">
                <motion.div {...cartoonSpring}>
                  <Link to="/home" className="btn-primary toon-btn-primary" onClick={playPop}>Try Cooking Mode! 🍳</Link>
                </motion.div>
              </div>
            </div>

            <motion.div 
              className="feature-split-visual"
              whileHover={{ scale: 1.03, rotate: -2 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              <div className="visual-card-wrapper toon-box bg-orange-soft floating-bobbing">
                <div className="toon-pop-tag top-right">COUNTDOWN! ⏰</div>
                <div className="mock-timer-card toon-inner-box">
                  <span className="timer-badge toon-timer-badge"><Clock size={16} /> STEP 2 OF 4 — 50% DONE!</span>
                  <h3>Simmer the lemongrass sauce</h3>
                  <div className="timer-display toon-timer-num">05:00</div>
                  <div className="step-progress-bar toon-progress">
                    <div className="step-progress-fill toon-fill" style={{width: '50%'}}></div>
                  </div>
                  <motion.button {...cartoonSpring} className="btn-primary toon-btn-primary mt-4" style={{padding: '10px 20px', fontSize: '0.9rem'}}>
                    Pause Timer ⏱️
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </motion.div>

          {/* Episode 03: The Recipe Feast */}
          <motion.div 
            className="feature-split-row toon-row"
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.8 }}
          >
            <div className="feature-split-text">
              <motion.div 
                className="feature-number-badge toon-badge-red"
                whileHover={{ scale: 1.2, rotate: 360 }}
                transition={{ type: "spring", stiffness: 200 }}
              >
                EP 03
              </motion.div>
              <h3 className="feature-split-title toon-row-title">Episode 3: The Ultimate Recipe Feast! 🍲</h3>
              <p className="feature-split-desc">
                Discover authentic Cambodian heritage dishes (Fish Amok, Nom Banh Chok, Lok Lak) and modern fusion treats! Complete with ratings, prep times, and full admin powers.
              </p>

              <div className="feature-detail-list toon-list">
                <div className="detail-item">
                  <BookOpen size={20} className="toon-red-icon" />
                  <span><strong>Heritage Collections:</strong> Authentic Khmer recipes loved for generations!</span>
                </div>
                <div className="detail-item">
                  <ShieldCheck size={20} className="toon-red-icon" />
                  <span><strong>Admin Superpowers:</strong> Add, edit, or customize any dish in the database!</span>
                </div>
              </div>

              <div className="feature-stats-row mt-6">
                <motion.div {...cartoonSpring} className="stat-box toon-stat">
                  <span className="stat-val toon-stat-num">100+</span>
                  <span className="stat-lbl">Recipes 📚</span>
                </motion.div>
                <motion.div {...cartoonSpring} className="stat-box toon-stat">
                  <span className="stat-val toon-stat-num">4.9 ★</span>
                  <span className="stat-lbl">Rating ⭐</span>
                </motion.div>
                <motion.div {...cartoonSpring} className="stat-box toon-stat">
                  <span className="stat-val toon-stat-num">15m</span>
                  <span className="stat-lbl">Fast Prep ⚡️</span>
                </motion.div>
              </div>
            </div>

            <motion.div 
              className="feature-split-visual"
              whileHover={{ scale: 1.03, rotate: 2 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              <div className="visual-card-wrapper toon-box bg-red-soft floating-bobbing-slow">
                <div className="toon-pop-tag top-left">YUMMY! 😋</div>
                <div className="mock-recipe-stack">
                  <motion.div {...cartoonSpring} className="stack-card toon-inner-box">
                    <span className="tag-yellow toon-tag-yellow">Cambodian Heritage</span>
                    <h4>Khmer Fish Amok (អាមុកត្រី)</h4>
                    <p className="stack-card-meta">⭐️ 4.9 • 35 mins • Easy</p>
                  </motion.div>
                  <motion.div {...cartoonSpring} className="stack-card toon-inner-box">
                    <span className="tag-dark toon-tag-dark">Breakfast Special</span>
                    <h4>Nom Banh Chok (នំបញ្ចុក)</h4>
                    <p className="stack-card-meta">⭐️ 4.8 • 20 mins • Medium</p>
                  </motion.div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Cartoon Show Finale / CTA Section */}
      <section className="landing-cta toon-cta">
        <motion.div 
          className="container cta-content toon-cta-box"
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.8 }}
        >
          <div className="toon-pop-tag top-center">GRAND FINALE! 🎉</div>
          <h2>Ready to Star in Your Own Cooking Show? 🌟</h2>
          <p>Join Flamer & Chef today and cook delicious, fun meals every single day!</p>
          <motion.div {...cartoonSpring}>
            <Link to="/home" className="btn-primary-large toon-btn-primary mt-4" onClick={playPop}>
              Enter The Kitchen! 🍿
            </Link>
          </motion.div>
        </motion.div>
      </section>
    </div>
  );
}
