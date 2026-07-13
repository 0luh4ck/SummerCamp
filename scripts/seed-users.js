const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

const usersToCreate = [
  { username: "martinio.superviseur", role: "SUPERVISEUR" },
  { username: "samuel.superviseur", role: "SUPERVISEUR" },
  { username: "asher.sensei", role: "SENSEI" },
  { username: "sylvio.sensei", role: "SENSEI" },
  { username: "esther.sensei", role: "SENSEI" },
  { username: "ismael.sensei", role: "SENSEI" },
  { username: "promis.sensei", role: "SENSEI" },
  { username: "joack.sensei", role: "SENSEI" },
  { username: "hilary.sensei", role: "SENSEI" },
  { username: "hakim.sensei", role: "SENSEI" },
  { username: "chris-mael.sensei", role: "SENSEI" },
  { username: "ashraf.sensei", role: "SENSEI" },
  { username: "ange-marie.sensei", role: "SENSEI" },
];

async function main() {
  console.log("Recherche du Superuser pour les rattacher...");
  let superuser = await prisma.user.findFirst({
    where: { role: "SUPERUSER" }
  });

  // If no superuser exists, we use a placeholder or create one.
  // But the prod DB has the 'superuser' account, so it should exist.
  if (!superuser) {
    console.log("Aucun superuser trouvé. Création d'un temporaire...");
    const hash = await bcrypt.hash("12345678", 12);
    superuser = await prisma.user.create({
      data: {
        username: "system.superuser",
        passwordHash: hash,
        role: "SUPERUSER",
        mustChangePassword: false,
      }
    });
  }

  const passwordHash = await bcrypt.hash("12345678", 12);
  console.log("Hash généré. Création des utilisateurs...");

  for (const u of usersToCreate) {
    const existing = await prisma.user.findUnique({ where: { username: u.username } });
    if (!existing) {
      await prisma.user.create({
        data: {
          username: u.username,
          passwordHash: passwordHash,
          role: u.role,
          mustChangePassword: true, // as in API
          createdById: superuser.id,
        }
      });
      console.log(`Créé: ${u.username}`);
    } else {
      console.log(`Existe déjà: ${u.username}`);
    }
  }

  console.log("Terminé.");
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
