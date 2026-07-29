import { useState, useEffect } from 'react';

export function useFavorites() {
  const [favorites, setFavorites] = useState(() => {
    try {
      const saved = localStorage.getItem('flamer_chef_favorites');
      return saved ? JSON.parse(saved) : [];
    } catch (_err) {
      return [];
    }

  });

  useEffect(() => {
    localStorage.setItem('flamer_chef_favorites', JSON.stringify(favorites));
  }, [favorites]);

  const toggleFavorite = (recipeId) => {
    setFavorites(prev => 
      prev.includes(recipeId) 
        ? prev.filter(id => id !== recipeId)
        : [...prev, recipeId]
    );
  };

  const isFavorite = (recipeId) => favorites.includes(recipeId);

  return { favorites, toggleFavorite, isFavorite };
}
