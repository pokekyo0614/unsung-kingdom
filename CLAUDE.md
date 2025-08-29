# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Unsung Kingdom is a JavaScript RPG game built with Phaser.js framework. It features:
- Turn-based combat system
- Multi-language support (Japanese/English) 
- Map exploration with tiled environments
- Character progression and equipment system
- Save/load functionality with sample save data for testing
- Cross-platform builds (browser, desktop via NW.js, mobile)

## Development Commands

### Core Development
- `yarn run dev` - Start development server (localhost:8080) with hot reload
- `yarn run build` - Build production bundle
- `yarn run lint` - Run ESLint code quality checks

### Platform Builds  
- `yarn run nwbuild` - Build desktop applications (Linux, Windows, macOS)

### Debug Mode
- Press `M` key during gameplay (development mode only) to activate debug features
- Load sample save data from `/sample_save_data/*` directories for testing specific game states
- Debug mode does NOT work on the title screen

## Architecture

### Scene Management (Phaser.js)
The game uses a scene-based architecture:
- `BootScene` - Initial loading and asset preloading
- `TitleScene` - Main menu and game start
- `GameScene` - Core gameplay, map exploration, character movement  
- `UIScene` - Overlay UI elements, menus, dialogs

### Core Systems
- **Battle System**: Turn-based combat in `Battle.js` with `PlayerBattler`/`EnemyBattler`
- **Field System**: Map loading and tile-based exploration via `Field.js`
- **Character System**: Player movement and companion AI in `Player.js`/`Friend.js`
- **Storage**: Save data management through `AppStorage.js` and `SaveDataManager.js`
- **Audio**: BGM and sound effect control via `AudioController.js`
- **Localization**: Multi-language text system in `/src/locales/`

### Data Architecture
- `/src/data/` - Core game data (config, assets, battlers, weapons, abilities)
- `/src/event/` - Story events and narrative sequences 
- `/src/map/` - Tilemap definitions and map-specific logic
- `/src/locales/` - Translation files organized by language and chapter

### Asset Pipeline
- Webpack automatically processes and bundles assets from `/public/img/`, `/public/audio/`, `/public/map/`
- Custom plugins handle tileset extrusion and asset manifest generation
- Phaser asset loader configuration in `/src/assets.json`

## Key Components

### Game Classes (`/src/class/`)
- `GameScene.js` - Main gameplay scene with player/companion management
- `Battle.js` - Turn-based combat system with enemy AI 
- `Field.js` - Tilemap loading, NPC spawning, collision detection
- `Menu.js`, `MenuMap.js`, `MenuSave.js` - In-game menu systems
- `Character.js`, `Player.js`, `Friend.js` - Character movement and behavior
- `TreasureChest.js`, `Gate.js` - Interactive map objects

### Utilities (`/src/util/`)
- `generateBattler.js` - Dynamic enemy stat generation
- `loadAssets.js` - Asset loading and caching
- `animations.js` - UI animation helpers
- `encryption.js` - Save data encryption

## Development Notes

### Adding New Content
- Maps: Add JSON files to `/public/map/` and corresponding JS logic to `/src/map/`
- Characters: Define sprites in `/public/img/chara_sprites/` and data in `/src/data/battlers.js`
- Localization: Add translations to appropriate files in `/src/locales/[lang]/`
- Audio: Place files in `/public/audio/bgm/` or `/public/audio/se/`

### Testing
- **No automated test framework** - Manual testing only
- Use sample save data in `/sample_save_data/` to test specific game states
- Chapter-specific saves available for each story section
- Enable debug mode (M key) for additional testing features

### Build Configuration
- Webpack config includes custom asset processing plugins
- Babel transpilation for cross-browser compatibility  
- ESLint follows Standard style guide
- NW.js builds target multiple desktop platforms
- Sentry integration for error tracking and performance monitoring
- Steam achievements and cloud save support via Greenworks

## Documentation Files

### Feature Requirements (Japanese)
- `インベントリ画面要件.md` - Inventory screen specifications
- `ショップ画面要件.md` - Shop screen specifications  
- `ダンジョン画面要件.md` - Dungeon screen specifications

### Code Documentation
- `battle_js.md` - Detailed explanation of the Battle.js system and turn-based combat mechanics

## File Organization Patterns

- Game logic: `/src/class/[ClassName].js`
- Static data: `/src/data/[dataType].js`  
- Story events: `/src/event/[eventName].js`
- Map logic: `/src/map/[mapName].js`
- Translations: `/src/locales/[lang]/[section].js`

オプショナルチェイニング演算子,スプレッド塩酸子は禁止。