# Code Layout

## Core Files
- `src/index.js` - Main entry point and game initialization
- `package.json` - Project dependencies and build scripts
- `webpack.config.js` - Build configuration with custom asset plugins
- `.eslintrc.js` - ESLint configuration following Standard style

## Main Directories
- `src/class/` - Core game classes (50+ files)
  - `GameScene.js` - Main gameplay scene 
  - `Battle.js` - Turn-based combat system
  - `Player.js`/`Friend.js` - Character movement and AI
  - `Menu*.js` files - UI menu systems
  - Scene management (`BootScene.js`, `TitleScene.js`, `UIScene.js`)
- `src/data/` - Static game data (battlers, weapons, config)
- `src/event/` - Story events and narrative sequences
- `src/map/` - Tilemap definitions and map logic
- `src/locales/` - Multi-language translation files
- `src/util/` - Utility functions and helpers
- `public/` - Static assets (images, audio, maps)
- `sample_save_data/` - Test save files for debugging
- `nw/` - Desktop build configuration