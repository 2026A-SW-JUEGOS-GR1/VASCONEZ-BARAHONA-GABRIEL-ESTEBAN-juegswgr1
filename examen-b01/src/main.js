// =====================================================================
//  main.js  —  Punto de entrada: configura y arranca Phaser
// =====================================================================
import { WORLD_W, WORLD_H } from "./config.js";
import MenuScene from "./scenes/MenuScene.js";
import GameScene from "./scenes/GameScene.js";
import GameOverScene from "./scenes/GameOverScene.js";

const config = {
  type: Phaser.AUTO,
  width: WORLD_W, // 832
  height: WORLD_H, // 576
  parent: "game-container",
  pixelArt: true, // tiles 8x8 nítidos al escalar
  physics: {
    default: "arcade",
    arcade: {
      gravity: { x: 0, y: 0 }, // Top-Down: sin gravedad
      debug: false,
    },
  },
  scene: [MenuScene, GameScene, GameOverScene],
};

// eslint-disable-next-line no-new
new Phaser.Game(config);
