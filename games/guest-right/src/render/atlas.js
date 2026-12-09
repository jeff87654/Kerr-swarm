// The sign atlas: every painted, chalked or lit piece of text in the world is drawn with the 2D canvas into pages of
// one texture array, which the world shader samples for geometry flagged as "atlas".
//
// Space is handed out in BANDS: strips the full width of a page, BAND px tall (or as tall as a taller sign needs), cut
// from a page's free rows. Signs are packed into their owner's bands, on shelves of like heights. The owner is a GROUP: a region that loads later
// (a landmark you ride a cab to, a block of the city streaming in round you) draws its signs between begin(id) and
// end(), and release(id) gives its bands back whole, so the space a block used is free again the moment it goes and
// nothing silts up. Signs drawn with no group (the places built when the game starts, and anything that outlives a
// region) are PERMANENT: they take bands from the first pages, groups from the last, and the two meet wherever the
// drum's own start-up signs end. So no page is set aside for either: a drum with few start-up signs has more room for
// the blocks round the player.
// A sign with a key that another loaded group has already painted is shared, not painted again (its band is kept until
// every group that took it has gone, and lent to no one new once its own group has gone). A sign that does not fit is drawn at half size, then left blank, and says so.
// Each sign is drawn on a scratch canvas and only its rectangle is copied into the texture, so no page keeps a canvas of
// its own. What a sign costs, and what a block may hold: ARCHITECTURE.md, "What a sign costs".
import * as THREE from 'three';

const PROBE = typeof location !== 'undefined' && /[?&]signlog\b/.test(location.search);      // ?signlog: a [signs] line for every sign
const MIP_EVERY = 8;             // while signs keep coming, rebuild the mipmaps at most once in this many frames
const BAND = 256;                // the usual height of a band, in pixels of a full-size page
const PAD = 4;                   // pixels kept clear round every sign
const PERM = '\u0000permanent';  // the owner of the permanent bands
// shelf heights: a sign's shelf is the first of these at least as tall as it (with its margin), so no more than an eighth is
// wasted above it, and signs of like heights share shelves
const SHELF = []; for (let h = 16; h <= 4096; h += h < 64 ? 8 : h < 128 ? 16 : h < 256 ? 32 : h < 512 ? 64 : 128) SHELF.push(h);
function shelfH(h) { for (const s of SHELF) if (s >= h) return s; return h; }

export class Atlas {
  constructor(renderer, opts = {}) {
    this.renderer = renderer; this.gl = renderer.getContext();
    this.size = opts.size || 2048; this.pages = opts.pages || 4; this.dyn = opts.dynamic || 0;
    this.total = this.pages + this.dyn;            // pages in all; `pages` and `dynamic` only say how many to make
    this.scale = this.size / 2048;                 // drawing scale (1 at full size)
    this.band = Math.max(64, Math.round(BAND * this.scale));
    // a canvas kept in memory, not on the GPU: every sign is read straight back out of it, and a GPU canvas makes each read a round trip
    this.scratch = document.createElement('canvas'); this.sctx = this.scratch.getContext('2d', { willReadFrequently: true });
    const gl = this.gl;
    this.glTex = gl.createTexture();
    renderer.state.bindTexture(gl.TEXTURE_2D_ARRAY, this.glTex);
    const levels = Math.floor(Math.log2(this.size)) + 1;
    gl.texStorage3D(gl.TEXTURE_2D_ARRAY, levels, gl.RGBA8, this.size, this.size, this.total);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const ext = renderer.extensions.get('EXT_texture_filter_anisotropic');
    if (ext) gl.texParameterf(gl.TEXTURE_2D_ARRAY, ext.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, renderer.capabilities.getMaxAnisotropy()));
    renderer.state.unbindTexture();
    this._params = [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]];
    this._aniso = ext ? [ext.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, renderer.capabilities.getMaxAnisotropy())] : null;
    // when every page is full: `step` more at a time, up to `max` (opts.max; 0 never grows)
    this.step = opts.step || 2;
    this.max = Math.min(opts.max === undefined ? this.total + 6 : opts.max, gl.getParameter(gl.MAX_ARRAY_TEXTURE_LAYERS) || 256);
    // hand the raw texture to three.js
    this.texture = new THREE.Texture();
    const props = renderer.properties.get(this.texture);
    props.__webglTexture = this.glTex; props.__webglInit = true;
    this.cache = new Map();          // permanent signs by key
    this.groups = new Map();         // id -> { id, slots, bands (its own), shelves, held (bands it keeps: its own and those it shares from), cache, px }
    this.perm = { id: PERM, slots: [], bands: [], shelves: [], held: new Set(), cache: this.cache, px: 0 };
    this.rows = []; for (let i = 0; i < this.total; i++) this.rows.push([[2, this.size - 2]]);    // the free rows [y0, y1) of each page
    this.bandPx = { perm: 0, pool: 0 };
    this.group = null;               // the group now being drawn, or null
    this.shared = new Map();         // key -> { r, sl }: a sign painted for one group, lent to any other that asks for the same
    this.mips = false;               // mipmaps need rebuilding
    this.fresh = false;              // something was painted since the last flush()
    this.mipAge = MIP_EVERY;         // frames since the mipmaps were last rebuilt
    this.count = 0;
    this.stats = { painted: 0, shared: 0, hits: 0, ms: 0, halved: 0, blank: 0 };       // what add() did, and the milliseconds painting and uploading took
    this._warned = new Set();
  }
  // Signs added from now until end() belong to a group.
  begin(id) { this.group = id; if (!this.groups.has(id)) this.groups.set(id, { id, slots: [], bands: [], shelves: [], held: new Set(), cache: new Map(), px: 0 }); }
  end() { this.group = null; }
  // Give a group's bands back (those it shares with a group still loaded stay until that one goes too). Anything still
  // drawn with its rects will show whatever is drawn there next.
  release(id) {
    const g = this.groups.get(id); if (!g) return;
    // its own signs are no longer lent to groups that come later (else a popular sign would keep an old band alive for
    // ever, and the bands it holds with it): the groups showing them now keep the band until they go
    for (const b of g.bands) for (const s of b.slots) if (s.key) { const e = this.shared.get(s.key); if (e && e.sl === s) this.shared.delete(s.key); }
    for (const b of g.held) { b.users.delete(id); if (b.users.size === 0) this._freeBand(b); }
    g.held.clear();
    this.groups.delete(id); if (this.group === id) this.group = null;
    if (this.onRelease) { try { this.onRelease(id); } catch (e) { console.error('[atlas] ' + e); } }
  }
  // How the atlas is used, as shares of all of it (0..1): permanent signs, groups, free. groups: each loaded group's
  // signs as a share of one page (a block may use more than one page: the limit is what is free, not a page).
  usage() {
    const page = this.size * this.size, all = page * this.total, groups = {};
    for (const [id, g] of this.groups) groups[id] = Math.round(100 * (g.px || 0) / page) + '%';
    return { permanent: this.bandPx.perm / all, pool: this.bandPx.pool / all, free: 1 - (this.bandPx.perm + this.bandPx.pool) / all, of: this.total, groups };
  }
  // A band h px tall: permanent ones from the top of the first pages down, a group's from the bottom of the last pages up.
  _newBand(h, perm) {
    for (let n = 0; n < this.total; n++) {
      const page = perm ? n : this.total - 1 - n, rows = this.rows[page];
      for (let i = perm ? 0 : rows.length - 1; perm ? i < rows.length : i >= 0; i += perm ? 1 : -1) {
        const r = rows[i]; if (r[1] - r[0] < h) continue;
        let y0, y1; if (perm) { y0 = r[0]; y1 = y0 + h; r[0] = y1; } else { y1 = r[1]; y0 = y1 - h; r[1] = y0; }
        if (r[1] - r[0] <= 0) rows.splice(i, 1);
        this.bandPx[perm ? 'perm' : 'pool'] += h * this.size;
        return { page, y0, y1, top: 0, users: new Set(), slots: [], perm };
      }
    }
    return null;
  }
  _freeBand(b) {
    for (const s of b.slots) if (s.key) { const e = this.shared.get(s.key); if (e && e.sl === s) this.shared.delete(s.key); }
    const rows = this.rows[b.page]; rows.push([b.y0, b.y1]); rows.sort((p, q) => p[0] - q[0]);
    for (let i = rows.length - 2; i >= 0; i--) if (rows[i][1] >= rows[i + 1][0]) { rows[i][1] = Math.max(rows[i][1], rows[i + 1][1]); rows.splice(i + 1, 1); }
    this.bandPx[b.perm ? 'perm' : 'pool'] -= (b.y1 - b.y0) * this.size;
    b.slots.length = 0; b.users.clear();
  }
  // Shelves: a row of signs of one height class, cut from the top of one of the owner's bands; a sign goes on the first
  // shelf of its class with room, else on a new shelf in the first band with height to spare, else in a new band.
  _place(pw, ph) {
    const G = this.group ? this.groups.get(this.group) : this.perm, uid = this.group ? this.group : PERM;
    const w = pw + PAD, h = shelfH(ph + PAD), S = this.size;
    if (h > S - 4 || w > S - 4) return null;
    let sh = null;
    for (const q of G.shelves) if (q.h >= h && q.h <= h * 1.5 + 8 && q.x + w <= S - 2 && (!sh || q.h < sh.h)) sh = q;       // the lowest shelf it fits
    if (!sh) {
      let b = null; for (const q of G.bands) if (q.y1 - q.y0 - q.top >= h) { b = q; break; }
      if (!b) { b = this._newBand(h <= this.band ? this.band : h, !this.group); if (!b) return null; b.users.add(uid); G.bands.push(b); G.held.add(b); }
      sh = { band: b, y: b.y0 + b.top, h, x: 2 }; b.top += h; G.shelves.push(sh);
    }
    const sl = { page: sh.band.page, x: sh.x, y: sh.y, w: pw, h: ph, band: sh.band, key: null };
    sh.x += w; sh.band.slots.push(sl); G.slots.push(sl); G.px += pw * ph;
    return { page: sl.page, x: sl.x, y: sl.y, sl };
  }
  // cw, ch: the size of the slot when it is bigger than the sign (the rest is cleared, so nothing of an old sign shows)
  // Only the sign's own rectangle is sent to the graphics card; the mipmaps follow in flush().
  _paint(page, x, y, pw, ph, w, h, draw, cw, ch, k) {
    const c = this.scratch, S = this.scale * (k || 1), T0 = performance.now();
    c.width = cw || pw; c.height = ch || ph;        // resizing clears it and resets the context
    const ctx = this.sctx;
    ctx.save(); ctx.scale(S, S);
    try { draw(ctx, w, h); } catch (e) { console.error('[atlas] draw failed', e); }
    ctx.restore();
    if (PROBE) { const T = performance.now(); ctx.getImageData(0, 0, 1, 1); this._raster = performance.now() - T; }      // the canvas records what it is told and draws it when read: make it draw now, to time the two apart
    const T1 = performance.now();
    const gl = this.gl, st = this.renderer.state;
    st.bindTexture(gl.TEXTURE_2D_ARRAY, this.glTex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
    gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, x, y, page, c.width, c.height, 1, gl.RGBA, gl.UNSIGNED_BYTE, c);
    st.unbindTexture();
    const T2 = performance.now();
    this.mips = true; this.fresh = true; this.stats.ms += T2 - T0;
    return [T1 - T0, T2 - T1];
  }
  // Reserve w x h pixels (at full-size scale) and draw into them. draw(ctx, w, h) is called with the origin at the rect's corner.
  // Returns { page, u0, v0, u1, v1, w, h } (v0 is the top edge). key: optional cache key. A sign with a key is painted once
  // while it is loaded anywhere: a group asking for a key finds it among its own signs, then among the permanent ones,
  // then among those of any other group still loaded (the slot is then shared, and given back when the last of them goes).
  add(w, h, draw, key) {
    const G = this.group ? this.groups.get(this.group) : null, cache = G ? G.cache : this.cache;
    if (key) {
      let r = cache.get(key);
      if (r) { this.stats.hits++; return r; }
      if (G) {
        r = this.cache.get(key);
        if (r && !r.blank) { G.cache.set(key, r); this.stats.hits++; return r; }
        const e = this.shared.get(key);
        if (e) {
          const b = e.sl.band; b.users.add(G.id); G.held.add(b);
          G.px += e.sl.w * e.sl.h; G.cache.set(key, e.r); this.stats.shared++;
          if (PROBE) console.log('[signs] share ' + String(key).slice(0, 60));
          return e.r;
        }
      }
    }
    const S = this.scale; let pw = Math.max(1, Math.ceil(w * S)), ph = Math.max(1, Math.ceil(h * S)), k = 1;
    // a picture too big for a page (with its margins) is drawn a little smaller, not left out
    const lim = this.size - 16;
    if (pw > lim || ph > lim) { k = Math.min(lim / pw, lim / ph); pw = Math.max(1, Math.floor(pw * k)); ph = Math.max(1, Math.floor(ph * k)); }
    let at = this._place(pw, ph);
    if (!at && this._grow()) at = this._place(pw, ph);
    if (!at) {
      // full: draw it at half size (still legible close to), and only then leave it blank
      const k2 = k * 0.5, pw2 = Math.max(1, Math.floor(pw * 0.5)), ph2 = Math.max(1, Math.floor(ph * 0.5));
      at = this._place(pw2, ph2);
      const who = this.group || 'permanent';
      if (!this._warned.has(who)) { this._warned.add(who); console.warn('[atlas] full' + (this.group ? ' (group ' + this.group + ')' : '') + ': its later signs are drawn at half size, or left blank (' + JSON.stringify(this.usage()) + ')'); }
      if (!at) { this.stats.blank++; const r0 = { page: 0, u0: 0.001, v0: 0.001, u1: 0.002, v1: 0.002, w, h, blank: true }; if (key) cache.set(key, r0); return r0; }
      this.stats.halved++; k = k2; pw = pw2; ph = ph2;
    }
    const q = this._paint(at.page, at.x, at.y, pw, ph, w, h, draw, pw + PAD, ph + PAD, k);      // clear the margin too: a band given back holds old signs
    if (PROBE) console.log('[signs] add ' + pw + 'x' + ph + ' draw ' + q[0].toFixed(1) + ' (raster ' + (this._raster || 0).toFixed(1) + ') upload ' + q[1].toFixed(1) + ' (' + (key ? String(key).slice(0, 60) : '-') + ')');
    const r = { page: at.page, u0: (at.x + 0.5) / this.size, v0: (at.y + 0.5) / this.size, u1: (at.x + pw - 0.5) / this.size, v1: (at.y + ph - 0.5) / this.size, w, h };
    if (k !== 1) r.k = k;
    if (key) { r.key = key; cache.set(key, r); if (G) { at.sl.key = key; this.shared.set(key, { r, sl: at.sl }); } }
    this.count++; this.stats.painted++;
    return r;
  }
  // More pages, when the ones there are fill: a new texture array with `step` more, the old pages copied across on the
  // graphics card (a few milliseconds), up to `max` pages. Each 2048 px page is 22 MB of graphics memory with its mipmaps.
  _grow() {
    const add = Math.min(this.step, this.max - this.total); if (add <= 0) return false;
    const gl = this.gl, st = this.renderer.state, n = this.total + add, levels = Math.floor(Math.log2(this.size)) + 1, T0 = performance.now();
    const tex = gl.createTexture();
    st.bindTexture(gl.TEXTURE_2D_ARRAY, tex);
    gl.texStorage3D(gl.TEXTURE_2D_ARRAY, levels, gl.RGBA8, this.size, this.size, n);
    for (const [p, v] of this._params) gl.texParameteri(gl.TEXTURE_2D_ARRAY, p, v);
    if (this._aniso) gl.texParameterf(gl.TEXTURE_2D_ARRAY, this._aniso[0], this._aniso[1]);
    const fb = gl.createFramebuffer(), prev = gl.getParameter(gl.READ_FRAMEBUFFER_BINDING);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, fb);
    for (let i = 0; i < this.total; i++) {
      gl.framebufferTextureLayer(gl.READ_FRAMEBUFFER, gl.COLOR_ATTACHMENT0, this.glTex, 0, i);
      gl.copyTexSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, 0, 0, this.size, this.size);
    }
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, prev); gl.deleteFramebuffer(fb);
    st.unbindTexture();
    gl.deleteTexture(this.glTex); this.glTex = tex;
    this.renderer.properties.get(this.texture).__webglTexture = tex;
    for (let i = this.total; i < n; i++) this.rows.push([[2, this.size - 2]]);
    this.total = n; this.mips = true; this.mipAge = MIP_EVERY;
    console.log('[atlas] grew to ' + n + ' pages in ' + (performance.now() - T0).toFixed(1) + ' ms');
    return true;
  }
  // Redraw an existing rect (a changing board). It is no longer the sign its key named, so nobody else is given it.
  redraw(r, draw) {
    if (r.key) {
      const e = this.shared.get(r.key); if (e && e.r === r) { this.shared.delete(r.key); e.sl.key = null; }
      if (this.cache.get(r.key) === r) this.cache.delete(r.key);
      r.key = null;
    }
    const S = this.scale, k = r.k || 1, x = Math.round(r.u0 * this.size - 0.5), y = Math.round(r.v0 * this.size - 0.5);
    let pw = Math.max(1, Math.ceil(r.w * S)), ph = Math.max(1, Math.ceil(r.h * S));
    if (k !== 1) { pw = Math.max(1, Math.floor(pw * k)); ph = Math.max(1, Math.floor(ph * k)); }
    this._paint(r.page, x, y, pw, ph, r.w, r.h, draw, undefined, undefined, k);
  }
  // Rebuild the mipmaps if anything was drawn. Call once a frame (cheap when nothing changed). Rebuilding them is one
  // pass over every page (a few milliseconds of the graphics card), so while signs keep coming (a block being built, its
  // signs not yet seen) it is done at most once in MIP_EVERY frames, and again in the first frame with nothing new.
  flush() {
    const fresh = this.fresh; this.fresh = false;
    if (!this.mips || (fresh && this.mipAge < MIP_EVERY)) { this.mipAge++; return; }
    const gl = this.gl, st = this.renderer.state;
    st.bindTexture(gl.TEXTURE_2D_ARRAY, this.glTex);
    gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
    st.unbindTexture();
    this.mips = false; this.mipAge = 0;
  }
}
