// ============================================================================
// ControllerSurface2D - Minimal Translucent Floating 2D SVG MIDI Overlay
// Simplified geometry with crisp small-scale animations & button shockwaves.
// ============================================================================
class ControllerSurface2D {

  constructor(container, options = {}) {
      this.container = container || document.body;
      this.profile = options.profile || {};
      this.controlsMap = options.controlsMap || {};
      this.embeddedInParent = Boolean(options.embeddedInParent);
      this.onControl = typeof options.onControl === 'function' ? options.onControl : null;
      this.onLearnHold = typeof options.onLearnHold === 'function' ? options.onLearnHold : null;
      this.onSwitchTo3D = typeof options.onSwitchTo3D === 'function' ? options.onSwitchTo3D : null;
      this.stateId = options.stateId || `dj2d_${this.profile.id || 'default'}`;

      this.dims = this.profile.dimensions || { width: 210, depth: 140, cornerRadius: 9 };
      this.aspectRatio = Math.max(0.4, (this.dims.width || 210) / (this.dims.depth || 140));
      this.minWidth = Number(options.minWidth) || 130;
      this.maxWidth = Number(options.maxWidth) || 880;
      this.width = Math.max(this.minWidth, Math.min(this.maxWidth, Number(options.width) || 260));
      this.show3DToggle = options.show3DToggle !== false && Boolean(this.onSwitchTo3D);

      this.root = null;
      this.svg = null;
      this._nodes = new Map();
      this._anims = new Map();
      this._animRaf = 0;
      this._animLastTs = 0;
      this._activeDrag = null;
      this._windowHandlers = null;

      this._build();
    }
  _svgEl(tag, attrs = {}) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v !== undefined && v !== null) el.setAttribute(k, String(v));
    }
    return el;
  }

  _arcPath(r, a0, a1) {
    const x0 = Math.cos(a0) * r;
    const y0 = Math.sin(a0) * r;
    const x1 = Math.cos(a1) * r;
    const y1 = Math.sin(a1) * r;
    const large = (a1 - a0) > Math.PI ? 1 : 0;
    return `M ${x0.toFixed(2)} ${y0.toFixed(2)} A ${r.toFixed(2)} ${r.toFixed(2)} 0 ${large} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`;
  }

  _loadLayoutState() {
    try {
      const raw = localStorage.getItem(this.stateId);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : null;
    } catch (e) {
      return null;
    }
  }

  _saveLayoutState() {
    if (!this.root) return;
    try {
      const left = parseFloat(this.root.style.left);
      const top = parseFloat(this.root.style.top);
      localStorage.setItem(this.stateId, JSON.stringify({
        left: Number.isFinite(left) ? left : null,
        top: Number.isFinite(top) ? top : null,
        width: this.width
      }));
    } catch (e) {}
  }

  _build() {
        const saved = this.embeddedInParent ? null : this._loadLayoutState();
        if (saved && Number.isFinite(saved.width)) {
          this.width = Math.max(this.minWidth, Math.min(this.maxWidth, saved.width));
        }
        const footerH = 20;
        const height = Math.round(this.width / this.aspectRatio) + footerH;

        const isBody = this.container === document.body;
        const root = document.createElement('div');
        root.className = 'dj2d-overlay';
        if (this.embeddedInParent) {
          root.style.cssText = [
            'position:relative',
            'width:100%',
            `height:${Math.round(this.width / this.aspectRatio) + footerH}px`,
            'display:flex',
            'flex-direction:column',
            'background:rgba(10, 14, 21, 0.78)',
            'border:1px solid rgba(56, 189, 248, 0.24)',
            'border-radius:8px',
            'padding:4px 4px 2px 4px',
            'box-sizing:border-box',
            'user-select:none',
            'touch-action:none',
            'overflow:visible'
          ].join(';');
        } else {
          root.style.cssText = [
            `position:${isBody ? 'fixed' : 'absolute'}`,
            `width:${this.width}px`,
            `height:${height}px`,
            'display:flex',
            'flex-direction:column',
            'background:rgba(10, 14, 21, 0.58)',
            'backdrop-filter:blur(6px)',
            '-webkit-backdrop-filter:blur(6px)',
            'border:1px solid rgba(255, 255, 255, 0.14)',
            'border-radius:10px',
            'box-shadow:0 8px 26px rgba(0, 0, 0, 0.45)',
            'padding:5px 5px 3px 5px',
            'box-sizing:border-box',
            'user-select:none',
            'touch-action:none',
            'cursor:grab',
            'z-index:99000',
            'overflow:visible'
          ].join(';');

          const parentW = isBody ? window.innerWidth : (this.container.clientWidth || window.innerWidth);
          const parentH = isBody ? window.innerHeight : (this.container.clientHeight || window.innerHeight);
          const initLeft = (saved && Number.isFinite(saved.left))
            ? Math.max(8, Math.min(parentW - 60, saved.left))
            : Math.max(12, parentW - this.width - 20);
          const initTop = (saved && Number.isFinite(saved.top))
            ? Math.max(8, Math.min(parentH - 50, saved.top))
            : Math.max(12, parentH - height - 20);
          root.style.left = `${initLeft}px`;
          root.style.top = `${initTop}px`;
        }

        let switchBtn = null;
        if (this.show3DToggle) {
          switchBtn = document.createElement('button');
          switchBtn.type = 'button';
          switchBtn.textContent = '3D';
          switchBtn.title = 'Switch to 3D Controller View';
          switchBtn.style.cssText = [
            'position:absolute',
            'top:4px',
            'right:4px',
            'z-index:5',
            'padding:1px 6px',
            'font-size:10px',
            'font-weight:700',
            'font-family:monospace',
            'color:#7dd3fc',
            'background:rgba(12, 24, 38, 0.86)',
            'border:1px solid rgba(56, 189, 248, 0.45)',
            'border-radius:4px',
            'cursor:pointer',
            'opacity:0.65',
            'transition:opacity 0.15s ease'
          ].join(';');
          switchBtn.addEventListener('pointerdown', (e) => e.stopPropagation());
          switchBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.onSwitchTo3D?.();
          });
          root.appendChild(switchBtn);
        }

        let resizeGrip = null;
        if (!this.embeddedInParent) {
          resizeGrip = document.createElement('div');
          resizeGrip.title = 'Drag to resize';
          resizeGrip.style.cssText = [
            'position:absolute',
            'right:2px',
            'bottom:2px',
            'width:14px',
            'height:14px',
            'cursor:nwse-resize',
            'z-index:5',
            'opacity:0.45',
            'transition:opacity 0.15s ease',
            'display:flex',
            'align-items:flex-end',
            'justify-content:flex-end'
          ].join(';');
          const gripSvg = this._svgEl('svg', { viewBox: '0 0 12 12', width: '11', height: '11' });
          gripSvg.style.pointerEvents = 'none';
          gripSvg.appendChild(this._svgEl('path', {
            d: 'M3 11 L11 3 M7 11 L11 7',
            stroke: '#94a3b8',
            'stroke-width': '1.6',
            'stroke-linecap': 'round'
          }));
          resizeGrip.appendChild(gripSvg);
          root.appendChild(resizeGrip);
        }

        root.addEventListener('mouseenter', () => {
          if (switchBtn) switchBtn.style.opacity = '1';
          if (resizeGrip) resizeGrip.style.opacity = '0.95';
        });
        root.addEventListener('mouseleave', () => {
          if (switchBtn) switchBtn.style.opacity = '0.65';
          if (resizeGrip) resizeGrip.style.opacity = '0.45';
        });

        const pad = 5;
        const hw = this.dims.width * 0.5;
        const hd = this.dims.depth * 0.5;
        const vbX = -hw - pad;
        const vbY = -hd - pad;
        const vbW = this.dims.width + pad * 2;
        const vbH = this.dims.depth + pad * 2;

        const svg = this._svgEl('svg', {
          viewBox: `${vbX} ${vbY} ${vbW} ${vbH}`,
          preserveAspectRatio: 'xMidYMid meet',
          width: '100%',
          height: '100%'
        });
        svg.style.display = 'block';
        svg.style.flex = '1';
        svg.style.minHeight = '0';
        svg.style.overflow = 'visible';
        this.svg = svg;
        this._viewBox = { x: vbX, y: vbY, w: vbW, h: vbH };

        svg.appendChild(this._svgEl('rect', {
          x: -hw,
          y: -hd,
          width: this.dims.width,
          height: this.dims.depth,
          rx: this.dims.cornerRadius || 9,
          fill: 'rgba(15, 19, 26, 0.55)',
          stroke: 'rgba(148, 163, 184, 0.28)',
          'stroke-width': '1.4'
        }));

        (this.profile.faders || []).forEach((f) => this._buildFader(svg, f));
        (this.profile.knobs || []).forEach((k) => this._buildKnob(svg, k));
        (this.profile.encoders || []).forEach((e) => this._buildEncoder(svg, e));
        (this.profile.buttons || []).forEach((b) => this._buildButton(svg, b));
        (this.profile.modeLeds || []).forEach((l, idx) => this._buildLed(svg, l, idx));
        if (this.profile.jog) this._buildJog(svg, this.profile.jog);

        const statusStrip = document.createElement('div');
        statusStrip.style.cssText = [
          'display:flex',
          'align-items:center',
          'gap:6px',
          'height:18px',
          'padding:0 14px 0 4px',
          'font-family:ui-monospace,monospace',
          'font-size:9px',
          'color:#cbd5e1',
          'white-space:nowrap',
          'overflow:hidden',
          'text-overflow:ellipsis',
          'pointer-events:none'
        ].join(';');
        this._statusStrip = statusStrip;

        root.append(svg, statusStrip);
        this.container.appendChild(root);
        this.root = root;

        this._bindEvents(root, resizeGrip);
        this.syncAllFromControlsMap();
      }
  _buildOrbitalReticle(parentG, radius, accentHex, strokeW = 1.8, cometR = 1.15) {
    const halo = this._svgEl('g', { opacity: '0', 'pointer-events': 'none' });
    const rotOuter = this._svgEl('g', { transform: 'rotate(0)' });
    const rotVernier = this._svgEl('g', { transform: 'rotate(0)' });

    const segs = [];
    const segCount = 4;
    const step = (Math.PI * 2) / segCount;
    const arcLen = step - 0.44;
    for (let i = 0; i < segCount; i++) {
      const a0 = i * step;
      const p = this._svgEl('path', {
        d: this._arcPath(radius, a0, a0 + arcLen),
        fill: 'none',
        stroke: accentHex,
        'stroke-width': strokeW,
        'stroke-linecap': 'round'
      });
      rotOuter.appendChild(p);
      segs.push(p);
    }

    const comet = this._svgEl('circle', {
      cx: radius,
      cy: 0,
      r: cometR,
      fill: '#ffffff'
    });
    rotOuter.appendChild(comet);

    const verniers = [];
    const vCount = 8;
    const vStep = (Math.PI * 2) / vCount;
    const vLen = vStep - 0.48;
    const vR = radius + strokeW * 1.15;
    for (let i = 0; i < vCount; i++) {
      const a0 = i * vStep;
      const p = this._svgEl('path', {
        d: this._arcPath(vR, a0, a0 + vLen),
        fill: 'none',
        stroke: accentHex,
        'stroke-width': Math.max(0.9, strokeW * 0.55),
        'stroke-linecap': 'round',
        'stroke-opacity': '0.65'
      });
      rotVernier.appendChild(p);
      verniers.push(p);
    }

    halo.append(rotOuter, rotVernier);
    parentG.appendChild(halo);
    return { halo, rotOuter, rotVernier, segs, verniers, comet };
  }

  _buildKnob(svg, def) {
      const g = this._svgEl('g', {
        transform: `translate(${def.x}, ${def.z})`,
        'data-ctrl-id': def.id,
        'data-ctrl-type': 'pot',
        style: 'cursor:ns-resize'
      });
      const titleEl = this._svgEl('title');
      titleEl.textContent = def.label || def.id;

      const ring = this._svgEl('circle', {
        cx: 0, cy: 0, r: 8.6,
        fill: 'none',
        stroke: 'transparent',
        'stroke-width': '1.8'
      });
      const body = this._svgEl('circle', {
        cx: 0, cy: 0, r: 6.8,
        fill: '#181c24',
        stroke: '#64748b',
        'stroke-width': '1.3'
      });
      const rot = this._svgEl('g', { transform: 'rotate(0)' });
      const ptrHex = def.pointerColor === 0xdc2626 ? '#ef4444' : '#f1f5f9';
      const ptr = this._svgEl('line', {
        x1: 0, y1: -1.0, x2: 0, y2: -6.2,
        stroke: ptrHex,
        'stroke-width': '2.4',
        'stroke-linecap': 'round'
      });
      rot.appendChild(ptr);

      const orbital = this._buildOrbitalReticle(g, 9.2, '#38bdf8', 1.75, 1.15);
      g.append(titleEl, ring, body, rot);
      svg.appendChild(g);
      this._nodes.set(def.id, { kind: 'pot', def, g, titleEl, ring, body, rot, orbital, defaultAccent: '#38bdf8' });
    }

  _buildEncoder(svg, def) {
      const g = this._svgEl('g', {
        transform: `translate(${def.x}, ${def.z})`,
        'data-ctrl-id': def.id,
        'data-ctrl-type': 'encoder',
        style: 'cursor:ns-resize'
      });
      const titleEl = this._svgEl('title');
      titleEl.textContent = def.label || def.id;

      const ring = this._svgEl('circle', {
        cx: 0, cy: 0, r: 9.4,
        fill: 'none',
        stroke: 'transparent',
        'stroke-width': '2.1'
      });
      const body = this._svgEl('circle', {
        cx: 0, cy: 0, r: 7.5,
        fill: '#161a22',
        stroke: '#64748b',
        'stroke-width': '1.3'
      });
      const rot = this._svgEl('g', { transform: 'rotate(0)' });
      const marker = this._svgEl('circle', {
        cx: 0, cy: -4.8, r: 1.55,
        fill: '#a3e635'
      });
      rot.appendChild(marker);

      const orbital = this._buildOrbitalReticle(g, 9.9, '#a3e635', 1.75, 1.15);
      g.append(titleEl, ring, body, rot);
      svg.appendChild(g);
      this._nodes.set(def.id, { kind: 'encoder', def, g, titleEl, ring, body, rot, marker, orbital, defaultAccent: '#a3e635' });
    }

  _buildFader(svg, def) {
      const isH = Boolean(def.horizontal);
      const travel = def.travel || 45;
      const g = this._svgEl('g', {
        transform: `translate(${def.x}, ${def.z})`,
        'data-ctrl-id': def.id,
        'data-ctrl-type': isH ? 'crossfader' : 'fader',
        style: isH ? 'cursor:ew-resize' : 'cursor:ns-resize'
      });
      const titleEl = this._svgEl('title');
      titleEl.textContent = def.label || def.id;

      const hit = this._svgEl('rect', {
        x: isH ? -(travel * 0.5 + 8) : -11,
        y: isH ? -11 : -(travel * 0.5 + 8),
        width: isH ? travel + 16 : 22,
        height: isH ? 22 : travel + 16,
        fill: 'transparent'
      });

      const track = this._svgEl('line', {
        x1: isH ? -travel * 0.5 : 0,
        y1: isH ? 0 : -travel * 0.5,
        x2: isH ? travel * 0.5 : 0,
        y2: isH ? 0 : travel * 0.5,
        stroke: '#07090d',
        'stroke-width': '4.6',
        'stroke-linecap': 'round'
      });

      const rail = this._svgEl('line', {
        x1: isH ? -travel * 0.5 : 0,
        y1: isH ? 0 : -travel * 0.5,
        x2: isH ? travel * 0.5 : 0,
        y2: isH ? 0 : travel * 0.5,
        stroke: 'rgba(148, 163, 184, 0.38)',
        'stroke-width': '1.4',
        'stroke-linecap': 'round'
      });

      const trail = this._svgEl('line', {
        x1: 0, y1: 0, x2: 0, y2: 0,
        stroke: '#38bdf8',
        'stroke-width': '3.0',
        'stroke-linecap': 'round',
        opacity: '0'
      });

      const cap = this._svgEl('g', { transform: 'translate(0, 0)' });
      const capW = isH ? 8.2 : 16.5;
      const capH = isH ? 16.5 : 8.2;

      const capGlow = this._svgEl('rect', {
        x: -(capW + 4.4) * 0.5,
        y: -(capH + 4.4) * 0.5,
        width: capW + 4.4,
        height: capH + 4.4,
        rx: 3.0,
        fill: 'none',
        stroke: '#38bdf8',
        'stroke-width': '1.8',
        opacity: '0'
      });

      const capRect = this._svgEl('rect', {
        x: -capW * 0.5,
        y: -capH * 0.5,
        width: capW,
        height: capH,
        rx: 2.0,
        fill: '#202632',
        stroke: '#64748b',
        'stroke-width': '1.2'
      });
      const capLine = this._svgEl('line', {
        x1: isH ? 0 : -capW * 0.44,
        y1: isH ? -capH * 0.44 : 0,
        x2: isH ? 0 : capW * 0.44,
        y2: isH ? capH * 0.44 : 0,
        stroke: '#9be024',
        'stroke-width': '2.2',
        'stroke-linecap': 'round'
      });
      cap.append(capGlow, capRect, capLine);

      g.append(titleEl, hit, track, rail, trail, cap);
      svg.appendChild(g);
      this._nodes.set(def.id, {
        kind: isH ? 'crossfader' : 'fader',
        def, g, titleEl, rail, trail, cap, capGlow, capRect, capLine, travel, isH,
        defaultAccent: '#38bdf8'
      });
    }

  _buildButton(svg, def) {
      const g = this._svgEl('g', {
        transform: `translate(${def.x}, ${def.z})`,
        'data-ctrl-id': def.id,
        'data-ctrl-type': 'button',
        style: 'cursor:pointer'
      });
      const titleEl = this._svgEl('title');
      titleEl.textContent = def.label || def.id;

      const hex = '#' + (def.color || 0x38bdf8).toString(16).padStart(6, '0');
      const rippleHex = def.illuminated ? hex : '#84cc16';
      const isSq = def.shape === 'square';
      const size = Math.max(6.2, def.size || 10.6);
      const r = Math.max(3.4, (def.size || 11.4) * 0.5);
      const rippleR = Math.max(5.8, r);
      const rippleSq = Math.max(10.0, size);

      const makePadShape = (extra = 0, attrs = {}) => {
        if (isSq) {
          const s = size + extra;
          return this._svgEl('rect', {
            x: -s * 0.5,
            y: -s * 0.5,
            width: s,
            height: s,
            rx: 2.2 + extra * 0.15,
            ...attrs
          });
        }
        return this._svgEl('circle', {
          cx: 0, cy: 0, r: r + extra * 0.5,
          ...attrs
        });
      };

      const makeRipple = (strokeW) => {
        if (isSq) {
          return this._svgEl('rect', {
            x: -rippleSq * 0.5,
            y: -rippleSq * 0.5,
            width: rippleSq,
            height: rippleSq,
            rx: 2.6,
            fill: 'none',
            stroke: rippleHex,
            'stroke-width': strokeW,
            opacity: '0',
            'pointer-events': 'none'
          });
        }
        return this._svgEl('circle', {
          cx: 0, cy: 0, r: rippleR,
          fill: 'none',
          stroke: rippleHex,
          'stroke-width': strokeW,
          opacity: '0',
          'pointer-events': 'none'
        });
      };

      const ring = makePadShape(3.8, { fill: 'none', stroke: 'transparent', 'stroke-width': '1.8' });
      const rippleA = makeRipple('2.2');
      const rippleB = makeRipple('1.5');

      const padGroup = this._svgEl('g', { transform: 'scale(1)' });
      const shape = makePadShape(0, {
        fill: hex,
        'fill-opacity': def.illuminated ? '0.88' : '0.55',
        stroke: def.illuminated ? hex : '#64748b',
        'stroke-width': '1.2'
      });
      const flashShape = makePadShape(-0.6, {
        fill: '#ffffff',
        opacity: '0',
        'pointer-events': 'none'
      });
      padGroup.append(shape, flashShape);

      g.append(titleEl, ring, rippleA, rippleB, padGroup);
      svg.appendChild(g);
      this._nodes.set(def.id, {
        kind: 'button',
        def, g, titleEl, ring, rippleA, rippleB, padGroup, shape, flashShape,
        hex, rippleHex, defaultAccent: rippleHex
      });
    }
  _buildLed(svg, def, idx) {
    const led = this._svgEl('circle', {
      cx: def.x,
      cy: def.z,
      r: 2.3,
      fill: idx === 3 ? '#ef4444' : '#3a1414',
      stroke: '#1e293b',
      'stroke-width': '0.9'
    });
    svg.appendChild(led);
    this._nodes.set(def.id, { kind: 'led', def, shape: led });
  }

  _buildJog(svg, j) {
      const g = this._svgEl('g', {
        transform: `translate(${j.x}, ${j.z})`,
        'data-ctrl-id': j.id,
        'data-ctrl-type': 'jog',
        style: 'cursor:grab'
      });
      const titleEl = this._svgEl('title');
      titleEl.textContent = j.label || j.id;

      const ring = this._svgEl('circle', {
        cx: 0, cy: 0, r: (j.wellRadius || 31.2) + 0.5,
        fill: 'none',
        stroke: 'transparent',
        'stroke-width': '2.0'
      });
      const platter = this._svgEl('circle', {
        cx: 0, cy: 0, r: j.outerRadius || 29.8,
        fill: '#141820',
        stroke: '#475569',
        'stroke-width': '1.5'
      });
      const inner = this._svgEl('circle', {
        cx: 0, cy: 0, r: (j.innerRadius || 20.8) * 0.72,
        fill: 'none',
        stroke: 'rgba(148, 163, 184, 0.25)',
        'stroke-width': '1.1'
      });
      const rot = this._svgEl('g', { transform: 'rotate(0)' });
      const spoke = this._svgEl('line', {
        x1: 0, y1: -5.0, x2: 0, y2: -((j.outerRadius || 29.8) - 2.0),
        stroke: '#38bdf8',
        'stroke-width': '2.8',
        'stroke-linecap': 'round'
      });
      rot.appendChild(spoke);

      const orbital = this._buildOrbitalReticle(g, (j.wellRadius || 31.2) + 1.4, '#00f2fe', 2.4, 1.85);
      g.append(titleEl, ring, platter, inner, rot);
      svg.appendChild(g);
      this._nodes.set(j.id, { kind: 'jog', def: j, g, titleEl, ring, platter, rot, spoke, orbital, defaultAccent: '#00f2fe' });
    }
  _pulseRotary(controlId, threeDeltaRad = 0, keepAlive = false) {
    const node = this._nodes.get(controlId);
    if (!node || !node.orbital) return;
    const ctrl = this.controlsMap[controlId] || {};
    const accent = ctrl.assignedColor || node.defaultAccent || '#38bdf8';

    for (const p of node.orbital.segs) p.setAttribute('stroke', accent);
    for (const p of node.orbital.verniers) p.setAttribute('stroke', accent);

    let anim = this._anims.get(controlId);
    if (!anim) {
      anim = { kind: 'rotary', node, outerDeg: 0, vernierDeg: 0, spinVelDeg: 0, life: 0, keepAlive: false };
      this._anims.set(controlId, anim);
    }

    const svgDeltaDeg = -(Number(threeDeltaRad) || 0) * (180 / Math.PI);
    if (node.kind === 'jog' || node.kind === 'encoder') {
      const targetDeg = -(Number(ctrl.angle) || 0) * (180 / Math.PI);
      anim.outerDeg = targetDeg;
      anim.vernierDeg = targetDeg * 0.35;
    } else if (Math.abs(svgDeltaDeg) > 0.01) {
      anim.outerDeg += svgDeltaDeg;
      anim.vernierDeg += svgDeltaDeg * 0.35;
    }

    if (Math.abs(svgDeltaDeg) > 0.01) {
      anim.spinVelDeg = Math.sign(svgDeltaDeg) * Math.min(240, Math.max(48, Math.abs(svgDeltaDeg) * 14));
    } else if (!keepAlive) {
      anim.spinVelDeg = 85;
    }

    anim.life = 1.0;
    if (keepAlive) anim.keepAlive = true;

    node.orbital.rotOuter.setAttribute('transform', `rotate(${anim.outerDeg.toFixed(1)})`);
    node.orbital.rotVernier.setAttribute('transform', `rotate(${anim.vernierDeg.toFixed(1)})`);
    node.orbital.halo.setAttribute('opacity', '0.96');
    this._startAnimRaf();
  }

  _pulseFader(controlId, keepAlive = false) {
    const node = this._nodes.get(controlId);
    if (!node || (node.kind !== 'fader' && node.kind !== 'crossfader')) return;
    const ctrl = this.controlsMap[controlId] || {};
    const accent = ctrl.assignedColor || node.defaultAccent || '#38bdf8';

    node.trail.setAttribute('stroke', accent);
    node.capGlow.setAttribute('stroke', accent);
    node.trail.setAttribute('opacity', '0.88');
    node.capGlow.setAttribute('opacity', '0.95');

    let anim = this._anims.get(controlId);
    if (!anim) {
      anim = { kind: 'fader', node, life: 0, keepAlive: false };
      this._anims.set(controlId, anim);
    }
    anim.life = 1.0;
    if (keepAlive) anim.keepAlive = true;
    this._startAnimRaf();
  }

  _pulseButton(controlId, keepAlive = false) {
    const node = this._nodes.get(controlId);
    if (!node || node.kind !== 'button') return;
    const ctrl = this.controlsMap[controlId] || {};
    const accent = ctrl.assignedColor || node.rippleHex || '#38bdf8';

    node.rippleA.setAttribute('stroke', accent);
    node.rippleB.setAttribute('stroke', accent);

    let anim = this._anims.get(controlId);
    if (!anim) {
      anim = { kind: 'button', node, life: 0, keepAlive: false };
      this._anims.set(controlId, anim);
    }
    anim.life = 1.0;
    anim.keepAlive = Boolean(keepAlive);

    node.flashShape.setAttribute('opacity', '0.88');
    node.padGroup.setAttribute('transform', 'scale(0.84)');
    node.rippleA.setAttribute('transform', 'scale(1)');
    node.rippleA.setAttribute('opacity', '0.95');
    node.rippleB.setAttribute('transform', 'scale(1)');
    node.rippleB.setAttribute('opacity', '0.75');
    this._startAnimRaf();
  }

  _releasePulse(controlId) {
    const anim = this._anims.get(controlId);
    if (anim) anim.keepAlive = false;
  }

  _startAnimRaf() {
    if (this._animRaf) return;
    this._animLastTs = performance.now();

    const tick = (now) => {
      this._animRaf = 0;
      if (!this.root) return;

      const dt = Math.min(0.05, Math.max(0.001, (now - this._animLastTs) / 1000));
      this._animLastTs = now;
      let anyAlive = false;

      for (const [id, anim] of this._anims.entries()) {
        if (!anim.keepAlive && anim.life <= 0) continue;
        anyAlive = true;

        if (anim.keepAlive) {
          anim.life = anim.kind === 'button' ? Math.max(0.45, anim.life - dt * 1.4) : 0.96;
        } else {
          const decay = anim.kind === 'button' ? 2.2 : 1.35;
          anim.life = Math.max(0, anim.life - dt * decay);
        }

        const n = anim.node;
        if (anim.kind === 'rotary') {
          if (!anim.keepAlive) {
            anim.outerDeg += anim.spinVelDeg * dt;
            anim.vernierDeg += anim.spinVelDeg * 0.35 * dt;
            anim.spinVelDeg *= Math.pow(0.14, dt);
            n.orbital.rotOuter.setAttribute('transform', `rotate(${anim.outerDeg.toFixed(1)})`);
            n.orbital.rotVernier.setAttribute('transform', `rotate(${anim.vernierDeg.toFixed(1)})`);
          }
          const op = Math.max(0, Math.min(1, anim.life * 1.35));
          n.orbital.halo.setAttribute('opacity', op.toFixed(3));
        } else if (anim.kind === 'fader') {
          const op = Math.max(0, Math.min(1, anim.life));
          n.trail.setAttribute('opacity', (0.85 * op).toFixed(3));
          n.capGlow.setAttribute('opacity', (0.95 * op).toFixed(3));
        } else if (anim.kind === 'button') {
          const t = 1 - anim.life; // 0 -> 1
          const eased = 1 - Math.pow(1 - t, 3);
          const sA = 1 + eased * 0.95;
          const opA = Math.max(0, (1 - eased) * 0.95);
          n.rippleA.setAttribute('transform', `scale(${sA.toFixed(3)})`);
          n.rippleA.setAttribute('opacity', opA.toFixed(3));

          const tB = Math.max(0, Math.min(1, (t - 0.12) / 0.88));
          const easedB = 1 - Math.pow(1 - tB, 2.5);
          const sB = 1 + easedB * 0.68;
          const opB = t > 0.12 ? Math.max(0, (1 - easedB) * 0.75) : 0.75;
          n.rippleB.setAttribute('transform', `scale(${sB.toFixed(3)})`);
          n.rippleB.setAttribute('opacity', opB.toFixed(3));

          const flashOp = Math.max(0, 1 - t * 3.8) * 0.88;
          n.flashShape.setAttribute('opacity', flashOp.toFixed(3));

          let padScale = 1.0;
          if (anim.keepAlive) {
            padScale = 0.86;
          } else if (t < 0.28) {
            padScale = 0.86 + (t / 0.28) * 0.21; // rebound overshoot 1.07
          } else {
            padScale = 1.07 - Math.min(1, (t - 0.28) / 0.45) * 0.07;
          }
          n.padGroup.setAttribute('transform', `scale(${padScale.toFixed(3)})`);

          if (anim.life <= 0) {
            n.padGroup.setAttribute('transform', 'scale(1)');
            n.rippleA.setAttribute('opacity', '0');
            n.rippleB.setAttribute('opacity', '0');
            n.flashShape.setAttribute('opacity', '0');
          }
        }
      }

      if (anyAlive) {
        this._animRaf = requestAnimationFrame(tick);
      }
    };

    this._animRaf = requestAnimationFrame(tick);
  }

  _bindEvents(root, resizeGrip) {
      const onResizeDown = (e) => {
        if (e.button !== 0) return;
        e.preventDefault();
        e.stopPropagation();
        this._activeDrag = {
          mode: 'resize',
          startX: e.clientX,
          startY: e.clientY,
          startW: this.width
        };
      };

      const onRootMoveHover = (e) => {
        const ctrlEl = e.target.closest?.('[data-ctrl-id]');
        const nextId = ctrlEl ? ctrlEl.getAttribute('data-ctrl-id') : null;
        if (nextId !== this._lastHoverCtrlId) {
          this._lastHoverCtrlId = nextId;
          this.onControlHover?.(nextId);
        }
      };
      const onRootLeaveHover = () => {
        if (this._lastHoverCtrlId !== null) {
          this._lastHoverCtrlId = null;
          this.onControlHover?.(null);
        }
      };

      const onRootDown = (e) => {
        if (e.button !== 0) return;
        const ctrlEl = e.target.closest('[data-ctrl-id]');

        if (!ctrlEl) {
          if (this.embeddedInParent) return;
          e.preventDefault();
          root.style.cursor = 'grabbing';
          this._activeDrag = {
            mode: 'move',
            startX: e.clientX,
            startY: e.clientY,
            startLeft: parseFloat(root.style.left) || 0,
            startTop: parseFloat(root.style.top) || 0
          };
          return;
        }

        e.preventDefault();
        e.stopPropagation();
        const controlId = ctrlEl.getAttribute('data-ctrl-id');
        const node = this._nodes.get(controlId);
        const ctrl = this.controlsMap[controlId];
        if (!node) return;

        this.onLearnHold?.({ controlId, holding: true });

        if (node.kind === 'button') {
          this._pulseButton(controlId, true);
          this.onControl?.({ controlId, type: 'button', active: !ctrl?.active, delta: 0 });
          this._activeDrag = { mode: 'button', controlId };
          return;
        }

        const gRect = node.g.getBoundingClientRect();
        const centerX = gRect.left + gRect.width * 0.5;
        const centerY = gRect.top + gRect.height * 0.5;
        const dxC = e.clientX - centerX;
        const dyC = e.clientY - centerY;

        if (node.kind === 'fader' || node.kind === 'crossfader') {
          this._pulseFader(controlId, true);
        } else {
          this._pulseRotary(controlId, 0, true);
        }

        this._activeDrag = {
          mode: 'control',
          controlId,
          node,
          lastX: e.clientX,
          lastY: e.clientY,
          centerX,
          centerY,
          prevRadAngle: Math.atan2(dyC, dxC),
          useRadial: node.kind === 'jog' && Math.hypot(dxC, dyC) > 8
        };
      };

      const onWindowMove = (e) => {
        const drag = this._activeDrag;
        if (!drag) return;

        if (drag.mode === 'move') {
          const dx = e.clientX - drag.startX;
          const dy = e.clientY - drag.startY;
          const isBody = this.container === document.body;
          const pW = isBody ? window.innerWidth : (this.container.clientWidth || window.innerWidth);
          const pH = isBody ? window.innerHeight : (this.container.clientHeight || window.innerHeight);
          const nextL = Math.max(-this.width + 40, Math.min(pW - 40, drag.startLeft + dx));
          const nextT = Math.max(4, Math.min(pH - 32, drag.startTop + dy));
          root.style.left = `${nextL}px`;
          root.style.top = `${nextT}px`;
          this.onLayoutChange?.();
          return;
        }

        if (drag.mode === 'resize') {
          const dx = e.clientX - drag.startX;
          const dy = e.clientY - drag.startY;
          const deltaW = Math.abs(dx) >= Math.abs(dy * this.aspectRatio) ? dx : dy * this.aspectRatio;
          const nextW = Math.round(Math.max(this.minWidth, Math.min(this.maxWidth, drag.startW + deltaW)));
          const nextH = Math.round(nextW / this.aspectRatio);
          this.width = nextW;
          root.style.width = `${nextW}px`;
          root.style.height = `${nextH}px`;
          this.onLayoutChange?.();
          return;
        }

        if (drag.mode === 'control') {
          const dx = e.clientX - drag.lastX;
          const dy = e.clientY - drag.lastY;
          drag.lastX = e.clientX;
          drag.lastY = e.clientY;
          if (dx === 0 && dy === 0) return;

          const { controlId, node } = drag;
          const ctrl = this.controlsMap[controlId] || {};

          if (node.kind === 'pot') {
            const prevVal = ctrl.value ?? 0.5;
            const nextVal = Math.max(0, Math.min(1, prevVal + (dx - dy) / 110));
            const dThree = -(nextVal - prevVal) * (Math.PI * 1.5);
            this.setControlValue(controlId, nextVal, { animate: true, keepAlive: true, delta: dThree });
            this.onControl?.({ controlId, type: 'pot', value: nextVal, delta: 0 });
          } else if (node.kind === 'fader' || node.kind === 'crossfader') {
            const svgRect = this.svg.getBoundingClientRect();
            const mmPerPxX = this._viewBox.w / Math.max(1, svgRect.width);
            const mmPerPxY = this._viewBox.h / Math.max(1, svgRect.height);
            const dv = node.isH
              ? (dx * mmPerPxX) / Math.max(1, node.travel)
              : -(dy * mmPerPxY) / Math.max(1, node.travel);
            const nextVal = Math.max(0, Math.min(1, (ctrl.value ?? 0.5) + dv));
            this.setControlValue(controlId, nextVal, { animate: true, keepAlive: true });
            this.onControl?.({ controlId, type: node.kind, value: nextVal, delta: 0 });
          } else if (node.kind === 'encoder') {
            const dAng = -(dx - dy) * 0.026;
            const nextAng = (ctrl.angle || 0) + dAng;
            this.setControlAngle(controlId, nextAng, { animate: true, keepAlive: true, delta: dAng });
            this.onControl?.({ controlId, type: 'encoder', value: nextAng, delta: dAng });
          } else if (node.kind === 'jog') {
            let dAng = 0;
            const rx = e.clientX - drag.centerX;
            const ry = e.clientY - drag.centerY;
            if (drag.useRadial && Math.hypot(rx, ry) > 6) {
              const cur = Math.atan2(ry, rx);
              let diff = cur - drag.prevRadAngle;
              if (diff > Math.PI) diff -= Math.PI * 2;
              if (diff < -Math.PI) diff += Math.PI * 2;
              drag.prevRadAngle = cur;
              dAng = -diff;
            } else {
              dAng = -(dx - dy) * 0.026;
            }
            const nextAng = (ctrl.angle || 0) + dAng;
            this.setControlAngle(controlId, nextAng, { animate: true, keepAlive: true, delta: dAng });
            this.onControl?.({ controlId, type: 'jog', value: nextAng, delta: dAng });
          }
        }
      };

      const onWindowUp = () => {
        const drag = this._activeDrag;
        if (!drag) return;
        if (!this.embeddedInParent) root.style.cursor = 'grab';
        if (drag.mode === 'move' || drag.mode === 'resize') {
          this._saveLayoutState();
          this.onLayoutChange?.();
        } else if (drag.mode === 'control' || drag.mode === 'button') {
          this._releasePulse(drag.controlId);
          this.onLearnHold?.({ controlId: drag.controlId, holding: false });
        }
        this._activeDrag = null;
      };

      if (resizeGrip) resizeGrip.addEventListener('pointerdown', onResizeDown);
      root.addEventListener('pointerdown', onRootDown);
      root.addEventListener('pointermove', onRootMoveHover);
      root.addEventListener('pointerleave', onRootLeaveHover);
      window.addEventListener('pointermove', onWindowMove);
      window.addEventListener('pointerup', onWindowUp);
      this._windowHandlers = { onWindowMove, onWindowUp };
    }
  setControlValue(controlId, normVal, opts = {}) {
    const node = this._nodes.get(controlId);
    if (!node) return;
    const v = Math.max(0, Math.min(1, Number(normVal)));
    if (node.kind === 'pot') {
      const prevDeg = node._lastDeg !== undefined ? node._lastDeg : (v - 0.5) * 270;
      const deg = (v - 0.5) * 270;
      node._lastDeg = deg;
      node.rot.setAttribute('transform', `rotate(${deg.toFixed(1)})`);
      if (opts.animate) {
        const dThree = opts.delta !== undefined ? opts.delta : -((deg - prevDeg) * Math.PI / 180);
        this._pulseRotary(controlId, dThree, Boolean(opts.keepAlive));
      }
    } else if (node.kind === 'fader' || node.kind === 'crossfader') {
      const offset = (v - 0.5) * node.travel;
      const x = node.isH ? offset : 0;
      const y = node.isH ? 0 : -offset;
      node.cap.setAttribute('transform', `translate(${x.toFixed(2)}, ${y.toFixed(2)})`);
      if (node.isH) {
        node.trail.setAttribute('x1', '0');
        node.trail.setAttribute('y1', '0');
        node.trail.setAttribute('x2', x.toFixed(2));
        node.trail.setAttribute('y2', '0');
      } else {
        node.trail.setAttribute('x1', '0');
        node.trail.setAttribute('y1', (node.travel * 0.5).toFixed(2));
        node.trail.setAttribute('x2', '0');
        node.trail.setAttribute('y2', y.toFixed(2));
      }
      if (opts.animate) {
        this._pulseFader(controlId, Boolean(opts.keepAlive));
      }
    }
  }

  setControlAngle(controlId, threeAngleRad, opts = {}) {
    const node = this._nodes.get(controlId);
    if (!node || !node.rot) return;
    const prevRad = node._lastRad !== undefined ? node._lastRad : (Number(threeAngleRad) || 0);
    const curRad = Number(threeAngleRad) || 0;
    node._lastRad = curRad;
    const deg = -curRad * (180 / Math.PI);
    node.rot.setAttribute('transform', `rotate(${deg.toFixed(1)})`);
    if (opts.animate) {
      const dThree = opts.delta !== undefined ? opts.delta : (curRad - prevRad);
      this._pulseRotary(controlId, dThree, Boolean(opts.keepAlive));
    }
  }

  pulseControl(controlId, dAng = 0) {
    const ctrl = this.controlsMap[controlId];
    if (ctrl && ctrl.angle !== undefined) {
      this.setControlAngle(controlId, ctrl.angle, { animate: true, delta: dAng });
    } else {
      const node = this._nodes.get(controlId);
      if (!node || !node.rot) return;
      const cur = node._deg || 0;
      const next = cur - (Number(dAng) || 0) * (180 / Math.PI);
      node._deg = next;
      node.rot.setAttribute('transform', `rotate(${next.toFixed(1)})`);
      this._pulseRotary(controlId, dAng, false);
    }
  }

  setControlActive(controlId, active, opts = {}) {
    const node = this._nodes.get(controlId);
    if (!node || node.kind !== 'button') return;
    if (node.def.illuminated) {
      node.shape.setAttribute('fill-opacity', active ? '0.92' : '0.22');
      node.shape.setAttribute('stroke', active ? node.hex : '#475569');
    }
    if (opts.animate) {
      this._pulseButton(controlId, false);
    }
  }

  setModeLeds(activeIdx) {
    const leds = this.profile.modeLeds || [];
    leds.forEach((ledDef, idx) => {
      const node = this._nodes.get(ledDef.id);
      if (node && node.shape) {
        node.shape.setAttribute('fill', idx === activeIdx ? '#ef4444' : '#3a1414');
      }
    });
  }

  applyColorProfile({ colorMap = {}, labelsMap = {}, targetLabel = '' } = {}) {
      const hasAnyColor = Object.keys(colorMap).length > 0;
      for (const [id, node] of this._nodes.entries()) {
        const hex = colorMap[id] || null;
        const role = labelsMap[id] || this.controlsMap[id]?.roleLabel || null;
        // Dim unmapped controls when a focused profile is active so relevant knobs stand out!
        if (node.g && node.kind !== 'led') {
          node.g.style.opacity = (!hasAnyColor || hex) ? '1' : '0.28';
        }
        if (node.titleEl) {
          node.titleEl.textContent = role || node.def?.label || id;
        }
        if (node.ring) {
          node.ring.setAttribute('stroke', hex || 'transparent');
        }
        if (node.spoke) {
          node.spoke.setAttribute('stroke', hex || '#38bdf8');
        }
        if (node.capLine) {
          node.capLine.setAttribute('stroke', hex || '#9be024');
        }
        if (node.rail) {
          node.rail.setAttribute('stroke', hex || 'rgba(148, 163, 184, 0.38)');
        }
        if (node.marker) {
          node.marker.setAttribute('fill', hex || '#a3e635');
        }
      }

      if (this._statusStrip) {
        this._statusStrip.innerHTML = '';
        if (targetLabel) {
          const tSpan = document.createElement('span');
          tSpan.textContent = targetLabel;
          tSpan.style.cssText = 'color:#7dd3fc;font-weight:700;';
          this._statusStrip.appendChild(tSpan);
        }

        const shortRole = (id) => {
          const raw = labelsMap[id] || this.controlsMap[id]?.roleLabel || '';
          const arrow = raw.indexOf('→');
          return arrow >= 0 ? raw.slice(arrow + 1).trim() : raw;
        };

        for (const id of ['enc1', 'encLoad', 'enc2', 'jog']) {
          const col = colorMap[id];
          const txt = shortRole(id);
          if (!col || !txt) continue;
          const chip = document.createElement('span');
          chip.style.cssText = 'display:inline-flex;align-items:center;gap:3px;';
          const dot = document.createElement('span');
          dot.style.cssText = `width:6px;height:6px;border-radius:50%;background:${col};flex-shrink:0;`;
          const lbl = document.createElement('span');
          lbl.textContent = txt.replace(/\s*\([^)]*\)/g, '');
          lbl.style.color = col;
          chip.append(dot, lbl);
          this._statusStrip.appendChild(chip);
        }
      }
    }
  syncAllFromControlsMap(selectedModeIndex = 3, targetLabel = '') {
      const colorMap = {};
      const labelsMap = {};
      for (const [id, ctrl] of Object.entries(this.controlsMap)) {
        if (ctrl.assignedColor) colorMap[id] = ctrl.assignedColor;
        if (ctrl.roleLabel) labelsMap[id] = ctrl.roleLabel;
        if (ctrl.type === 'pot' || ctrl.type === 'fader' || ctrl.type === 'crossfader') {
          this.setControlValue(id, ctrl.value ?? 0.5, { animate: false });
        } else if (ctrl.type === 'encoder' || ctrl.type === 'jog') {
          this.setControlAngle(id, ctrl.angle || 0, { animate: false });
        } else if (ctrl.type === 'button') {
          this.setControlActive(id, Boolean(ctrl.active), { animate: false });
        }
      }
      this.setModeLeds(selectedModeIndex);
      this.applyColorProfile({ colorMap, labelsMap, targetLabel: targetLabel || this._lastTargetLabel || '' });
    }
  destroy() {
    if (this._animRaf) {
      cancelAnimationFrame(this._animRaf);
      this._animRaf = 0;
    }
    this._anims.clear();
    if (this._windowHandlers) {
      window.removeEventListener('pointermove', this._windowHandlers.onWindowMove);
      window.removeEventListener('pointerup', this._windowHandlers.onWindowUp);
      this._windowHandlers = null;
    }
    if (this.root && this.root.parentNode) {
      this.root.parentNode.removeChild(this.root);
    }
    this.root = null;
    this.svg = null;
    this._nodes.clear();
    this._activeDrag = null;
  }
}

globalThis.ControllerSurface2D = ControllerSurface2D;
if (typeof module !== 'undefined' && module.exports) module.exports = ControllerSurface2D;