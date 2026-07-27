import { Camera } from "@babylonjs/core/Cameras/camera";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import { MeshBuilder } from "@babylonjs/core/Meshes/meshBuilder";
import { StandardMaterial } from "@babylonjs/core/Materials/standardMaterial";
import { Color3 } from "@babylonjs/core/Maths/math.color";
import { HemisphericLight } from "@babylonjs/core/Lights/hemisphericLight";
import { PointLight } from "@babylonjs/core/Lights/pointLight";
import { IScript } from "babylonjs-editor-tools";
import { Mesh } from "@babylonjs/core/Meshes/mesh";

const TECLAS_MOVIMIENTO = [
  "w",
  "a",
  "s",
  "d",
  "arrowup",
  "arrowdown",
  "arrowleft",
  "arrowright",
];

export default class LaberintoTiempo implements IScript {
  private _colisionador!: Mesh;
  private _jugadorVisual!: Mesh;
  private _meta!: Mesh;
  private _muros: any[] = [];
  private _matMuro!: StandardMaterial;
  private _teclas: Record<string, boolean> = {};
  private _victoria = false;
  private _radioJugador = 0.75;
  private _radioMeta = 3;
  private _velocidad = 18;
  private _velRotJugador = 9;
  private _velRotMetaVictoria = 3;
  private _velRotJugadorVictoria = 6;

  public constructor(public camera: Camera) {}

  public onStart(): void {
    const escena = this.camera.getScene();
    escena.activeCamera = this.camera;
    escena.onPointerDown = () => {
      const canvas = escena.getEngine().getRenderingCanvas();
      if (canvas) canvas.focus();
    };
    this.camera.inputs.clear();
    this.camera.position = new Vector3(3e3, 30, -25);
    (this.camera as any).setTarget(new Vector3(3e3, 0.75, -10));
    (this.camera as any).setCameraRigMode(
      Camera.RIG_MODE_STEREOSCOPIC_ANAGLYPH,
      {
        interaxialDistance: 0.25,
      },
    );
    const luz = new HemisphericLight(
      "luzLaberinto",
      new Vector3(0, 1, 0),
      escena,
    );
    luz.intensity = 0.2;
    luz.groundColor = new Color3(0.02, 0.02, 0.02);
    this._colisionador = MeshBuilder.CreateBox(
      "colisionador",
      { size: 1.4 },
      escena,
    );
    this._colisionador.position = new Vector3(3e3, 0.75, -10);
    this._colisionador.isVisible = false;
    const matJugador = new StandardMaterial("matJugador", escena);
    matJugador.emissiveColor = new Color3(0, 1, 0.5);
    this._jugadorVisual = MeshBuilder.CreateSphere(
      "jugadorVisual",
      { diameter: 1.5 },
      escena,
    );
    this._jugadorVisual.parent = this._colisionador;
    this._jugadorVisual.material = matJugador;
    const luzJugador = new PointLight("luzJugador", Vector3.Zero(), escena);
    luzJugador.diffuse = new Color3(0, 1, 0.5);
    luzJugador.intensity = 1;
    luzJugador.parent = this._colisionador;
    this._matMuro = new StandardMaterial("matMuroLab", escena);
    this._matMuro.diffuseColor = new Color3(0.1, 0.1, 0.1);
    this._matMuro.emissiveColor = new Color3(0.9, 0, 0.3);
    this._matMuro.wireframe = true;
    const matPiso = new StandardMaterial("matPisoLab", escena);
    matPiso.diffuseColor = new Color3(0.05, 0.05, 0.05);
    const piso = MeshBuilder.CreateGround(
      "pisoLab",
      { width: 50, height: 50 },
      escena,
    );
    piso.position = new Vector3(3e3, 0, 10);
    piso.material = matPiso;
    this._crearMuro(escena, "limiteNorte", 50, 1, 3e3, 35);
    this._crearMuro(escena, "limiteSur", 50, 1, 3e3, -15);
    this._crearMuro(escena, "limiteEste", 1, 50, 3025, 10);
    this._crearMuro(escena, "limiteOeste", 1, 50, 2975, 10);
    for (let x = -20; x <= 20; x += 4) {
      for (let z = -5; z <= 25; z += 4) {
        if (Math.random() > 0.6) {
          this._crearMuro(escena, `muro_${x}_${z}`, 3.5, 3.5, 3e3 + x, z);
        }
      }
    }
    const matMeta = new StandardMaterial("matMeta", escena);
    matMeta.emissiveColor = new Color3(1, 1, 1);
    this._meta = MeshBuilder.CreateCylinder(
      "meta",
      { diameter: this._radioMeta * 2, height: 0.2 },
      escena,
    );
    this._meta.position = new Vector3(3e3, 0.1, 30);
    this._meta.material = matMeta;
    document.addEventListener("keydown", this._alPresionarTecla, {
      capture: true,
    });
    document.addEventListener("keyup", this._alSoltarTecla, {
      capture: true,
    });
  }

  public onUpdate(): void {
    const escena = this.camera.getScene();
    const dt = Math.min(escena.getEngine().getDeltaTime() / 1e3, 0.05);

    // Condición Crítica: Detener lógica de movimiento si la cámara no está activa
    if (escena.activeCamera !== this.camera) return;

    if (this._victoria) {
      this._meta.rotation.y += this._velRotMetaVictoria * dt;
      this._jugadorVisual.rotation.x += this._velRotJugadorVictoria * dt;
      this._jugadorVisual.rotation.z += this._velRotJugadorVictoria * dt;
      this.camera.position.x = this._colisionador.position.x;
      this.camera.position.z = this._colisionador.position.z - 25;
      (this.camera as any).setTarget(this._colisionador.position);
      return;
    }
    if (
      Vector3.Distance(this._colisionador.position, this._meta.position) <
      this._radioMeta + this._radioJugador
    ) {
      this._victoria = true;
      const mat = this._meta.material as StandardMaterial;
      mat.emissiveColor = new Color3(0, 1, 0.5);
      return;
    }
    let dirX = 0;
    let dirZ = 0;
    if (this._teclas["w"] || this._teclas["arrowup"]) dirZ = 1;
    if (this._teclas["s"] || this._teclas["arrowdown"]) dirZ = -1;
    if (this._teclas["a"] || this._teclas["arrowleft"]) dirX = -1;
    if (this._teclas["d"] || this._teclas["arrowright"]) dirX = 1;
    const paso = this._velocidad * dt;
    if (dirX !== 0) {
      const nuevoX = this._colisionador.position.x + dirX * paso;
      if (!this._colisionaConMuros(nuevoX, this._colisionador.position.z)) {
        this._colisionador.position.x = nuevoX;
        this._jugadorVisual.rotation.z -= dirX * this._velRotJugador * dt;
      }
    }
    if (dirZ !== 0) {
      const nuevoZ = this._colisionador.position.z + dirZ * paso;
      if (!this._colisionaConMuros(this._colisionador.position.x, nuevoZ)) {
        this._colisionador.position.z = nuevoZ;
        this._jugadorVisual.rotation.x += dirZ * this._velRotJugador * dt;
      }
    }
    this._colisionador.position.y = 0.75;
    this.camera.position.x = this._colisionador.position.x;
    this.camera.position.z = this._colisionador.position.z - 25;
    this.camera.position.y = 30;
    (this.camera as any).setTarget(this._colisionador.position);
  }

  private _crearMuro(
    escena: any,
    nombre: string,
    w: number,
    d: number,
    x: number,
    z: number,
  ) {
    const muro = MeshBuilder.CreateBox(
      nombre,
      { width: w, height: 4, depth: d },
      escena,
    );
    muro.position = new Vector3(x, 2, z);
    muro.material = this._matMuro;
    this._muros.push({
      minX: x - w / 2,
      maxX: x + w / 2,
      minZ: z - d / 2,
      maxZ: z + d / 2,
    });
  }

  private _colisionaConMuros(x: number, z: number) {
    const r = this._radioJugador;
    for (const m of this._muros) {
      if (
        x + r > m.minX &&
        x - r < m.maxX &&
        z + r > m.minZ &&
        z - r < m.maxZ
      ) {
        return true;
      }
    }
    return false;
  }

  private _alPresionarTecla = (evt: KeyboardEvent) => {
    if (!evt.key) return;
    if (
      evt.target instanceof HTMLElement &&
      (evt.target.tagName === "INPUT" ||
        evt.target.tagName === "TEXTAREA" ||
        evt.target.isContentEditable)
    ) {
      return;
    }
    const tecla = evt.key.toLowerCase();
    if (TECLAS_MOVIMIENTO.includes(tecla)) {
      evt.preventDefault();
    }
    this._teclas[tecla] = true;
  };

  private _alSoltarTecla = (evt: KeyboardEvent) => {
    if (!evt.key) return;
    this._teclas[evt.key.toLowerCase()] = false;
  };
}
