import { FollowCamera } from "@babylonjs/core/Cameras/followCamera";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import { MeshBuilder } from "@babylonjs/core/Meshes/meshBuilder";
import { StandardMaterial } from "@babylonjs/core/Materials/standardMaterial";
import { Color3, Color4 } from "@babylonjs/core/Maths/math.color";
import { HemisphericLight } from "@babylonjs/core/Lights/hemisphericLight";
import { PointLight } from "@babylonjs/core/Lights/pointLight";
import { ParticleSystem } from "@babylonjs/core/Particles/particleSystem";
import { Texture } from "@babylonjs/core/Materials/Textures/texture";
import { IScript } from "babylonjs-editor-tools";
import { Mesh } from "@babylonjs/core/Meshes/mesh";

export default class PilotoEstrellas implements IScript {
  private _teclas: Record<string, boolean> = {};
  private _anillos: any[] = [];
  private _camaraSeguimiento!: FollowCamera;

  public constructor(public mesh: Mesh) {}

  public onStart(): void {
    const escena = this.mesh.getScene();
    const luzGlobal = new HemisphericLight(
      "luzSeguimiento",
      new Vector3(0, 1, 0),
      escena,
    );
    luzGlobal.intensity = 0.2;
    luzGlobal.groundColor = new Color3(0.01, 0.01, 0.03);
    this.mesh.isVisible = false;
    this.mesh.scaling = new Vector3(1, 1, 1);
    this.mesh.rotation = Vector3.Zero();
    const matNave = new StandardMaterial("matNave", escena);
    matNave.diffuseColor = new Color3(0.1, 0.1, 0.15);
    matNave.emissiveColor = new Color3(0, 0.6, 1);
    matNave.specularColor = new Color3(1, 1, 1);
    const chasis = MeshBuilder.CreateCylinder(
      "chasis",
      { height: 3, diameterTop: 0, diameterBottom: 3, tessellation: 3 },
      escena,
    );
    chasis.rotation.x = Math.PI / 2;
    chasis.rotation.z = Math.PI / 2;
    chasis.scaling = new Vector3(0.3, 1.5, 1.5);
    chasis.material = matNave;
    chasis.parent = this.mesh;
    const luzNave = new PointLight("luzNave", new Vector3(0, 0.5, -1), escena);
    luzNave.diffuse = new Color3(0, 0.8, 1);
    luzNave.intensity = 1;
    luzNave.parent = this.mesh;
    const particulasMotor = new ParticleSystem("motor", 2e3, escena);
    particulasMotor.particleTexture = new Texture(
      "https://models.babylonjs.com/Demos/WeaponsSystem/textures/flare.png",
      escena,
    );
    particulasMotor.blendMode = ParticleSystem.BLENDMODE_ADD;
    particulasMotor.emitter = this.mesh;
    particulasMotor.minEmitBox = new Vector3(-0.4, -0.1, -1.5);
    particulasMotor.maxEmitBox = new Vector3(0.4, 0.1, -1.5);
    particulasMotor.color1 = new Color4(0, 0.8, 1, 1);
    particulasMotor.color2 = new Color4(1, 0, 0.8, 1);
    particulasMotor.colorDead = new Color4(0, 0, 0, 0);
    particulasMotor.minSize = 0.4;
    particulasMotor.maxSize = 1.2;
    particulasMotor.minLifeTime = 0.1;
    particulasMotor.maxLifeTime = 0.25;
    particulasMotor.emitRate = 2e3;
    particulasMotor.direction1 = new Vector3(0, 0, -10);
    particulasMotor.direction2 = new Vector3(0, 0, -15);
    particulasMotor.start();

    this._camaraSeguimiento = new FollowCamera(
      "camaraSeguimiento",
      new Vector3(2e3, 10, -15),
      escena,
    );

    // Anula el movimiento manual con el mouse en esta cámara
    this._camaraSeguimiento.inputs.clear();

    this._camaraSeguimiento.lockedTarget = this.mesh;
    this._camaraSeguimiento.radius = 16;
    this._camaraSeguimiento.heightOffset = 6;
    this._camaraSeguimiento.rotationOffset = 180;
    this._camaraSeguimiento.cameraAcceleration = 0.08;
    this._camaraSeguimiento.maxCameraSpeed = 25;
    escena.activeCamera = this._camaraSeguimiento;
    const matSuelo = new StandardMaterial("matSuelo", escena);
    matSuelo.emissiveColor = new Color3(0, 0.2, 0.6);
    matSuelo.wireframe = true;
    const suelo = MeshBuilder.CreateGround(
      "sueloNeon",
      { width: 1e3, height: 4e3 },
      escena,
    );
    suelo.position = new Vector3(2e3, -30, 1500);
    suelo.material = matSuelo;
    const estrellas = new ParticleSystem("estrellas", 2e3, escena);
    estrellas.particleTexture = new Texture(
      "https://models.babylonjs.com/Demos/WeaponsSystem/textures/flare.png",
      escena,
    );
    estrellas.blendMode = ParticleSystem.BLENDMODE_ADD;
    estrellas.emitter = new Vector3(2e3, 5, 1500);
    estrellas.minEmitBox = new Vector3(-300, -300, -1500);
    estrellas.maxEmitBox = new Vector3(300, 300, 1500);
    estrellas.color1 = new Color4(1, 1, 1, 0.8);
    estrellas.color2 = new Color4(0.5, 0.8, 1, 0.8);
    estrellas.colorDead = new Color4(0, 0, 0, 0);
    estrellas.minSize = 0.1;
    estrellas.maxSize = 0.5;
    estrellas.minLifeTime = 999999;
    estrellas.maxLifeTime = 999999;
    estrellas.emitRate = 2e3;
    estrellas.direction1 = new Vector3(0, 0, 0);
    estrellas.direction2 = new Vector3(0, 0, 0);
    estrellas.start();
    const matAnillo = new StandardMaterial("matAnilloBase", escena);
    matAnillo.diffuseColor = new Color3(1, 0, 0.8);
    matAnillo.emissiveColor = new Color3(0.8, 0, 0.6);
    matAnillo.alpha = 0.99;
    for (let i = 1; i <= 50; i++) {
      const anillo = MeshBuilder.CreateTorus(
        `anillo${i}`,
        { diameter: 18, thickness: 0.4 },
        escena,
      );
      anillo.position = new Vector3(
        2e3 + (Math.random() * 40 - 20),
        5 + (Math.random() * 20 - 10),
        i * 60,
      );
      anillo.rotation.x = Math.PI / 2;
      anillo.material = matAnillo.clone(`matAnillo${i}`);
      this._anillos.push({ mesh: anillo, pasado: false });
    }
    window.addEventListener("keydown", (evt) => {
      this._teclas[evt.key] = true;
    });
    window.addEventListener("keyup", (evt) => {
      this._teclas[evt.key] = false;
    });
  }

  public onUpdate(): void {
    const escena = this.mesh.getScene();

    if (escena.activeCamera !== this._camaraSeguimiento) return;

    if (this.mesh.position.z > 3100) {
      this.mesh.position.z += 1.5;
      this.mesh.rotation.z += 0.05;
      this.mesh.rotation.x *= 0.9;
      this.mesh.rotation.y *= 0.9;
      return;
    }
    this.mesh.position.z += 1;
    if (this._teclas["a"] || this._teclas["A"] || this._teclas["ArrowLeft"]) {
      this.mesh.position.x -= 0.6;
      this.mesh.rotation.z = Math.min(this.mesh.rotation.z + 0.1, 0.8);
    } else if (
      this._teclas["d"] ||
      this._teclas["D"] ||
      this._teclas["ArrowRight"]
    ) {
      this.mesh.position.x += 0.6;
      this.mesh.rotation.z = Math.max(this.mesh.rotation.z - 0.1, -0.8);
    } else {
      this.mesh.rotation.z *= 0.85;
    }
    if (this._teclas["w"] || this._teclas["W"] || this._teclas["ArrowUp"]) {
      this.mesh.position.y += 0.5;
      this.mesh.rotation.x = Math.max(this.mesh.rotation.x - 0.05, -0.3);
    } else if (
      this._teclas["s"] ||
      this._teclas["S"] ||
      this._teclas["ArrowDown"]
    ) {
      this.mesh.position.y -= 0.5;
      this.mesh.rotation.x = Math.min(this.mesh.rotation.x + 0.05, 0.3);
    } else {
      this.mesh.rotation.x *= 0.85;
    }
    this._anillos.forEach((anilloObj) => {
      if (
        !anilloObj.pasado &&
        Vector3.Distance(this.mesh.position, anilloObj.mesh.position) < 10
      ) {
        anilloObj.pasado = true;
        const mat = anilloObj.mesh.material;
        mat.emissiveColor = new Color3(1, 1, 1);
        mat.diffuseColor = new Color3(1, 1, 1);
        const particulasAro = new ParticleSystem("partAro", 50, escena);
        particulasAro.particleTexture = new Texture(
          "https://models.babylonjs.com/Demos/WeaponsSystem/textures/flare.png",
          escena,
        );
        particulasAro.emitter = anilloObj.mesh.position.clone();
        particulasAro.minEmitBox = new Vector3(-8, -8, 0);
        particulasAro.maxEmitBox = new Vector3(8, 8, 0);
        particulasAro.color1 = new Color4(1, 0, 1, 1);
        particulasAro.color2 = new Color4(0, 1, 1, 1);
        particulasAro.colorDead = new Color4(0, 0, 0, 0);
        particulasAro.minSize = 0.5;
        particulasAro.maxSize = 2;
        particulasAro.minLifeTime = 0.2;
        particulasAro.maxLifeTime = 0.4;
        particulasAro.emitRate = 1e3;
        particulasAro.blendMode = ParticleSystem.BLENDMODE_ADD;
        particulasAro.targetStopDuration = 0.1;
        particulasAro.start();
        let escala = 1;
        const observadorAnimacion = escena.onBeforeRenderObservable.add(() => {
          escala += 0.15;
          anilloObj.mesh.scaling.setAll(escala);
          anilloObj.mesh.rotation.z += 0.1;
          mat.alpha -= 0.08;
          if (mat.alpha <= 0) {
            anilloObj.mesh.dispose();
            escena.onBeforeRenderObservable.remove(observadorAnimacion);
          }
        });
      }
    });
  }
}
