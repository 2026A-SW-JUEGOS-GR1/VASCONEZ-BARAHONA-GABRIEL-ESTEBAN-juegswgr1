// =====================================================================
//  MenuScene.js  —  Pantalla de bienvenida / briefing del turno
// ---------------------------------------------------------------------
//  Presenta la narrativa, las reglas, los controles y el objetivo de
//  "cuota" antes de iniciar la partida de forma limpia (ENTER).
// =====================================================================
import { COLORS, FONT } from "../config.js";
import { LEVELS, TOTAL_LEVELS, countScrap } from "../levels.js";

export default class MenuScene extends Phaser.Scene {
  constructor() {
    super({ key: "MenuScene" });
  }

  create() {
    this.cameras.main.setBackgroundColor(COLORS.black);
    const cx = this.scale.width / 2;

    // ---- Título ----
    this.add
      .text(cx, 70, "CUOTA LETAL", {
        fontFamily: FONT,
        fontSize: "56px",
        color: COLORS.green,
        fontStyle: "bold",
      })
      .setOrigin(0.5);

    this.add
      .text(cx, 112, "// turno nocturno · nave abandonada //", {
        fontFamily: FONT,
        fontSize: "15px",
        color: COLORS.greenSoft,
      })
      .setOrigin(0.5);

    // Cuota del primer y último nivel (deducidas del diseño de cada mapa)
    const firstQuota = countScrap(LEVELS[0].map);
    const lastQuota = countScrap(LEVELS[TOTAL_LEVELS - 1].map);

    // ---- Texto de bienvenida (premisa de la "cuota") ----
    const bienvenida =
      "La compañia no te deja salir hasta cumplir tu CUOTA del turno:\n" +
      "recolectar toda la chatarra dispersa por cada sector de la nave.\n" +
      "Solo cuando completes la cuota se habilitara la escotilla de salida.\n" +
      `Son ${TOTAL_LEVELS} sectores: la cuota sube de ${firstQuota} a ${lastQuota} piezas y\n` +
      "aparecen mas monstruos a medida que avanzas. Si te alcanzan,\n" +
      "la proxima chatarra del inventario seras tu.";

    this.add
      .text(cx, 190, bienvenida, {
        fontFamily: FONT,
        fontSize: "16px",
        color: COLORS.gray,
        align: "center",
        lineSpacing: 6,
      })
      .setOrigin(0.5);

    // ---- Panel de REGLAS ----
    this.add
      .text(cx - 200, 300, "OBJETIVO", {
        fontFamily: FONT,
        fontSize: "18px",
        color: COLORS.green,
        fontStyle: "bold",
      })
      .setOrigin(0.5, 0);

    this.add
      .text(
        cx - 200,
        328,
        "• Reune toda la chatarra del\n  sector para cumplir la cuota.\n" +
          "• Llega a la escotilla (brilla en\n  verde al cumplir la cuota).\n" +
          `• Supera los ${TOTAL_LEVELS} sectores para escapar.\n` +
          "• Evita a los monstruos: si te\n  tocan, es DERROTA.",
        {
          fontFamily: FONT,
          fontSize: "15px",
          color: COLORS.greenSoft,
          align: "left",
          lineSpacing: 5,
        }
      )
      .setOrigin(0.5, 0);

    // ---- Panel de CONTROLES ----
    this.add
      .text(cx + 170, 300, "CONTROLES", {
        fontFamily: FONT,
        fontSize: "18px",
        color: COLORS.green,
        fontStyle: "bold",
      })
      .setOrigin(0.5, 0);

    this.add
      .text(
        cx + 170,
        328,
        "Flecha ARRIBA    → subir\n" +
          "Flecha ABAJO    → bajar\n" +
          "Flecha IZQUIERDA → izquierda\n" +
          "Flecha DERECHA  → derecha\n" +
          "ENTER → iniciar / reiniciar",
        {
          fontFamily: FONT,
          fontSize: "15px",
          color: COLORS.greenSoft,
          align: "left",
          lineSpacing: 5,
        }
      )
      .setOrigin(0.5, 0);

    // ---- Llamado a la acción (parpadeante) ----
    const prompt = this.add
      .text(cx, 510, "Presiona ENTER para iniciar el turno", {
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

    // ENTER -> arranca el nivel principal
    this.input.keyboard.once("keydown-ENTER", () => {
      this.scene.start("GameScene");
    });
  }
}
