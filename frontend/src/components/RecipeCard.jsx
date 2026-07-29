import { Link } from 'react-router-dom';
import { Clock, Users, Heart } from 'lucide-react';
import { useFavorites } from '../hooks/useFavorites';
import './RecipeCard.css';

const RecipeCard = ({ recipe, matchPercentage }) => {
  const imageUrl = `url("${encodeURI(recipe.image)}")`;
  const { isFavorite, toggleFavorite } = useFavorites();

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

  return (
    <div className="recipe-card-wrapper" style={{ position: 'relative' }}>
      <Link to={`/recipe/${recipe.id}`} className="recipe-card glass-panel">
        <div className="card-image-wrap">
          <div className="card-image" style={{ backgroundImage: imageUrl }} />
          <div className="badge-match">
            {matchPercentage}% Match
          </div>
          <div className={`badge-difficulty difficulty-${recipe.difficulty}`}>
            {recipe.difficulty.charAt(0).toUpperCase() + recipe.difficulty.slice(1)}
          </div>
        </div>
        
        <div className="card-content">
          <div className="recipe-title-group">
            <h3 className="recipe-title-en">{recipe.name.en}</h3>
            <span className="recipe-title-km">{recipe.name.km}</span>
          </div>
          
          <div className="recipe-meta">
            <span className="meta-item text-primary" title="Rating">
              ⭐ {recipe.rating}
            </span>
            <span className="meta-item">
              <Clock size={16} /> {recipe.cookTime + recipe.prepTime}m
            </span>
            <span className="meta-item">
              <Users size={16} /> {recipe.servings}
            </span>
          </div>
        </div>
      </Link>
      
      <button 
        className="heart-btn" 
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          toggleFavorite(recipe.id);
          playPop();
        }}
        style={{
          position: 'absolute',
          top: '16px',
          right: '16px',
          zIndex: 2,
          background: isFavorite(recipe.id) ? 'var(--cartoon-primary)' : 'var(--cartoon-card-bg)',
          color: isFavorite(recipe.id) ? '#fff' : 'var(--cartoon-secondary)',
          border: '3px solid var(--cartoon-border)',
          borderRadius: '50%',
          width: '40px',
          height: '40px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          boxShadow: '2px 2px 0px var(--cartoon-border)',
        }}
      >
        <Heart size={16} fill={isFavorite(recipe.id) ? '#fff' : 'none'} />
      </button>
    </div>
  );
};


export default RecipeCard;
