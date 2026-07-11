# SummerCamp — Architecture technique du système de gestion de présence

## Contexte

Application web de gestion de la présence des enfants pour le camp de formation **SummerCamp** (Bénin), adossée à une base de données relationnelle, déployée sur **Vercel**.

Design : moderne, épuré, palette **Blanc / Bleu / Noir**, avec bascule native **Mode Clair / Mode Sombre**.

## Décisions de cadrage (version révisée)

Par rapport au cahier des charges initial, les arbitrages suivants ont été actés :

| Sujet | Décision initiale | Décision retenue |
|---|---|---|
| Anti-doublon | Blocage strict | **Avertissement + confirmation** (l'utilisateur peut passer outre) |
| Clôture de journée | Cron Job automatique à 17h15 | **Clôture manuelle** déclenchée par un Superviseur ou le Superuser |
| Fuseau horaire | Non précisé | **Africa/Porto-Novo (WAT, UTC+1, pas d'heure d'été)** |
| Mot de passe par défaut | En clair dans le cahier des charges | **Hashé (bcrypt/argon2)** en base + changement obligatoire à la 1ère connexion |
| Comparaison des thématiques | "Liste exacte" | **Ensemble trié (set)**, insensible à l'ordre de sélection |
| Export CSV | Non précisé | **UTF-8 avec BOM** (compatibilité Excel / accents français) |
| Journal d'audit | Absent | **Ajouté** (traçabilité des actions de présence) |
| Liste des enfants | Non précisée | **Pagination + recherche** ajoutées |

## Contenu du zip

```
summercamp-architecture.zip
├── summercamp-docs/                       → documentation (ce dossier)
│   ├── README.md
│   ├── cahier-des-charges-revise.md
│   └── architecture/
│       ├── 01-stack.md
│       ├── 02-schema-prisma.md
│       ├── 03-anti-doublon.md
│       ├── 04-cloture-journee.md
│       ├── 05-export-csv.md
│       ├── 06-auth-securite.md
│       └── 07-fonctionnalites-additionnelles.md
└── summercamp-app/                        → projet Next.js fonctionnel (code complet)
    ├── package.json, tsconfig.json, next.config.js, tailwind.config.ts, vercel.json, .env.example
    ├── middleware.ts                      → protection des routes + redirection changement mdp
    ├── prisma/schema.prisma, prisma/seed.ts
    ├── lib/                                → prisma, auth, timezone, duplicate-check, audit, csv
    ├── components/ThemeToggle.tsx
    └── app/
        ├── (auth)/login, (auth)/change-password
        ├── (dashboard)/ (accueil, enfants, présence, clôture, exports)
        └── api/ (auth, children, attendance, export, dashboard)
```

## Comment utiliser ce livrable

1. Lire la documentation dans `summercamp-docs/` (ordre recommandé : `01` → `07`) pour comprendre les choix d'architecture.
2. Copier `summercamp-app/` dans un nouveau dépôt, exécuter `npm install`, configurer `.env` à partir de `.env.example`.
3. `npx prisma migrate dev` puis `npm run prisma:seed` pour créer le compte Superuser par défaut et les thématiques.
4. `npm run dev` pour lancer le projet en local, puis déployer sur Vercel.

Le code est un **squelette fonctionnel complet** couvrant toutes les briques du cahier des charges (auth, anti-doublon, présence, clôture manuelle, exports CSV, audit, pagination). Certains écrans (ex. sélection de thématique) utilisent des champs simplifiés en attendant que l'équipe branche une route `GET /api/themes` pour un vrai sélecteur — voir `07-fonctionnalites-additionnelles.md`.
