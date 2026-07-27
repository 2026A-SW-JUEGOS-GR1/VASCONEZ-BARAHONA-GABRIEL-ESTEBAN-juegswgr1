import { Camera } from "@babylonjs/core/Cameras/camera";
import { FreeCamera } from "@babylonjs/core/Cameras/freeCamera";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import { MeshBuilder } from "@babylonjs/core/Meshes/meshBuilder";
import { StandardMaterial } from "@babylonjs/core/Materials/standardMaterial";
import { Color3, Color4 } from "@babylonjs/core/Maths/math.color";
import { HemisphericLight } from "@babylonjs/core/Lights/hemisphericLight";
import { PointLight } from "@babylonjs/core/Lights/pointLight";
import { ParticleSystem } from "@babylonjs/core/Particles/particleSystem";
import { Texture } from "@babylonjs/core/Materials/Textures/texture";
import { IScript } from "babylonjs-editor-tools";

export default class CamaraLibre implements IScript {
  public constructor(public camera: FreeCamera) {}

  public onStart(): void {
    const escena = this.camera.getScene();
    escena.activeCamera = this.camera;
    this.camera.position = new Vector3(1e3, 1.8, -15);
    this.camera.setTarget(new Vector3(1e3, 1.8, 0));

    const canvas = this.camera.getEngine().getRenderingCanvas();
    if (canvas) {
      escena.onPointerDown = (evt) => {
        if (escena.activeCamera === this.camera && evt.button === 0) {
          if (document.pointerLockElement !== canvas) {
            try {
              canvas.requestPointerLock();
            } catch (e) {}
          }
        }
      };
    }

    this.camera.keysUp.push(87);
    this.camera.keysDown.push(83);
    this.camera.keysLeft.push(65);
    this.camera.keysRight.push(68);
    this.camera.speed = 0.45;
    this.camera.inertia = 0.7;
    this.camera.checkCollisions = true;
    this.camera.applyGravity = true;
    this.camera.ellipsoid = new Vector3(1, 1, 1);

    const luzGlobal = new HemisphericLight(
      "luzLibre",
      new Vector3(0, 1, 0),
      escena,
    );
    luzGlobal.intensity = 0.2;
    luzGlobal.groundColor = new Color3(0.05, 0.05, 0.05);

    const luzCentral = new PointLight(
      "luzCentro",
      new Vector3(1e3, 8, 0),
      escena,
    );
    luzCentral.intensity = 0.6;
    luzCentral.diffuse = new Color3(0.4, 0.1, 0.8);

    const matPiso = new StandardMaterial("matPiso", escena);
    matPiso.diffuseColor = new Color3(0.02, 0.02, 0.02);
    matPiso.specularColor = new Color3(0.3, 0.3, 0.3);

    const piso = MeshBuilder.CreateGround(
      "piso",
      { width: 50, height: 50 },
      escena,
    );
    piso.position = new Vector3(1e3, 0, 0);
    piso.checkCollisions = true;
    piso.material = matPiso;

    const matMuro = new StandardMaterial("matMuro", escena);
    matMuro.diffuseColor = new Color3(0.05, 0.05, 0.08);
    matMuro.emissiveColor = new Color3(0.02, 0.02, 0.05);

    const crearMuro = (
      nombre: string,
      w: number,
      d: number,
      x: number,
      z: number,
    ) => {
      const muro = MeshBuilder.CreateBox(
        nombre,
        { width: w, height: 12, depth: d },
        escena,
      );
      muro.position = new Vector3(x, 6, z);
      muro.checkCollisions = true;
      muro.material = matMuro;
    };

    crearMuro("muroNorte", 50, 1, 1e3, 25);
    crearMuro("muroSur", 50, 1, 1e3, -25);
    crearMuro("muroEste", 1, 50, 1025, 0);
    crearMuro("muroOeste", 1, 50, 975, 0);

    const matPilar = new StandardMaterial("matPilar", escena);
    matPilar.diffuseColor = new Color3(0.1, 0.6, 0.8);
    matPilar.emissiveColor = new Color3(0, 0.15, 0.2);

    const posicionesPilares = [
      [1010, 12],
      [990, 12],
      [1010, -12],
      [990, -12],
      [1e3, 0],
    ];

    posicionesPilares.forEach((pos, i) => {
      const pilar = MeshBuilder.CreateCylinder(
        `pilar${i}`,
        { diameter: 4, height: 12 },
        escena,
      );
      pilar.position = new Vector3(pos[0], 6, pos[1]);
      pilar.checkCollisions = true;
      pilar.material = matPilar;
    });

    const matEsfera = new StandardMaterial("matEsfera", escena);
    matEsfera.diffuseColor = new Color3(1, 0.8, 0);
    matEsfera.emissiveColor = new Color3(0.8, 0.4, 0);

    for (let i = 0; i < 8; i++) {
      const esfera = MeshBuilder.CreateSphere(
        `esfera${i}`,
        { diameter: 1.2 },
        escena,
      );
      esfera.position = new Vector3(
        1e3 + (Math.random() * 38 - 19),
        1.5,
        Math.random() * 38 - 19,
      );
      esfera.material = matEsfera;

      const luzEsfera = new PointLight(`luzEsfera${i}`, Vector3.Zero(), escena);
      luzEsfera.diffuse = new Color3(1, 0.6, 0);
      luzEsfera.intensity = 0.5;
      luzEsfera.parent = esfera;

      escena.onBeforeRenderObservable.add(() => {
        if (!esfera.isDisposed()) {
          esfera.rotation.y += 0.04;
          esfera.rotation.x += 0.02;
          esfera.position.y = 1.5 + Math.sin(Date.now() * 4e-3 + i) * 0.4;

          if (Vector3.Distance(this.camera.position, esfera.position) < 2.5) {
            const particulas = new ParticleSystem("particulas", 50, escena);
            particulas.particleTexture = new Texture(
              "https://models.babylonjs.com/Demos/WeaponsSystem/textures/flare.png",
              escena,
            );
            particulas.emitter = esfera.position.clone();
            particulas.color1 = new Color4(1, 0.8, 0, 1);
            particulas.color2 = new Color4(1, 0.3, 0, 1);
            particulas.colorDead = new Color4(0, 0, 0, 0);
            particulas.minSize = 0.2;
            particulas.maxSize = 0.6;
            particulas.minLifeTime = 0.1;
            particulas.maxLifeTime = 0.3;
            particulas.emitRate = 500;
            particulas.createSphereEmitter(1.5);
            particulas.targetStopDuration = 0.1;
            particulas.start();
            esfera.dispose();
          }
        }
      });
    }
  }
}
