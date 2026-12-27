import * as THREE from './three.module.js';
export class Cyclops { constructor(V) { this.V = V; this.obj = new THREE.Mesh(new THREE.BoxGeometry(20, 80, 20), new THREE.MeshBasicMaterial({ color: 0xff0000 })); this.n = 0; }
  place(x, s, ground) { this.x = x; this.s = s; this.y = ground(x, s); this.placed = (this.placed || 0) + 1; }
  update(dt, T, p) { this.n++; if (window.CYTHROW) throw new Error('boom'); this.s += dt * 5; this.obj.position.set(this.x, this.y + 40, -(this.s - this.V.O)); } }
