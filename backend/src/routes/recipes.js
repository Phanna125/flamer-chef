import { Router } from 'express';
import prisma from '../prisma.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';

const router = Router();

/**
 * Transform a Prisma recipe (with relations) into the shape the frontend expects.
 */
function mapRecipe(row) {
  const ingredients = (row.ingredients || [])
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((i) => ({
      name: i.name,
      amount: i.amount,
      essential: i.essential,
    }));

  const steps = (row.steps || [])
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((s) => ({
      instruction: s.instruction,
      timer: s.timer,
      tip: s.tip,
    }));

  return {
    id: row.id,
    name: {
      en: row.nameEn || '',
      km: row.nameKm || '',
    },
    image: row.image || '',
    category: row.category || '',
    difficulty: row.difficulty || 'easy',
    prepTime: row.prepTime ?? 0,
    cookTime: row.cookTime ?? 0,
    servings: row.servings ?? 1,
    rating: Number(row.rating ?? 0),
    dietary: row.dietary || [],
    ingredients,
    steps,
  };
}

const RECIPE_INCLUDE = {
  ingredients: { orderBy: { sortOrder: 'asc' } },
  steps: { orderBy: { sortOrder: 'asc' } },
};

function parseIntSafe(val, fallback = 0) {
  const n = parseInt(val, 10);
  return Number.isNaN(n) ? fallback : n;
}

function parseFloatSafe(val, fallback = 0) {
  const n = parseFloat(val);
  return Number.isNaN(n) ? fallback : n;
}

// GET /api/recipes — public
router.get('/', async (_req, res, next) => {
  try {
    const rows = await prisma.recipe.findMany({
      include: RECIPE_INCLUDE,
      orderBy: { createdAt: 'asc' },
    });

    res.json(rows.map(mapRecipe));
  } catch (error) {
    next(error);
  }
});

// GET /api/recipes/:id — public
router.get('/:id', async (req, res, next) => {
  try {
    const row = await prisma.recipe.findUnique({
      where: { id: req.params.id },
      include: RECIPE_INCLUDE,
    });

    if (!row) {
      return res.status(404).json({ error: 'Recipe not found.' });
    }

    res.json(mapRecipe(row));
  } catch (error) {
    next(error);
  }
});

// POST /api/recipes — admin only (create or upsert)
router.post('/', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const targetId = req.body.recipeId || req.body.recipe?.id;
    const recipe = req.body.recipe;

    if (!targetId || !recipe) {
      return res.status(400).json({ error: 'Missing recipe data or recipe ID.' });
    }

    const nameEn = recipe.name_en || recipe.nameEn || '';
    const nameKm = recipe.name_km || recipe.nameKm || null;
    const image = recipe.image || '';
    const category = recipe.category || 'General';
    const difficulty = recipe.difficulty || 'easy';
    const prepTime = parseIntSafe(recipe.prep_time ?? recipe.prepTime, 0);
    const cookTime = parseIntSafe(recipe.cook_time ?? recipe.cookTime, 0);
    const servings = Math.max(1, parseIntSafe(recipe.servings, 1));
    const rating = parseFloatSafe(recipe.rating, 0);
    const dietary = Array.isArray(recipe.dietary) ? recipe.dietary : [];

    const ingredients = req.body.ingredients || [];
    const steps = req.body.steps || [];

    // Use a transaction: upsert recipe, replace ingredients + steps
    await prisma.$transaction(async (tx) => {
      await tx.recipe.upsert({
        where: { id: targetId },
        create: {
          id: targetId,
          nameEn,
          nameKm,
          image,
          category,
          difficulty,
          prepTime,
          cookTime,
          servings,
          rating,
          dietary,
        },
        update: {
          nameEn,
          nameKm,
          image,
          category,
          difficulty,
          prepTime,
          cookTime,
          servings,
          rating,
          dietary,
        },
      });

      // Delete old ingredients and steps, then re-insert
      await tx.recipeIngredient.deleteMany({ where: { recipeId: targetId } });
      await tx.recipeStep.deleteMany({ where: { recipeId: targetId } });

      if (ingredients && ingredients.length > 0) {
        await tx.recipeIngredient.createMany({
          data: ingredients.map((ing, index) => ({
            recipeId: targetId,
            name: ing.name,
            amount: ing.amount || null,
            essential: Boolean(ing.essential),
            sortOrder: parseIntSafe(ing.sort_order ?? ing.sortOrder, index),
          })),
        });
      }

      if (steps && steps.length > 0) {
        await tx.recipeStep.createMany({
          data: steps.map((step, index) => ({
            recipeId: targetId,
            instruction: step.instruction,
            timer: step.timer ? parseIntSafe(step.timer, 0) : null,
            tip: step.tip || null,
            sortOrder: parseIntSafe(step.sort_order ?? step.sortOrder, index),
          })),
        });
      }
    });

    // Return the saved recipe
    const saved = await prisma.recipe.findUnique({
      where: { id: targetId },
      include: RECIPE_INCLUDE,
    });

    res.json(mapRecipe(saved));
  } catch (error) {
    next(error);
  }
});

// DELETE /api/recipes/:id — admin only
router.delete('/:id', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const { id } = req.params;

    const existing = await prisma.recipe.findUnique({ where: { id } });

    if (!existing) {
      return res.status(404).json({ error: 'Recipe not found.' });
    }

    // Cascade delete handles ingredients and steps
    await prisma.recipe.delete({ where: { id } });

    res.json({ success: true });
  } catch (error) {
    next(error);
  }
});

export default router;

