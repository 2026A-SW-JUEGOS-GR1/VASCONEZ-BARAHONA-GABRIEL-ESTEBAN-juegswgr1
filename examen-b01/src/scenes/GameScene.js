// =====================================================================
//  GameScene.js  —  Nivel principal del juego
// ---------------------------------------------------------------------
//  Carga assets, construye el mapa desde el array lógico, gestiona al
//  jugador (movimiento + animaciones direccionales), la IA del monstruo,
//  el marcador de cuota (HUD), el audio y las condiciones de fin.
// =====================================================================
import {
  TILE,
  PLAYER_SPEED,
  MONSTER_SPEED,
  TOTAL_SCRAP,
  MAP,
  MAP_COLS,
  MAP_ROWS,
  WORLD_W,
  WORLD_H,
  COLORS,
  FONT,
  cellCenter,
} from "../config.js";

export default class GameScene extends Phaser.Scene {
  constructor() {
    super({ key: "GameScene" });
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
    this.score = 0; // chatarra recogida
    this.gameEnded = false; // evita disparar fin de juego dos veces

    this.physics.world.setBounds(0, 0, WORLD_W, WORLD_H);

    this.createMap();
    this.createAnimations();
    this.createPlayer();
    this.createMonster();
    this.createColliders();
    this.createCamera();
    this.createHud();
    this.createAudio();

    // Controles
    this.cursors = this.input.keyboard.createCursorKeys();

    // Detener la música si la escena se cierra (evita solapamientos)
    this.events.once("shutdown", () => this.bgm && this.bgm.stop());
  }

  // ---------- Mapa a partir del array lógico ----------
  createMap() {
    this.walls = this.physics.add.staticGroup();
    this.scraps = this.physics.add.group();

    for (let row = 0; row < MAP_ROWS; row++) {
      for (let col = 0; col < MAP_COLS; col++) {
        const { x, y } = cellCenter(col, row);
        const tipo = MAP[row][col];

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
    // Jugador: una animación de caminado por dirección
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

    // Monstruo: animación en loop
    this.anims.create({
      key: "monster_idle",
      frames: this.anims.generateFrameNumbers("monster", { start: 0, end: 7 }),
      frameRate: 8,
      repeat: -1,
    });
  }

  // ---------- Jugador ----------
  createPlayer() {
    const start = cellCenter(1, 1);
    this.player = this.physics.add.sprite(start.x, start.y, "player_down");
    this.player.setScale(0.1); // 480px -> ~48px en pantalla
    this.player.body.setSize(280, 320); // hitbox ajustada (px de la fuente)
    this.player.body.setOffset(100, 120);
    this.player.setCollideWorldBounds(true);
    this.player.setDepth(5);
    this.lastDir = "down";
  }

  // ---------- Monstruo ----------
  createMonster() {
    const start = cellCenter(11, 7); // esquina opuesta al jugador
    this.monster = this.physics.add.sprite(start.x, start.y, "monster");
    this.monster.setScale(0.85);
    this.monster.body.setSize(44, 44);
    this.monster.setCollideWorldBounds(true);
    this.monster.setDepth(5);
    this.monster.play("monster_idle");
  }

  // ---------- Colisiones e interacciones ----------
  createColliders() {
    this.physics.add.collider(this.player, this.walls);
    this.physics.add.collider(this.monster, this.walls);
    this.physics.add.overlap(this.player, this.scraps, this.collectScrap, null, this);
    this.physics.add.overlap(this.player, this.exit, this.reachExit, null, this);
    this.physics.add.overlap(this.player, this.monster, this.caughtByMonster, null, this);
  }

  // ---------- Cámara ----------
  createCamera() {
    this.cameras.main.setBounds(0, 0, WORLD_W, WORLD_H);
    this.cameras.main.startFollow(this.player, true, 0.1, 0.1);
  }

  // ---------- HUD (marcador de cuota) ----------
  createHud() {
    this.hud = this.add
      .text(12, 10, "Chatarra: 0/" + TOTAL_SCRAP, {
        fontFamily: FONT,
        fontSize: "22px",
        color: COLORS.green,
        backgroundColor: COLORS.black,
        padding: { x: 8, y: 4 },
      })
      .setScrollFactor(0) // fijo respecto a la cámara
      .setDepth(100);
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

    // IA del monstruo: persecución lineal lenta hacia el jugador
    this.physics.moveToObject(this.monster, this.player, MONSTER_SPEED);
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
    this.hud.setText("Chatarra: " + this.score + "/" + TOTAL_SCRAP);
    this.sfxPickup.play();

    // Al completar la cuota, la salida se "activa" visualmente
    if (this.score >= TOTAL_SCRAP && this.exit) {
      this.exit.setTint(0x00ff66);
      this.hud.setText(
        "Chatarra: " + this.score + "/" + TOTAL_SCRAP + "  -> SALIDA ABIERTA"
      );
    }
  }

  reachExit() {
    // Solo se gana si ya se cumplió la cuota
    if (this.score >= TOTAL_SCRAP) {
      this.endGame(true);
    }
  }

  caughtByMonster() {
    this.endGame(false);
  }

  // ---------- Fin de partida ----------
  endGame(victory) {
    if (this.gameEnded) return;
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
