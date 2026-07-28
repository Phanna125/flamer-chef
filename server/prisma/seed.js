import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { recipes } from '../../src/data/recipes.js';

const prisma = new PrismaClient();

const ADMIN_EMAIL = 'tat38254@gmail.com';
const ADMIN_PASSWORD = 'admin123';

async function main() {
  console.log('🌱 Seeding database...\n');

  // 1. Create admin user
  const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 12);

  const admin = await prisma.user.upsert({
    where: { email: ADMIN_EMAIL },
    update: { role: 'admin', password: hashedPassword },
    create: {
      email: ADMIN_EMAIL,
      password: hashedPassword,
      role: 'admin',
    },
  });

  console.log(`✅ Admin user: ${admin.email} (role: ${admin.role})`);
  console.log(`   Default password: ${ADMIN_PASSWORD}`);
  console.log('   ⚠️  Change this password after first login!\n');

  // 2. Seed recipes
  let created = 0;
  let skipped = 0;

  for (const recipe of recipes) {
    const existing = await prisma.recipe.findUnique({ where: { id: recipe.id } });

    if (existing) {
      skipped++;
      continue;
    }

    await prisma.recipe.create({
      data: {
        id: recipe.id,
        nameEn: recipe.name.en,
        nameKm: recipe.name.km || null,
        image: recipe.image,
        category: recipe.category,
        difficulty: recipe.difficulty,
        prepTime: recipe.prepTime ?? 0,
        cookTime: recipe.cookTime ?? 0,
        servings: recipe.servings ?? 1,
        rating: recipe.rating ?? 0,
        dietary: recipe.dietary || [],
        ingredients: {
          create: (recipe.ingredients || []).map((ing, index) => ({
            name: ing.name,
            amount: ing.amount || null,
            essential: Boolean(ing.essential),
            sortOrder: index,
          })),
        },
        steps: {
          create: (recipe.steps || []).map((step, index) => ({
            instruction: step.instruction,
            timer: step.timer || null,
            tip: step.tip || null,
            sortOrder: index,
          })),
        },
      },
    });

    created++;
  }

  console.log(`✅ Recipes: ${created} created, ${skipped} skipped (already exist)`);
  console.log(`   Total in source: ${recipes.length}\n`);
  console.log('🎉 Seeding complete!');
}

main()
  .catch((error) => {
    console.error('❌ Seed failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
