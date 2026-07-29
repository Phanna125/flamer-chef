import { Router } from 'express';
import prisma from '../prisma.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

// GET /api/favorites — user favorites list
router.get('/', authenticate, async (req, res, next) => {
  try {
    const favorites = await prisma.userFavorite.findMany({
      where: { userId: req.user.userId },
      select: { recipeId: true, createdAt: true },
      orderBy: { createdAt: 'desc' },
    });

    res.json(favorites.map((f) => f.recipeId));
  } catch (error) {
    next(error);
  }
});

// POST /api/favorites/:recipeId — add to user favorites
router.post('/:recipeId', authenticate, async (req, res, next) => {
  try {
    const { recipeId } = req.params;

    const favorite = await prisma.userFavorite.upsert({
      where: {
        userId_recipeId: {
          userId: req.user.userId,
          recipeId,
        },
      },
      create: {
        userId: req.user.userId,
        recipeId,
      },
      update: {},
    });

    res.status(201).json(favorite);
  } catch (error) {
    next(error);
  }
});

// DELETE /api/favorites/:recipeId — remove from user favorites
router.delete('/:recipeId', authenticate, async (req, res, next) => {
  try {
    const { recipeId } = req.params;

    await prisma.userFavorite.deleteMany({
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
