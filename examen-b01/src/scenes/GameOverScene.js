// =====================================================================
//  GameOverScene.js  —  Pantalla de fin de partida (victoria / derrota)
// ---------------------------------------------------------------------
//  Recibe { victory } desde GameScene y muestra el desenlace.
//  Permite reiniciar la partida con ENTER.
// =====================================================================
import { COLORS, FONT } from "../config.js";
import { TOTAL_LEVELS } from "../levels.js";

export default class GameOverScene extends Phaser.Scene {
  constructor() {
    super({ key: "GameOverScene" });
  }

  init(data) {
    this.victory = !!data.victory;
  }

  create() {
    this.cameras.main.setBackgroundColor(COLORS.black);
    const cx = this.scale.width / 2;
    const cy = this.scale.height / 2;

    const titulo = this.victory ? "VICTORIA" : "DERROTA";
    const color = this.victory ? COLORS.green : COLORS.red;
    const sub = this.victory
      ? `Superaste los ${TOTAL_LEVELS} sectores y escapaste de la nave.`
      : "Un monstruo cobro su cuota letal.";

    this.add
      .text(cx, cy - 60, titulo, {
        fontFamily: FONT,
        fontSize: "64px",
        color,
        fontStyle: "bold",
      })
      .setOrigin(0.5);

    this.add
      .text(cx, cy + 10, sub, {
        fontFamily: FONT,
        fontSize: "20px",
        color: COLORS.gray,
      })
      .setOrigin(0.5);

    const prompt = this.add
      .text(cx, cy + 80, "Presiona ENTER para reiniciar el turno", {
        fontFamily: FONT,
        fontSize: "22px",
        color: COLORS.green,
      })
      .setOrigin(0.5);

    this.tweens.add({
      targets: prompt,
      alpha: 0,
      duration: 600,
      yoyo: true,
      repeat: -1,
    });

    // ENTER -> vuelve a jugar
    this.input.keyboard.once("keydown-ENTER", () => {
      this.scene.start("GameScene");
    });
  }
}
