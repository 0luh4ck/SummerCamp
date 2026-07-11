// prisma/seed.ts
// Exécuté via : npm run prisma:seed
// Crée le compte Superuser par défaut avec mot de passe HASHÉ (jamais en clair)
// et force le changement de mot de passe à la première connexion.

import { PrismaClient, Categorie } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  // --- Compte Superuser par défaut ---
  const defaultUsername = "moktar.sensei";
  const defaultPassword = "12345678"; // mot de passe de démo, changé obligatoirement à la 1ère connexion
  const passwordHash = await bcrypt.hash(defaultPassword, 12);

  await prisma.user.upsert({
    where: { username: defaultUsername },
    update: {},
    create: {
      username: defaultUsername,
      passwordHash,
      role: "SUPERUSER",
      mustChangePassword: true,
    },
  });

  // --- Thématiques et catégories autorisées ---
  const themes: { nom: string; categories: Categorie[] }[] = [
    { nom: "Robotique", categories: ["JUNIORS", "KIDS1", "KIDS2"] },
    { nom: "Culture Numerique (CN)", categories: ["JUNIORS"] },
    { nom: "Codelab", categories: ["JUNIORS"] },
    { nom: "BD", categories: ["KIDS2"] },
    { nom: "Webtoon", categories: ["KIDS1"] },
  ];

  for (const theme of themes) {
    await prisma.theme.upsert({
      where: { nom: theme.nom },
      update: { categories: theme.categories },
      create: theme,
    });
  }

  console.log("Seed terminé : Superuser par défaut + thématiques créées.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
