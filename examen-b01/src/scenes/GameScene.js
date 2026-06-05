// =====================================================================
//  GameScene.js  —  Nivel principal del juego (multinivel)
// ---------------------------------------------------------------------
//  Recibe el índice de nivel por init({ levelIndex }). Carga assets,
//  construye el mapa del nivel desde su array lógico, gestiona al
//  jugador (movimiento + animaciones direccionales), a uno o varios
//  monstruos (IA de persecución), el marcador de cuota (HUD), el audio
//  y las condiciones de avance / fin.
// =====================================================================
import {
  TILE,
  PLAYER_SPEED,
  MONSTER_SPEED,
  GRID_COLS,
  GRID_ROWS,
  WORLD_W,
  WORLD_H,
  PLAYER_START_COL,
  PLAYER_START_ROW,
  COLORS,
  FONT,
  cellCenter,
} from "../config.js";
import { LEVELS, TOTAL_LEVELS, countScrap } from "../levels.js";

export default class GameScene extends Phaser.Scene {
  constructor() {
    super({ key: "GameScene" });
  }

  // Índice de nivel recibido al iniciar la escena (0 por defecto)
  init(data) {
    this.levelIndex =
      data && Number.isInteger(data.levelIndex) ? data.levelIndex : 0;
    this.level = LEVELS[this.levelIndex];
  }

  // ---------- Carga de recursos ----------
  preload() {
    // Tiles estáticos (8x8 px cada uno)
    this.load.image("floor", "assets/floor.png");
    this.load.image("wall", "assets/wall.png");
    this.load.image("scrap", "assets/scrap.png");
    this.load.image("exit", "assets/exit.png");

    // Spritesheets del jugador (480x480 por frame -> 12 frames c/u)
    const playerCfg = { frameWidth: 480, frameHeight: 480 };
    this.load.spritesheet("player_down", "assets/player_down.png", playerCfg);
    this.load.spritesheet("player_up", "assets/player_up.png", playerCfg);
    this.load.spritesheet("player_left", "assets/player_left.png", playerCfg);
    this.load.spritesheet("player_right", "assets/player_right.png", playerCfg);

    // Spritesheet del monstruo (64x64 por frame)
    this.load.spritesheet("monster", "assets/monster.png", {
      frameWidth: 64,
      frameHeight: 64,
    });

    // Audio
    this.load.audio("bgm", "assets/bgm_tension.mp3");
    this.load.audio("sfx_pickup", "assets/sfx_pickup.ogg");
    this.load.audio("sfx_gameover", "assets/sfx_gameover.ogg");
    this.load.audio("sfx_win", "assets/sfx_win.ogg");
  }

  // ---------- Construcción del nivel ----------
  create() {
    this.score = 0; // chatarra recogida en este nivel
    this.quota = countScrap(this.level.map); // cuota deducida del mapa
    this.gameEnded = false; // bloquea avance/fin duplicados

    this.physics.world.setBounds(0, 0, WORLD_W, WORLD_H);

    this.createMap();
    this.createAnimations();
    this.createPlayer();
    this.createMonsters();
    this.createColliders();
    this.createCamera();
    this.createHud();
    this.createAudio();
    this.showLevelBanner();

    // Controles
    this.cursors = this.input.keyboard.createCursorKeys();

    // Detener la música al cerrar la escena (evita solapamientos al cambiar de nivel)
    this.events.once("shutdown", () => this.bgm && this.bgm.stop());
  }

  // ---------- Mapa a partir del array lógico del nivel ----------
  createMap() {
    this.walls = this.physics.add.staticGroup();
    this.scraps = this.physics.add.group();
    const map = this.level.map;

    for (let row = 0; row < GRID_ROWS; row++) {
      for (let col = 0; col < GRID_COLS; col++) {
        const { x, y } = cellCenter(col, row);
        const tipo = map[row][col];

        // Piso de fondo bajo todo
        this.add.image(x, y, "floor").setDisplaySize(TILE, TILE).setDepth(0);

        if (tipo === 1) {
          // Pared sólida
          this.walls
            .create(x, y, "wall")
            .setDisplaySize(TILE, TILE)
            .refreshBody()
            .setDepth(1);
        } else if (tipo === 2) {
          // Chatarra recolectable
          const s = this.scraps
            .create(x, y, "scrap")
            .setDisplaySize(TILE * 0.55, TILE * 0.55)
            .setDepth(1);
          s.body.setAllowGravity(false);
        } else if (tipo === 3) {
          // Puerta de salida
          this.exit = this.physics.add
            .staticImage(x, y, "exit")
            .setDisplaySize(TILE, TILE)
            .refreshBody()
            .setDepth(1);
        }
      }
    }
  }

  // ---------- Animaciones ----------
  createAnimations() {
    // Las animaciones son globales; si ya existen (al reiniciar la escena
    // para el siguiente nivel) no se vuelven a crear.
    if (this.anims.exists("walk_down")) return;

    ["down", "up", "left", "right"].forEach((d) => {
      this.anims.create({
        key: "walk_" + d,
        frames: this.anims.generateFrameNumbers("player_" + d, {
          start: 0,
          end: 11,
        }),
        frameRate: 12,
        repeat: -1,
      });
    });

    this.anims.create({
      key: "monster_idle",
      frames: this.anims.generateFrameNumbers("monster", { start: 0, end: 7 }),
      frameRate: 8,
      repeat: -1,
    });
  }

  // ---------- Jugador ----------
  createPlayer() {
    const start = cellCenter(PLAYER_START_COL, PLAYER_START_ROW);
    this.player = this.physics.add.sprite(start.x, start.y, "player_down");
    this.player.setScale(0.1); // 480px -> ~48px en pantalla
    this.player.body.setSize(280, 320); // hitbox ajustada (px de la fuente)
    this.player.body.setOffset(100, 120);
    this.player.setCollideWorldBounds(true);
    this.player.setDepth(5);
    this.lastDir = "down";
  }

  // ---------- Monstruos (uno o varios según el nivel) ----------
  createMonsters() {
    this.monsters = this.physics.add.group();

    this.level.monsters.forEach(([col, row]) => {
      const { x, y } = cellCenter(col, row);
      const m = this.monsters.create(x, y, "monster");
      m.setScale(0.85);
      m.body.setSize(44, 44);
      m.setCollideWorldBounds(true);
      m.setDepth(5);
      m.play("monster_idle");
    });
  }

  // ---------- Colisiones e interacciones ----------
  createColliders() {
    this.physics.add.collider(this.player, this.walls);
    this.physics.add.collider(this.monsters, this.walls);
    this.physics.add.overlap(this.player, this.scraps, this.collectScrap, null, this);
    this.physics.add.overlap(this.player, this.exit, this.reachExit, null, this);
    this.physics.add.overlap(this.player, this.monsters, this.caughtByMonster, null, this);
  }

  // ---------- Cámara ----------
  createCamera() {
    this.cameras.main.setBounds(0, 0, WORLD_W, WORLD_H);
    this.cameras.main.startFollow(this.player, true, 0.1, 0.1);
  }

  // ---------- HUD (nivel + marcador de cuota) ----------
  createHud() {
    this.hud = this.add
      .text(12, 10, this.hudText(), {
        fontFamily: FONT,
        fontSize: "20px",
        color: COLORS.green,
        backgroundColor: COLORS.black,
        padding: { x: 8, y: 4 },
      })
      .setScrollFactor(0) // fijo respecto a la cámara
      .setDepth(100);
  }

  hudText(extra = "") {
    return (
      `Nivel ${this.levelIndex + 1}/${TOTAL_LEVELS}  ·  ` +
      `Chatarra: ${this.score}/${this.quota}${extra}`
    );
  }

  // Banner temporal con el nombre del nivel
  showLevelBanner() {
    const banner = this.add
      .text(
        WORLD_W / 2,
        WORLD_H / 2,
        `NIVEL ${this.levelIndex + 1}\n${this.level.name}`,
        {
          fontFamily: FONT,
          fontSize: "34px",
          color: COLORS.green,
          align: "center",
          backgroundColor: "rgba(0,0,0,0.6)",
          padding: { x: 20, y: 14 },
        }
      )
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(200);

    this.tweens.add({
      targets: banner,
      alpha: 0,
      delay: 900,
      duration: 700,
      onComplete: () => banner.destroy(),
    });
  }

  // ---------- Audio ----------
  createAudio() {
    this.bgm = this.sound.add("bgm", { loop: true, volume: 0.4 });
    this.bgm.play();
    this.sfxPickup = this.sound.add("sfx_pickup");
    this.sfxGameover = this.sound.add("sfx_gameover");
    this.sfxWin = this.sound.add("sfx_win");
  }

  // ---------- Bucle principal ----------
  update() {
    if (this.gameEnded) return;

    this.handlePlayerMovement();

    // IA: cada monstruo persigue lentamente al jugador
    this.monsters.getChildren().forEach((m) => {
      this.physics.moveToObject(m, this.player, MONSTER_SPEED);
    });
  }

  handlePlayerMovement() {
    const c = this.cursors;
    let vx = 0;
    let vy = 0;
    if (c.left.isDown) vx = -PLAYER_SPEED;
    else if (c.right.isDown) vx = PLAYER_SPEED;
    if (c.up.isDown) vy = -PLAYER_SPEED;
    else if (c.down.isDown) vy = PLAYER_SPEED;

    this.player.setVelocity(vx, vy);

    // Animación coherente con la dirección (prioridad vertical)
    if (vy < 0) {
      this.lastDir = "up";
      this.player.play("walk_up", true);
    } else if (vy > 0) {
      this.lastDir = "down";
      this.player.play("walk_down", true);
    } else if (vx < 0) {
      this.lastDir = "left";
      this.player.play("walk_left", true);
    } else if (vx > 0) {
      this.lastDir = "right";
      this.player.play("walk_right", true);
    } else {
      // Quieto: frame base de la última dirección
      this.player.anims.stop();
      this.player.setTexture("player_" + this.lastDir, 0);
    }
  }

  // ---------- Callbacks de interacción ----------
  collectScrap(player, scrap) {
    scrap.destroy();
    this.score += 1;
    this.sfxPickup.play();

    if (this.score >= this.quota && this.exit) {
      // Cuota cumplida: la salida se "activa" visualmente
      this.exit.setTint(0x00ff66);
      this.hud.setText(this.hudText("  -> SALIDA ABIERTA"));
    } else {
      this.hud.setText(this.hudText());
    }
  }

  reachExit() {
    if (this.gameEnded) return;
    // Solo cuenta si ya se cumplió la cuota del nivel
    if (this.score < this.quota) return;

    const isLastLevel = this.levelIndex >= TOTAL_LEVELS - 1;
    if (isLastLevel) {
      this.endGame(true); // victoria final
    } else {
      this.goToNextLevel();
    }
  }

  caughtByMonster() {
    this.endGame(false);
  }

  // ---------- Avanzar de nivel ----------
  goToNextLevel() {
    this.gameEnded = true;
    this.physics.pause();
    this.player.anims.stop();
    this.bgm.stop();
    this.sfxWin.play();

    const aviso = this.add
      .text(WORLD_W / 2, WORLD_H / 2, "NIVEL COMPLETADO", {
        fontFamily: FONT,
        fontSize: "40px",
        color: COLORS.green,
        backgroundColor: "rgba(0,0,0,0.7)",
        padding: { x: 24, y: 16 },
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(200);

    this.time.delayedCall(1200, () => {
      aviso.destroy();
      this.scene.start("GameScene", { levelIndex: this.levelIndex + 1 });
    });
  }

  // ---------- Fin de partida (victoria final / derrota) ----------
  endGame(victory) {
    if (this.gameEnded && !victory) return; // ya avanzó/terminó por otra vía
    this.gameEnded = true;

    this.physics.pause();
    this.player.anims.stop();
    this.bgm.stop();

    if (victory) this.sfxWin.play();
    else this.sfxGameover.play();

    // Pausa breve para que se escuche el SFX antes de cambiar de escena
    this.time.delayedCall(900, () => {
      this.scene.start("GameOverScene", { victory });
    });
  }
}
