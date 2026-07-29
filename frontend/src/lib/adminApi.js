import { api } from './api';

function slugifyRecipeId(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-');
}

function parseInteger(value, fallback = 0) {
  const parsedValue = Number.parseInt(value, 10);
  return Number.isFinite(parsedValue) ? parsedValue : fallback;
}

function parseRating(value) {
  const parsedValue = Number.parseFloat(value);
  if (!Number.isFinite(parsedValue)) {
    return 0;
  }

  return Math.min(5, Math.max(0, Number(parsedValue.toFixed(1))));
}

function normalizeArray(values) {
  return values.filter(Boolean).map((value) => value.trim()).filter(Boolean);
}

function mapRecipeFormToPayload(recipeForm) {
  const recipeId = recipeForm.id?.trim() || slugifyRecipeId(recipeForm.nameEn);

  if (!recipeId) {
    throw new Error('Recipe ID is required. Add an English name or custom ID.');
  }

  if (!recipeForm.nameEn?.trim()) {
    throw new Error('English recipe name is required.');
  }

  if (!recipeForm.image?.trim()) {
    throw new Error('Recipe image is required.');
  }

  const ingredients = recipeForm.ingredients
    .map((ingredient, index) => ({
      recipe_id: recipeId,
      name: (ingredient.name || '').trim(),
      amount: (ingredient.amount || '').trim(),
      essential: Boolean(ingredient.essential),
      sort_order: index,
    }))
    .filter((ingredient) => ingredient.name);

  const steps = recipeForm.steps
    .map((step, index) => ({
      recipe_id: recipeId,
      instruction: (step.instruction || '').trim(),
      timer: step.timer ? parseInteger(step.timer, null) : null,
      tip: (step.tip || '').trim() || null,
      audio_url: (step.audioUrl || '').trim() || null,
      sort_order: index,
    }))
    .filter((step) => step.instruction);

  if (ingredients.length === 0) {
    throw new Error('Add at least one ingredient.');
  }

  if (steps.length === 0) {
    throw new Error('Add at least one cooking step.');
  }

  return {
    recipeId,
    recipe: {
      id: recipeId,
      name_en: recipeForm.nameEn.trim(),
      name_km: recipeForm.nameKm.trim() || null,
      image: recipeForm.image.trim(),
      category: recipeForm.category.trim() || 'General',
      difficulty: recipeForm.difficulty,
      prep_time: parseInteger(recipeForm.prepTime, 0),
      cook_time: parseInteger(recipeForm.cookTime, 0),
      servings: Math.max(1, parseInteger(recipeForm.servings, 1)),
      rating: parseRating(recipeForm.rating),
      dietary: normalizeArray(
        recipeForm.dietary
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean),
      ),
    },
    ingredients,
    steps,
  };
}

export function recipeToFormValues(recipe) {
  return {
    id: recipe.id,
    nameEn: recipe.name.en,
    nameKm: recipe.name.km || '',
    image: recipe.image,
    category: recipe.category,
    difficulty: recipe.difficulty,
    prepTime: String(recipe.prepTime ?? 0),
    cookTime: String(recipe.cookTime ?? 0),
    servings: String(recipe.servings ?? 1),
    rating: String(recipe.rating ?? 0),
    dietary: Array.isArray(recipe.dietary) ? recipe.dietary.join(', ') : '',
    ingredients: recipe.ingredients.length > 0
      ? recipe.ingredients.map((ingredient) => ({
          name: ingredient.name || '',
          amount: ingredient.amount || '',
          essential: Boolean(ingredient.essential),
        }))
      : [{ name: '', amount: '', essential: true }],
    steps: recipe.steps.length > 0
      ? recipe.steps.map((step) => ({
          instruction: step.instruction || '',
          timer: step.timer ? String(step.timer) : '',
          tip: step.tip || '',
          audioUrl: step.audioUrl || step.audio_url || '',
        }))
      : [{ instruction: '', timer: '', tip: '', audioUrl: '' }],
  };
}

export function createEmptyRecipeForm() {
  return {
    id: '',
    nameEn: '',
    nameKm: '',
    image: '',
    category: '',
    difficulty: 'easy',
    prepTime: '10',
    cookTime: '20',
    servings: '2',
    rating: '4.5',
    dietary: '',
    ingredients: [{ name: '', amount: '', essential: true }],
    steps: [{ instruction: '', timer: '', tip: '', audioUrl: '' }],
  };
}

export async function fetchAdminMembership(userId) {
  if (!userId) {
    return null;
  }

  try {
    const user = await api.get('/api/auth/me');
    if (user && user.role === 'admin') {
      return { user_id: user.id, email: user.email, role: user.role, created_at: user.createdAt };
    }
    return null;
  } catch {
    return null;
  }
}

export async function saveRecipeToSupabase(recipeForm) {
  const payload = mapRecipeFormToPayload(recipeForm);
  const savedRecipe = await api.post('/api/recipes', payload);
  return savedRecipe;
}

export async function deleteRecipeFromSupabase(recipeId) {
  await api.delete(`/api/recipes/${recipeId}`);
}

export async function uploadRecipeImage(file, recipeId) {
  if (!file) {
    throw new Error('Choose an image file first.');
  }

  const result = await api.upload('/api/upload/image', file, { recipeId: recipeId || '' });

  return {
    filePath: result.filePath,
    publicUrl: result.publicUrl,
  };
}

export async function uploadRecipeAudio(file, recipeId) {
  if (!file) {
    throw new Error('Choose an audio file or record voice first.');
  }

  const result = await api.upload('/api/upload/audio', file, { recipeId: recipeId || '' });

  return {
    filePath: result.filePath,
    publicUrl: result.publicUrl,
  };
}
