import { ArcRotateCamera } from "@babylonjs/core/Cameras/arcRotateCamera";
import { Mesh } from "@babylonjs/core/Meshes/mesh";
import { MeshBuilder } from "@babylonjs/core/Meshes/meshBuilder";
import { StandardMaterial } from "@babylonjs/core/Materials/standardMaterial";
import { Color3 } from "@babylonjs/core/Maths/math.color";
import { PointLight } from "@babylonjs/core/Lights/pointLight";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import { IScript } from "babylonjs-editor-tools";

export default class CamaraControl implements IScript {
  public constructor(public camera: ArcRotateCamera) {}

  public onStart(): void {
    const escena = this.camera.getScene();
    escena.activeCamera = this.camera;

    escena.meshes.forEach((m) => {
      m.showBoundingBox = false;
    });

    const objetivo = escena.getMeshByName("box") as Mesh;
    if (objetivo) {
      const pos = objetivo.getAbsolutePosition();
      this.camera.setTarget(pos);

      // Limites y Culling
      this.camera.radius = 8;
      this.camera.lowerRadiusLimit = 4;
      this.camera.upperRadiusLimit = 15;
      this.camera.wheelPrecision = 50;
      this.camera.maxZ = 30;

      // Entorno Aislado
      const matFondo = new StandardMaterial("matFondoArc", escena);
      matFondo.emissiveColor = new Color3(0.02, 0.02, 0.03);
      matFondo.disableLighting = true;
      matFondo.backFaceCulling = false;

      const fondo = MeshBuilder.CreateSphere(
        "fondoArc",
        { diameter: 28 },
        escena,
      );
      fondo.position = pos;
      fondo.material = matFondo;

      const matPedestal = new StandardMaterial("matPedestal", escena);
      matPedestal.diffuseColor = new Color3(0.1, 0.1, 0.15);
      matPedestal.specularColor = new Color3(0, 0.8, 1);
      matPedestal.emissiveColor = new Color3(0, 0.1, 0.2);

      const pedestal = MeshBuilder.CreateCylinder(
        "pedestalArc",
        { diameter: 5, height: 0.2 },
        escena,
      );
      pedestal.position = new Vector3(pos.x, pos.y - 1.5, pos.z);
      pedestal.material = matPedestal;

      const anillo = MeshBuilder.CreateTorus(
        "anilloArc",
        { diameter: 6, thickness: 0.05 },
        escena,
      );
      anillo.position = new Vector3(pos.x, pos.y - 1.4, pos.z);
      const matAnillo = new StandardMaterial("matAnilloArc", escena);
      matAnillo.emissiveColor = new Color3(0, 1, 1);
      anillo.material = matAnillo;

      const luz = new PointLight(
        "luzArc",
        new Vector3(pos.x + 2, pos.y + 4, pos.z - 3),
        escena,
      );
      luz.intensity = 1.2;
      luz.diffuse = new Color3(0.9, 0.9, 1);
    }
  }
}
