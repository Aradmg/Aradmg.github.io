import * as THREE from "three";
import { clamp, damp } from "./util.js";

// A small camera rig: every view is a pose (camera position + target).
// Moving between poses swings the camera around the target, and the visitor can
// drag to look around within limits. setViewOffset shifts the picture left (or up
// on phones) when the side panel is open so the station stays in view.
export class Rig {
  constructor(camera, reduced = false) {
    this.cam = camera;
    this.reduced = reduced;
    this.tgt = new THREE.Vector3();
    this.gTgt = new THREE.Vector3();
    this.sph = new THREE.Spherical(10, 1, 0.8);
    this.gSph = new THREE.Spherical(10, 1, 0.8);
    this.yaw = 0; this.gYaw = 0;
    this.pitch = 0; this.gPitch = 0;
    this.zoom = 1; this.gZoom = 1;
    this.lim = { yaw: 0.5, pitch: 0.22 };
    this.off = { x: 0, y: 0, gx: 0, gy: 0 };
    this.fit = 1; // extra distance for narrow screens
    this.moving = 0;
    this._v = new THREE.Vector3();
  }

  go(pose, { instant = false, yaw = 0.5, pitch = 0.22, scale = 1 } = {}) {
    this.gTgt.fromArray(pose.target);
    const off = new THREE.Vector3().fromArray(pose.pos).sub(this.gTgt);
    const s = new THREE.Spherical().setFromVector3(off);
    // take the shortest way round
    let dth = s.theta - this.sph.theta;
    while (dth > Math.PI) dth -= Math.PI * 2;
    while (dth < -Math.PI) dth += Math.PI * 2;
    this.gSph.set(s.radius * scale, s.phi, this.sph.theta + dth);
    this.gYaw = 0; this.gPitch = 0; this.gZoom = 1;
    this.lim = { yaw, pitch };
    this.moving = 1.6;
    if (instant || this.reduced) this.snap();
  }

  snap() {
    this.tgt.copy(this.gTgt);
    this.sph.copy(this.gSph);
    this.yaw = this.gYaw; this.pitch = this.gPitch; this.zoom = this.gZoom;
    this.off.x = this.off.gx; this.off.y = this.off.gy;
  }

  drag(dx, dy) {
    this.gYaw = clamp(this.gYaw - dx * 0.0032, -this.lim.yaw, this.lim.yaw);
    this.gPitch = clamp(this.gPitch - dy * 0.0024, -this.lim.pitch, this.lim.pitch);
  }

  wheel(dy) {
    this.gZoom = clamp(this.gZoom * (1 + dy * 0.0009), 0.72, 1.28);
  }

  setOffset(x, y) { this.off.gx = x; this.off.gy = y; }

  update(dt, w, h) {
    const k = this.reduced ? 30 : 3.4;
    this.tgt.x = damp(this.tgt.x, this.gTgt.x, k, dt);
    this.tgt.y = damp(this.tgt.y, this.gTgt.y, k, dt);
    this.tgt.z = damp(this.tgt.z, this.gTgt.z, k, dt);
    this.sph.radius = damp(this.sph.radius, this.gSph.radius, k, dt);
    this.sph.phi = damp(this.sph.phi, this.gSph.phi, k, dt);
    this.sph.theta = damp(this.sph.theta, this.gSph.theta, k, dt);
    this.yaw = damp(this.yaw, this.gYaw, 6, dt);
    this.pitch = damp(this.pitch, this.gPitch, 6, dt);
    this.zoom = damp(this.zoom, this.gZoom, 6, dt);
    this.off.x = damp(this.off.x, this.off.gx, 5, dt);
    this.off.y = damp(this.off.y, this.off.gy, 5, dt);
    this.moving = Math.max(0, this.moving - dt);

    const s = new THREE.Spherical(
      this.sph.radius * this.zoom * this.fit,
      clamp(this.sph.phi + this.pitch, 0.18, 1.52),
      this.sph.theta + this.yaw
    );
    this._v.setFromSpherical(s).add(this.tgt);
    this.cam.position.copy(this._v);
    this.cam.lookAt(this.tgt);
    if (Math.abs(this.off.x) > 0.5 || Math.abs(this.off.y) > 0.5) {
      this.cam.setViewOffset(w, h, Math.round(this.off.x), Math.round(this.off.y), w, h);
    } else if (this.cam.view && this.cam.view.enabled) {
      this.cam.clearViewOffset();
    }
  }
}
