// Núcleo de Energía Dinámico
import { Mesh } from "@babylonjs/core/Meshes/mesh";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import { IScript, visibleAsNumber } from "babylonjs-editor-tools";

export default class SceneComponent implements IScript {
  @visibleAsNumber("Speed", {
    min: 0,
    max: 0.1,
  })
  private _speed: number = 0.04;

  @visibleAsNumber("Float Amplitude", {
    min: 0,
    max: 2,
  })
  private _floatAmplitude: number = 0.5;

  private _time: number = 0;
  private _initialY: number = 0;

  public constructor(public mesh: Mesh) {}

  public onStart(): void {
    this._initialY = this.mesh.position.y;
  }

  public onUpdate(): void {
    const ratio = this.mesh.getScene().getAnimationRatio();
    this._time += 0.03 * ratio;

    // Rotación
    this.mesh.rotate(Vector3.UpReadOnly, this._speed * ratio);
    this.mesh.rotate(Vector3.RightReadOnly, this._speed * 0.4 * ratio);

    // Levitación
    this.mesh.position.y =
      this._initialY + Math.sin(this._time) * this._floatAmplitude;
  }
}
