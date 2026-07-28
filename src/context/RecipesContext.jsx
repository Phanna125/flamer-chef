import { useCallback, useEffect, useMemo, useState } from 'react';
import { recipes as localRecipes } from '../data/recipes';
import { api } from '../lib/api';
import { RecipesContext } from './recipes-context';

export function RecipesProvider({ children }) {
  const [recipes, setRecipes] = useState(localRecipes);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [source, setSource] = useState('checking');

  const refreshRecipes = useCallback(async () => {
    setLoading(true);

    try {
      const remoteRecipes = await api.get('/api/recipes');

      if (remoteRecipes.length > 0) {
        setRecipes(remoteRecipes);
        setSource('server');
        setError(null);
        return remoteRecipes;
      }

      setRecipes(localRecipes);
      setSource('local');
      setError(null);
      return localRecipes;
    } catch (loadError) {
      setRecipes(localRecipes);
      setSource('local');
      setError(loadError instanceof Error ? new Error('Oops! The chef dropped the ingredients (Server Error). Using backup pantry instead!') : new Error('Oops! The chef dropped the ingredients (Server Error). Using backup pantry instead!'));
      return localRecipes;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function loadRecipes() {
      const nextRecipes = await refreshRecipes();

      if (cancelled) {
        return;
      }

      setRecipes(nextRecipes);
    }

    loadRecipes();

    return () => {
      cancelled = true;
    };
  }, [refreshRecipes]);

  const value = useMemo(() => ({
    recipes,
    loading,
    error,
    source,
    isRemote: source === 'server',
    refreshRecipes,
  }), [recipes, loading, error, source, refreshRecipes]);

  return (
    <RecipesContext.Provider value={value}>
      {children}
    </RecipesContext.Provider>
  );
}
