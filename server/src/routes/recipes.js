import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticate, requireAdmin } from '../middleware/auth.js';

const router = Router();
const prisma = new PrismaClient();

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
    const { recipeId, recipe, ingredients, steps } = req.body;

    if (!recipeId || !recipe) {
      return res.status(400).json({ error: 'Missing recipe data.' });
    }

    // Use a transaction: upsert recipe, replace ingredients + steps
    await prisma.$transaction(async (tx) => {
      await tx.recipe.upsert({
        where: { id: recipeId },
        create: {
          id: recipeId,
          nameEn: recipe.name_en,
          nameKm: recipe.name_km || null,
          image: recipe.image,
          category: recipe.category || 'General',
          difficulty: recipe.difficulty || 'easy',
          prepTime: recipe.prep_time ?? 0,
          cookTime: recipe.cook_time ?? 0,
          servings: recipe.servings ?? 1,
          rating: recipe.rating ?? 0,
          dietary: recipe.dietary || [],
        },
        update: {
          nameEn: recipe.name_en,
          nameKm: recipe.name_km || null,
          image: recipe.image,
          category: recipe.category || 'General',
          difficulty: recipe.difficulty || 'easy',
          prepTime: recipe.prep_time ?? 0,
          cookTime: recipe.cook_time ?? 0,
          servings: recipe.servings ?? 1,
          rating: recipe.rating ?? 0,
          dietary: recipe.dietary || [],
        },
      });

      // Delete old ingredients and steps, then re-insert
      await tx.recipeIngredient.deleteMany({ where: { recipeId } });
      await tx.recipeStep.deleteMany({ where: { recipeId } });

      if (ingredients && ingredients.length > 0) {
        await tx.recipeIngredient.createMany({
          data: ingredients.map((ing, index) => ({
            recipeId,
            name: ing.name,
            amount: ing.amount || null,
            essential: Boolean(ing.essential),
            sortOrder: ing.sort_order ?? index,
          })),
        });
      }

      if (steps && steps.length > 0) {
        await tx.recipeStep.createMany({
          data: steps.map((step, index) => ({
            recipeId,
            instruction: step.instruction,
            timer: step.timer || null,
            tip: step.tip || null,
            sortOrder: step.sort_order ?? index,
          })),
        });
      }
    });

    // Return the saved recipe
    const saved = await prisma.recipe.findUnique({
      where: { id: recipeId },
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
