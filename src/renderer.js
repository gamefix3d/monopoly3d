import * as THREE from 'three';
import { BOARD_SPACES, COLOR_GROUPS } from './monopoly-engine.js';
import { getBoardTheme, getTokenStyle } from './themes.js';

const HALF = 6.2;
const CORNER_SIZE = 1.65;
const EDGE_W = (HALF * 2 - CORNER_SIZE * 2) / 7; // ~1.30
const EDGE_D = CORNER_SIZE;

function makeLabelTexture(title, subtitle = '', accent = null, bgHex = '#f8fafc', textHex = '#0f172a') {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');

  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = 'rgba(15,23,42,0.28)';
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, 250, 250);

  if (accent) {
    ctx.fillStyle = accent;
    ctx.fillRect(6, 6, 244, 56);
    ctx.strokeStyle = 'rgba(15,23,42,0.25)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(6, 62);
    ctx.lineTo(250, 62);
    ctx.stroke();
  }

  ctx.fillStyle = textHex;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const words = title.split(' ');
  ctx.font = '800 28px Inter, system-ui, sans-serif';
  if (words.length <= 1 || title.length <= 10) {
    ctx.fillText(title, 128, accent ? 138 : 112);
  } else {
    const mid = Math.ceil(words.length / 2);
    ctx.fillText(words.slice(0, mid).join(' '), 128, accent ? 122 : 96);
    ctx.fillText(words.slice(mid).join(' '), 128, accent ? 156 : 130);
  }

  if (subtitle) {
    ctx.font = '700 22px JetBrains Mono, monospace';
    ctx.fillStyle = 'rgba(15,23,42,0.72)';
    ctx.fillText(subtitle, 128, 212);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 4;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeCenterTexture(bgHex, trimHex) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');

  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 512, 512);

  ctx.strokeStyle = trimHex;
  ctx.lineWidth = 6;
  ctx.strokeRect(24, 24, 464, 464);

  ctx.save();
  ctx.translate(256, 256);
  ctx.rotate(-Math.PI / 4);

  ctx.fillStyle = '#dc2626';
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 5;
  ctx.fillRect(-190, -44, 380, 88);
  ctx.strokeRect(-190, -44, 380, 88);

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 44px Inter, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('MONOPOLY', 0, -4);

  ctx.fillStyle = '#fde047';
  ctx.font = '800 20px JetBrains Mono, monospace';
  ctx.fillText('SPEED EDITION', 0, 28);
  ctx.restore();

  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 4;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeDiceFaceTexture(pipCount, bgColor, pipColor = '#ffffff') {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 6;
  ctx.strokeRect(4, 4, 120, 120);

  const coords = {
    1: [[64, 64]],
    2: [[36, 36], [92, 92]],
    3: [[36, 36], [64, 64], [92, 92]],
    4: [[36, 36], [92, 36], [36, 92], [92, 92]],
    5: [[36, 36], [92, 36], [64, 64], [36, 92], [92, 92]],
    6: [[36, 32], [92, 32], [36, 64], [92, 64], [36, 96], [92, 96]],
  }[pipCount] || [[64, 64]];

  ctx.fillStyle = pipColor;
  for (const [x, y] of coords) {
    ctx.beginPath();
    ctx.arc(x, y, 11, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function getSpaceLayout(index) {
  const edgeOffset = HALF - CORNER_SIZE / 2;
  const startEdge = HALF - CORNER_SIZE - EDGE_W / 2;

  if (index === 0) return { x: edgeOffset, z: edgeOffset, rotY: 0, corner: true };
  if (index >= 1 && index <= 7) {
    const k = index - 1;
    return { x: startEdge - k * EDGE_W, z: edgeOffset, rotY: 0, corner: false };
  }
  if (index === 8) return { x: -edgeOffset, z: edgeOffset, rotY: Math.PI / 2, corner: true };
  if (index >= 9 && index <= 15) {
    const k = index - 9;
    return { x: -edgeOffset, z: startEdge - k * EDGE_W, rotY: -Math.PI / 2, corner: false };
  }
  if (index === 16) return { x: -edgeOffset, z: -edgeOffset, rotY: Math.PI, corner: true };
  if (index >= 17 && index <= 23) {
    const k = index - 17;
    return { x: -startEdge + k * EDGE_W, z: -edgeOffset, rotY: Math.PI, corner: false };
  }
  if (index === 24) return { x: edgeOffset, z: -edgeOffset, rotY: -Math.PI / 2, corner: true };
  // 25..31
  const k = index - 25;
  return { x: edgeOffset, z: -startEdge + k * EDGE_W, rotY: Math.PI / 2, corner: false };
}

function buildTokenMesh(shape, material) {
  const g = new THREE.Group();

  if (shape === 'hat') {
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.4, 0.07, 24), material);
    brim.position.y = 0.04;
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.27, 0.44, 24), material);
    crown.position.y = 0.28;
    const band = new THREE.Mesh(
      new THREE.CylinderGeometry(0.265, 0.275, 0.08, 24),
      new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.3, metalness: 0.5 })
    );
    band.position.y = 0.12;
    g.add(brim, crown, band);
  } else if (shape === 'car') {
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.16, 0.68), material);
    body.position.y = 0.12;
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.34), material);
    cabin.position.set(0, 0.25, -0.04);
    const wheelGeo = new THREE.CylinderGeometry(0.09, 0.09, 0.48, 16);
    wheelGeo.rotateZ(Math.PI / 2);
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.6 });
    const w1 = new THREE.Mesh(wheelGeo, wheelMat);
    w1.position.set(0, 0.09, 0.2);
    const w2 = new THREE.Mesh(wheelGeo, wheelMat);
    w2.position.set(0, 0.09, -0.2);
    g.add(body, cabin, w1, w2);
  } else if (shape === 'gem') {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.1, 8), material);
    base.position.y = 0.05;
    const oct = new THREE.Mesh(new THREE.OctahedronGeometry(0.26, 0), material);
    oct.position.y = 0.34;
    g.add(base, oct);
  } else {
    // crown
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.34, 0.14, 20), material);
    base.position.y = 0.07;
    const mid = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.26, 0.24, 6), material);
    mid.position.y = 0.25;
    const spire = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 12), material);
    spire.position.y = 0.44;
    g.add(base, mid, spire);
  }

  g.traverse((obj) => {
    if (obj.isMesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });
  return g;
}

export class MonopolyRenderer {
  constructor(canvas, prefs = {}) {
    this.canvas = canvas;
    this.boardTheme = getBoardTheme(prefs.boardId);
    this.tokenStyle = getTokenStyle(prefs.tokensId);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    this.spherical = { radius: 17.5, phi: 0.82, theta: 0.35 };
    this.target = new THREE.Vector3(0, 0, 0);
    this._updateCamera();

    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this._setupLights();
    this._buildBoard();
    this._buildDice();
    this.tokenGroups = [];
    this.tokenMaterials = [];
    this.tokenAnims = {};
    this.diceAnims = {};

    this._setupOrbit();
    this._resize();
    this._onResize = () => this._resize();
    window.addEventListener('resize', this._onResize);

    this._lastTime = performance.now();
    this._running = true;
    this._loop();
  }

  _setupLights() {
    this.scene.add(new THREE.AmbientLight(0xffffff, 0.72));
    const dir = new THREE.DirectionalLight(0xfffbeb, 1.25);
    dir.position.set(8, 16, 10);
    dir.castShadow = true;
    dir.shadow.mapSize.set(2048, 2048);
    dir.shadow.camera.near = 2;
    dir.shadow.camera.far = 40;
    const d = 9;
    dir.shadow.camera.left = -d;
    dir.shadow.camera.right = d;
    dir.shadow.camera.top = d;
    dir.shadow.camera.bottom = -d;
    this.scene.add(dir);

    const rim = new THREE.DirectionalLight(0x38bdf8, 0.35);
    rim.position.set(-10, 8, -8);
    this.scene.add(rim);
  }

  _buildBoard() {
    if (this.boardGroup) this.scene.remove(this.boardGroup);
    this.boardGroup = new THREE.Group();
    this.ownershipMarkers = {};
    this.roundLights = [];

    // Outer frame
    const frameMat = new THREE.MeshStandardMaterial({
      color: this.boardTheme.frame,
      roughness: 0.55,
      metalness: 0.25,
    });
    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(HALF * 2 + 0.55, 0.36, HALF * 2 + 0.55),
      frameMat
    );
    frame.position.y = -0.2;
    frame.receiveShadow = true;
    this.boardGroup.add(frame);

    // Trim ring
    const trim = new THREE.Mesh(
      new THREE.BoxGeometry(HALF * 2 + 0.14, 0.08, HALF * 2 + 0.14),
      new THREE.MeshStandardMaterial({ color: this.boardTheme.trim, roughness: 0.35, metalness: 0.45 })
    );
    trim.position.y = -0.02;
    this.boardGroup.add(trim);

    // Center felt
    const innerSize = HALF * 2 - CORNER_SIZE * 2;
    const centerHex = '#' + this.boardTheme.center.toString(16).padStart(6, '0');
    const trimHex = '#' + this.boardTheme.trim.toString(16).padStart(6, '0');
    const centerMat = new THREE.MeshStandardMaterial({
      map: makeCenterTexture(centerHex, trimHex),
      roughness: 0.78,
    });
    const centerMesh = new THREE.Mesh(new THREE.BoxGeometry(innerSize, 0.08, innerSize), centerMat);
    centerMesh.position.y = 0.01;
    centerMesh.receiveShadow = true;
    this.boardGroup.add(centerMesh);

    // 4 Round indicator lights near center
    for (let i = 0; i < 4; i++) {
      const lightMat = new THREE.MeshStandardMaterial({
        color: 0x334155,
        emissive: 0x000000,
        roughness: 0.3,
      });
      const bulb = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.08, 16), lightMat);
      bulb.position.set(-1.05 + i * 0.7, 0.06, -3.5);
      this.boardGroup.add(bulb);
      this.roundLights.push(lightMat);
    }

    // 32 Spaces
    const deckHex = '#' + this.boardTheme.deck.toString(16).padStart(6, '0');
    for (const space of BOARD_SPACES) {
      const layout = getSpaceLayout(space.index);
      const w = layout.corner ? CORNER_SIZE : EDGE_W;
      const d = layout.corner ? CORNER_SIZE : EDGE_D;

      let accent = null;
      let sub = '';
      let bg = deckHex;
      if (space.type === 'property') {
        accent = COLOR_GROUPS[space.group].color;
        sub = 'M1,000';
      } else if (space.type === 'go') {
        accent = '#10b981';
        sub = '+M1,000';
      } else if (space.type === 'jail') {
        accent = '#f59e0b';
        sub = 'UNLOCKED';
      } else if (space.type === 'gotojail') {
        accent = '#ef4444';
        sub = 'ZOOM!';
      }

      const topTex = makeLabelTexture(space.short, sub, accent, bg);
      const tileMat = new THREE.MeshStandardMaterial({ map: topTex, roughness: 0.6 });
      const sideMat = new THREE.MeshStandardMaterial({ color: this.boardTheme.border, roughness: 0.7 });
      const tile = new THREE.Mesh(new THREE.BoxGeometry(w - 0.03, 0.1, d - 0.03), [
        sideMat, sideMat, tileMat, sideMat, sideMat, sideMat,
      ]);
      tile.position.set(layout.x, 0.03, layout.z);
      tile.rotation.y = layout.rotY;
      tile.receiveShadow = true;
      this.boardGroup.add(tile);

      if (space.type === 'property') {
        const markerMat = new THREE.MeshStandardMaterial({
          color: 0xffffff,
          roughness: 0.25,
          metalness: 0.4,
        });
        const marker = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 0.32), markerMat);
        // Place marker on inner edge of the property space
        const inset = 0.56;
        const dx = Math.sin(layout.rotY) * inset;
        const dz = -Math.cos(layout.rotY) * inset;
        marker.position.set(layout.x + dx, 0.16, layout.z + dz);
        marker.visible = false;
        marker.castShadow = true;
        this.boardGroup.add(marker);
        this.ownershipMarkers[space.index] = marker;
      }
    }

    this.scene.add(this.boardGroup);
  }

  _buildDice() {
    if (this.diceGroup) this.scene.remove(this.diceGroup);
    this.diceGroup = new THREE.Group();
    this.diceMeshes = [];

    const positions = [
      [-1.35, 0.32, 1.35],
      [1.35, 0.32, 1.35],
      [-1.35, 0.32, -1.35],
      [1.35, 0.32, -1.35],
    ];

    for (let i = 0; i < 4; i++) {
      const col = this.tokenStyle.colors[i];
      const mats = [1, 2, 3, 4, 5, 6].map(
        (p) => new THREE.MeshStandardMaterial({ map: makeDiceFaceTexture(p, col), roughness: 0.35 })
      );
      const die = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.56, 0.56), mats);
      die.position.set(...positions[i]);
      die.castShadow = true;
      this.diceGroup.add(die);
      this.diceMeshes.push(die);
    }
    this.scene.add(this.diceGroup);
  }

  syncPlayers(players) {
    // Rebuild tokens if count changed
    if (this.tokenGroups.length !== players.length) {
      for (const tg of this.tokenGroups) this.scene.remove(tg);
      this.tokenGroups = [];
      this.tokenMaterials = [];
      for (let i = 0; i < players.length; i++) {
        const p = players[i];
        const mat = new THREE.MeshStandardMaterial({
          color: this.tokenStyle.colors[i],
          roughness: this.tokenStyle.roughness,
          metalness: this.tokenStyle.metalness,
        });
        const mesh = buildTokenMesh(p.shape, mat);
        this.scene.add(mesh);
        this.tokenGroups.push(mesh);
        this.tokenMaterials.push(mat);
      }
    }

    // Position tokens (with offset when multiple tokens share a space)
    const spaceOccupants = {};
    for (const p of players) {
      if (!spaceOccupants[p.position]) spaceOccupants[p.position] = [];
      spaceOccupants[p.position].push(p.id);
    }

    const offsets = [
      [-0.28, -0.28],
      [0.28, -0.28],
      [-0.28, 0.28],
      [0.28, 0.28],
    ];

    for (const p of players) {
      const tg = this.tokenGroups[p.id];
      if (!tg || this.tokenAnims[p.id]) continue;
      const layout = getSpaceLayout(p.position);
      const occ = spaceOccupants[p.position];
      const slot = occ.indexOf(p.id);
      const off = occ.length > 1 ? offsets[slot % 4] : [0, 0];
      tg.position.set(layout.x + off[0], 0.08, layout.z + off[1]);
    }
  }

  animateMove(playerId, toSpaceIndex, players) {
    const tg = this.tokenGroups[playerId];
    if (!tg) return;
    const layout = getSpaceLayout(toSpaceIndex);
    const start = tg.position.clone();
    const end = new THREE.Vector3(layout.x, 0.08, layout.z);
    this.tokenAnims[playerId] = {
      start,
      end,
      elapsed: 0,
      duration: 0.34,
      players,
    };
  }

  animateDie(playerId, roll) {
    const die = this.diceMeshes[playerId];
    if (!die) return;
    const targetRot = {
      1: [0, 0, Math.PI / 2],
      2: [0, 0, -Math.PI / 2],
      3: [0, 0, 0],
      4: [Math.PI, 0, 0],
      5: [-Math.PI / 2, 0, 0],
      6: [Math.PI / 2, 0, 0],
    }[roll] || [0, 0, 0];

    this.diceAnims[playerId] = {
      elapsed: 0,
      duration: 0.42,
      targetRot,
    };
  }

  syncBoardState(owners, round) {
    for (const [idxStr, marker] of Object.entries(this.ownershipMarkers)) {
      const ownerId = owners[Number(idxStr)];
      if (ownerId === undefined) {
        marker.visible = false;
      } else {
        marker.visible = true;
        marker.material.color.set(this.tokenStyle.colors[ownerId]);
      }
    }

    for (let i = 0; i < 4; i++) {
      const mat = this.roundLights[i];
      if (!mat) continue;
      if (i < round) {
        mat.color.setHex(0xef4444);
        mat.emissive.setHex(0xdc2626);
      } else {
        mat.color.setHex(0x334155);
        mat.emissive.setHex(0x000000);
      }
    }
  }

  setTheme(boardId, tokensId) {
    this.boardTheme = getBoardTheme(boardId);
    this.tokenStyle = getTokenStyle(tokensId);
    this._buildBoard();
    this._buildDice();
    for (let i = 0; i < this.tokenMaterials.length; i++) {
      const mat = this.tokenMaterials[i];
      mat.color.set(this.tokenStyle.colors[i]);
      mat.roughness = this.tokenStyle.roughness;
      mat.metalness = this.tokenStyle.metalness;
    }
  }

  _updateCamera() {
    const { radius, phi, theta } = this.spherical;
    const x = radius * Math.sin(phi) * Math.sin(theta);
    const y = radius * Math.cos(phi);
    const z = radius * Math.sin(phi) * Math.cos(theta);
    this.camera.position.set(x, y, z);
    this.camera.lookAt(this.target);
  }

  _setupOrbit() {
    let dragging = false;
    let prev = { x: 0, y: 0 };

    this.canvas.addEventListener('pointerdown', (e) => {
      dragging = true;
      prev = { x: e.clientX, y: e.clientY };
      this.canvas.setPointerCapture(e.pointerId);
    });

    this.canvas.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - prev.x;
      const dy = e.clientY - prev.y;
      prev = { x: e.clientX, y: e.clientY };
      this.spherical.theta -= dx * 0.007;
      this.spherical.phi = Math.max(0.28, Math.min(1.32, this.spherical.phi - dy * 0.007));
      this._updateCamera();
    });

    const endDrag = () => { dragging = false; };
    this.canvas.addEventListener('pointerup', endDrag);
    this.canvas.addEventListener('pointercancel', endDrag);

    this.canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      this.spherical.radius = Math.max(11, Math.min(26, this.spherical.radius + e.deltaY * 0.012));
      this._updateCamera();
    }, { passive: false });
  }

  _resize() {
    const rect = this.canvas.parentElement.getBoundingClientRect();
    const w = Math.max(1, rect.width);
    const h = Math.max(1, rect.height);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
  }

  _loop() {
    if (!this._running) return;
    requestAnimationFrame(() => this._loop());
    const now = performance.now();
    const dt = Math.min(0.05, (now - this._lastTime) / 1000);
    this._lastTime = now;

    for (const [idStr, anim] of Object.entries(this.tokenAnims)) {
      anim.elapsed += dt;
      const t = Math.min(1, anim.elapsed / anim.duration);
      const tg = this.tokenGroups[Number(idStr)];
      if (tg) {
        tg.position.lerpVectors(anim.start, anim.end, t);
        tg.position.y = 0.08 + Math.sin(t * Math.PI) * 0.75;
      }
      if (t >= 1) {
        delete this.tokenAnims[idStr];
        if (anim.players) this.syncPlayers(anim.players);
      }
    }

    for (const [idStr, anim] of Object.entries(this.diceAnims)) {
      anim.elapsed += dt;
      const t = Math.min(1, anim.elapsed / anim.duration);
      const die = this.diceMeshes[Number(idStr)];
      if (die) {
        die.position.y = 0.32 + Math.sin(t * Math.PI) * 1.1;
        die.rotation.set(
          anim.targetRot[0] + (1 - t) * Math.PI * 4,
          anim.targetRot[1] + (1 - t) * Math.PI * 3,
          anim.targetRot[2]
        );
      }
      if (t >= 1) delete this.diceAnims[idStr];
    }

    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this._running = false;
    window.removeEventListener('resize', this._onResize);
    this.renderer.dispose();
  }
}
