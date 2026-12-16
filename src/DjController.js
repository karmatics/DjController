// ============================================================================
// Modular 3D MIDI Controller Visualizer & Web MIDI Bridge
// Scale: 1 scene unit = 10 mm
// ============================================================================

const MIX101_PROFILE = {
  id: 'djtech-mix101',
  name: 'DJ-Tech MIX-101',
  dimensions: {
    width: 210,        // X: -105 .. +105 mm (at lower skirt)
    depth: 140,        // Z: -70  .. +70  mm (at lower skirt)
    cornerRadius: 9.0,
    footHeight: 15.5,  // Y: 0    .. 15.5 mm
    bodyHeight: 37.0,  // Y: 15.5 .. 52.5 mm
    topY: 52.5,
    topInset: 3.6      // Outward draft taper (narrower top, wider lower skirt)
  },
  camera: {
    iso:   { pos: [-13.5, 17.5, 20.5], target: [0, 3.2, 0] },
    top:   { pos: [0, 32.0, 0.01],     target: [0, 4.5, 0] },
    front: { pos: [0, 5.0, 28.0],      target: [0, 3.3, 0] },
    rear:  { pos: [0, 4.5, -28.0],     target: [0, 3.3, 0] }
  },
  feet: [
    [-85, -49], [85, -49],
    [-85,  49], [85,  49]
  ],
  knobs: [
    { id: 'gainA', label: 'GAIN', x: -84.0, z: -46.2, pointerColor: 0xdc2626 },
    { id: 'hiA',   label: 'HI',   x: -84.0, z: -22.4, pointerColor: 0xe2e8f0 },
    { id: 'midA',  label: 'MID',  x: -84.0, z:   1.4, pointerColor: 0xe2e8f0 },
    { id: 'lowA',  label: 'LOW',  x: -84.0, z:  25.2, pointerColor: 0xe2e8f0 },
    { id: 'gainB', label: 'GAIN', x:  -4.0, z: -46.2, pointerColor: 0xdc2626 },
    { id: 'hiB',   label: 'HI',   x:  -4.0, z: -22.4, pointerColor: 0xe2e8f0 },
    { id: 'midB',  label: 'MID',  x:  -4.0, z:   1.4, pointerColor: 0xe2e8f0 },
    { id: 'lowB',  label: 'LOW',  x:  -4.0, z:  25.2, pointerColor: 0xe2e8f0 }
  ],
  faders: [
    { id: 'faderA',     x: -57.5, z: -2.0, horizontal: false, travel: 45.0, initial: 0.72 },
    { id: 'faderB',     x: -30.5, z: -2.0, horizontal: false, travel: 45.0, initial: 0.72 },
    { id: 'crossfader', x: -44.0, z: 44.5, horizontal: true,  travel: 45.0, initial: 0.50 }
  ],
  encoders: [
    { id: 'enc1',    label: '1',              x: 19.0, z: -43.5 },
    { id: 'encLoad', label: 'LOAD / PREVIEW', x: 47.2, z: -47.6 },
    { id: 'enc2',    label: '2',              x: 75.5, z: -43.5 }
  ],
  jog: {
    id: 'jog',
    x: 47.2,
    z: 5.6,
    wellRadius: 31.2,
    outerRadius: 29.8,
    innerRadius: 20.8,
    height: 4.6
  },
  buttons: [
    { id: 'pflA',   shape: 'square', x: -57.5, z: -50.4, size: 10.6, height: 2.6, color: 0x38bdf8, emissive: 0x0ea5e9, illuminated: true },
    { id: 'pflB',   shape: 'square', x: -30.5, z: -50.4, size: 10.6, height: 2.6, color: 0x38bdf8, emissive: 0x0ea5e9, illuminated: true },
    { id: 'fx1',    shape: 'round',  x:  20.5, z: -22.0, size: 11.4, height: 2.5, color: 0x38bdf8, emissive: 0x0ea5e9, illuminated: true },
    { id: 'fx2',    shape: 'round',  x:  73.5, z: -22.0, size: 11.4, height: 2.5, color: 0x38bdf8, emissive: 0x0ea5e9, illuminated: true },
    { id: 'ab',     shape: 'round',  x:  23.1, z:  45.0, size: 12.4, height: 2.6, color: 0xfacc15, emissive: 0xca8a04, illuminated: true },
    { id: 'cue',    shape: 'round',  x:  47.2, z:  45.0, size: 12.4, height: 2.6, color: 0xef4444, emissive: 0xb91c1c, illuminated: true },
    { id: 'play',   shape: 'round',  x:  71.4, z:  45.0, size: 12.4, height: 2.6, color: 0x84cc16, emissive: 0x4d7c0f, illuminated: true },
    { id: 'select', shape: 'round',  x:  83.6, z:  27.5, size:  3.8, height: 1.8, color: 0x22252a, emissive: 0x000000, illuminated: false },
    { id: 'sync',   shape: 'round',  x:  77.8, z:  35.1, size:  3.8, height: 1.8, color: 0x22252a, emissive: 0x000000, illuminated: false }
  ],
  modeLeds: [
    { id: 'ledSampler',  label: 'SAMPLER',   x: 86.9, z: -9.6 },
    { id: 'ledLoop',     label: 'LOOP',      x: 89.3, z: -0.3 },
    { id: 'ledFx',       label: 'FX',        x: 89.5, z:  9.3 },
    { id: 'ledCueVinyl', label: 'CUE/VINYL', x: 87.6, z: 18.7 }
  ]
};

// ============================================================================
// Reusable Web MIDI Bridge (Learn, Color-Coding, Live Hardware Sync)
// ============================================================================
class MidiBridge {

  constructor(onStatus, profile = null) {
      this.onStatus = onStatus || (() => {});
      this.access = null;
      this.enabled = false;
      this.selectedControlId = null;
      this._learnArmedUntil = 0;
      this.palette = ['#38bdf8', '#a3e635', '#f43f5e', '#facc15', '#c084fc', '#fb923c', '#2dd4bf'];
      this.nextColorIdx = 0;
      this.telemetry = new Map();
      this.recentLogs = [];
      this._recentMsb = new Map();
      this._lsbValues = new Map();
      this.onMidiDebug = null;
      this.profileId = 'djtech-mix101';
      this.storageKey = 'djcontroller_midi_bindings_v1';
      this.defaultBindings = {};
      this.analogIds = new Set();
      this.bindings = {};
      if (profile) {
        this.setProfile(profile);
      } else {
        this.bindings = this._loadBindings();
      }
    }

  async setEnabled(enabled) {
      this.enabled = Boolean(enabled);
      if (!enabled) {
        if (this._unsubMidiBus) {
          this._unsubMidiBus();
          this._unsubMidiBus = null;
        }
        this.onStatus('Web MIDI paused');
        return;
      }

      if (typeof globalThis.MidiInputHandler !== 'undefined') {
        const res = await globalThis.MidiInputHandler.initAsync();
        if (!res.ok) {
          this.onStatus(`MIDI denied: ${res.error || 'unavailable'}`);
          return;
        }
        if (!this._unsubMidiBus) {
          this._unsubMidiBus = globalThis.MidiInputHandler.addHandler(
            (msg) => {
              this.handleMessage(msg);
              return false;
            },
            {
              priority: 20,
              onPortsChanged: (ins) => {
                this.onStatus(ins.length > 0 ? `MIDI ready (${ins.length} input${ins.length > 1 ? 's' : ''})` : 'MIDI listening (connect device)');
              }
            }
          );
        }
        const count = res.inputs.length;
        this.onStatus(count > 0 ? `MIDI ready (${count} input${count > 1 ? 's' : ''})` : 'MIDI listening (connect device)');
        return;
      }

      if (typeof navigator === 'undefined' || typeof navigator.requestMIDIAccess !== 'function') {
        this.onStatus('Web MIDI API unavailable in this browser');
        return;
      }
      try {
        if (!this.access) {
          this.access = await navigator.requestMIDIAccess();
          this.access.onstatechange = () => this._attachInputs();
        }
        const count = this._attachInputs();
        this.onStatus(count > 0 ? `MIDI ready (${count} input${count > 1 ? 's' : ''})` : 'MIDI listening (connect device)');
      } catch (err) {
        this.onStatus(`MIDI denied: ${err.message}`);
      }
    }
  _attachInputs() {
    if (!this.access) return 0;
    let count = 0;
    for (const input of this.access.inputs.values()) {
      input.onmidimessage = (msg) => this.handleMessage(msg);
      count++;
    }
    return count;
  }

  assignColor(ctrl, hex = null) {
        if (!ctrl) return null;
        if (hex) {
          ctrl.assignedColor = hex;
        } else if (!ctrl.assignedColor) {
          ctrl.assignedColor = this.palette[this.nextColorIdx % this.palette.length];
          this.nextColorIdx++;
        }
        if (ctrl.colorRingMat) {
          ctrl.colorRingMat.color.set(ctrl.assignedColor);
          ctrl.colorRingMat.visible = !ctrl.hideIdleRing;
        }
        if (ctrl.accentMat) {
          ctrl.accentMat.color.set(ctrl.assignedColor);
          if (ctrl.accentMat.emissive) {
            ctrl.accentMat.emissive.set(ctrl.assignedColor);
            ctrl.accentMat.emissiveIntensity = ctrl.hideIdleRing ? 0.45 : 1.65;
          }
          ctrl.accentMat.visible = true;
        }
        return ctrl.assignedColor;
      }

  setControllerLookup(controlsMap, applyCallback) {
      this.controlsMap = controlsMap;
      this.applyCallback = applyCallback;
      if (!this.controlsMap || !this.bindings) return;

      let repaired = false;
      for (const [sig, ctrlId] of Object.entries(this.bindings)) {
        const ctrl = this.controlsMap[ctrlId];
        if (ctrl && ctrl.type !== 'button' && (sig.startsWith('144:') || sig.startsWith('128:'))) {
          delete this.bindings[sig];
          repaired = true;
        }
      }
      if (Object.keys(this.bindings).length === 0 || repaired) {
        this.loadProfileDefaults(false);
      }

      Object.values(this.controlsMap).forEach((c) => {
        if (c) delete c.midiSig;
      });
      Object.entries(this.bindings).forEach(([sig, ctrlId]) => {
        const ctrl = this.controlsMap[ctrlId];
        if (ctrl) {
          const parts = sig.split(':');
          ctrl.midiSig = parts.length === 3 ? `Ch${parts[1]} #${parts[2]}` : sig;
        }
      });
    }
  handleMessage(msg) {
          if (!this.enabled || !msg?.data || msg.data.length < 2 || !this.controlsMap) return;
          const [status, data1, data2 = 0] = msg.data;
          const type = status & 0xf0;
          const channel = (status & 0x0f) + 1;
          if (type !== 0xb0 && type !== 0x90 && type !== 0x80 && type !== 0xe0) return;

          const now = performance.now();
          const sig = type === 0xe0 ? `${type}:${channel}:0` : `${type}:${channel}:${data1}`;
          const isNoteMsg = type === 0x90 || type === 0x80;
          const isNoteOff = type === 0x80 || (type === 0x90 && data2 === 0);

          // Detect 14-bit CC MSB/LSB pairs (MSB = CC 0..31, LSB = CC 32..63)
          let is14BitLsb = false;
          if (type === 0xb0 && data1 < 32) {
            this._recentMsb.set(`${channel}:${data1}`, { val: data2, ts: now });
          } else if (type === 0xb0 && data1 >= 32 && data1 < 64) {
            const msbRec = this._recentMsb.get(`${channel}:${data1 - 32}`);
            if (msbRec && (now - msbRec.ts) < 35) {
              is14BitLsb = true;
              this._lsbValues.set(`${channel}:${data1 - 32}`, data2);
            }
          }

          let t = this.telemetry.get(sig);
          if (!t) {
            t = {
              sig,
              type,
              typeHex: '0x' + type.toString(16).toUpperCase(),
              channel,
              d1: data1,
              count: 0,
              min: data2,
              max: data2,
              uniqueVals: new Set(),
              lastVals: [],
              is14BitLsb: false
            };
            this.telemetry.set(sig, t);
          }
          t.count++;
          t.min = Math.min(t.min, data2);
          t.max = Math.max(t.max, data2);
          if (t.uniqueVals.size < 256) t.uniqueVals.add(data2);
          t.lastVals.push(type === 0xe0 ? ((data2 << 7) | data1) : data2);
          if (t.lastVals.length > 10) t.lastVals.shift();
          if (is14BitLsb) t.is14BitLsb = true;

          const learnWindowActive = Boolean(
            this.selectedControlId &&
            this.controlsMap[this.selectedControlId] &&
            (this._holdingLearn || now <= this._learnArmedUntil)
          );
          const alreadyBound = Boolean(this.bindings[sig]);

          if (learnWindowActive && !isNoteOff && !is14BitLsb && (this._holdingLearn || !alreadyBound)) {
            const target = this.controlsMap[this.selectedControlId];
            const isButtonZeroRelease = target.type === 'button' && type === 0xb0 && data2 === 0;
            // Never allow Note messages (e.g. EQ-kill Notes 80..85 or touch notes) to bind to analog/rotary controls
            const isNoteOnAnalog = isNoteMsg && target.type !== 'button';
            if (!isButtonZeroRelease && !isNoteOnAnalog) {
              const prevOwnerId = this.bindings[sig];
              Object.keys(this.bindings).forEach((k) => {
                if (k !== sig && this.bindings[k] === target.id) {
                  delete this.bindings[k];
                }
              });
              this.bindings[sig] = target.id;
              if (prevOwnerId && prevOwnerId !== target.id && this.controlsMap[prevOwnerId]) {
                delete this.controlsMap[prevOwnerId].midiSig;
              }
              target.midiSig = type === 0xe0 ? `Ch${channel} PB` : `Ch${channel} #${data1}`;
              delete target._encFmt;
              delete target._lastRawMidi;
              const color = this.assignColor(target);
              this._saveBindings();
              if (!this._holdingLearn) {
                this.selectedControlId = null;
                this._learnArmedUntil = 0;
              }
              this.onStatus(`✓ Bound ${target.midiSig} -> ${target.id} (${color}) [saved]`);
            }
          }

          const boundId = this.bindings[sig];
          const ctrl = boundId ? this.controlsMap[boundId] : null;

          let normVal = data2 / 127;
          if (type === 0xe0) {
            normVal = ((data2 << 7) | data1) / 16383;
          } else if (type === 0xb0 && data1 < 32 && this._lsbValues.has(`${channel}:${data1}`)) {
            const lsb = this._lsbValues.get(`${channel}:${data1}`) || 0;
            normVal = ((data2 << 7) | lsb) / 16383;
          }

          const logEntry = {
            ts: Math.round(now),
            sig,
            typeHex: t.typeHex,
            channel,
            d1: data1,
            d2: data2,
            normVal: +normVal.toFixed(4),
            boundTo: boundId || null,
            is14BitLsb
          };
          this.recentLogs.unshift(logEntry);
          if (this.recentLogs.length > 35) this.recentLogs.pop();
          this.onMidiDebug?.(logEntry, t);

          if (!ctrl && !isNoteOff && !is14BitLsb) {
            const label = type === 0xe0 ? `Ch${channel} PB` : (type === 0x90 ? `Ch${channel} Note#${data1}` : `Ch${channel} CC#${data1}`);
            this.onStatus(`Unbound MIDI: ${label} val=${data2} (hold 3D/2D control to bind)`);
          }

          if (ctrl && this.applyCallback) {
            this.applyCallback(ctrl, { type, channel, data1, data2, normVal });
          }
        }

  _loadBindings() {
      try {
        const key = this.storageKey || 'djcontroller_midi_bindings_v1';
        const raw = localStorage.getItem(key);
        const parsed = raw ? JSON.parse(raw) : null;
        const map = parsed && typeof parsed === 'object' ? parsed : {};
        const analogIds = this.analogIds && this.analogIds.size > 0
          ? this.analogIds
          : new Set([
              'gainA', 'gainB', 'hiA', 'hiB', 'midA', 'midB', 'lowA', 'lowB',
              'faderA', 'faderB', 'crossfader', 'enc1', 'encLoad', 'enc2', 'jog'
            ]);
        let changed = false;
        for (const [sig, id] of Object.entries(map)) {
          if (analogIds.has(id) && (sig.startsWith('144:') || sig.startsWith('128:'))) {
            delete map[sig];
            changed = true;
          }
        }
        if (this.profileId === 'djtech-mix101') {
          const boundIds = new Set(Object.values(map));
          if (!map['176:1:38'] && !boundIds.has('hiA')) {
            map['176:1:38'] = 'hiA';
            changed = true;
          }
          if (!map['176:1:43'] && !boundIds.has('lowB')) {
            map['176:1:43'] = 'lowB';
            changed = true;
          }
        }
        if (changed) {
          localStorage.setItem(key, JSON.stringify(map));
        }
        return map;
      } catch (e) {
        return {};
      }
    }

  _saveBindings() {
      try {
        const key = this.storageKey || 'djcontroller_midi_bindings_v1';
        localStorage.setItem(key, JSON.stringify(this.bindings));
      } catch (e) {}
    }

  clearBindings() {
      this.bindings = {};
      this.selectedControlId = null;
      this._learnArmedUntil = 0;
      if (this.controlsMap) {
        Object.values(this.controlsMap).forEach((c) => {
          if (c) delete c.midiSig;
        });
      }
      try {
        const key = this.storageKey || 'djcontroller_midi_bindings_v1';
        localStorage.removeItem(key);
      } catch (e) {}
      this.onStatus('Cleared saved MIDI bindings');
    }

  getDiagnosticSnapshot() {
          const inputs = [];
          if (typeof globalThis.MidiInputHandler !== 'undefined') {
            for (const inp of globalThis.MidiInputHandler.getInputs()) {
              inputs.push({ id: inp.id, name: inp.name, manufacturer: inp.manufacturer, state: inp.state });
            }
          } else if (this.access?.inputs) {
            for (const inp of this.access.inputs.values()) {
              inputs.push({ id: inp.id, name: inp.name, manufacturer: inp.manufacturer, state: inp.state });
            }
          }

          const inferBehavior = (t) => {
            if (t.type === 0x90 || t.type === 0x80) return 'note_button';
            if (t.type === 0xe0) return 'pitch_bend';
            if (t.type === 0xb0 && t.is14BitLsb) return '14bit_lsb_pair';
            const vals = Array.from(t.uniqueVals).sort((a, b) => a - b);
            if (vals.length <= 2 && vals.every((v) => v === 0 || v === 127)) return 'cc_button';
            if (vals.length <= 6 && vals.every((v) => (v >= 61 && v <= 67) || (v >= 1 && v <= 4) || (v >= 124 && v <= 127))) {
              return 'relative_encoder';
            }
            if (vals.length <= 5 && t.count >= 6) return `stepped_only_${vals.length}_vals`;
            return 'continuous_cc';
          };

          const seenControls = [];
          for (const t of this.telemetry.values()) {
            const sortedUnique = Array.from(t.uniqueVals).sort((a, b) => a - b);
            seenControls.push({
              sig: t.sig,
              typeHex: t.typeHex,
              channel: t.channel,
              d1: t.d1,
              count: t.count,
              min: t.min,
              max: t.max,
              uniqueCount: sortedUnique.length,
              uniqueSample: sortedUnique.length <= 20
                ? sortedUnique
                : [...sortedUnique.slice(0, 6), '...', ...sortedUnique.slice(-6)],
              lastVals: t.lastVals,
              inferred: inferBehavior(t),
              boundTo: this.bindings[t.sig] || null
            });
          }

          return {
            timestamp: new Date().toISOString(),
            inputs,
            bindings: { ...this.bindings },
            seenControls
          };
        }
  loadMix101Defaults(overwrite = false) {
      return this.loadProfileDefaults(overwrite);
    }
  setProfile(profile) {
      this.profileId = profile?.id || 'djtech-mix101';
      this.storageKey = this.profileId === 'djtech-mix101'
        ? 'djcontroller_midi_bindings_v1'
        : `djcontroller_midi_bindings_v1_${this.profileId}`;
      this.defaultBindings = profile?.defaultMidiBindings ? { ...profile.defaultMidiBindings } : {};

      const ids = new Set();
      (profile?.knobs || []).forEach((c) => ids.add(c.id));
      (profile?.faders || []).forEach((c) => ids.add(c.id));
      (profile?.encoders || []).forEach((c) => ids.add(c.id));
      if (profile?.jog?.id) ids.add(profile.jog.id);
      this.analogIds = ids;

      this.bindings = this._loadBindings();
    }

  loadProfileDefaults(overwrite = false) {
      const defaults = (this.defaultBindings && Object.keys(this.defaultBindings).length > 0)
        ? this.defaultBindings
        : {
            '176:1:16': 'enc1',
            '176:1:17': 'encLoad',
            '176:1:18': 'enc2',
            '176:1:19': 'jog',
            '176:1:33': 'faderA',
            '176:1:34': 'faderB',
            '176:1:35': 'crossfader',
            '176:1:36': 'gainA',
            '176:1:37': 'gainB',
            '176:1:38': 'hiA',
            '176:1:39': 'hiB',
            '176:1:40': 'midA',
            '176:1:41': 'midB',
            '176:1:42': 'lowA',
            '176:1:43': 'lowB',
            '144:1:1':  'pflA',
            '144:1:2':  'pflB',
            '144:1:3':  'fx1',
            '144:1:4':  'fx2',
            '144:1:7':  'play',
            '144:1:8':  'cue',
            '144:1:9':  'ab'
          };

      if (overwrite) {
        this.bindings = { ...defaults };
      } else {
        const boundIds = new Set(Object.values(this.bindings));
        for (const [sig, ctrlId] of Object.entries(defaults)) {
          if (!this.bindings[sig] && !boundIds.has(ctrlId)) {
            this.bindings[sig] = ctrlId;
            boundIds.add(ctrlId);
          }
        }
      }

      this._saveBindings();
      if (this.controlsMap) {
        this.setControllerLookup(this.controlsMap, this.applyCallback);
      }
      this.onStatus(`Applied default MIDI map (${this.profileId})`);
      return this.bindings;
    }
}

// ============================================================================
// Reusable 3D Hardware Builder (Generates Any Profile's Geometry & Materials)
// ============================================================================
class HardwareBuilder {
  constructor(THREE) {
    this.THREE = THREE;
    this.disposables = [];
  }

  mm(v) {
    return v * 0.1;
  }

  track(obj) {
    if (obj) this.disposables.push(obj);
    return obj;
  }

  disposeAll() {
    this.disposables.forEach((d) => {
      if (d && typeof d.dispose === 'function') d.dispose();
    });
    this.disposables = [];
  }

  _applyColorSpace(tex) {
    if (!tex) return tex;
    if (this.THREE.SRGBColorSpace) tex.colorSpace = this.THREE.SRGBColorSpace;
    else if (this.THREE.sRGBEncoding !== undefined) tex.encoding = this.THREE.sRGBEncoding;
    return tex;
  }

  _createBrushedPlasticBumpTexture() {
    const W = 512;
    const H = 512;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, W, H);
    for (let y = 0; y < H; y++) {
      const streak = Math.floor(116 + Math.random() * 24 + Math.sin(y * 0.45) * 6);
      ctx.fillStyle = `rgb(${streak},${streak},${streak})`;
      ctx.fillRect(0, y, W, 1);
      // Fine horizontal micro-scratches for realistic directional plastic sheen
      if (Math.random() < 0.35) {
        const sx = Math.random() * W;
        const sw = 30 + Math.random() * 180;
        const v = Math.floor(105 + Math.random() * 45);
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fillRect(sx, y, sw, 1);
      }
    }

    const tex = new this.THREE.CanvasTexture(canvas);
    tex.wrapS = this.THREE.RepeatWrapping;
    tex.wrapT = this.THREE.RepeatWrapping;
    tex.repeat.set(3, 3);
    return this.track(tex);
  }

  _createRoundedRectShape(widthMm, depthMm, radiusMm) {
    const w = this.mm(widthMm);
    const d = this.mm(depthMm);
    const r = this.mm(radiusMm);
    const x = -w / 2;
    const y = -d / 2;
    const shape = new this.THREE.Shape();
    shape.moveTo(x + r, y);
    shape.lineTo(x + w - r, y);
    shape.quadraticCurveTo(x + w, y, x + w, y + r);
    shape.lineTo(x + w, y + d - r);
    shape.quadraticCurveTo(x + w, y + d, x + w - r, y + d);
    shape.lineTo(x + r, y + d);
    shape.quadraticCurveTo(x, y + d, x, y + d - r);
    shape.lineTo(x, y + r);
    shape.quadraticCurveTo(x, y, x + r, y);
    return shape;
  }

  _sampleRoundedRectLoop(widthMm, depthMm, radiusMm, cornerSegs = 10) {
    const hw = this.mm(widthMm * 0.5);
    const hd = this.mm(depthMm * 0.5);
    const r = Math.min(this.mm(radiusMm), hw - 0.01, hd - 0.01);
    const pts = [];
    const corners = [
      { cx: hw - r, cz: hd - r, a0: 0, a1: Math.PI * 0.5 },
      { cx: -hw + r, cz: hd - r, a0: Math.PI * 0.5, a1: Math.PI },
      { cx: -hw + r, cz: -hd + r, a0: Math.PI, a1: Math.PI * 1.5 },
      { cx: hw - r, cz: -hd + r, a0: Math.PI * 1.5, a1: Math.PI * 2 }
    ];
    corners.forEach((c) => {
      for (let i = 0; i <= cornerSegs; i++) {
        const a = c.a0 + (i / cornerSegs) * (c.a1 - c.a0);
        pts.push([c.cx + Math.cos(a) * r, c.cz + Math.sin(a) * r]);
      }
    });
    return pts;
  }

  _createCrispTaperedChassis(dims) {
    const W = dims.width;
    const D = dims.depth;
    const R = dims.cornerRadius;
    const yBot = dims.footHeight;
    const yTop = dims.topY;
    const ti = dims.topInset;

    // Crisp top edge bevel (not overly rounded) with outward draft taper down to lower skirt
    const rings = [
      { y: yBot,        inset: 1.0,      r: R - 0.4 },
      { y: yBot + 1.5,  inset: 0.0,      r: R },
      { y: yTop - 1.1,  inset: ti - 0.8, r: R - 0.8 },
      { y: yTop,        inset: ti,       r: R - 1.1 }
    ];

    const ringSamples = rings.map((ring) => ({
      y: this.mm(ring.y),
      pts: this._sampleRoundedRectLoop(W - ring.inset * 2, D - ring.inset * 2, ring.r, 12)
    }));

    const ringCount = ringSamples.length;
    const segCount = ringSamples[0].pts.length;
    const vertices = [];
    const uvs = [];
    const indices = [];

    for (let i = 0; i < ringCount; i++) {
      const ring = ringSamples[i];
      const vCoord = i / (ringCount - 1);
      for (let j = 0; j < segCount; j++) {
        vertices.push(ring.pts[j][0], ring.y, ring.pts[j][1]);
        uvs.push(j / segCount * 4, vCoord);
      }
    }

    for (let i = 0; i < ringCount - 1; i++) {
      for (let j = 0; j < segCount; j++) {
        const nextJ = (j + 1) % segCount;
        const a = i * segCount + j;
        const b = i * segCount + nextJ;
        const c = (i + 1) * segCount + nextJ;
        const d = (i + 1) * segCount + j;
        indices.push(a, d, b);
        indices.push(b, d, c);
      }
    }

    const botCenterIdx = vertices.length / 3;
    vertices.push(0, this.mm(yBot), 0);
    uvs.push(0.5, 0.5);
    for (let j = 0; j < segCount; j++) {
      const nextJ = (j + 1) % segCount;
      indices.push(botCenterIdx, j, nextJ);
    }

    const geo = new this.THREE.BufferGeometry();
    geo.setAttribute('position', new this.THREE.Float32BufferAttribute(vertices, 3));
    geo.setAttribute('uv', new this.THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return this.track(geo);
  }

  _createTopTexture(profile) {
      const dims = profile.dimensions;
      const W = 2048;
      const H = Math.round(2048 * (dims.depth / dims.width));
      const canvas = document.createElement('canvas');
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext('2d');

      const px = (mmX) => ((mmX + dims.width / 2) / dims.width) * W;
      const py = (mmZ) => ((mmZ + dims.depth / 2) / dims.depth) * H;
      const sc = W / dims.width;

      ctx.fillStyle = '#0f1114';
      ctx.fillRect(0, 0, W, H);
      for (let y = 0; y < H; y += 2) {
        const alpha = (Math.sin(y * 0.42) * 0.5 + 0.5) * 0.032;
        ctx.fillStyle = `rgba(255,255,255,${alpha.toFixed(3)})`;
        ctx.fillRect(0, y, W, 1);
      }

      const GREEN = profile.accentHex || '#8cd31a';
      const BRIGHT_GREEN = '#a3e635';
      const isMix101 = profile.hasMix101Markings !== false && profile.id === 'djtech-mix101';

      const drawLabel = (text, mmX, mmZ, sizeMm = 2.8, align = 'center', color = GREEN) => {
        if (!text) return;
        ctx.save();
        ctx.fillStyle = color;
        ctx.font = `700 ${(sizeMm * sc).toFixed(1)}px "Arial Narrow", Arial, sans-serif`;
        ctx.textAlign = align;
        ctx.textBaseline = 'middle';
        ctx.fillText(text, px(mmX), py(mmZ));
        ctx.restore();
      };

      const drawRoundedSlot = (cx, cy, wMm, hMm, rMm) => {
        const x = px(cx - wMm / 2);
        const y = py(cy - hMm / 2);
        const w = wMm * sc;
        const h = hMm * sc;
        const r = Math.min(rMm * sc, w / 2, h / 2);
        ctx.save();
        ctx.fillStyle = '#030405';
        ctx.strokeStyle = '#252830';
        ctx.lineWidth = 0.65 * sc;
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.lineTo(x + w - r, y);
        ctx.quadraticCurveTo(x + w, y, x + w, y + r);
        ctx.lineTo(x + w, y + h - r);
        ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
        ctx.lineTo(x + r, y + h);
        ctx.quadraticCurveTo(x, y + h, x, y + h - r);
        ctx.lineTo(x, y + r);
        ctx.quadraticCurveTo(x, y, x + r, y);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      };

      // 1. Knobs silkscreen
      (profile.knobs || []).forEach((k) => {
        if (k.label) drawLabel(k.label, k.x, k.z - 10.0, 2.6);
        if (isMix101) {
          ctx.strokeStyle = GREEN;
          ctx.lineWidth = 0.4 * sc;
          ctx.beginPath();
          ctx.arc(px(k.x - 6.8), py(k.z + 7.2), 1.25 * sc, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = GREEN;
          ctx.beginPath();
          ctx.arc(px(k.x + 6.8), py(k.z + 7.2), 1.3 * sc, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      // EQ brackets
      if (isMix101) {
        [[-84.0, -1], [-4.0, 1]].forEach(([colX, side]) => {
          const bx = colX + side * 11.2;
          const bIn = colX + side * 7.8;
          ctx.strokeStyle = GREEN;
          ctx.lineWidth = 0.55 * sc;
          ctx.beginPath();
          ctx.moveTo(px(bIn), py(-26.4));
          ctx.lineTo(px(bx), py(-26.4));
          ctx.lineTo(px(bx), py(29.2));
          ctx.lineTo(px(bIn), py(29.2));
          ctx.stroke();
        });

        drawLabel('PFL', -57.5, -59.4, 2.5);
        drawLabel('PFL', -30.5, -59.4, 2.5);
        drawLabel('A', -57.5, -39.4, 2.9);
        drawLabel('B', -30.5, -39.4, 2.9);
      }

      // 3. Fader slots + tick ladders
      (profile.faders || []).forEach((f) => {
        const travel = f.travel || 45.0;
        const slotLen = travel + 8.0;
        if (!f.horizontal) {
          drawRoundedSlot(f.x, f.z, 2.8, slotLen, 1.3);
          const zTop = f.z - travel * 0.49;
          const zBot = f.z + travel * 0.49;
          const steps = 10;
          [-1, 1].forEach((side) => {
            const innerX = f.x + side * 2.8;
            const railX = f.x + side * 6.4;
            ctx.strokeStyle = GREEN;
            ctx.lineWidth = 0.55 * sc;
            ctx.beginPath();
            ctx.moveTo(px(railX), py(zTop));
            ctx.lineTo(px(railX), py(zBot));
            ctx.stroke();
            for (let i = 0; i <= steps; i++) {
              const z = zTop + (i / steps) * (zBot - zTop);
              const isMajor = (i === 0 || i === steps / 2 || i === steps);
              ctx.lineWidth = (isMajor ? 0.68 : 0.46) * sc;
              ctx.beginPath();
              ctx.moveTo(px(isMajor ? f.x + side * 2.2 : innerX), py(z));
              ctx.lineTo(px(isMajor ? f.x + side * 9.8 : f.x + side * 6.4), py(z));
              ctx.stroke();
            }
          });
        } else {
          drawRoundedSlot(f.x, f.z, slotLen, 2.8, 1.3);
          if (isMix101) {
            drawLabel('<A', f.x - 31.0, f.z + 0.5, 2.9);
            drawLabel('B>', f.x + 31.0, f.z + 0.5, 2.9);
            const dots = [
              { dx: -25.5, r: 2.8 }, { dx: -18.0, r: 2.0 }, { dx: -11.0, r: 1.4 },
              { dx:  11.0, r: 1.4 }, { dx:  18.0, r: 2.0 }, { dx:  25.5, r: 2.8 }
            ];
            ctx.fillStyle = GREEN;
            dots.forEach((d) => {
              ctx.beginPath();
              ctx.arc(px(f.x + d.dx), py(f.z + 8.0), d.r * sc, 0, Math.PI * 2);
              ctx.fill();
            });
          }
        }
      });

      // 4. Encoders & labels
      if (isMix101 && (profile.encoders || []).length >= 3) {
        const [e1, eLoad, e2] = profile.encoders;
        ctx.strokeStyle = GREEN;
        ctx.lineWidth = 0.6 * sc;
        ctx.beginPath();
        ctx.arc(px(e1.x), py(e1.z), 10.6 * sc, -Math.PI * 0.9, Math.PI * 0.15);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(px(e1.x), py(e1.z), 10.6 * sc, Math.PI * 0.45, Math.PI * 0.95);
        ctx.stroke();
        drawLabel('1', e1.x + 8.5, e1.z + 8.0, 2.8);

        ctx.beginPath();
        ctx.arc(px(eLoad.x), py(eLoad.z), 10.2 * sc, 0, Math.PI * 2);
        ctx.stroke();
        drawLabel('LOAD /', eLoad.x, eLoad.z + 13.0, 2.3);
        drawLabel('PREVIEW', eLoad.x, eLoad.z + 16.0, 2.3);

        ctx.beginPath();
        ctx.arc(px(e2.x), py(e2.z), 10.6 * sc, -Math.PI * 0.1, Math.PI * 0.55);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(px(e2.x), py(e2.z), 10.6 * sc, Math.PI * 0.85, Math.PI * 1.8);
        ctx.stroke();
        drawLabel('2', e2.x - 8.5, e2.z + 8.0, 2.8);
      } else {
        (profile.encoders || []).forEach((enc) => {
          if (enc.label) drawLabel(enc.label, enc.x, enc.z + 12.0, 2.4);
        });
      }

      // 5. Mode LEDs & transport labels
      (profile.modeLeds || []).forEach((led) => {
        if (led.label) drawLabel(led.label, led.x + 1.2, led.z - 3.6, 2.0);
      });

      if (isMix101) {
        drawLabel('SELECT', 89.2, 30.3, 2.0);
        drawLabel('SYNC', 78.8, 40.3, 2.0);
        ['ab', 'cue', 'play'].forEach((id) => {
          const b = (profile.buttons || []).find((x) => x.id === id);
          if (b) drawLabel(id === 'ab' ? 'A/B' : id.toUpperCase(), b.x, b.z + 9.2, 2.6);
        });

        ctx.save();
        ctx.translate(px(70.5), py(-60.2));
        ctx.scale(1.38, 1.0);
        ctx.fillStyle = BRIGHT_GREEN;
        ctx.font = `500 ${(5.8 * sc).toFixed(1)}px "Eurostile", "Bank Gothic", Arial, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('MIX-101', 0, 0);
        ctx.restore();

        ctx.save();
        ctx.translate(px(93.8), py(-32.5));
        ctx.rotate(-Math.PI / 2);
        ctx.scale(1.18, 0.96);
        ctx.fillStyle = BRIGHT_GREEN;
        ctx.font = `italic 900 ${(5.2 * sc).toFixed(1)}px "Arial Black", Arial, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('DJ-Tech', 0, 0);
        ctx.restore();
      } else {
        (profile.buttons || []).forEach((b) => {
          if (b.label) drawLabel(b.label, b.x, b.z + (b.size || 10) * 0.72, 2.3);
        });
        if (profile.shortName || profile.name) {
          drawLabel(profile.shortName || profile.name, dims.width * 0.34, -dims.depth * 0.42, 3.6, 'center', BRIGHT_GREEN);
        }
      }

      const tex = new this.THREE.CanvasTexture(canvas);
      tex.anisotropy = 8;
      return this.track(this._applyColorSpace(tex));
    }
  _createTransparentSilkscreenTexture(drawFn, W = 1024, H = 256) {
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, W, H);
    drawFn(ctx, W, H);
    const tex = new this.THREE.CanvasTexture(canvas);
    tex.anisotropy = 4;
    return this.track(this._applyColorSpace(tex));
  }

  build(rawProfile) {
      const profile = typeof DjController !== 'undefined' && typeof DjController.normalizeProfile === 'function'
        ? DjController.normalizeProfile(rawProfile)
        : rawProfile;
      const THREE = this.THREE;
      const root = new THREE.Group();
      const controlsMap = {};
      const interactiveMeshes = [];
      const dims = profile.dimensions;
      const topY = this.mm(dims.topY);

      const bumpTex = this._createBrushedPlasticBumpTexture();

      const matChassis = this.track(new THREE.MeshPhysicalMaterial({
        color: 0x111317,
        roughness: 0.34,
        metalness: 0.10,
        clearcoat: 0.42,
        clearcoatRoughness: 0.28,
        bumpMap: bumpTex,
        bumpScale: 0.012,
        envMapIntensity: 0.55
      }));
      const matKnobPlastic = this.track(new THREE.MeshPhysicalMaterial({
        color: 0x14161a,
        roughness: 0.36,
        metalness: 0.10,
        clearcoat: 0.25,
        envMapIntensity: 0.5
      }));
      const matRubberFoot = this.track(new THREE.MeshStandardMaterial({
        color: 0x131417,
        roughness: 0.85,
        metalness: 0.04
      }));
      const matBezelDark = this.track(new THREE.MeshStandardMaterial({
        color: 0x08090b,
        roughness: 0.45,
        metalness: 0.15
      }));
      const matMetalSilver = this.track(new THREE.MeshStandardMaterial({
        color: 0xdbe2ea,
        roughness: 0.25,
        metalness: 0.88
      }));
      const matGreenStripe = this.track(new THREE.MeshStandardMaterial({
        color: 0x9be024,
        roughness: 0.32,
        metalness: 0.08,
        emissive: 0x223d05
      }));

      // 1. Crisp-Edge Tapered Chassis
      root.add(new THREE.Mesh(this._createCrispTaperedChassis(dims), matChassis));

      // 2. Top Faceplate
      const plateShape = this._createRoundedRectShape(
        dims.width - dims.topInset * 2 - 0.4,
        dims.depth - dims.topInset * 2 - 0.4,
        Math.max(1.5, dims.cornerRadius - 1.15)
      );
      const plateGeo = this.track(new THREE.ShapeGeometry(plateShape, 24));
      plateGeo.rotateX(-Math.PI / 2);

      const posAttr = plateGeo.attributes.position;
      const uvAttr = plateGeo.attributes.uv;
      const halfW = this.mm(dims.width / 2);
      const halfD = this.mm(dims.depth / 2);
      for (let i = 0; i < posAttr.count; i++) {
        uvAttr.setXY(i, (posAttr.getX(i) + halfW) / (halfW * 2), 1 - (posAttr.getZ(i) + halfD) / (halfD * 2));
      }
      uvAttr.needsUpdate = true;

      const topTex = this._createTopTexture(profile);
      const matTopPlate = this.track(new THREE.MeshPhysicalMaterial({
        map: topTex,
        roughness: 0.36,
        metalness: 0.08,
        clearcoat: 0.35,
        clearcoatRoughness: 0.26,
        bumpMap: bumpTex,
        bumpScale: 0.01,
        envMapIntensity: 0.38
      }));
      const topPlateMesh = new THREE.Mesh(plateGeo, matTopPlate);
      topPlateMesh.position.y = topY + 0.005;
      root.add(topPlateMesh);

      // 3. Front & Left Side Silkscreen Decals (scaled cleanly to slab bodyHeight)
      const slopeDx = Math.max(0.2, dims.topInset - 0.8);
      const slopeDy = Math.max(4, dims.bodyHeight - 2.6);
      const wallSlope = Math.atan2(slopeDx, slopeDy);
      const wallInsetMid = slopeDx * 0.5;
      const wallCenterY = this.mm(dims.footHeight + dims.bodyHeight * 0.50);
      const decalH = Math.min(20.0, dims.bodyHeight * 0.72);

      if (profile.hasMix101Markings !== false && profile.id === 'djtech-mix101') {
        const frontTex = this._createTransparentSilkscreenTexture((ctx, W, H) => {
          const cx = W * 0.30;
          ctx.save();
          ctx.translate(cx, H * 0.36);
          ctx.scale(1.25, 0.96);
          ctx.fillStyle = '#a3e635';
          ctx.font = 'italic 900 54px "Arial Black", Arial, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('DJ-Tech', 0, 0);
          ctx.restore();

          ctx.fillStyle = '#84cc16';
          ctx.fillRect(cx - 126, H * 0.55, 252, 4);
          ctx.font = '700 16px Arial, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('POWERED BY KONTROL DJ', cx, H * 0.72);

          ctx.save();
          ctx.translate(W * 0.78, H * 0.48);
          ctx.scale(1.42, 1.0);
          ctx.fillStyle = '#a3e635';
          ctx.font = '500 46px "Eurostile", "Bank Gothic", Arial, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('MIX-101', 0, 0);
          ctx.restore();
        });
        const frontMat = this.track(new THREE.MeshBasicMaterial({ map: frontTex, transparent: true, depthWrite: false }));
        const frontDecal = new THREE.Mesh(this.track(new THREE.PlaneGeometry(this.mm(186), this.mm(decalH))), frontMat);
        frontDecal.position.set(0, wallCenterY, this.mm(dims.depth / 2 - wallInsetMid + 0.35));
        frontDecal.rotation.x = -wallSlope;
        root.add(frontDecal);

        const leftTex = this._createTransparentSilkscreenTexture((ctx, W, H) => {
          ctx.save();
          ctx.translate(W * 0.23, H * 0.48);
          ctx.scale(1.2, 0.95);
          ctx.fillStyle = '#a3e635';
          ctx.font = 'italic 900 46px "Arial Black", Arial, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('DJ-Tech', 0, 0);
          ctx.restore();

          ctx.save();
          ctx.translate(W * 0.74, H * 0.48);
          ctx.scale(1.38, 1.0);
          ctx.fillStyle = '#a3e635';
          ctx.font = '500 40px "Eurostile", "Bank Gothic", Arial, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('MIX-101', 0, 0);
          ctx.restore();
        });
        const leftMat = this.track(new THREE.MeshBasicMaterial({ map: leftTex, transparent: true, depthWrite: false }));
        const leftDecal = new THREE.Mesh(this.track(new THREE.PlaneGeometry(this.mm(112), this.mm(decalH))), leftMat);
        leftDecal.rotation.order = 'YXZ';
        leftDecal.rotation.y = -Math.PI / 2;
        leftDecal.rotation.x = -wallSlope;
        leftDecal.position.set(-this.mm(dims.width / 2 - wallInsetMid + 0.35), wallCenterY, 0);
        root.add(leftDecal);
      }

      // 4. Rubber Feet
      const footH = dims.footHeight + 1.2;
      const footGeo = this.track(new THREE.CylinderGeometry(this.mm(10.5), this.mm(8.6), this.mm(footH), 28));
      (profile.feet || []).forEach(([fx, fz]) => {
        const foot = new THREE.Mesh(footGeo, matRubberFoot);
        foot.position.set(this.mm(fx), this.mm(footH * 0.5), this.mm(fz));
        root.add(foot);
      });

      // 5. Rear I/O Panel
      this._addRearPanel(root, dims, matBezelDark, matMetalSilver, matKnobPlastic, profile);

      // 6. Controls
      (profile.knobs || []).forEach((k) => this._addKnob(root, topY, k, matKnobPlastic, matBezelDark, controlsMap, interactiveMeshes, dims));
      (profile.faders || []).forEach((f) => this._addFader(root, topY, f, matKnobPlastic, matBezelDark, matMetalSilver, matGreenStripe, controlsMap, interactiveMeshes));
      (profile.encoders || []).forEach((e) => this._addEncoder(root, topY, e, matKnobPlastic, matBezelDark, controlsMap, interactiveMeshes, dims));
      (profile.buttons || []).forEach((b) => this._addButton(root, topY, b, matBezelDark, controlsMap, interactiveMeshes));
      (profile.modeLeds || []).forEach((l, i) => this._addLed(root, topY, l, i === 3, matBezelDark, controlsMap));
      if (profile.jog) {
        this._addJogWheel(root, topY, profile.jog, matBezelDark, controlsMap, interactiveMeshes);
      }

      return { root, controlsMap, interactiveMeshes };
    }
  _makeColorRing(xMm, zMm, topY, rInMm, rOutMm, parent) {
        const mat = this.track(new this.THREE.MeshBasicMaterial({
          color: 0x38bdf8,
          transparent: true,
          opacity: 0.96,
          toneMapped: false,
          polygonOffset: true,
          polygonOffsetFactor: -1,
          visible: false
        }));
        const mesh = new this.THREE.Mesh(this.track(new this.THREE.RingGeometry(this.mm(rInMm), this.mm(rOutMm), 40)), mat);
        mesh.rotation.x = -Math.PI / 2;
        mesh.position.set(this.mm(xMm), topY + 0.042, this.mm(zMm));
        parent.add(mesh);
        return mat;
      }

  _addRearPanel(root, dims, matBezelDark, matMetalSilver, matKnobPlastic, profile = null) {
      const THREE = this.THREE;
      const panelW = Math.min(132, dims.width * 0.63);
      const panelH = Math.min(16.0, dims.bodyHeight * 0.68);
      const s = panelH / 19.0;
      const zBase = -this.mm(dims.depth / 2 - 1.2);
      const yMid = this.mm(dims.footHeight + dims.bodyHeight * 0.50);
      const isMix101 = !profile || (profile.hasMix101Markings !== false && profile.id === 'djtech-mix101');

      const rearTex = this._createTransparentSilkscreenTexture((ctx, W, H) => {
        ctx.fillStyle = '#121418';
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = '#84cc16';
        const lbl = (txt, x, y, size = 18) => {
          ctx.font = `700 ${size}px Arial, sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(txt, x, y);
        };
        if (isMix101) {
          lbl('ADAPTOR', W * 0.16, H * 0.25, 16);
          lbl('DC IN 6V 1.5A', W * 0.18, H * 0.80, 17);
          lbl('USB', W * 0.30, H * 0.21, 15);
          lbl('POWER', W * 0.30, H * 0.30, 15);
          lbl('OFF', W * 0.25, H * 0.42, 14);
          lbl('USB MIDI', W * 0.41, H * 0.80, 17);
          lbl('C.F. CURVE', W * 0.56, H * 0.72, 17);
          lbl('MIDI OUT', W * 0.76, H * 0.28, 17);
          lbl('1     8', W * 0.76, H * 0.68, 15);
          lbl('Made in China', W * 0.86, H * 0.82, 15);
        } else {
          lbl('USB MIDI', W * 0.5, H * 0.76, 17);
        }
      });

      const bezel = new THREE.Mesh(this.track(new THREE.BoxGeometry(this.mm(panelW + 5), this.mm(panelH + 2.8), this.mm(1.6))), matBezelDark);
      bezel.position.set(0, yMid, zBase + this.mm(0.5));
      root.add(bezel);

      const panel = new THREE.Mesh(
        this.track(new THREE.PlaneGeometry(this.mm(panelW), this.mm(panelH))),
        this.track(new THREE.MeshStandardMaterial({ map: rearTex, roughness: 0.65, metalness: 0.08 }))
      );
      panel.rotation.y = Math.PI;
      panel.position.set(0, yMid, zBase - this.mm(0.42));
      root.add(panel);

      const zPort = zBase - this.mm(0.55);
      const usbX = isMix101 ? 11 : 0;
      const usbOuter = new THREE.Mesh(this.track(new THREE.BoxGeometry(this.mm(12.2 * s), this.mm(10.8 * s), this.mm(1.5))), matMetalSilver);
      usbOuter.position.set(this.mm(usbX), yMid - this.mm(0.4 * s), zPort);
      root.add(usbOuter);

      const usbHole = new THREE.Mesh(this.track(new THREE.BoxGeometry(this.mm(8.5 * s), this.mm(7.2 * s), this.mm(0.8))), matBezelDark);
      usbHole.position.set(this.mm(usbX), yMid - this.mm(0.4 * s), zPort - this.mm(0.45));
      root.add(usbHole);

      if (isMix101) {
        const dcJack = new THREE.Mesh(this.track(new THREE.CylinderGeometry(this.mm(4.2 * s), this.mm(4.2 * s), this.mm(1.6), 20)), matBezelDark);
        dcJack.rotation.x = Math.PI / 2;
        dcJack.position.set(this.mm(44), yMid, zPort);
        root.add(dcJack);

        const pwrSwitch = new THREE.Mesh(this.track(new THREE.BoxGeometry(this.mm(8.0 * s), this.mm(4.5 * s), this.mm(1.5))), matBezelDark);
        pwrSwitch.position.set(this.mm(30), yMid - this.mm(1.2 * s), zPort);
        root.add(pwrSwitch);

        const miniGeo = this.track(new THREE.CylinderGeometry(this.mm(3.2 * s), this.mm(3.2 * s), this.mm(2.6), 18));
        miniGeo.rotateX(Math.PI / 2);
        [-8, -34].forEach((kx) => {
          const k = new THREE.Mesh(miniGeo, matKnobPlastic);
          k.position.set(this.mm(kx), yMid + this.mm(0.4 * s), zPort - this.mm(0.75));
          root.add(k);
        });
      }
    }

  _addKnob(root, topY, def, matKnobPlastic, matBezelDark, controlsMap, interactiveMeshes, dims = null) {
      const THREE = this.THREE;
      const knobH = Number(def.height || dims?.knobHeight || 14.0);

      const collar = new THREE.Mesh(this.track(new THREE.CylinderGeometry(this.mm(6.7), this.mm(7.0), this.mm(1.2), 28)), matBezelDark);
      collar.position.set(this.mm(def.x), topY + this.mm(0.5), this.mm(def.z));
      root.add(collar);

      const colorRingMat = this._makeColorRing(def.x, def.z, topY, 7.3, 8.3, root);
      const pivot = new THREE.Group();
      pivot.position.set(this.mm(def.x), topY + this.mm(1.0), this.mm(def.z));

      const body = new THREE.Mesh(this.track(new THREE.CylinderGeometry(this.mm(4.4), this.mm(5.5), this.mm(knobH), 24)), matKnobPlastic);
      body.position.y = this.mm(knobH * 0.5);
      pivot.add(body);

      const ribGeo = this.track(new THREE.BoxGeometry(this.mm(0.8), this.mm(knobH - 1.4), this.mm(0.9)));
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const rib = new THREE.Mesh(ribGeo, matBezelDark);
        rib.position.set(Math.sin(a) * this.mm(4.85), this.mm(knobH * 0.47), Math.cos(a) * this.mm(4.85));
        rib.rotation.y = a;
        rib.rotation.x = -0.075;
        pivot.add(rib);
      }

      const ptrMat = this.track(new THREE.MeshBasicMaterial({ color: def.pointerColor || 0xe2e8f0 }));
      const ptrTop = new THREE.Mesh(this.track(new THREE.BoxGeometry(this.mm(0.9), this.mm(0.5), this.mm(3.6))), ptrMat);
      ptrTop.position.set(0, this.mm(knobH + 0.1), -this.mm(2.2));
      pivot.add(ptrTop);

      const ptrFront = new THREE.Mesh(this.track(new THREE.BoxGeometry(this.mm(0.9), this.mm(knobH - 1.6), this.mm(0.7))), ptrMat);
      ptrFront.position.set(0, this.mm(knobH * 0.52), -this.mm(4.9));
      ptrFront.rotation.x = 0.075;
      pivot.add(ptrFront);

      const hit = new THREE.Mesh(
        this.track(new THREE.CylinderGeometry(this.mm(7.0), this.mm(7.0), this.mm(knobH + 1.5), 16)),
        this.track(new THREE.MeshBasicMaterial({ visible: false }))
      );
      hit.position.y = this.mm((knobH + 1.5) * 0.5);
      hit.userData.controlId = def.id;
      pivot.add(hit);

      root.add(pivot);
      interactiveMeshes.push(hit);
      controlsMap[def.id] = { id: def.id, type: 'pot', group: pivot, colorRingMat, assignedColor: null, value: 0.5 };
    }

  _addEncoder(root, topY, def, matKnobPlastic, matBezelDark, controlsMap, interactiveMeshes, dims = null) {
      const THREE = this.THREE;
      const encH = Number(def.height || dims?.encoderHeight || 8.5);

      const collar = new THREE.Mesh(this.track(new THREE.CylinderGeometry(this.mm(7.8), this.mm(8.0), this.mm(1.2), 28)), matBezelDark);
      collar.position.set(this.mm(def.x), topY + this.mm(0.5), this.mm(def.z));
      root.add(collar);

      const colorRingMat = this._makeColorRing(def.x, def.z, topY, 8.3, 9.3, root);
      const pivot = new THREE.Group();
      pivot.position.set(this.mm(def.x), topY + this.mm(1.0), this.mm(def.z));

      const cap = new THREE.Mesh(this.track(new THREE.CylinderGeometry(this.mm(6.7), this.mm(7.1), this.mm(encH), 28)), matKnobPlastic);
      cap.position.y = this.mm(encH * 0.5);
      pivot.add(cap);

      const dish = new THREE.Mesh(this.track(new THREE.CylinderGeometry(this.mm(4.9), this.mm(4.9), this.mm(0.5), 24)), matBezelDark);
      dish.position.y = this.mm(encH - 0.1);
      pivot.add(dish);

      const fluteGeo = this.track(new THREE.BoxGeometry(this.mm(0.7), this.mm(encH - 0.8), this.mm(0.7)));
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * Math.PI * 2;
        const flute = new THREE.Mesh(fluteGeo, matBezelDark);
        flute.position.set(Math.sin(a) * this.mm(6.9), this.mm(encH * 0.48), Math.cos(a) * this.mm(6.9));
        flute.rotation.y = a;
        pivot.add(flute);
      }

      const hit = new THREE.Mesh(
        this.track(new THREE.CylinderGeometry(this.mm(8.0), this.mm(8.0), this.mm(encH + 1.0), 16)),
        this.track(new THREE.MeshBasicMaterial({ visible: false }))
      );
      hit.position.y = this.mm((encH + 1.0) * 0.5);
      hit.userData.controlId = def.id;
      pivot.add(hit);

      root.add(pivot);
      interactiveMeshes.push(hit);
      controlsMap[def.id] = { id: def.id, type: 'encoder', group: pivot, colorRingMat, assignedColor: null, angle: 0 };
    }
  _addFader(root, topY, def, matKnobPlastic, matBezelDark, matMetalSilver, matGreenStripe, controlsMap, interactiveMeshes) {
      const THREE = this.THREE;
      const isH = Boolean(def.horizontal);

      const slot = new THREE.Mesh(
        this.track(new THREE.BoxGeometry(isH ? this.mm(51) : this.mm(2.4), this.mm(0.35), isH ? this.mm(2.4) : this.mm(51))),
        matBezelDark
      );
      slot.position.set(this.mm(def.x), topY + this.mm(0.05), this.mm(def.z));
      root.add(slot);

      const rail = new THREE.Mesh(
        this.track(new THREE.BoxGeometry(isH ? this.mm(48) : this.mm(0.7), this.mm(0.45), isH ? this.mm(0.7) : this.mm(48))),
        matMetalSilver
      );
      rail.position.set(this.mm(def.x), topY + this.mm(0.08), this.mm(def.z));
      root.add(rail);

      const capGroup = new THREE.Group();
      const stem = new THREE.Mesh(this.track(new THREE.BoxGeometry(this.mm(1.5), this.mm(4.5), this.mm(4.6))), matMetalSilver);
      stem.position.y = this.mm(2.2);
      capGroup.add(stem);

      const capShape = new THREE.Shape();
      capShape.moveTo(this.mm(-4.8), this.mm(2.8));
      capShape.lineTo(this.mm(4.8), this.mm(2.8));
      capShape.lineTo(this.mm(3.9), this.mm(13.2));
      capShape.quadraticCurveTo(0, this.mm(11.3), this.mm(-3.9), this.mm(13.2));
      capShape.closePath();

      const capGeo = this.track(new THREE.ExtrudeGeometry(capShape, {
        depth: this.mm(17.5),
        bevelEnabled: true,
        bevelThickness: this.mm(0.35),
        bevelSize: this.mm(0.35),
        bevelSegments: 2
      }));
      capGeo.center();
      capGeo.rotateY(Math.PI / 2);
      const capMesh = new THREE.Mesh(capGeo, matKnobPlastic);
      capMesh.position.y = this.mm(8.0);
      capGroup.add(capMesh);

      const stripeShape = new THREE.Shape();
      stripeShape.moveTo(this.mm(-0.7), this.mm(2.9));
      stripeShape.lineTo(this.mm(0.7), this.mm(2.9));
      stripeShape.lineTo(this.mm(0.7), this.mm(12.5));
      stripeShape.lineTo(this.mm(-0.7), this.mm(12.5));
      stripeShape.closePath();

      const stripeGeo = this.track(new THREE.ExtrudeGeometry(stripeShape, { depth: this.mm(18.2), bevelEnabled: false }));
      stripeGeo.center();
      stripeGeo.rotateY(Math.PI / 2);
      const stripe = new THREE.Mesh(stripeGeo, matGreenStripe);
      stripe.position.y = this.mm(8.05);
      capGroup.add(stripe);

      const colorRingMat = this.track(new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.96,
        toneMapped: false,
        visible: false
      }));
      const colorHalo = new THREE.Mesh(this.track(new THREE.BoxGeometry(this.mm(21.4), this.mm(0.9), this.mm(13.2))), colorRingMat);
      colorHalo.position.y = this.mm(0.55);
      capGroup.add(colorHalo);

      const accentMat = this.track(new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x38bdf8,
        emissiveIntensity: 1.5,
        transparent: true,
        opacity: 0.9,
        visible: false
      }));
      const trackGlow = new THREE.Mesh(
        this.track(new THREE.BoxGeometry(isH ? this.mm(51) : this.mm(4.2), this.mm(0.35), isH ? this.mm(4.2) : this.mm(51))),
        accentMat
      );
      trackGlow.position.set(this.mm(def.x), topY + this.mm(0.18), this.mm(def.z));
      root.add(trackGlow);

      if (isH) capGroup.rotation.y = Math.PI / 2;

      const hit = new THREE.Mesh(
        this.track(new THREE.BoxGeometry(this.mm(19.5), this.mm(15.0), this.mm(12.5))),
        this.track(new THREE.MeshBasicMaterial({ visible: false }))
      );
      hit.position.y = this.mm(7.5);
      hit.userData.controlId = def.id;
      capGroup.add(hit);

      root.add(capGroup);
      interactiveMeshes.push(hit);

      const ctrl = {
        id: def.id,
        type: isH ? 'crossfader' : 'fader',
        group: capGroup,
        travelParent: root,
        travelAxisLocal: isH ? [1, 0, 0] : [0, 0, -1],
        colorRingMat,
        accentMat,
        assignedColor: null,
        centerX: this.mm(def.x),
        centerZ: this.mm(def.z),
        baseY: topY + this.mm(0.2),
        travel: this.mm(def.travel),
        value: def.initial
      };
      controlsMap[def.id] = ctrl;
      this.positionFader(ctrl);
    }
  positionFader(ctrl) {
    const offset = (ctrl.value - 0.5) * ctrl.travel;
    if (ctrl.type === 'crossfader') {
      ctrl.group.position.set(ctrl.centerX + offset, ctrl.baseY, ctrl.centerZ);
    } else {
      ctrl.group.position.set(ctrl.centerX, ctrl.baseY, ctrl.centerZ - offset);
    }
  }

  _addButton(root, topY, def, matBezelDark, controlsMap, interactiveMeshes) {
      const THREE = this.THREE;
      const isSq = def.shape === 'square';

      const bezel = isSq
        ? (() => {
            const g = this.track(new THREE.ExtrudeGeometry(this._createRoundedRectShape(def.size + 2.6, def.size + 2.6, 3.0), { depth: this.mm(1.2), bevelEnabled: false }));
            g.rotateX(-Math.PI / 2);
            const m = new THREE.Mesh(g, matBezelDark);
            m.position.set(this.mm(def.x), topY, this.mm(def.z));
            return m;
          })()
        : (() => {
            const m = new THREE.Mesh(this.track(new THREE.CylinderGeometry(this.mm(def.size * 0.58), this.mm(def.size * 0.60), this.mm(1.0), 28)), matBezelDark);
            m.position.set(this.mm(def.x), topY + this.mm(0.4), this.mm(def.z));
            return m;
          })();
      root.add(bezel);

      const colorRingMat = this._makeColorRing(def.x, def.z, topY, def.size * 0.62, def.size * 0.72, root);

      const capMat = this.track(new THREE.MeshPhysicalMaterial({
        color: def.color,
        emissive: def.illuminated ? def.emissive : 0x000000,
        emissiveIntensity: def.illuminated ? 1.25 : 0.0,
        roughness: def.illuminated ? 0.25 : 0.5,
        clearcoat: def.illuminated ? 0.5 : 0.1
      }));

      let cap, restY;
      if (isSq) {
        const capGeo = this.track(new THREE.ExtrudeGeometry(this._createRoundedRectShape(def.size, def.size, 2.3), {
          depth: this.mm(def.height),
          bevelEnabled: true,
          bevelThickness: this.mm(0.4),
          bevelSize: this.mm(0.4),
          bevelSegments: 2
        }));
        capGeo.rotateX(-Math.PI / 2);
        cap = new THREE.Mesh(capGeo, capMat);
        restY = topY + this.mm(0.2);
      } else {
        cap = new THREE.Mesh(this.track(new THREE.CylinderGeometry(this.mm(def.size * 0.47), this.mm(def.size * 0.50), this.mm(def.height), 28)), capMat);
        restY = topY + this.mm(def.height * 0.5 + 0.3);
      }

      cap.position.set(this.mm(def.x), restY, this.mm(def.z));
      cap.userData.controlId = def.id;
      root.add(cap);
      interactiveMeshes.push(cap);

      controlsMap[def.id] = {
        id: def.id,
        type: 'button',
        shape: def.shape || 'round',
        size: def.size || 10.6,
        colorHex: def.color || 0x38bdf8,
        emissiveHex: def.emissive || 0x000000,
        mesh: cap,
        material: capMat,
        illuminated: def.illuminated,
        active: def.illuminated,
        colorRingMat,
        assignedColor: null,
        restY
      };
    }
  _addLed(root, topY, def, isOn, matBezelDark, controlsMap) {
    const THREE = this.THREE;
    const ring = new THREE.Mesh(this.track(new THREE.CylinderGeometry(this.mm(1.8), this.mm(1.9), this.mm(0.8), 16)), matBezelDark);
    ring.position.set(this.mm(def.x), topY + this.mm(0.3), this.mm(def.z));
    root.add(ring);

    const ledMat = this.track(new THREE.MeshStandardMaterial({
      color: isOn ? 0xff2a2a : 0x450a0a,
      emissive: isOn ? 0xef4444 : 0x000000,
      emissiveIntensity: isOn ? 1.8 : 0.0,
      roughness: 0.25
    }));
    const led = new THREE.Mesh(this.track(new THREE.CylinderGeometry(this.mm(1.25), this.mm(1.25), this.mm(1.4), 16)), ledMat);
    led.position.set(this.mm(def.x), topY + this.mm(0.7), this.mm(def.z));
    root.add(led);

    controlsMap[def.id] = { id: def.id, type: 'led', mesh: led, material: ledMat, active: isOn };
  }

  _addJogWheel(root, topY, j, matBezelDark, controlsMap, interactiveMeshes) {
      const THREE = this.THREE;
      const well = new THREE.Mesh(
        this.track(new THREE.RingGeometry(this.mm(j.outerRadius + 0.1), this.mm(j.wellRadius), 72)),
        matBezelDark
      );
      well.rotation.x = -Math.PI / 2;
      well.position.set(this.mm(j.x), topY + 0.012, this.mm(j.z));
      root.add(well);

      const colorRingMat = this._makeColorRing(j.x, j.z, topY, j.wellRadius - 0.6, j.wellRadius + 2.0, root);

      const jogPivot = new THREE.Group();
      jogPivot.position.set(this.mm(j.x), topY + 0.015, this.mm(j.z));

      const p = Object.assign({
        outerRadius: 45,
        centerHeight: 12.2,
        edgeHeight: 7.6,
        skirtHeight: 6.6,
        rimFillet: 0.15,
        domePower: 1.95,
        spokeCount: 20,
        cutoutInnerRadius: 34,
        cutoutDepth: 1.45,
        outerSpokeDuty: 0.21,
        cutoutDraftWidth: 0.18,
        cutoutOuterBevel: 0.15,
        innerSpokeCount: 8,
        innerSpokeInnerRadius: 24.5,
        innerSpokeOuterRadius: 32,
        innerSpokeHeight: 1.05,
        innerSpokeDuty: 0.16,
        innerSpokePhase: 0,
        innerSpokeBevel: 0.45,
        omitInnerSpokeAtCup: true,
        thumbCupCenterRadius: 19.5,
        thumbCupRadius: 10.5,
        thumbCupDepth: 2.5,
        thumbCupAngleDeg: 315,
        thumbCupLipFillet: 0.45,
        wallThickness: 3,
        undersideRecess: 2
      }, j.wheelParams || {});

      const smoothstep = (edge0, edge1, x) => {
        if (edge1 <= edge0) return x >= edge1 ? 1 : 0;
        const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
        return t * t * (3 - 2 * t);
      };

      const evalOrangeTopY = (r) => {
        const rDome = Math.max(1, p.outerRadius - p.rimFillet);
        if (r <= rDome) {
          const t = Math.max(0, r / rDome);
          return p.edgeHeight + (p.centerHeight - p.edgeHeight) * (1 - Math.pow(t, p.domePower));
        }
        const u = Math.min(1, Math.max(0, (r - rDome) / p.rimFillet));
        const s0 = -p.domePower * (p.centerHeight - p.edgeHeight) / rDome;
        return (
          p.skirtHeight +
          (p.edgeHeight - p.skirtHeight) * Math.cos((Math.PI * 0.5) * u) +
          (Math.PI * 0.5) * s0 * p.rimFillet * u * (1 - u) * (1 - u)
        );
      };

      const evalThumbCupDrop = (x, z) => {
        if (p.thumbCupDepth <= 0.001) return 0;
        const ang = (p.thumbCupAngleDeg * Math.PI) / 180;
        const cx = p.thumbCupCenterRadius * Math.cos(ang);
        const cz = p.thumbCupCenterRadius * Math.sin(ang);
        const dx = x - cx;
        const dz = z - cz;
        const d = Math.sqrt(dx * dx + dz * dz);

        const R = p.thumbCupRadius;
        const w = Math.min(p.thumbCupLipFillet, R * 0.65);
        const d0 = R - w;
        const d1 = R + w;

        if (d >= d1) return 0;

        let factor;
        if (d <= d0) {
          factor = 1 - (d / R) * (d / R);
        } else {
          const v0 = 1 - (d0 / R) * (d0 / R);
          const m0 = (-2 * d0) / (R * R);
          const span = d1 - d0;
          const t = (d - d0) / span;
          const t2 = t * t;
          const t3 = t2 * t;
          const h00 = 2 * t3 - 3 * t2 + 1;
          const h10 = t3 - 2 * t2 + t;
          factor = Math.max(0, h00 * v0 + h10 * span * m0);
        }

        return p.thumbCupDepth * factor;
      };

      const evalInnerSpokeArch = (r) => {
        const r0 = p.innerSpokeInnerRadius;
        const r1 = p.innerSpokeOuterRadius;
        if (r <= r0 || r >= r1 || p.innerSpokeHeight <= 0.001) return 0;
        const span = r1 - r0;
        const u = (r - r0) / span;
        const endBlend = Math.min(0.28, Math.max(0.08, p.innerSpokeBevel * 1.4 / span));
        const rise = smoothstep(0, endBlend, u);
        const fall = 1 - smoothstep(1 - endBlend, 1, u);
        const arch = 0.88 + 0.12 * Math.sin(Math.PI * u);
        return p.innerSpokeHeight * rise * fall * arch;
      };

      const buildThetaGrid = () => {
        const N = p.spokeCount;
        const period = (Math.PI * 2) / N;
        const halfPeriod = period * 0.5;
        const alphaSpoke = 0.5 * p.outerSpokeDuty * period;
        const rMid = 0.5 * (p.cutoutInnerRadius + p.outerRadius);
        const maxWall = Math.max(0.001, Math.min(alphaSpoke, halfPeriod - alphaSpoke) * 0.45);
        const alphaWall = Math.min(p.cutoutDraftWidth / Math.max(1, rMid), maxWall);

        const a0 = Math.max(0.0005, alphaSpoke);
        const a1 = Math.min(halfPeriod - 0.0005, alphaSpoke + alphaWall);

        const nSpokeHalf = Math.max(2, Math.round(3 * (18 / N)));
        const nWall = p.cutoutDraftWidth > 0.35 ? 2 : 1;
        const nCutout = Math.max(4, Math.round(6 * (18 / N)));

        const periodAngles = [];
        for (let i = 0; i < nSpokeHalf; i++) periodAngles.push((i / nSpokeHalf) * a0);
        for (let i = 0; i < nWall; i++) periodAngles.push(a0 + (i / nWall) * (a1 - a0));
        for (let i = 0; i < nCutout; i++) {
          const t = i / nCutout;
          periodAngles.push(a1 + t * ((period - a1) - a1));
        }
        for (let i = 0; i < nWall; i++) periodAngles.push((period - a1) + (i / nWall) * (a1 - a0));
        for (let i = 0; i < nSpokeHalf; i++) periodAngles.push((period - a0) + (i / nSpokeHalf) * a0);

        const thetas = [];
        const cutoutK = [];
        for (let s = 0; s < N; s++) {
          const base = s * period;
          for (let q = 0; q < periodAngles.length; q++) {
            const local = periodAngles[q];
            thetas.push(base + local);
            const distFromSpokeCenter = Math.min(local, period - local);
            let k = 0;
            if (distFromSpokeCenter >= a1) k = 1;
            else if (distFromSpokeCenter > a0) k = smoothstep(a0, a1, distFromSpokeCenter);
            cutoutK.push(k);
          }
        }
        return { thetas, cutoutK };
      };

      const buildRadialRings = () => {
        const R = p.outerRadius;
        const rDome = Math.max(2, R - p.rimFillet);
        const stepW = Math.min(p.cutoutDraftWidth, Math.max(0.08, (rDome - p.cutoutInnerRadius) * 0.45));
        const rStep0 = Math.max(2, p.cutoutInnerRadius - stepW * 0.5);
        const rStep1 = Math.min(rDome - 0.5, p.cutoutInnerRadius + stepW * 0.5);

        const rings = [];
        const domeSteps = 44;
        for (let i = 1; i <= domeSteps; i++) {
          rings.push({ kind: 'dome', r: (i / domeSteps) * rStep0, s: 0 });
        }
        const stepSub = p.cutoutDraftWidth > 0.35 ? 3 : 2;
        for (let i = 1; i <= stepSub; i++) {
          const t = i / stepSub;
          rings.push({ kind: 'step', r: rStep0 + t * (rStep1 - rStep0), s: smoothstep(0, 1, t) });
        }
        const outerSpanSteps = 12;
        for (let i = 1; i <= outerSpanSteps; i++) {
          const t = i / outerSpanSteps;
          rings.push({ kind: 'outer', r: rStep1 + t * (rDome - rStep1), s: 1 });
        }
        const filletSteps = 5;
        for (let i = 1; i <= filletSteps; i++) {
          rings.push({ kind: 'fillet', u: i / filletSteps, s: 1 });
        }
        const skirtSteps = 2;
        for (let i = 1; i <= skirtSteps; i++) {
          rings.push({ kind: 'skirt', v: i / skirtSteps, s: 1 });
        }

        const innerWallR = Math.max(2, R - p.wallThickness);
        rings.push({ kind: 'bottom', r: innerWallR });
        rings.push({ kind: 'bottom', r: Math.max(1.5, innerWallR - 0.5), y: p.undersideRecess });
        rings.push({ kind: 'bottom', r: Math.max(0.8, innerWallR * 0.45), y: p.undersideRecess });
        return rings;
      };

      const buildBodyGeometry = () => {
        const { thetas, cutoutK } = buildThetaGrid();
        const rings = buildRadialRings();
        const M = thetas.length;
        const nRings = rings.length;
        const totalVerts = 1 + nRings * M + 1;
        const positions = new Float32Array(totalVerts * 3);

        const R = p.outerRadius;
        const rDome = Math.max(2, R - p.rimFillet);
        const rCutBevel = Math.min(p.cutoutOuterBevel, p.rimFillet, 2.0);
        const rCutDome = R - rCutBevel;

        positions[0] = 0;
        positions[1] = p.centerHeight - evalThumbCupDrop(0, 0);
        positions[2] = 0;

        for (let ri = 0; ri < nRings; ri++) {
          const ring = rings[ri];
          const baseIdx = 1 + ri * M;
          for (let jIdx = 0; jIdx < M; jIdx++) {
            const theta = thetas[jIdx];
            const cosT = Math.cos(theta);
            const sinT = Math.sin(theta);
            const k = cutoutK[jIdx];
            const c = (ring.s || 0) * k;

            let rPos = 0;
            let yPos = 0;

            if (ring.kind === 'dome' || ring.kind === 'step' || ring.kind === 'outer') {
              rPos = ring.r;
              const x = rPos * cosT;
              const z = rPos * sinT;
              const yOrange = evalOrangeTopY(rPos);
              const yCut = Math.max(0.6, yOrange - p.cutoutDepth);
              const cupFade = ring.kind === 'dome' ? 1 : (1 - c);
              const cupDrop = evalThumbCupDrop(x, z) * cupFade;
              yPos = (yOrange * (1 - c) + yCut * c) - cupDrop;
            } else if (ring.kind === 'fillet') {
              const u = ring.u;
              const rSpoke = rDome + p.rimFillet * Math.sin((Math.PI * 0.5) * u);
              const ySpoke = evalOrangeTopY(rSpoke);

              const rCut = rCutDome + rCutBevel * Math.sin((Math.PI * 0.5) * u);
              const yCutTop = Math.max(0.6, evalOrangeTopY(rCutDome) - p.cutoutDepth);
              const yCutBase = Math.max(0.35, yCutTop - rCutBevel);
              const yCut = yCutBase + (yCutTop - yCutBase) * Math.cos((Math.PI * 0.5) * u);

              rPos = rSpoke * (1 - c) + rCut * c;
              yPos = ySpoke * (1 - c) + yCut * c;
            } else if (ring.kind === 'skirt') {
              const v = ring.v;
              rPos = R;
              const yCutTop = Math.max(0.6, evalOrangeTopY(rCutDome) - p.cutoutDepth);
              const yCutBase = Math.max(0.35, yCutTop - rCutBevel);
              const yTop = p.skirtHeight * (1 - c) + yCutBase * c;
              yPos = yTop * (1 - v);
            } else if (ring.kind === 'bottom') {
              rPos = ring.r;
              yPos = ring.y || 0;
            }

            const idx3 = (baseIdx + jIdx) * 3;
            positions[idx3] = rPos * cosT;
            positions[idx3 + 1] = yPos;
            positions[idx3 + 2] = rPos * sinT;
          }
        }

        const botCenterIdx = totalVerts - 1;
        positions[botCenterIdx * 3] = 0;
        positions[botCenterIdx * 3 + 1] = p.undersideRecess;
        positions[botCenterIdx * 3 + 2] = 0;

        const indices = [];
        for (let jIdx = 0; jIdx < M; jIdx++) {
          const jNext = (jIdx + 1) % M;
          indices.push(0, 1 + jNext, 1 + jIdx);
        }
        for (let ri = 0; ri < nRings - 1; ri++) {
          const rowA = 1 + ri * M;
          const rowB = 1 + (ri + 1) * M;
          for (let jIdx = 0; jIdx < M; jIdx++) {
            const jNext = (jIdx + 1) % M;
            const a = rowA + jIdx;
            const b = rowB + jIdx;
            const c = rowB + jNext;
            const d = rowA + jNext;
            indices.push(a, d, b);
            indices.push(d, c, b);
          }
        }
        const lastRow = 1 + (nRings - 1) * M;
        for (let jIdx = 0; jIdx < M; jIdx++) {
          const jNext = (jIdx + 1) % M;
          indices.push(botCenterIdx, lastRow + jIdx, lastRow + jNext);
        }

        const geom = new THREE.BufferGeometry();
        geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geom.setIndex(indices);
        geom.computeVertexNormals();
        return geom;
      };

      const buildInnerSpokesGeometry = () => {
        if (p.innerSpokeHeight <= 0.01) return null;
        const N = p.innerSpokeCount;
        const period = (Math.PI * 2) / N;
        const r0 = p.innerSpokeInnerRadius;
        const r1 = p.innerSpokeOuterRadius;
        const rMid = 0.5 * (r0 + r1);

        const halfWidthAngle = 0.5 * p.innerSpokeDuty * period;
        const bevelAngle = Math.min(p.innerSpokeBevel / Math.max(1, rMid), halfWidthAngle * 0.45);
        const phaseAngle = p.innerSpokePhase * period;

        let skipIndex = -1;
        if (p.omitInnerSpokeAtCup && p.thumbCupDepth > 0.01) {
          const cupAngle = (p.thumbCupAngleDeg * Math.PI) / 180;
          let bestDiff = Infinity;
          for (let s = 0; s < N; s++) {
            const ang = s * period + phaseAngle;
            const diff = Math.abs(Math.atan2(Math.sin(ang - cupAngle), Math.cos(ang - cupAngle)));
            if (diff < bestDiff) {
              bestDiff = diff;
              skipIndex = s;
            }
          }
          if (bestDiff > period * 0.65) skipIndex = -1;
        }

        const crossProf = [
          { angFrac: -1.0, topFrac: -0.25 },
          { angFrac: -1.0, topFrac: 0.0 },
          { angFrac: -1.0 + bevelAngle / halfWidthAngle, topFrac: 0.88 },
          { angFrac: -0.35, topFrac: 0.99 },
          { angFrac: 0.0, topFrac: 1.0 },
          { angFrac: 0.35, topFrac: 0.99 },
          { angFrac: 1.0 - bevelAngle / halfWidthAngle, topFrac: 0.88 },
          { angFrac: 1.0, topFrac: 0.0 },
          { angFrac: 1.0, topFrac: -0.25 }
        ];

        const nRad = 18;
        const nCross = crossProf.length;
        const positions = [];
        const indices = [];

        for (let s = 0; s < N; s++) {
          if (s === skipIndex) continue;
          const centerAng = s * period + phaseAngle;
          const baseVertexOffset = positions.length / 3;

          for (let ri = 0; ri <= nRad; ri++) {
            const u = ri / nRad;
            const r = r0 + u * (r1 - r0);
            const yOrange = evalOrangeTopY(r);
            const archH = evalInnerSpokeArch(r);

            for (let ci = 0; ci < nCross; ci++) {
              const cp = crossProf[ci];
              const theta = centerAng + cp.angFrac * halfWidthAngle;
              const x = r * Math.cos(theta);
              const z = r * Math.sin(theta);

              const cupDrop = evalThumbCupDrop(x, z);
              const yBase = yOrange - cupDrop;
              const y = cp.topFrac >= 0
                ? yBase + archH * cp.topFrac
                : yBase + cp.topFrac * Math.max(0.25, p.innerSpokeHeight * 0.25);

              positions.push(x, y, z);
            }
          }

          for (let ri = 0; ri < nRad; ri++) {
            for (let ci = 0; ci < nCross - 1; ci++) {
              const a = baseVertexOffset + ri * nCross + ci;
              const b = baseVertexOffset + (ri + 1) * nCross + ci;
              const c = baseVertexOffset + (ri + 1) * nCross + (ci + 1);
              const d = baseVertexOffset + ri * nCross + (ci + 1);
              indices.push(a, d, b);
              indices.push(d, c, b);
            }
          }

          const startRow = baseVertexOffset;
          const endRow = baseVertexOffset + nRad * nCross;
          const midTop = 4;
          for (let ci = 0; ci < nCross - 1; ci++) {
            if (ci === 0 || ci === nCross - 2) continue;
            indices.push(startRow, startRow + ci, startRow + ci + 1);
            indices.push(endRow + midTop, endRow + ci + 1, endRow + ci);
          }
        }

        if (positions.length === 0) return null;

        const geom = new THREE.BufferGeometry();
        geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
        geom.setIndex(indices);
        geom.computeVertexNormals();
        return geom;
      };

      const wheelScale = this.mm(j.outerRadius) / p.outerRadius;
      const wheelInner = new THREE.Group();
      wheelInner.scale.setScalar(wheelScale);
      jogPivot.add(wheelInner);

      const wheelMat = this.track(new THREE.MeshPhysicalMaterial({
        color: 0x1d2026,
        metalness: 0.04,
        roughness: 0.42,
        clearcoat: 0.18,
        clearcoatRoughness: 0.34,
        reflectivity: 0.65
      }));

      const bodyMesh = new THREE.Mesh(this.track(buildBodyGeometry()), wheelMat);
      bodyMesh.name = 'JogWheelBody';
      bodyMesh.castShadow = true;
      bodyMesh.receiveShadow = true;
      wheelInner.add(bodyMesh);

      const innerSpokesGeom = buildInnerSpokesGeometry();
      if (innerSpokesGeom) {
        const spokesMesh = new THREE.Mesh(this.track(innerSpokesGeom), wheelMat);
        spokesMesh.name = 'JogWheelInnerSpokes';
        spokesMesh.castShadow = true;
        spokesMesh.receiveShadow = true;
        wheelInner.add(spokesMesh);
      }

      const accentMat = this.track(new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x38bdf8,
        emissiveIntensity: 0.45,
        visible: false
      }));

      const stripVerts = [];
      const stripIndices = [];
      const stripSegs = 12;
      const halfW = 1.25;
      const rStart = 1.5;
      const rEnd = Math.min(p.innerSpokeInnerRadius - 1.5, 22.5);
      for (let i = 0; i <= stripSegs; i++) {
        const r = rStart + (i / stripSegs) * (rEnd - rStart);
        const ySurf = evalOrangeTopY(r) - evalThumbCupDrop(0, -r) + 0.35;
        stripVerts.push(-halfW, ySurf, -r);
        stripVerts.push(halfW, ySurf, -r);
      }
      for (let i = 0; i < stripSegs; i++) {
        const a = i * 2;
        const b = a + 1;
        const c = a + 2;
        const d = a + 3;
        stripIndices.push(a, c, b);
        stripIndices.push(b, c, d);
      }
      const stripGeo = new THREE.BufferGeometry();
      stripGeo.setAttribute('position', new THREE.Float32BufferAttribute(stripVerts, 3));
      stripGeo.setIndex(stripIndices);
      stripGeo.computeVertexNormals();
      const jogSpoke = new THREE.Mesh(this.track(stripGeo), accentMat);
      wheelInner.add(jogSpoke);

      const hitHeightMm = p.centerHeight * (j.outerRadius / p.outerRadius) + 1.5;
      const hit = new THREE.Mesh(
        this.track(new THREE.CylinderGeometry(this.mm(j.outerRadius), this.mm(j.outerRadius), this.mm(hitHeightMm), 32)),
        this.track(new THREE.MeshBasicMaterial({ visible: false }))
      );
      hit.position.y = this.mm(hitHeightMm * 0.5);
      hit.userData.controlId = j.id;
      jogPivot.add(hit);

      root.add(jogPivot);
      interactiveMeshes.push(hit);
      controlsMap[j.id] = {
        id: j.id,
        type: 'jog',
        group: jogPivot,
        colorRingMat,
        accentMat,
        hideIdleRing: true,
        assignedColor: null,
        angle: 0
      };
    }
}

// ============================================================================
// Main Luno Application Class
// ============================================================================
class DjController {

  constructor(options = {}) {
      this.profile = options.profile
        ? DjController.normalizeProfile(options.profile)
        : DjController.getMix101Profile();
      this.THREE = null;
      this.app = null;
      this.builder = null;
      this.midi = null;
      this._planeDrag = null;
      this.isEmbedded = false;
      this.viewMode = options.mode === '2d' ? '2d' : '3d';
      this._3dDirty = false;

      this.rootElement = null;
      this.canvasContainer = null;
      this.overlayContainer = options.overlayContainer || null;
      this.controlsDialog = null;
      this.statusLabel = null;
      this._viewToggleBtn = null;
      this._surface2D = null;

      this.mountGroup = null;
      this.controllerGroup = null;
      this.controlsMap = {};
      this.interactiveMeshes = [];
      this.pointer = null;
      this.activeDrag = null;
      this.onControlEvent = typeof options.onControlEvent === 'function' ? options.onControlEvent : null;
      this.onStatusChange = typeof options.onStatusChange === 'function' ? options.onStatusChange : null;
      this.onEmbedAction = typeof options.onEmbedAction === 'function' ? options.onEmbedAction : null;
      this.onModeChange = typeof options.onModeChange === 'function' ? options.onModeChange : null;

      this.selectedModeIndex = 3;
      this.demoAnimating = false;
      this.demoTime = 0;
      this.environmentEnabled = true;
    }

  async run(env, options = {}) {
        if (this.rootElement) this.destroy();
        if (!env || !env.container) {
          throw new Error('[DjController] run() requires an environment object with a valid container.');
        }

        if (options.profile) {
          this.profile = DjController.normalizeProfile(options.profile);
        }
        if (options.mode === '2d' || options.mode === '3d') {
          this.viewMode = options.mode;
        }
        if (typeof options.onControlEvent === 'function') this.onControlEvent = options.onControlEvent;
        if (typeof options.onStatusChange === 'function') this.onStatusChange = options.onStatusChange;
        if (typeof options.onModeChange === 'function') this.onModeChange = options.onModeChange;

        this.env = env;
        this.rootElement = env.container;
        this.rootElement.style.position = 'relative';
        this.rootElement.style.width = '100%';
        this.rootElement.style.height = '100%';
        this.rootElement.style.overflow = 'hidden';
        this.rootElement.style.background = '#0d1117';

        this.midi = new MidiBridge((msg) => {
          this._setStatus(msg);
          if (this.onStatusChange) this.onStatusChange(msg);
        }, this.profile);
        this._initControlsStateFromProfile(this.profile);
        this.midi.setControllerLookup(this.controlsMap, (ctrl, msg) => this._applyIncomingMidi(ctrl, msg));

        if (!this.rootElement._djResizeObserver && typeof ResizeObserver !== 'undefined') {
          const ro = new ResizeObserver((entries) => {
            for (const entry of entries) {
              if (this.app && !this.app.isPaused && typeof this.app.resize === 'function') {
                this.app.resize(entry.contentRect.width, entry.contentRect.height);
              }
            }
          });
          ro.observe(this.rootElement);
          this.rootElement._djResizeObserver = ro;
        }

        if (!options.hideUi && !env.hideUi) {
          this._setupUI();
        }

        if (this.viewMode === '2d') {
          await this._mount2DOverlay(options);
        } else {
          await this._init3DViewer();
        }

        if (options.midiEnabled) {
          await this.midi.setEnabled(true);
        }

        return this;
      }
  loadProfile(profile) {
      this.profile = DjController.normalizeProfile(profile);
      this._initControlsStateFromProfile(this.profile);
      if (this.midi) {
        this.midi.setProfile(this.profile);
        this.midi.setControllerLookup(this.controlsMap, (ctrl, msg) => this._applyIncomingMidi(ctrl, msg));
      }

      if (this.viewMode === '2d') {
        this._3dDirty = true;
        if (this._surface2D) {
          this._destroy2DOverlay();
          this._mount2DOverlay();
        }
      } else if (this.THREE && (this.app || this.mountGroup)) {
        this._build3DHardwareForCurrentProfile();
        if (this.app && !this.isEmbedded) {
          this._setCameraPreset('iso');
        }
      }
    }
  _setupLighting() {
    const THREE = this.THREE;
    const scene = this.app.scene;
    const keyLight = new THREE.DirectionalLight(0xfffcf5, 1.15);
    keyLight.position.set(16, 28, 22);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x7dd3fc, 0.5);
    rimLight.position.set(-18, 16, -20);
    scene.add(rimLight);

    const frontFill = new THREE.DirectionalLight(0xffffff, 0.4);
    frontFill.position.set(0, 10, 28);
    scene.add(frontFill);
  }

  _applyIncomingMidi(ctrl, { type, data2, normVal }) {
      const nv = Number.isFinite(normVal) ? Math.max(0, Math.min(1, normVal)) : (data2 / 127);
      const is3D = this.viewMode !== '2d';

      if (ctrl.type === 'pot') {
        const prev = ctrl.value ?? 0.5;
        ctrl.value = nv;
        if (ctrl.group) ctrl.group.rotation.y = (0.5 - ctrl.value) * (Math.PI * 1.5);
        if (is3D) this._pulseControlActivity(ctrl.id, -(ctrl.value - prev) * 4);
        if (!this._syncingFrom2D) this._surface2D?.setControlValue(ctrl.id, ctrl.value, { animate: true });
        this._emitControlEvent(ctrl, 0);
      } else if (ctrl.type === 'fader' || ctrl.type === 'crossfader') {
        const prev = ctrl.value ?? 0.5;
        ctrl.value = nv;
        if (ctrl.group && this.builder) this.builder.positionFader(ctrl);
        if (is3D) this._pulseControlActivity(ctrl.id, -(ctrl.value - prev) * 4);
        if (!this._syncingFrom2D) this._surface2D?.setControlValue(ctrl.id, ctrl.value, { animate: true });
        this._emitControlEvent(ctrl, 0);
      } else if (ctrl.type === 'encoder' || ctrl.type === 'jog') {
        const delta = this._decodeEncoderDelta(ctrl, data2);
        if (!delta) return;
        const dAng = -delta * 0.08;
        ctrl.angle = (ctrl.angle || 0) + dAng;
        if (ctrl.group) ctrl.group.rotation.y = ctrl.angle;
        if (is3D) this._pulseControlActivity(ctrl.id, dAng);
        if (!this._syncingFrom2D) this._surface2D?.setControlAngle(ctrl.id, ctrl.angle, { animate: true, delta: dAng });
        this._emitControlEvent(ctrl, dAng);
      } else if (ctrl.type === 'button' && ((type === 0x90 && data2 > 0) || (type === 0xb0 && data2 >= 64))) {
        this._triggerButton(ctrl);
        if (is3D) this._pulseControlActivity(ctrl.id, 0.7, false);
        this._emitControlEvent(ctrl, 0);
      }
    }
  _setupPointerInteraction() {
      const dom = this.app.renderer.domElement;
      if (!this._planeDrag && typeof globalThis.PlaneDrag3D !== 'undefined') {
        this._planeDrag = new globalThis.PlaneDrag3D(this.THREE);
      }

      const updatePointer = (e) => {
        const rect = dom.getBoundingClientRect();
        this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      };

      const onDown = (e) => {
        if (e.button !== 0) return;
        updatePointer(e);
        this.app.raycaster.setFromCamera(this.pointer, this.app.camera);
        const hits = this.app.raycaster.intersectObjects(this.interactiveMeshes, false);

        if (hits.length > 0) {
          if (this.app.controls) this.app.controls.enabled = false;
          this.handlePointerDown(hits[0], e.clientX, e.clientY, {
            camera: this.app.camera,
            scene: this.app.scene,
            domElement: dom
          });
        } else {
          this.midi.selectedControlId = null;
        }
      };

      const onMove = (e) => {
        updatePointer(e);
        if (this.activeDrag) {
          this.handlePointerMove(e.clientX, e.clientY, {
            camera: this.app.camera,
            domElement: dom
          });
          return;
        }

        this.app.raycaster.setFromCamera(this.pointer, this.app.camera);
        const hits = this.app.raycaster.intersectObjects(this.interactiveMeshes, false);
        dom.style.cursor = hits.length > 0 ? 'pointer' : 'grab';
      };

      const onUp = () => {
        this.handlePointerUp();
        if (this.app.controls) this.app.controls.enabled = true;
      };

      this._pointerHandlers = { onDown, onMove, onUp };
      dom.addEventListener('pointerdown', onDown);
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
    }

  _triggerButton(ctrl) {
      if (ctrl.mesh && this.builder) {
        ctrl.mesh.position.y = ctrl.restY - this.builder.mm(1.3);
      }
      if (ctrl.id === 'select') {
        const leds = this.profile.modeLeds || [];
        if (leds.length > 0) {
          this.selectedModeIndex = (this.selectedModeIndex + 1) % leds.length;
          leds.forEach((ledDef, idx) => {
            const led = this.controlsMap[ledDef.id];
            if (!led) return;
            const on = idx === this.selectedModeIndex;
            led.active = on;
            if (led.material) {
              led.material.color.setHex(on ? 0xff2a2a : 0x450a0a);
              led.material.emissive.setHex(on ? 0xef4444 : 0x000000);
              led.material.emissiveIntensity = on ? 1.8 : 0.0;
            }
          });
          this._surface2D?.setModeLeds(this.selectedModeIndex);
          this._setStatus(`Mode: ${leds[this.selectedModeIndex].label}`);
        }
        if (!this._syncingFrom2D) {
          this._surface2D?.setControlActive(ctrl.id, true, { animate: true });
        }
        return;
      }
      if (ctrl.illuminated) {
        ctrl.active = !ctrl.active;
        if (ctrl.material) {
          ctrl.material.emissive.setHex(ctrl.emissiveHex || ctrl.colorHex || 0x38bdf8);
          ctrl.material.emissiveIntensity = ctrl.active ? 2.6 : 0.9;
        }
        if (!this._syncingFrom2D) {
          this._surface2D?.setControlActive(ctrl.id, Boolean(ctrl.active), { animate: true });
        }
        this._setStatus(`${ctrl.id}: ${ctrl.active ? 'ON' : 'OFF'}`);
      } else if (!this._syncingFrom2D) {
        this._surface2D?.setControlActive(ctrl.id, true, { animate: true });
      }
    }
  _setCameraPreset(name) {
    const preset = this.profile.camera[name] || this.profile.camera.iso;
    this.app.camera.position.set(...preset.pos);
    if (this.app.controls) {
      this.app.controls.target.set(...preset.target);
      this.app.controls.update();
    }
  }

  _onFrameUpdate() {
    if (!this.demoAnimating) return;
    this.demoTime += 0.025;
    const t = this.demoTime;

    if (this.controlsMap.jog) {
      this.controlsMap.jog.angle -= 0.04;
      this.controlsMap.jog.group.rotation.y = this.controlsMap.jog.angle;
    }

    ['faderA', 'faderB', 'crossfader'].forEach((id, idx) => {
      const c = this.controlsMap[id];
      if (!c) return;
      c.value = 0.5 + 0.45 * Math.sin(t * (1.1 + idx * 0.35) + idx);
      this.builder.positionFader(c);
    });

    this.profile.knobs.forEach((kd, idx) => {
      const c = this.controlsMap[kd.id];
      if (!c) return;
      c.value = 0.5 + 0.4 * Math.sin(t * 0.9 + idx * 0.7);
      c.group.rotation.y = (0.5 - c.value) * (Math.PI * 1.5);
    });
  }

  _setStatus(msg) {
    if (this.statusLabel) this.statusLabel.textContent = msg;
  }

  _setupUI() {
      const content = document.createElement('div');
      content.style.cssText = 'color: #cbd5e1; font-size: 12px; display: flex; flex-direction: column; gap: 10px;';

      const makeTitle = (txt) => {
        const el = document.createElement('div');
        el.textContent = txt;
        el.style.cssText = 'font-weight: 700; font-size: 11px; text-transform: uppercase; letter-spacing: 0.06em; color: #84cc16; border-bottom: 1px solid rgba(255,255,255,0.08); padding-bottom: 3px;';
        return el;
      };

      const makeBtn = (label, onClick) => {
        const b = document.createElement('button');
        b.textContent = label;
        b.style.cssText = 'background: rgba(255,255,255,0.08); color: #e2e8f0; border: 1px solid rgba(255,255,255,0.14); border-radius: 5px; padding: 5px 8px; cursor: pointer; font-size: 11px; flex: 1;';
        b.onclick = onClick;
        return b;
      };

      const makeCheck = (label, initial, onChange) => {
        const wrap = document.createElement('label');
        wrap.style.cssText = 'display: flex; align-items: center; gap: 6px; cursor: pointer; font-size: 12px;';
        const cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.checked = initial;
        cb.onchange = (e) => onChange(e.target.checked);
        wrap.appendChild(cb);
        wrap.appendChild(document.createTextNode(label));
        return wrap;
      };

      content.appendChild(makeTitle('Camera Presets'));
      const row1 = document.createElement('div');
      row1.style.cssText = 'display: flex; gap: 5px;';
      row1.appendChild(makeBtn('3/4 View', () => this._setCameraPreset('iso')));
      row1.appendChild(makeBtn('Top', () => this._setCameraPreset('top')));
      row1.appendChild(makeBtn('Front', () => this._setCameraPreset('front')));
      row1.appendChild(makeBtn('Rear', () => this._setCameraPreset('rear')));
      content.appendChild(row1);

      content.appendChild(makeTitle('View Mode & MIDI'));
      const row2 = document.createElement('div');
      row2.style.cssText = 'display: flex; gap: 5px;';
      const btnMode = makeBtn(this.viewMode === '2d' ? '🧊 3D View' : '🎛️ 2D Overlay', () => this.toggleViewMode());
      btnMode.style.cssText = 'background: #0c2238; color: #00f2fe; border: 1px solid #00f2fe88; border-radius: 5px; padding: 6px 8px; cursor: pointer; font-size: 11px; font-weight: bold; font-family: monospace; flex: 1;';
      this._viewToggleBtn = btnMode;

      const btnDbg = makeBtn('🔬 MIDI Debug', () => this.openMidiDebugDialog());
      btnDbg.style.cssText = 'background: #1a1730; color: #fbbf24; border: 1px solid #f59e0b66; border-radius: 5px; padding: 6px 8px; cursor: pointer; font-size: 11px; font-weight: bold; font-family: monospace; flex: 1;';
      row2.appendChild(btnMode);
      row2.appendChild(btnDbg);
      content.appendChild(row2);

      content.appendChild(makeCheck('Web MIDI Listen (Hold control + move)', false, (on) => this.midi.setEnabled(on)));
      content.appendChild(makeCheck('Environment Reflections', this.environmentEnabled, (on) => {
        this.environmentEnabled = on;
        this.app?.setEnvironment(on);
      }));
      content.appendChild(makeCheck('Demo Animation', false, (on) => {
        this.demoAnimating = on;
      }));
      content.appendChild(makeBtn('Clear Saved MIDI Bindings', () => this.midi?.clearBindings()));

      const status = document.createElement('div');
      status.style.cssText = 'font-family: monospace; font-size: 11px; color: #38bdf8; background: rgba(15,23,42,0.7); padding: 6px 8px; border-radius: 5px;';
      status.textContent = 'Drag knobs/faders/jog or enable Web MIDI';
      this.statusLabel = status;
      content.appendChild(status);

      this.controlsDialog = UITools.makeDialog({
        env: this.env,
        title: this.profile.name,
        contentElement: content,
        size: [305, 340],
        position: [16, 16],
        transparent: true
      });
    }

  destroy() {
      this._destroy2DOverlay();
      if (this._activityRaf) {
        cancelAnimationFrame(this._activityRaf);
        this._activityRaf = 0;
      }
      if (this._activityHalos) this._activityHalos.clear();
      if (this._midiDebugDialog && typeof this._midiDebugDialog.close === 'function') {
        try { this._midiDebugDialog.close(); } catch (e) {}
        this._midiDebugDialog = null;
      }
      if (this.controlsDialog && typeof this.controlsDialog.close === 'function') {
        this.controlsDialog.close();
        this.controlsDialog = null;
      }
      if (this._pointerHandlers && this.app?.renderer?.domElement) {
        this.app.renderer.domElement.removeEventListener('pointerdown', this._pointerHandlers.onDown);
        window.removeEventListener('pointermove', this._pointerHandlers.onMove);
        window.removeEventListener('pointerup', this._pointerHandlers.onUp);
      }
      if (this.rootElement && this.rootElement._djResizeObserver) {
        this.rootElement._djResizeObserver.disconnect();
        delete this.rootElement._djResizeObserver;
      }
      if (this.builder) {
        this.builder.disposeAll();
        this.builder = null;
      }
      if (this.app && typeof this.app.destroy === 'function') {
        this.app.destroy();
        this.app = null;
      }
      if (this.canvasContainer) {
        this.canvasContainer.remove();
        this.canvasContainer = null;
      }
      this.rootElement = null;
      this.controllerGroup = null;
      this.controlsMap = {};
      this.interactiveMeshes = [];
    }

  mount(THREE, parentGroup, options = {}) {
      this.THREE = THREE;
      this.isEmbedded = true;
      this.env = options.env || null;
      this.overlayContainer = options.overlayContainer || this.overlayContainer || document.body;
      if (options.profile) this.profile = DjController.normalizeProfile(options.profile);
      if (options.mode === '2d' || options.mode === '3d') this.viewMode = options.mode;

      this.onControlEvent = typeof options.onControlEvent === 'function' ? options.onControlEvent : this.onControlEvent;
      this.onStatusChange = typeof options.onStatusChange === 'function' ? options.onStatusChange : this.onStatusChange;
      this.onEmbedAction = typeof options.onEmbedAction === 'function' ? options.onEmbedAction : this.onEmbedAction;
      this.onModeChange = typeof options.onModeChange === 'function' ? options.onModeChange : this.onModeChange;

      if (typeof globalThis.PlaneDrag3D !== 'undefined') {
        this._planeDrag = new globalThis.PlaneDrag3D(THREE);
      }

      this.midi = new MidiBridge((msg) => {
        this._setStatus(msg);
        if (this.onStatusChange) this.onStatusChange(msg);
      }, this.profile);
      this._initControlsStateFromProfile(this.profile);

      this.mountGroup = new THREE.Group();
      this.mountGroup.name = `DjController_${this.profile.id}`;

      const sc = options.scale !== undefined ? Number(options.scale) : 0.018;
      this.mountGroup.scale.setScalar(sc);
      if (options.tiltX !== undefined) {
        this.mountGroup.rotation.x = Number(options.tiltX);
      }
      if (Array.isArray(options.position)) {
        this.mountGroup.position.set(options.position[0], options.position[1], options.position[2]);
      }
      if (typeof options.rotY === 'number') {
        this.mountGroup.rotation.y = options.rotY;
      }

      if (parentGroup) {
        parentGroup.add(this.mountGroup);
      }

      this._build3DHardwareForCurrentProfile();

      if (this.viewMode === '2d') {
        this.mountGroup.visible = false;
        this._mount2DOverlay();
      }

      if (options.midiEnabled) {
        this.midi.setEnabled(true);
      }

      return this.mountGroup;
    }
  setControlColor(controlId, hexColor = null) {
      const ctrl = this.controlsMap?.[controlId];
      if (!ctrl || !this.midi) return null;
      if (!hexColor) {
        ctrl.assignedColor = null;
        if (ctrl.colorRingMat) ctrl.colorRingMat.visible = false;
        if (ctrl.accentMat) ctrl.accentMat.visible = false;
        return null;
      }
      return this.midi.assignColor(ctrl, hexColor);
    }

  setControlColors(colorMap = {}, labelsMap = null, targetLabel = '') {
        if (!this.controlsMap) return;
        if (targetLabel) this._targetLabel = targetLabel;
        Object.keys(this.controlsMap).forEach((id) => {
          const hex = colorMap[id] || null;
          this.setControlColor(id, hex);
          if (labelsMap && this.controlsMap[id]) {
            this.controlsMap[id].roleLabel = labelsMap[id] || null;
          }
        });
        this._sync2DSurface();
      }
  getControlColor(controlId) {
      return this.controlsMap?.[controlId]?.assignedColor || null;
    }

  setControlValue(controlId, normVal, delta = 0) {
      const ctrl = this.controlsMap?.[controlId];
      if (!ctrl) return;
      const is3D = this.viewMode !== '2d';

      if (ctrl.type === 'pot') {
        const v = Math.max(0, Math.min(1, Number(normVal)));
        const prev = ctrl.value ?? 0.5;
        const diff = v - prev;
        ctrl.value = v;
        if (ctrl.group) ctrl.group.rotation.y = (0.5 - v) * (Math.PI * 1.5);
        if (Math.abs(diff) > 1e-4) {
          if (is3D) this._pulseControlActivity(controlId, -diff * 4.5, false);
          if (!this._syncingFrom2D) {
            this._surface2D?.setControlValue(controlId, v, { animate: true });
          }
        }
      } else if (ctrl.type === 'fader' || ctrl.type === 'crossfader') {
        const v = Math.max(0, Math.min(1, Number(normVal)));
        const prev = ctrl.value ?? 0.5;
        const diff = v - prev;
        ctrl.value = v;
        if (ctrl.group && this.builder) this.builder.positionFader(ctrl);
        if (Math.abs(diff) > 1e-4) {
          if (is3D) this._pulseControlActivity(controlId, -diff * 4.5, false);
          if (!this._syncingFrom2D) {
            this._surface2D?.setControlValue(controlId, v, { animate: true });
          }
        }
      } else if (ctrl.type === 'encoder' || ctrl.type === 'jog') {
        const dAng = Number(delta) || 0;
        if (Math.abs(dAng) > 1e-5) {
          ctrl.angle = (ctrl.angle || 0) + dAng;
          if (ctrl.group) ctrl.group.rotation.y = ctrl.angle;
          if (is3D) this._pulseControlActivity(controlId, dAng, false);
          if (!this._syncingFrom2D) {
            this._surface2D?.setControlAngle(controlId, ctrl.angle, { animate: true, delta: dAng });
          }
        }
      }
    }

  handlePointerDown(hitOrMesh, clientX, clientY, ctx = {}) {
      const hitMesh = hitOrMesh?.object || hitOrMesh;
      const hitPoint = hitOrMesh?.point || null;
      const id = hitMesh?.userData?.controlId;
      if (!id) return false;
      const ctrl = this.controlsMap[id];
      if (!ctrl) return false;

      if (this.midi) {
        if (!this.midi.enabled) {
          this.midi.setEnabled(true);
        }
        this.midi.selectedControlId = id;
        this.midi._holdingLearn = true;
        this.midi._learnArmedUntil = performance.now() + 15000;
        if (!ctrl.assignedColor) {
          this.midi.assignColor(ctrl);
        }
      }

      if (!this._planeDrag && typeof globalThis.PlaneDrag3D !== 'undefined' && this.THREE) {
        this._planeDrag = new globalThis.PlaneDrag3D(this.THREE);
      }

      if (ctrl.type === 'button') {
        this._triggerButton(ctrl);
        this._pulseControlActivity(ctrl.id, 0.7, true);
        this._emitControlEvent(ctrl, 0);
        this.activeDrag = { ctrl, startX: clientX, startY: clientY, lastX: clientX, lastY: clientY };
      } else {
        const cam = ctx.camera || this.app?.camera;
        const sc = ctx.scene || this.app?.scene;
        let planeBound = false;
        if (this._planeDrag && cam) {
          planeBound = this._planeDrag.beginDrag({
            hitPoint,
            controlObject: ctrl.group,
            travelParent: ctrl.travelParent || this.controllerGroup,
            kind: ctrl.type,
            travelLocal: ctrl.travel || 0.45,
            travelAxisLocal: ctrl.travelAxisLocal || [0, 0, -1],
            normalLocal: [0, 1, 0],
            camera: cam,
            scene: sc,
            color: ctrl.assignedColor || '#00f2fe',
            showIndicator: false,
            clientX,
            clientY
          });
        }
        this.activeDrag = {
          ctrl,
          planeBound,
          startX: clientX,
          startY: clientY,
          lastX: clientX,
          lastY: clientY,
          startValue: ctrl.value !== undefined ? ctrl.value : (ctrl.angle || 0)
        };
        this._pulseControlActivity(ctrl.id, 0, true);
        if (ctrl.accentMat) {
          const col = ctrl.assignedColor || '#00f2fe';
          ctrl.accentMat.color?.set?.(col);
          ctrl.accentMat.emissive?.set?.(col);
          if (ctrl.accentMat.emissiveIntensity !== undefined) ctrl.accentMat.emissiveIntensity = 1.65;
          ctrl.accentMat.visible = true;
        }
      }

      const bindHint = ctrl.midiSig
        ? ` [${ctrl.midiSig}] (Hold & move hardware to rebind)`
        : ' [Hold mouse & move hardware MIDI control to bind]';
      const msg = `${ctrl.id}${bindHint}`;
      this._setStatus(msg);
      if (this.onStatusChange) this.onStatusChange(msg);
      return true;
    }
  handlePointerMove(clientX, clientY, ctx = {}) {
      if (!this.activeDrag) return false;
      const { ctrl, planeBound } = this.activeDrag;
      const cam = ctx.camera || this.app?.camera;
      const dom = ctx.domElement || this.app?.renderer?.domElement;

      const dxStep = clientX - (this.activeDrag.lastX ?? clientX);
      const dyStep = clientY - (this.activeDrag.lastY ?? clientY);
      this.activeDrag.lastX = clientX;
      this.activeDrag.lastY = clientY;

      if (ctrl.type === 'pot') {
        const dv = (dxStep - dyStep) / 140;
        ctrl.value = Math.max(0, Math.min(1, (ctrl.value ?? 0.5) + dv));
        const prevRot = ctrl.group.rotation.y;
        ctrl.group.rotation.y = (0.5 - ctrl.value) * (Math.PI * 1.5);
        const dAng = ctrl.group.rotation.y - prevRot;
        this._pulseControlActivity(ctrl.id, dAng, true);
        this._surface2D?.setControlValue(ctrl.id, ctrl.value);
        this._setStatus(`${ctrl.id}: ${Math.round(ctrl.value * 127)}`);
        this._emitControlEvent(ctrl, 0);
        return true;
      }

      if (ctrl.type === 'encoder') {
        const dAng = -(dxStep - dyStep) * 0.024;
        ctrl.angle = (ctrl.angle || 0) + dAng;
        ctrl.group.rotation.y = ctrl.angle;
        this._pulseControlActivity(ctrl.id, dAng, true);
        this._surface2D?.setControlAngle(ctrl.id, ctrl.angle);
        this._setStatus(`${ctrl.id}: ${Math.round(((ctrl.angle * 180 / Math.PI) % 360 + 360) % 360)}°`);
        this._emitControlEvent(ctrl, dAng);
        return true;
      }

      if (planeBound && this._planeDrag && cam && dom) {
        const res = this._planeDrag.updateDrag(clientX, clientY, cam, dom);
        if (ctrl.type === 'fader' || ctrl.type === 'crossfader') {
          ctrl.value = Math.max(0, Math.min(1, ctrl.value + res.deltaNorm));
          this.builder.positionFader(ctrl);
          this._pulseControlActivity(ctrl.id, -res.deltaNorm * 6, true);
          this._surface2D?.setControlValue(ctrl.id, ctrl.value);
          this._setStatus(`${ctrl.id}: ${Math.round(ctrl.value * 127)}`);
          this._emitControlEvent(ctrl, 0);
        } else if (ctrl.type === 'jog') {
          const dAng = Number(res.deltaAngle) || 0;
          ctrl.angle = (ctrl.angle || 0) + dAng;
          ctrl.group.rotation.y = ctrl.angle;
          this._pulseControlActivity(ctrl.id, dAng, true);
          this._surface2D?.setControlAngle(ctrl.id, ctrl.angle);
          this._setStatus(`${ctrl.id}: ${Math.round(((ctrl.angle * 180 / Math.PI) % 360 + 360) % 360)}°`);
          this._emitControlEvent(ctrl, dAng);
        }
        return true;
      }

      const { startX, startY, startValue } = this.activeDrag;
      const dx = clientX - startX;
      const dy = clientY - startY;
      if (ctrl.type === 'fader') {
        const prev = ctrl.value ?? 0.5;
        ctrl.value = Math.max(0, Math.min(1, startValue - dy / 120));
        this.builder.positionFader(ctrl);
        this._pulseControlActivity(ctrl.id, -(ctrl.value - prev) * 6, true);
        this._surface2D?.setControlValue(ctrl.id, ctrl.value);
        this._emitControlEvent(ctrl, 0);
      } else if (ctrl.type === 'crossfader') {
        const prev = ctrl.value ?? 0.5;
        ctrl.value = Math.max(0, Math.min(1, startValue + dx / 120));
        this.builder.positionFader(ctrl);
        this._pulseControlActivity(ctrl.id, -(ctrl.value - prev) * 6, true);
        this._surface2D?.setControlValue(ctrl.id, ctrl.value);
        this._emitControlEvent(ctrl, 0);
      } else if (ctrl.type === 'jog') {
        const dAng = -(dxStep - dyStep) * 0.02;
        ctrl.angle = (ctrl.angle || 0) + dAng;
        ctrl.group.rotation.y = ctrl.angle;
        this._pulseControlActivity(ctrl.id, dAng, true);
        this._surface2D?.setControlAngle(ctrl.id, ctrl.angle);
        this._emitControlEvent(ctrl, dAng);
      }
      return true;
    }

  handlePointerUp() {
      if (this.midi) {
        this.midi._holdingLearn = false;
        this.midi.selectedControlId = null;
        this.midi._learnArmedUntil = 0;
      }
      if (this._planeDrag) {
        this._planeDrag.endDrag();
      }
      if (!this.activeDrag) return false;
      const ctrl = this.activeDrag.ctrl;
      if (ctrl.hideIdleRing && ctrl.accentMat && ctrl.accentMat.emissiveIntensity !== undefined) {
        ctrl.accentMat.emissiveIntensity = 0.45;
      }
      const halo = this._activityHalos?.get(ctrl.id);
      if (halo) halo.keepAlive = false;
      this.activeDrag = null;
      return true;
    }
  destroyEmbedded() {
      this._destroy2DOverlay();
      if (this._activityRaf) {
        cancelAnimationFrame(this._activityRaf);
        this._activityRaf = 0;
      }
      if (this._activityHalos) this._activityHalos.clear();
      if (this._midiDebugDialog && typeof this._midiDebugDialog.close === 'function') {
        try { this._midiDebugDialog.close(); } catch (e) {}
        this._midiDebugDialog = null;
      }
      if (this._planeDrag) {
        this._planeDrag.endDrag();
        this._planeDrag = null;
      }
      if (this.controlsDialog && typeof this.controlsDialog.close === 'function') {
        try { this.controlsDialog.close(); } catch (e) {}
        this.controlsDialog = null;
      }
      if (this.midi) {
        try { this.midi.setEnabled(false); } catch (e) {}
      }
      if (this.mountGroup && this.mountGroup.parent) {
        this.mountGroup.parent.remove(this.mountGroup);
      }
      if (this.builder) {
        this.builder.disposeAll();
        this.builder = null;
      }
      this.mountGroup = null;
      this.controllerGroup = null;
      this.controlsMap = {};
      this.interactiveMeshes = [];
    }
  static mountInto(THREE, parentGroup, options = {}) {
        const instance = new DjController();
        instance.mount(THREE, parentGroup, options);
        return instance;
      }

  _emitControlEvent(ctrl, delta = 0) {
        if (typeof this.onControlEvent !== 'function' || !ctrl) return;
        const val = ctrl.type === 'button'
          ? (ctrl.active ? 1 : 0)
          : (ctrl.value !== undefined ? ctrl.value : (ctrl.angle || 0));
        this.onControlEvent({
          controlId: ctrl.id,
          type: ctrl.type,
          value: val,
          delta: Number(delta || 0),
          active: Boolean(ctrl.active),
          ctrl
        });
      }

  async setMidiEnabled(enabled) {
        if (!this.midi) return;
        await this.midi.setEnabled(enabled);
      }

  _decodeEncoderDelta(ctrl, data2) {
        const prev = ctrl._lastRawMidi;
        ctrl._lastRawMidi = data2;

        if (ctrl._encFmt === 'abs') {
          if (prev === undefined) return 0;
          const diff = data2 - prev;
          if (Math.abs(diff) > 64) return 0;
          return diff * 0.35;
        }

        if (data2 === 0 && ctrl._encFmt !== 'abs') return 0;

        if (data2 >= 48 && data2 <= 80) {
          if (prev !== undefined && ((prev > 16 && prev < 48) || (prev > 80 && prev < 112))) {
            ctrl._encFmt = 'abs';
            return (data2 - prev) * 0.35;
          }
          return data2 - 64;
        }

        if (data2 >= 1 && data2 <= 16) {
          if (prev !== undefined && prev > 16 && prev < 48) {
            ctrl._encFmt = 'abs';
            return (data2 - prev) * 0.35;
          }
          return data2;
        }

        if (data2 >= 112 && data2 <= 127) {
          if (prev !== undefined && prev > 80 && prev < 112) {
            ctrl._encFmt = 'abs';
            return (data2 - prev) * 0.35;
          }
          return data2 - 128;
        }

        ctrl._encFmt = 'abs';
        if (prev === undefined) return 0;
        return (data2 - prev) * 0.35;
      }

  async _load2DSurfaceScripts() {
          if (typeof globalThis.MidiSurface2D === 'function' && globalThis.MidiControllerProfiles) {
            return globalThis.MidiSurface2D;
          }
          if (this._loading2DScripts) return this._loading2DScripts;

          const loadFirst = (urls) => new Promise((resolve) => {
            let idx = 0;
            const next = () => {
              if (idx >= urls.length) { resolve(false); return; }
              const s = document.createElement('script');
              s.src = urls[idx++];
              s.async = true;
              s.onload = () => resolve(true);
              s.onerror = next;
              document.head.appendChild(s);
            };
            next();
          });

          this._loading2DScripts = (async () => {
            if (!globalThis.MidiControllerProfiles) {
              await loadFirst(['../WorkshopAssets/MidiControllerProfiles.js', 'WorkshopAssets/MidiControllerProfiles.js', '/WorkshopAssets/MidiControllerProfiles.js']);
            }
            if (typeof globalThis.MidiSurface2D !== 'function') {
              await loadFirst(['../WorkshopAssets/MidiSurface2D.js', 'WorkshopAssets/MidiSurface2D.js', '/WorkshopAssets/MidiSurface2D.js']);
            }
            return typeof globalThis.MidiSurface2D === 'function' ? globalThis.MidiSurface2D : null;
          })();

          return this._loading2DScripts;
        }
  async open2DSvgDialog() {
      return await this.setViewMode('2d');
    }

  async toggle2DSvgDialog() {
      return await this.toggleViewMode();
    }

  _sync2DSurface() {
        if (!this._surface2D || !this.controlsMap) return;
        this._surface2D.syncAllFromControlsMap(this.selectedModeIndex, this._targetLabel || '');
      }
  _pulseControlActivity(controlId, threeDeltaRad = 0, keepAlive = false) {
        if (this.viewMode === '2d') return;
        const THREE = this.THREE;
        const host = this.controllerGroup;
        const ctrl = this.controlsMap?.[controlId];
        if (!THREE || !host || !ctrl || !this.builder) return;

        if (!this._activityHalos) this._activityHalos = new Map();
        const mm = (v) => this.builder.mm(v);
        const topY = mm(this.profile?.dimensions?.topY || 29.0);
        const defaultCol = ctrl.type === 'button'
          ? (ctrl.illuminated ? `#${(ctrl.colorHex || 0x38bdf8).toString(16).padStart(6, '0')}` : '#9be024')
          : (ctrl.type === 'jog' ? '#00f2fe' : '#38bdf8');
        const hex = ctrl.assignedColor || defaultCol;

        if (ctrl.type === 'button') {
          const posSrc = ctrl.mesh;
          if (!posSrc) return;
          const isSq = ctrl.shape === 'square';
          const baseRadiusMm = Math.max(5.5, (ctrl.size || 10.6) * 0.62);

          let entry = this._activityHalos.get(controlId);
          if (!entry || !entry.pivot || entry.host !== host || entry.kind !== 'button') {
            if (entry?.pivot?.parent) entry.pivot.parent.remove(entry.pivot);

            const pivot = new THREE.Group();
            pivot.name = `Dj3DBtnPulse_${controlId}`;
            pivot.userData.isDjActivityRing = true;

            const makeRingGeo = (rIn, rOut) => {
              if (!isSq) return new THREE.RingGeometry(rIn, rOut, 32);
              const mkSqPath = (half, rad, cw) => {
                const p = cw ? new THREE.Path() : new THREE.Shape();
                const r = Math.min(rad, half * 0.6);
                if (!cw) {
                  p.moveTo(-half + r, -half);
                  p.lineTo(half - r, -half);
                  p.quadraticCurveTo(half, -half, half, -half + r);
                  p.lineTo(half, half - r);
                  p.quadraticCurveTo(half, half, half - r, half);
                  p.lineTo(-half + r, half);
                  p.quadraticCurveTo(-half, half, -half, half - r);
                  p.lineTo(-half, -half + r);
                  p.quadraticCurveTo(-half, -half, -half + r, -half);
                } else {
                  p.moveTo(-half + r, -half);
                  p.quadraticCurveTo(-half, -half, -half, -half + r);
                  p.lineTo(-half, half - r);
                  p.quadraticCurveTo(-half, half, -half + r, half);
                  p.lineTo(half - r, half);
                  p.quadraticCurveTo(half, half, half, half - r);
                  p.lineTo(half, -half + r);
                  p.quadraticCurveTo(half, -half, half - r, -half);
                  p.lineTo(-half + r, -half);
                }
                return p;
              };
              const shape = mkSqPath(rOut, 0.24, false);
              shape.holes.push(mkSqPath(rIn, 0.18, true));
              return new THREE.ShapeGeometry(shape, 10);
            };

            const matA = new THREE.MeshBasicMaterial({
              color: hex, transparent: true, opacity: 0.95, side: THREE.DoubleSide, depthWrite: false, toneMapped: false
            });
            const meshA = new THREE.Mesh(makeRingGeo(0.86, 1.06), matA);
            meshA.rotation.x = -Math.PI / 2;
            meshA.raycast = () => {};
            pivot.add(meshA);

            const matB = new THREE.MeshBasicMaterial({
              color: '#ffffff', transparent: true, opacity: 0.8, side: THREE.DoubleSide, depthWrite: false, toneMapped: false
            });
            const meshB = new THREE.Mesh(makeRingGeo(0.76, 0.94), matB);
            meshB.rotation.x = -Math.PI / 2;
            meshB.position.y = 0.002;
            meshB.raycast = () => {};
            pivot.add(meshB);

            host.add(pivot);
            entry = {
              kind: 'button',
              host,
              ctrl,
              pivot,
              meshA,
              matA,
              meshB,
              matB,
              baseScale: mm(baseRadiusMm),
              life: 0,
              keepAlive: false
            };
            this._activityHalos.set(controlId, entry);
          }

          entry.pivot.visible = true;
          entry.pivot.position.set(posSrc.position.x, topY + 0.052, posSrc.position.z);
          entry.matA.color.set(hex);
          entry.meshA.scale.setScalar(entry.baseScale);
          entry.meshB.scale.setScalar(entry.baseScale);
          entry.life = 1.0;
          entry.keepAlive = Boolean(keepAlive);

          if (ctrl.material) {
            ctrl.material.emissive.set(ctrl.illuminated ? (ctrl.emissiveHex || ctrl.colorHex || 0x38bdf8) : 0x84cc16);
            ctrl.material.emissiveIntensity = 2.6;
          }

          this._startActivityRaf();
          return;
        }

        if (ctrl.type === 'fader' || ctrl.type === 'crossfader') {
          if (ctrl.accentMat) {
            ctrl.accentMat.color?.set?.(hex);
            ctrl.accentMat.emissive?.set?.(hex);
            ctrl.accentMat.emissiveIntensity = 1.8;
            ctrl.accentMat.visible = true;
          }
          if (ctrl.colorRingMat) {
            ctrl.colorRingMat.color?.set?.(hex);
            ctrl.colorRingMat.opacity = 1.0;
            ctrl.colorRingMat.visible = true;
          }
          this._activityHalos.set(controlId, {
            kind: ctrl.type,
            ctrl,
            pivot: null,
            life: 1.0,
            keepAlive: Boolean(keepAlive)
          });
          this._startActivityRaf();
          return;
        }

        const ringY = topY + 0.048;
        const posSrc = ctrl.group || ctrl.mesh;
        if (!posSrc) return;

        let rMm = 9.0;
        if (ctrl.type === 'jog') rMm = (this.profile?.jog?.wellRadius || 31.2) + 1.4;
        else if (ctrl.type === 'encoder') rMm = 9.8;
        else if (ctrl.type === 'pot') rMm = 8.8;

        let entry = this._activityHalos.get(controlId);
        if (!entry || !entry.pivot || entry.host !== host || entry.kind !== 'rotary') {
          if (entry?.pivot?.parent) entry.pivot.parent.remove(entry.pivot);

          const pivot = new THREE.Group();
          pivot.name = `Dj3DHalo_${controlId}`;
          pivot.userData.isDjActivityRing = true;

          const rotOuter = new THREE.Group();
          const rotVernier = new THREE.Group();
          pivot.add(rotOuter);
          pivot.add(rotVernier);

          const segMats = [];
          const segCount = 4;
          const arcLen = (Math.PI * 2) / segCount - 0.36;
          for (let i = 0; i < segCount; i++) {
            const g = new THREE.RingGeometry(0.86, 1.04, 16, 1, i * ((Math.PI * 2) / segCount), arcLen);
            const m = new THREE.MeshBasicMaterial({
              color: hex, transparent: true, opacity: 0.95, side: THREE.DoubleSide, depthWrite: false, toneMapped: false
            });
            const mesh = new THREE.Mesh(g, m);
            mesh.rotation.x = -Math.PI / 2;
            mesh.raycast = () => {};
            rotOuter.add(mesh);
            segMats.push(m);
          }

          const vernierMats = [];
          const vCount = 8;
          const vArc = (Math.PI * 2) / vCount - 0.42;
          for (let i = 0; i < vCount; i++) {
            const g = new THREE.RingGeometry(1.09, 1.16, 8, 1, i * ((Math.PI * 2) / vCount), vArc);
            const m = new THREE.MeshBasicMaterial({
              color: hex, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false, toneMapped: false
            });
            const mesh = new THREE.Mesh(g, m);
            mesh.rotation.x = -Math.PI / 2;
            mesh.raycast = () => {};
            rotVernier.add(mesh);
            vernierMats.push(m);
          }

          const cometMat = new THREE.MeshBasicMaterial({
            color: '#ffffff', transparent: true, opacity: 1.0, side: THREE.DoubleSide, depthWrite: false, toneMapped: false
          });
          const comet = new THREE.Mesh(new THREE.CircleGeometry(0.13, 12), cometMat);
          comet.rotation.x = -Math.PI / 2;
          comet.position.set(0.95, 0.004, 0);
          comet.raycast = () => {};
          rotOuter.add(comet);

          host.add(pivot);
          entry = { kind: 'rotary', host, ctrl, pivot, rotOuter, rotVernier, segMats, vernierMats, cometMat, spinVel: 0, life: 0, keepAlive: false };
          this._activityHalos.set(controlId, entry);
        }

        entry.pivot.visible = true;
        entry.pivot.position.set(posSrc.position.x, ringY, posSrc.position.z);
        entry.pivot.scale.setScalar(mm(rMm));

        for (const m of entry.segMats) m.color.set(hex);
        for (const m of entry.vernierMats) m.color.set(hex);

        const d = Number(threeDeltaRad) || 0;
        if (keepAlive) entry.keepAlive = true;

        if (ctrl.type === 'jog' || ctrl.type === 'encoder') {
          entry.rotOuter.rotation.y = ctrl.group.rotation.y;
          entry.rotVernier.rotation.y = ctrl.group.rotation.y * 0.35;
        } else if (Math.abs(d) > 1e-5) {
          entry.rotOuter.rotation.y += d;
          entry.rotVernier.rotation.y += d * 0.35;
        }

        if (Math.abs(d) > 1e-5) {
          entry.spinVel = Math.sign(d) * Math.min(2.6, Math.max(0.8, Math.abs(d) * 14));
        } else if (!keepAlive) {
          entry.spinVel = -1.6;
        }
        entry.life = 1.0;

        this._startActivityRaf();
      }
  _startActivityRaf() {
      if (this._activityRaf) return;
      this._activityLastTs = performance.now();
      const tick = (now) => {
        this._activityRaf = 0;
        if (!this._activityHalos || !this.controllerGroup?.parent) return;

        const dt = Math.min(0.05, Math.max(0.001, (now - this._activityLastTs) / 1000));
        this._activityLastTs = now;

        let alive = false;
        for (const [id, entry] of this._activityHalos.entries()) {
          const isHolding = Boolean(entry.keepAlive && this.activeDrag?.ctrl?.id === id);

          if (!isHolding && entry.life <= 0) {
            if (entry.pivot) entry.pivot.visible = false;
            continue;
          }

          alive = true;
          if (isHolding) {
            entry.life = entry.kind === 'button' ? Math.max(0.45, entry.life - dt * 1.4) : 0.95;
          } else {
            entry.keepAlive = false;
            const decay = entry.kind === 'button' ? 2.2 : 1.25;
            entry.life = Math.max(0, entry.life - dt * decay);
          }

          if (entry.kind === 'rotary' && entry.pivot) {
            if (!isHolding) {
              entry.rotOuter.rotation.y += entry.spinVel * dt;
              entry.rotVernier.rotation.y += entry.spinVel * 0.35 * dt;
              entry.spinVel *= Math.pow(0.14, dt);
            }
            const op = Math.max(0, Math.min(1, entry.life * 1.4));
            for (const m of entry.segMats) m.opacity = 0.95 * op;
            for (const m of entry.vernierMats) m.opacity = 0.55 * op;
            entry.cometMat.opacity = op;
            if (!isHolding && entry.life <= 0) entry.pivot.visible = false;
          } else if (entry.kind === 'button' && entry.pivot) {
            const c = entry.ctrl;
            const t = 1 - entry.life;
            const eased = 1 - Math.pow(1 - t, 3);
            entry.meshA.scale.setScalar(entry.baseScale * (1 + eased * 0.85));
            entry.matA.opacity = Math.max(0, (1 - eased) * 0.95);

            const tB = Math.max(0, Math.min(1, (t - 0.1) / 0.9));
            const easedB = 1 - Math.pow(1 - tB, 2.5);
            entry.meshB.scale.setScalar(entry.baseScale * (1 + easedB * 0.55));
            entry.matB.opacity = t > 0.1 ? Math.max(0, (1 - easedB) * 0.8) : 0.8;

            if (c.mesh && this.builder) {
              const pressDrop = isHolding ? 1.3 : Math.max(0, (1 - t * 3.2)) * 1.3;
              c.mesh.position.y = c.restY - this.builder.mm(pressDrop);
            }
            if (c.material) {
              const baseEmissive = c.illuminated ? (c.active ? 1.3 : 0.15) : 0.0;
              const boost = Math.max(0, 1 - t * 2.4) * 1.6;
              c.material.emissiveIntensity = baseEmissive + boost;
              if (!c.illuminated && entry.life <= 0) {
                c.material.emissive.setHex(0x000000);
              }
            }
            if (!isHolding && entry.life <= 0) {
              entry.pivot.visible = false;
              if (c.mesh) c.mesh.position.y = c.restY;
            }
          } else if (entry.ctrl) {
            const c = entry.ctrl;
            const settle = Math.max(0, Math.min(1, entry.life));
            if (c.accentMat) {
              c.accentMat.emissiveIntensity = 0.55 + 1.25 * settle;
              if (!isHolding && entry.life <= 0 && !c.assignedColor) {
                c.accentMat.visible = false;
              }
            }
            if (c.colorRingMat && !c.assignedColor && !isHolding && entry.life <= 0) {
              c.colorRingMat.visible = false;
            }
          }
        }

        if (alive) {
          this._activityRaf = requestAnimationFrame(tick);
        }
      };
      this._activityRaf = requestAnimationFrame(tick);
    }
  openMidiDebugDialog() {
        if (this._midiDebugDialog?.element && document.body.contains(this._midiDebugDialog.element)) {
          this._midiDebugDialog.bringToFront?.();
          return this._midiDebugDialog;
        }
        if (typeof UITools === 'undefined') return null;

        if (this.midi && !this.midi.enabled) {
          this.midi.setEnabled(true);
        }

        const wrap = document.createElement('div');
        wrap.style.cssText = 'display:flex;flex-direction:column;gap:8px;color:#cbd5e1;font-family:monospace;font-size:11px;';

        const info = document.createElement('div');
        info.style.cssText = 'padding:6px;background:#090e17;border:1px solid #1e293b;border-radius:4px;color:#7dd3fc;';
        info.textContent = 'Move your hardware sliders, knobs, jog & buttons—every raw MIDI packet & unique value count is logged live below.';

        const warnBanner = document.createElement('div');
        warnBanner.style.cssText = 'display:none;padding:6px;background:#2a1d08;border:1px solid #f59e0b;border-radius:4px;color:#fde68a;font-size:10.5px;';

        const btnRow = document.createElement('div');
        btnRow.style.cssText = 'display:flex;gap:5px;flex-wrap:wrap;';

        const copyBtn = document.createElement('button');
        copyBtn.type = 'button';
        copyBtn.textContent = '📋 Copy JSON';
        copyBtn.style.cssText = 'flex:1.2;padding:5px;background:#0c2238;color:#00f2fe;border:1px solid #00f2fe88;border-radius:4px;cursor:pointer;font-family:monospace;font-weight:bold;';
        copyBtn.onclick = async () => {
          const snap = this.midi?.getDiagnosticSnapshot?.() || {};
          const txt = JSON.stringify(snap, null, 2);
          try {
            await navigator.clipboard.writeText(txt);
            copyBtn.textContent = '✓ Copied!';
            setTimeout(() => { copyBtn.textContent = '📋 Copy JSON'; }, 1400);
          } catch (e) {
            logPre.textContent = txt;
          }
        };

        const defaultsBtn = document.createElement('button');
        defaultsBtn.type = 'button';
        defaultsBtn.textContent = '⚡ MIX-101 Defaults';
        defaultsBtn.title = 'Apply verified DJ-Tech MIX-101 CC/Note mapping';
        defaultsBtn.style.cssText = 'flex:1.2;padding:5px;background:#064e3b;color:#a7f3d0;border:1px solid #34d399;border-radius:4px;cursor:pointer;font-family:monospace;font-weight:bold;';
        defaultsBtn.onclick = () => {
          this.midi?.loadMix101Defaults(true);
          renderStats();
        };

        const clearLogBtn = document.createElement('button');
        clearLogBtn.type = 'button';
        clearLogBtn.textContent = 'Reset Log';
        clearLogBtn.style.cssText = 'flex:0.8;padding:5px;background:#161b22;color:#e2e8f0;border:1px solid #30363d;border-radius:4px;cursor:pointer;font-family:monospace;';
        clearLogBtn.onclick = () => {
          this.midi?.telemetry?.clear();
          if (this.midi) this.midi.recentLogs = [];
          renderStats();
        };

        const clearBindBtn = document.createElement('button');
        clearBindBtn.type = 'button';
        clearBindBtn.textContent = 'Clear Bind';
        clearBindBtn.style.cssText = 'flex:0.8;padding:5px;background:#2b1b1d;color:#fca5a5;border:1px solid #7f1d1d;border-radius:4px;cursor:pointer;font-family:monospace;';
        clearBindBtn.onclick = () => {
          this.midi?.clearBindings();
          renderStats();
        };

        btnRow.append(copyBtn, defaultsBtn, clearLogBtn, clearBindBtn);

        const tableBox = document.createElement('div');
        tableBox.style.cssText = 'max-height:190px;overflow-y:auto;background:#070b12;border:1px solid #1e293b;border-radius:4px;padding:6px;white-space:pre;font-size:10px;line-height:1.45;color:#e2e8f0;';

        const logPre = document.createElement('div');
        logPre.style.cssText = 'max-height:140px;overflow-y:auto;background:#050810;border:1px solid #1e293b;border-radius:4px;padding:6px;white-space:pre;font-size:10px;line-height:1.4;color:#84cc16;';

        const renderStats = () => {
          if (!this.midi) return;
          const snap = this.midi.getDiagnosticSnapshot();
          const devNames = snap.inputs.map((i) => `${i.name} (${i.state})`).join(', ') || 'None detected';
          info.textContent = `MIDI Inputs: ${devNames}`;

          const cf = snap.seenControls.find((c) => c.boundTo === 'crossfader' || (c.typeHex === '0xB0' && c.d1 === 35));
          if (cf && cf.inferred === 'stepped_only_3_vals') {
            warnBanner.style.display = 'block';
            warnBanner.textContent = `⚠️ Crossfader (CC#35) hardware is sending only [${cf.uniqueSample.join(', ')}]. Turn the rear C.F. CURVE knob on your MIX-101 toward Smooth/Mix for full 0..127 travel.`;
          } else {
            warnBanner.style.display = 'none';
          }

          const rows = snap.seenControls.map((c) => {
            const idTag = c.typeHex === '0xE0' ? `Ch${c.channel} PB` : (c.typeHex === '0x90' || c.typeHex === '0x80' ? `Ch${c.channel} N#${c.d1}` : `Ch${c.channel} CC#${c.d1}`);
            const uniq = c.uniqueCount <= 8 ? `[${c.uniqueSample.join(',')}]` : `${c.uniqueCount} vals (${c.min}..${c.max})`;
            return `${idTag.padEnd(11)} | ${(c.boundTo || 'UNBOUND').padEnd(11)} | ${c.inferred.padEnd(18)} | ${uniq}`;
          });
          tableBox.textContent = rows.length
            ? 'SIGNAL      | BOUND TO    | DETECTED TYPE      | OBSERVED VALUES\n' + rows.join('\n')
            : 'No MIDI packets received yet. Sweep your knobs, encoders, jog, faders & buttons.';

          const logs = (this.midi.recentLogs || []).slice(0, 14).map((l) => {
            const tag = l.typeHex === '0xE0' ? `Ch${l.channel} PB` : `Ch${l.channel} #${l.d1}`;
            return `${l.typeHex} ${tag.padEnd(8)} d2=${String(l.d2).padStart(3)} (${Math.round(l.normVal * 100)}%) -> ${l.boundTo || 'unbound'}${l.is14BitLsb ? ' [LSB]' : ''}`;
          });
          logPre.textContent = logs.join('\n') || 'Waiting for raw MIDI packets...';
        };

        if (this.midi) {
          this._prevMidiDebugCb = this.midi.onMidiDebug;
          this.midi.onMidiDebug = () => {
            renderStats();
            this._prevMidiDebugCb?.();
          };
        }
        renderStats();

        wrap.append(info, warnBanner, btnRow, tableBox, logPre);

        this._midiDebugDialog = UITools.makeDialog({
          env: this.env,
          title: '🔬 Live MIDI Telemetry & Mapping Debugger',
          contentElement: wrap,
          size: [550, 495],
          position: [Math.max(20, window.innerWidth - 570), 60],
          transparent: true,
          onClose: () => {
            if (this.midi) this.midi.onMidiDebug = this._prevMidiDebugCb || null;
            this._midiDebugDialog = null;
          }
        });
        return this._midiDebugDialog;
      }

  static getMix101Profile() {
      const base = typeof MIX101_PROFILE !== 'undefined' ? MIX101_PROFILE : {};
      return DjController.normalizeProfile({
        ...base,
        shortName: 'MIX-101',
        brand: 'DJ-Tech',
        subtitle: 'POWERED BY KONTROL DJ',
        hasMix101Markings: true,
        dimensions: {
          ...(base.dimensions || {}),
          footHeight: 5.5,
          bodyHeight: 23.5,
          topY: 29.0,
          topInset: 3.2,
          knobHeight: 14.0,
          encoderHeight: 8.5
        },
        camera: {
          iso:   { pos: [-13.0, 15.5, 19.5], target: [0, 1.8, 0] },
          top:   { pos: [0, 31.0, 0.01],     target: [0, 2.5, 0] },
          front: { pos: [0, 3.8, 27.0],      target: [0, 1.8, 0] },
          rear:  { pos: [0, 3.5, -27.0],     target: [0, 1.8, 0] }
        },
        defaultMidiBindings: {
          '176:1:16': 'enc1',
          '176:1:17': 'encLoad',
          '176:1:18': 'enc2',
          '176:1:19': 'jog',
          '176:1:33': 'faderA',
          '176:1:34': 'faderB',
          '176:1:35': 'crossfader',
          '176:1:36': 'gainA',
          '176:1:37': 'gainB',
          '176:1:38': 'hiA',
          '176:1:39': 'hiB',
          '176:1:40': 'midA',
          '176:1:41': 'midB',
          '176:1:42': 'lowA',
          '176:1:43': 'lowB',
          '144:1:1':  'pflA',
          '144:1:2':  'pflB',
          '144:1:3':  'fx1',
          '144:1:4':  'fx2',
          '144:1:7':  'play',
          '144:1:8':  'cue',
          '144:1:9':  'ab'
        }
      });
    }

  static normalizeProfile(raw = {}) {
      const d = raw.dimensions || {};
      const width = Number(d.width) || 210;
      const depth = Number(d.depth) || 140;
      const footHeight = d.footHeight !== undefined ? Number(d.footHeight) : 5.5;
      const bodyHeight = d.bodyHeight !== undefined ? Number(d.bodyHeight) : 23.5;
      const topY = d.topY !== undefined ? Number(d.topY) : (footHeight + bodyHeight);
      const span = Math.max(width, depth) * 0.1;

      const defaultCam = {
        iso:   { pos: [-span * 0.62, span * 0.74, span * 0.92], target: [0, topY * 0.06, 0] },
        top:   { pos: [0, span * 1.48, 0.01],                   target: [0, topY * 0.08, 0] },
        front: { pos: [0, topY * 0.13, span * 1.28],            target: [0, topY * 0.06, 0] },
        rear:  { pos: [0, topY * 0.12, -span * 1.28],           target: [0, topY * 0.06, 0] }
      };

      const defaultFeet = raw.feet || [
        [-width * 0.40, -depth * 0.35],
        [ width * 0.40, -depth * 0.35],
        [-width * 0.40,  depth * 0.35],
        [ width * 0.40,  depth * 0.35]
      ];

      return {
        id: raw.id || 'custom-midi-controller',
        name: raw.name || 'MIDI Controller',
        shortName: raw.shortName || raw.name || 'MIDI',
        brand: raw.brand || '',
        subtitle: raw.subtitle || '',
        accentHex: raw.accentHex || '#8cd31a',
        hasMix101Markings: raw.hasMix101Markings !== undefined ? Boolean(raw.hasMix101Markings) : (raw.id === 'djtech-mix101'),
        dimensions: {
          width,
          depth,
          cornerRadius: d.cornerRadius !== undefined ? Number(d.cornerRadius) : 8.0,
          footHeight,
          bodyHeight,
          topY,
          topInset: d.topInset !== undefined ? Number(d.topInset) : 3.2,
          knobHeight: d.knobHeight !== undefined ? Number(d.knobHeight) : 14.0,
          encoderHeight: d.encoderHeight !== undefined ? Number(d.encoderHeight) : 8.5
        },
        camera: { ...defaultCam, ...(raw.camera || {}) },
        feet: defaultFeet,
        knobs: Array.isArray(raw.knobs) ? raw.knobs : [],
        faders: Array.isArray(raw.faders) ? raw.faders : [],
        encoders: Array.isArray(raw.encoders) ? raw.encoders : [],
        buttons: Array.isArray(raw.buttons) ? raw.buttons : [],
        modeLeds: Array.isArray(raw.modeLeds) ? raw.modeLeds : [],
        jog: raw.jog || null,
        defaultMidiBindings: raw.defaultMidiBindings || {}
      };
    }

  static async mount2DInto(container, options = {}) {
      const instance = new DjController(options);
      await instance.mount2D(container, options);
      return instance;
    }

  async _init3DViewer() {
      if (this.app) return this.app;
      if (!this.rootElement) return null;

      const canvasId = 'dj-controller-canvas-' + Math.random().toString(36).slice(2);
      const canvasContainer = document.createElement('div');
      canvasContainer.id = canvasId;
      canvasContainer.style.cssText = 'width: 100%; height: 100%; position: absolute; inset: 0; background: radial-gradient(circle at 50% 40%, #1a2230 0%, #0d1117 75%);';
      this.rootElement.appendChild(canvasContainer);
      this.canvasContainer = canvasContainer;

      const camIso = this.profile.camera.iso;
      this.app = new ThreeJSLoader(canvasId, {
        cameraPos: { x: camIso.pos[0], y: camIso.pos[1], z: camIso.pos[2] },
        enableControls: true,
        useRaycaster: true,
        environment: this.environmentEnabled,
        lighting: true,
        fov: 38
      });

      await this.app.init(canvasContainer);
      this.THREE = this.app.THREE;
      if (this.app.scene) this.app.scene.background = null;

      if (this.app.controls) {
        this.app.controls.target.set(...camIso.target);
        this.app.controls.minDistance = 12;
        this.app.controls.maxDistance = 75;
        this.app.controls.update();
      }

      this.pointer = new this.THREE.Vector2();
      this._setupLighting();
      this._build3DHardwareForCurrentProfile();
      this._setupPointerInteraction();

      const origUpdate = this.app.onUpdateCallback;
      this.app.onUpdateCallback = () => {
        if (origUpdate) origUpdate();
        this._onFrameUpdate();
      };

      this._3dDirty = false;
      return this.app;
    }

  _initControlsStateFromProfile(profile) {
      const prev = this.controlsMap || {};
      const next = {};

      (profile.knobs || []).forEach((k) => {
        next[k.id] = {
          id: k.id,
          type: 'pot',
          value: prev[k.id]?.value !== undefined ? prev[k.id].value : 0.5,
          assignedColor: prev[k.id]?.assignedColor || null,
          midiSig: prev[k.id]?.midiSig || null
        };
      });

      (profile.faders || []).forEach((f) => {
        next[f.id] = {
          id: f.id,
          type: f.horizontal ? 'crossfader' : 'fader',
          value: prev[f.id]?.value !== undefined ? prev[f.id].value : (f.initial ?? 0.5),
          assignedColor: prev[f.id]?.assignedColor || null,
          midiSig: prev[f.id]?.midiSig || null
        };
      });

      (profile.encoders || []).forEach((e) => {
        next[e.id] = {
          id: e.id,
          type: 'encoder',
          angle: prev[e.id]?.angle || 0,
          assignedColor: prev[e.id]?.assignedColor || null,
          midiSig: prev[e.id]?.midiSig || null
        };
      });

      (profile.buttons || []).forEach((b) => {
        next[b.id] = {
          id: b.id,
          type: 'button',
          shape: b.shape || 'round',
          size: b.size || 10.6,
          colorHex: b.color || 0x38bdf8,
          emissiveHex: b.emissive || 0x000000,
          illuminated: Boolean(b.illuminated),
          active: prev[b.id]?.active !== undefined ? prev[b.id].active : Boolean(b.illuminated),
          assignedColor: prev[b.id]?.assignedColor || null,
          midiSig: prev[b.id]?.midiSig || null
        };
      });

      (profile.modeLeds || []).forEach((l, idx) => {
        next[l.id] = {
          id: l.id,
          type: 'led',
          active: idx === this.selectedModeIndex
        };
      });

      if (profile.jog) {
        const j = profile.jog;
        next[j.id] = {
          id: j.id,
          type: 'jog',
          angle: prev[j.id]?.angle || 0,
          hideIdleRing: true,
          assignedColor: prev[j.id]?.assignedColor || null,
          midiSig: prev[j.id]?.midiSig || null
        };
      }

      this.controlsMap = next;
      return next;
    }
  _build3DHardwareForCurrentProfile() {
      if (!this.THREE) return;
      const prevState = this.controlsMap || {};
      const targetParent = this.isEmbedded ? this.mountGroup : this.app?.scene;
      if (!targetParent) return;

      if (this.controllerGroup && this.controllerGroup.parent) {
        this.controllerGroup.parent.remove(this.controllerGroup);
      }
      if (this.builder) this.builder.disposeAll();

      this.builder = new HardwareBuilder(this.THREE);
      const built = this.builder.build(this.profile);
      this.controllerGroup = built.root;
      this.interactiveMeshes = built.interactiveMeshes;

      // Merge canonical values/colors/bindings onto built 3D control objects
      for (const [id, meshCtrl] of Object.entries(built.controlsMap)) {
        const saved = prevState[id];
        if (saved) {
          if (saved.value !== undefined) meshCtrl.value = saved.value;
          if (saved.angle !== undefined) meshCtrl.angle = saved.angle;
          if (saved.active !== undefined) meshCtrl.active = saved.active;
          if (saved.assignedColor) meshCtrl.assignedColor = saved.assignedColor;
          if (saved.midiSig) meshCtrl.midiSig = saved.midiSig;
        }
      }
      this.controlsMap = built.controlsMap;
      targetParent.add(this.controllerGroup);

      if (this.isEmbedded) {
        this.controllerGroup.traverse((obj) => {
          if (obj.isMesh) {
            obj.castShadow = true;
            obj.receiveShadow = true;
            obj.userData.djControllerInstance = this;
          }
        });
      }

      this._sync3DMeshesFromState();
      this.midi?.setControllerLookup(this.controlsMap, (ctrl, msg) => this._applyIncomingMidi(ctrl, msg));
      this._3dDirty = false;
    }

  _sync3DMeshesFromState() {
      if (!this.controlsMap) return;
      for (const ctrl of Object.values(this.controlsMap)) {
        if (!ctrl) continue;
        if (ctrl.type === 'pot' && ctrl.group) {
          ctrl.group.rotation.y = (0.5 - (ctrl.value ?? 0.5)) * (Math.PI * 1.5);
        } else if ((ctrl.type === 'fader' || ctrl.type === 'crossfader') && ctrl.group && this.builder) {
          this.builder.positionFader(ctrl);
        } else if ((ctrl.type === 'encoder' || ctrl.type === 'jog') && ctrl.group) {
          ctrl.group.rotation.y = ctrl.angle || 0;
        } else if (ctrl.type === 'button' && ctrl.material && ctrl.illuminated) {
          ctrl.material.emissiveIntensity = ctrl.active ? 1.3 : 0.15;
        } else if (ctrl.type === 'led' && ctrl.material) {
          ctrl.material.color.setHex(ctrl.active ? 0xff2a2a : 0x450a0a);
          ctrl.material.emissive.setHex(ctrl.active ? 0xef4444 : 0x000000);
          ctrl.material.emissiveIntensity = ctrl.active ? 1.8 : 0.0;
        }
        if (ctrl.assignedColor && this.midi) {
          this.midi.assignColor(ctrl, ctrl.assignedColor);
        }
      }
    }

  async mount2D(container, options = {}) {
      this.isEmbedded = true;
      this.viewMode = '2d';
      this.overlayContainer = container || document.body;
      if (options.profile) this.profile = DjController.normalizeProfile(options.profile);
      if (typeof options.onControlEvent === 'function') this.onControlEvent = options.onControlEvent;
      if (typeof options.onStatusChange === 'function') this.onStatusChange = options.onStatusChange;
      if (typeof options.onModeChange === 'function') this.onModeChange = options.onModeChange;

      if (!this.midi) {
        this.midi = new MidiBridge((msg) => {
          this._setStatus(msg);
          if (this.onStatusChange) this.onStatusChange(msg);
        }, this.profile);
      }
      this._initControlsStateFromProfile(this.profile);
      this.midi.setControllerLookup(this.controlsMap, (ctrl, msg) => this._applyIncomingMidi(ctrl, msg));
      if (options.midiEnabled) {
        this.midi.setEnabled(true);
      }

      return await this._mount2DOverlay(options);
    }

  async setViewMode(mode, options = {}) {
      const next = mode === '2d' ? '2d' : '3d';
      if (this.viewMode === next) {
        if (next === '2d' && this._surface2D) return this._surface2D;
        if (next === '3d' && (this.app || this.mountGroup)) return this;
      }

      this.viewMode = next;

      if (next === '2d') {
        // Pause/hide 3D so we never draw both 2D and 3D simultaneously
        if (this._activityRaf) {
          cancelAnimationFrame(this._activityRaf);
          this._activityRaf = 0;
        }
        if (this.app) {
          this.app.isPaused = true;
        }
        if (this.canvasContainer) {
          this.canvasContainer.style.display = 'none';
        }
        if (this.mountGroup) {
          this.mountGroup.visible = false;
        }
        await this._mount2DOverlay(options);
      } else {
        // Destroy 2D overlay and resume/show 3D
        this._destroy2DOverlay();

        if (!this.isEmbedded && !this.app && this.rootElement) {
          await this._init3DViewer();
        } else if (this._3dDirty && this.THREE) {
          this._build3DHardwareForCurrentProfile();
        } else {
          this._sync3DMeshesFromState();
        }

        if (this.canvasContainer) {
          this.canvasContainer.style.display = 'block';
        }
        if (this.app) {
          this.app.isPaused = false;
          if (typeof this.app.resize === 'function') this.app.resize();
        }
        if (this.mountGroup) {
          this.mountGroup.visible = true;
        }
      }

      if (this._viewToggleBtn) {
        this._viewToggleBtn.textContent = next === '2d' ? '🧊 3D View' : '🎛️ 2D Overlay';
      }
      this.onModeChange?.(next);
      return next === '2d' ? this._surface2D : this;
    }

  async toggleViewMode() {
      return await this.setViewMode(this.viewMode === '2d' ? '3d' : '2d');
    }

  async _ensureControllerSurface2D() {
      if (typeof globalThis.ControllerSurface2D === 'function') {
        return globalThis.ControllerSurface2D;
      }
      if (this._loading2DSurface) return this._loading2DSurface;

      const candidates = [];
      if (typeof document !== 'undefined') {
        for (const s of document.scripts) {
          if (s.src && s.src.includes('DjController.js')) {
            candidates.push(s.src.replace(/DjController\.js(\?.*)?$/, 'ControllerSurface2D.js'));
          }
        }
      }
      candidates.push('src/ControllerSurface2D.js', 'DjController/src/ControllerSurface2D.js', '/DjController/src/ControllerSurface2D.js');

      this._loading2DSurface = (async () => {
        for (const url of candidates) {
          if (typeof globalThis.ControllerSurface2D === 'function') return globalThis.ControllerSurface2D;
          const ok = await new Promise((resolve) => {
            const el = document.createElement('script');
            el.src = url;
            el.async = true;
            el.onload = () => resolve(true);
            el.onerror = () => resolve(false);
            document.head.appendChild(el);
          });
          if (ok && typeof globalThis.ControllerSurface2D === 'function') {
            return globalThis.ControllerSurface2D;
          }
        }
        return null;
      })();

      return this._loading2DSurface;
    }

  async _mount2DOverlay(options = {}) {
      if (this._surface2D) {
        this._sync2DSurface();
        return this._surface2D;
      }

      const SurfaceCls = await this._ensureControllerSurface2D();
      if (typeof SurfaceCls !== 'function' || this.viewMode !== '2d') return null;

      const host = options.overlayContainer || this.overlayContainer || this.rootElement || document.body;
      const canSwitch3D = options.show3DToggle !== undefined
        ? Boolean(options.show3DToggle)
        : (!this.isEmbedded || Boolean(this.mountGroup));

      this._surface2D = new SurfaceCls(host, {
        profile: this.profile,
        controlsMap: this.controlsMap,
        width: options.width || 260,
        minWidth: options.minWidth || 130,
        maxWidth: options.maxWidth || 880,
        show3DToggle: canSwitch3D,
        onSwitchTo3D: () => this.setViewMode('3d'),
        onControl: (evt) => {
          const ctrl = this.controlsMap?.[evt.controlId];
          if (!ctrl) return;
          this._syncingFrom2D = true;
          try {
            if (ctrl.type === 'pot' || ctrl.type === 'fader' || ctrl.type === 'crossfader') {
              this.setControlValue(ctrl.id, evt.value);
            } else if (ctrl.type === 'encoder' || ctrl.type === 'jog') {
              const dAng = Number(evt.delta || 0);
              ctrl.angle = (ctrl.angle || 0) + dAng;
              if (ctrl.group) ctrl.group.rotation.y = ctrl.angle;
            } else if (ctrl.type === 'button') {
              this._triggerButton(ctrl);
            }
            this._emitControlEvent(ctrl, evt.delta || 0);
          } finally {
            this._syncingFrom2D = false;
          }
        },
        onLearnHold: ({ controlId, holding }) => {
          if (!this.midi) return;
          if (holding && !this.midi.enabled) this.midi.setEnabled(true);
          this.midi.selectedControlId = holding ? controlId : null;
          this.midi._holdingLearn = Boolean(holding);
          if (holding) this.midi._learnArmedUntil = performance.now() + 15000;
        }
      });

      this._sync2DSurface();
      return this._surface2D;
    }

  _destroy2DOverlay() {
      if (this._surface2D) {
        this._surface2D.destroy();
        this._surface2D = null;
      }
    }
}

globalThis.DjController = DjController;
if (typeof module !== "undefined" && module.exports) module.exports = DjController;