import { Router } from 'express';
import prisma from '../prisma.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

// GET /api/progress — user cooking progress list
router.get('/', authenticate, async (req, res, next) => {
  try {
    const progressList = await prisma.cookingProgress.findMany({
      where: { userId: req.user.userId },
      orderBy: { lastCookedAt: 'desc' },
    });

    res.json(progressList);
  } catch (error) {
    next(error);
  }
});

// GET /api/progress/:recipeId — single recipe cooking progress
router.get('/:recipeId', authenticate, async (req, res, next) => {
  try {
    const { recipeId } = req.params;

    const progress = await prisma.cookingProgress.findUnique({
      where: {
        userId_recipeId: {
          userId: req.user.userId,
          recipeId,
        },
      },
    });

    if (!progress) {
      return res.json({ currentStep: 0, completed: false });
    }

    res.json(progress);
  } catch (error) {
    next(error);
  }
});

// POST /api/progress/:recipeId — update cooking progress
router.post('/:recipeId', authenticate, async (req, res, next) => {
  try {
    const { recipeId } = req.params;
    const { currentStep = 0, completed = false } = req.body;

    const stepInt = parseInt(currentStep, 10) || 0;
    const isCompleted = Boolean(completed);

    const progress = await prisma.cookingProgress.upsert({
      where: {
        userId_recipeId: {
          userId: req.user.userId,
          recipeId,
        },
      },
      create: {
        userId: req.user.userId,
        recipeId,
        currentStep: stepInt,
        completed: isCompleted,
        lastCookedAt: new Date(),
      },
      update: {
        currentStep: stepInt,
        completed: isCompleted,
        lastCookedAt: new Date(),
      },
    });

    res.json(progress);
  } catch (error) {
    next(error);
  }
});

// DELETE /api/progress/:recipeId — clear cooking progress
router.delete('/:recipeId', authenticate, async (req, res, next) => {
  try {
    const { recipeId } = req.params;

    await prisma.cookingProgress.deleteMany({
      where: {
        userId: req.user.userId,
        recipeId,
      },
    });

    res.json({ success: true });
  } catch (error) {
    next(error);
  }
});

export default router;
