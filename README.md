# Nuxt RPG

A pixel-art dungeon crawler that runs in the browser. Go down the dungeon one level at a time, fight monsters and a boss, level up and pick perks, then go back to camp to rest, train and shop before the next run.

**[▶ Play the live demo](https://dimadidyk0.github.io/nuxt-rpg/)**

![Fighting a skeleton in the dungeon](docs/screenshots/dungeon.png)

## Features

- **Dungeon runs.** Every dungeon level spawns a monster. Enemies, damage and rewards grow with depth, and from a certain depth on the **Dark Knight** boss can show up.
- **Enemy abilities.** Each monster has its own trick: the Skeleton breaks your active gear, the Shadow blocks your potions for a few turns and the Demon shatters items in your inventory. The boss uses all three.
- **Loot and risk.** Defeated monsters drop gold, XP and items. You can search the body for more, but it may be trapped.
- **Leveling and perks.** XP raises your level (+1 ATK, +1 DEF, +10 HP each). At levels 2–10 you choose one of two perks, such as double crit chance, stronger potions, more loot or automatic safe searching.
- **Camp.** Rest by the fire to heal. Spend gold on **training** for permanent ATK, DEF or max HP. Each training costs more than the last, so its price keeps pace with the gold you earn deeper down.
- **Shop.** Health potions and temporary boosts: a shield, a sword, a four-leaf clover for double gold and an immortality potion.
- **Permadeath.** If you die, the run resets. Progress within a run is saved in `localStorage`, so reloading the page doesn't lose it.

| Camp                                                          | Shop                               |
| ------------------------------------------------------------- | ---------------------------------- |
| ![Camp with the fire and training](docs/screenshots/camp.png) | ![Shop](docs/screenshots/shop.png) |

## Tech stack

- **[Nuxt 4](https://nuxt.com/)** and **Vue 3** (Composition API, `<script setup>`), **TypeScript**
- **[Pinia](https://pinia.vuejs.org/)** stores for the player, dungeon, enemy and activity log, persisted with `pinia-plugin-persistedstate`
- **@nuxt/image** with a small custom provider so images work on static hosting under a sub-path
- **Vitest** and **@nuxt/test-utils** for store and component tests
- **ESLint** and **Prettier**
- **GitHub Actions**: lint, test and static generation on every push, deployed to **GitHub Pages**

## Project structure

```
app/
├── components/    # UI split by feature: Camp, Dungeon, Monster, Shop, PerkChoice, ...
│                  # each feature keeps its logic in composables.ts and its values in constants.ts
├── constants/     # game balance: enemies, items, XP curve, perks, training costs
├── stores/        # Pinia stores: player, dungeon, enemy, activityLog
├── composables/   # shared composables (player death, activity logger)
└── pages/         # camp (index), dungeon, shop, win, lose
test/
├── nuxt/          # tests that run in the Nuxt environment
└── unit/
```

The game balance lives in [`app/constants`](app/constants). The rules live in the stores, so components only display state and call store actions.

## Getting started

```bash
npm install
npm run dev          # http://localhost:3000
```

| Command            | What it does                                                              |
| ------------------ | ------------------------------------------------------------------------- |
| `npm run dev`      | Dev server with hot reload (`-- --host` to open it on your local network) |
| `npm run generate` | Static build to `.output/public`                                          |
| `npm test`         | Run the tests                                                             |
| `npm run lint`     | ESLint                                                                    |
| `npm run format`   | Prettier                                                                  |

To build for a sub-path, as on GitHub Pages:

```bash
NUXT_APP_BASE_URL=/nuxt-rpg/ npm run generate
```
