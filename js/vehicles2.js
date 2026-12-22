'use strict';
// Emergency liveries + flashing lights, the delivery moped, and cyclists.

function paintLiverySide(g, T, d, X, Y, livery) {
  const L = d[1], top = d[2], blue = [24, 64, 176], yel = [248, 222, 50], red = [200, 30, 40], grn = [30, 150, 70];
  const band = (y0, y1, c1, c2, sq) => { for (let x = .18, i = 0; x < L - .18; x += sq, i++) { g.fillStyle = rgb(i % 2 ? c1 : c2); g.fillRect(X(x), Y(y1), X(Math.min(sq, L - .18 - x) + .006), X(y1 - y0)); } };
  if (livery === 'police') { band(.44, .64, blue, yel, .34); band(.64, .84, yel, blue, .34); }
  else { band(.6, .86, grn, yel, .34); band(.86, 1.12, yel, grn, .34); g.fillStyle = rgb(red); g.fillRect(X(.1), Y(1.62), X(L - .2), X(.13)); g.fillRect(X(.1), Y(.5), X(L - .2), X(.07)); }
  g.fillStyle = '#1b2540'; g.fillRect(X(L * .38), Y(top + .1), X(.85), X(.11));
  g.fillStyle = '#2f6bff'; g.fillRect(X(L * .38 + .04), Y(top + .09), X(.36), X(.08)); g.fillStyle = '#1e46c8'; g.fillRect(X(L * .38 + .47), Y(top + .09), X(.34), X(.08));
  g.fillStyle = livery === 'police' ? '#123a8a' : '#0d4a26'; g.font = 'bold ' + Math.round(X(livery === 'police' ? .2 : .24)) + 'px Arial,sans-serif'; g.textBaseline = 'alphabetic';
  g.fillText(livery === 'police' ? 'POLICE' : 'AMBULANCE', X(livery === 'police' ? 1.6 : 1.1), Y(livery === 'police' ? .98 : 1.85));
}
function paintLiveryEnd(g, T, front, d, X, Y, livery) {
  const w = d[0], top = d[2], blue = [24, 64, 176], yel = [248, 222, 50], red = [200, 30, 40];
  g.fillStyle = '#1b2540'; g.fillRect(X(w * .2), Y(top + .13), X(w * .6), X(.14));
  g.fillStyle = '#2f6bff'; g.fillRect(X(w * .22), Y(top + .12), X(w * .27), X(.11)); g.fillStyle = '#1e46c8'; g.fillRect(X(w * .51), Y(top + .12), X(w * .27), X(.11));
  if (front) { const n = 8; for (let i = 0; i < n; i++) { g.fillStyle = rgb(i % 2 ? blue : yel); g.fillRect(X(.06 + i * (w - .12) / n), Y(.66), X((w - .12) / n + .005), X(.13)); } }
  else { const n = 10; for (let i = 0; i < n; i++) { g.fillStyle = rgb(i % 2 ? red : yel); g.beginPath(); g.moveTo(X(.05 + i * (w - .1) / n), Y(.9)); g.lineTo(X(.05 + (i + 1) * (w - .1) / n), Y(.9)); g.lineTo(X(.05 + (i + 1) * (w - .1) / n), Y(.46)); g.lineTo(X(.05 + i * (w - .1) / n), Y(.46)); g.fill(); } }
}
function emergLights(v) {
  const ph = Math.floor(world.time * 7) % 2, p0 = Pw(v.x, v.h * .5, v.z); if (!p0) return; const dm = p0[2];
  for (const s of [-1, 1]) {
    const on = (ph === 0) === (s < 0), p = Pw(v.x + s * .3, v.h - .06, v.z); if (!p) continue;
    glow(p[0], p[1], Math.max(7, F / p[2] * 1.7), on ? [70, 130, 255] : [30, 50, 150], on ? 1 : .25);
    if (on) glow(p[0], p[1], Math.max(3, F / p[2] * .5), [230, 240, 255], .9);
  }
  world.flashA = Math.max(world.flashA || 0, clamp(1 - dm / 55, 0, 1) * (ph ? 1 : .35));
  world.flashPh = ph;
}

// ---------- the delivery moped ----------
// Parked view uses the same material and lighting passes as traffic.
function parkedMoped(m){
  const teal=[-16,-145,-129],rubber=[18,21,26],metal=[139,154,169],black=[-27,-32,-38];
  for(const z of [-.64,.66]){
    m.oval(0,.27,z,.082,.27,.27,rubber,28);
    for(const side of [-1,1]){
      const x=side*.071;
      m.oval(x,.27,z,.012,.178,.178,metal,28);
      m.oval(x+side*.009,.27,z,.011,.156,.156,black,24);
      for(let i=0;i<6;i++){
        const a=i*TAU/6;
        m.oval(x+side*.018,.27+.084*Math.cos(a),z+.084*Math.sin(a),.014,.081,.014,metal,8,a);
      }
      m.oval(x+side*.02,.27,z,.017,.067,.067,metal,16);
      if(z>0)m.rings(x,.27,z,[[0,.022,.022],[.32,.028,.028],[.59,.019,.019]],metal,10,-.14);
    }
  }
  m.box(0,.303,.18,.35,.088,.68,black);
  for(let i=-4;i<=4;i++)m.box(i*.034,.35,.24,.015,.012,.34,rubber);
  m.oval(0,.59,-.32,.218,.26,.549,teal,22,.14);
  m.oval(0,.805,-.323,.204,.104,.509,rubber,24,.025);
  m.oval(0,.662,.538,.204,.404,.112,teal,22,.146);
  m.oval(0,.613,.674,.115,.065,.23,black,18);
  m.oval(0,1.016,.614,.219,.147,.148,teal,22);
  m.oval(0,1.014,.731,.161,.09,.056,metal,18);
  m.oval(0,1.017,.756,.142,.072,.043,[208,225,234],20);
  m.box(0,1.085,.552,.69,.041,.045,metal);
  for(const s of [-1,1]){
    m.box(s*.31,1.086,.55,.155,.058,.06,rubber);
    m.box(s*.306,1.109,.64,.177,.018,.02,metal);
    m.box(s*.244,1.212,.584,.014,.26,.014,black);
    m.oval(s*.25,1.362,.591,.094,.06,.032,black,16);
    m.oval(s*.25,1.362,.571,.083,.049,.019,[-86,-105,-124],16);
    m.oval(s*.184,.946,.65,.038,.024,.057,[220,133,54],10);
    m.oval(s*.15,.44,-.577,.066,.065,.263,black,16,.33);
  }
  m.box(0,.875,-.692,.398,.065,.485,black);
  m.box(0,1.138,-.697,.542,.454,.56,[15,151,134]);
  m.box(0,1.357,-.697,.558,.069,.577,black);
  m.box(0,1.397,-.697,.552,.03,.572,[22,167,141]);
  for(const s of [-1,1]){
    m.box(s*.245,1.139,-.697,.039,.432,.578,rubber);
    m.box(0,1+s*.018,-.697,.545,.022,.567,[216,222,208]);
  }
  m.box(0,1.314,-.985,.088,.085,.029,black);
  m.box(0,.708,-.862,.241,.075,.05,[193,28,21]);
  m.box(0,.581,-.877,.2,.132,.014,[230,193,47]);
}

// ---------- cyclists ----------
function drawCyclist(v) {
  const q = Pw(v.x, 0, v.z); if (!q) return; const rz = q[2], s = F / rz;
  const dirSign = v.v >= 0 ? 1 : -1, away = (FR.d * dirSign * cam.cs + FR.b * dirSign * cam.sn) > 0;
  const bx = q[0], by = q[1];
  if (s < 9) { ctx.fillStyle = shade([40, 50, 90], rz); ctx.fillRect(bx - .22 * s, by - 1.75 * s, .44 * s, 1.75 * s); return; }
  ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(bx, by, .32 * s, .06 * s, 0, 0, TAU); ctx.fill();
  const dk = shade([18, 18, 22], rz), sil = shade([60, 62, 68], rz);
  // wheel (edge-on), frame and rack
  ctx.fillStyle = dk; ctx.beginPath(); ctx.ellipse(bx, by - .34 * s, .035 * s, .34 * s, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(bx - .012 * s, by - .66 * s, .012 * s, .6 * s);
  ctx.strokeStyle = sil; ctx.lineWidth = Math.max(1, .035 * s); ctx.beginPath(); ctx.moveTo(bx, by - .34 * s); ctx.lineTo(bx, by - 1.0 * s); ctx.stroke();
  if (away) { ctx.fillStyle = shade([60, 40, 30], rz); ctx.fillRect(bx - .25 * s, by - .86 * s, .5 * s, .3 * s); ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.fillRect(bx - .25 * s, by - .86 * s, .5 * s, .03 * s); }
  ctx.fillStyle = dk; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(bx - .1 * s, by - 1.03 * s, .2 * s, .07 * s, .03 * s) : ctx.rect(bx - .1 * s, by - 1.03 * s, .2 * s, .07 * s); ctx.fill();
  person({ x: bx, y: by - .22 * s, h: 1.72 * s, dm: rz, skin: SKIN[1], hair: HAIR[0], top: [230, 236, 60], bot: [34, 36, 46], helmet: [40, 60, 130], view: away ? 'back' : 'front', armPose: 'bars', outfit: 'hiviz', pack: away ? [30, 34, 40] : null, pedal: world.time * (2 + Math.abs(v.v) * .9) + (v.ph || 0), noShadow: true });
  // handlebar in front of the torso
  ctx.strokeStyle = dk; ctx.lineWidth = Math.max(1.5, .03 * s); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(bx - .27 * s, by - 1.1 * s); ctx.lineTo(bx + .27 * s, by - 1.1 * s); ctx.stroke();
  if (away) { const gl = Math.max(.4, env.lamp); glow(bx, by - .62 * s, .35 * s, [255, 30, 24], .7 * gl); ctx.fillStyle = emit([255, 40, 30], rz, .9); ctx.fillRect(bx - .03 * s, by - .66 * s, .06 * s, .08 * s); }
  else { glow(bx, by - 1.0 * s, .35 * s, [255, 250, 220], .6 * Math.max(.3, env.lamp)); }
}

// ---------- the moped's own headlight: on after dark, and in fog or heavy rain ----------
let hlOn = 0, hlWas = false;
function drawHeadlight(dt) {
  const want = clamp((env.night - .25) * 1.7, 0, 1) || 0, dull = (env.fog > .012 || env.rain > .5) && env.amb < .75 ? .7 : 0, target = Math.max(want, dull);
  hlOn += (target - hlOn) * (1 - Math.exp(-dt * 3));
  const on = hlOn > .5; if (on !== hlWas) { hlWas = on; if (Snd.on) Snd.click(); }
  scene.headlight = hlOn;
  if (hlOn < .03) return;
  // The beam is rendered as a light map (how much light reaches each pixel), then the frame is multiplied by it:
  // the scene is copied through the map and added back, so dark asphalt stays dark, white lines and paint pop,
  // and cars, people and rain in the beam are lit rather than washed over.
  const gain = hlOn * clamp(1.2 - env.amb, 0, 1) * 2.15; if (gain < .03) return;
  const W = cv.width, H = cv.height;
  if (!HLC || HLC.width !== W || HLC.height !== H) { HLC = document.createElement('canvas'); HLC.width = W; HLC.height = H; HLG = HLC.getContext('2d'); }
  const g = HLG, cx = CXs + cam.yawPx, lampH = .82, wet = clamp(env.wet, 0, 1);
  // everything the beam can reach lies below its cut-off line, just under the horizon: only work on that band
  const y0 = clamp(Math.floor((HZ + .012 * F - 6) * DPR), 0, H - 1), bh = H - y0;
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, y0, W, bh); g.setTransform(DPR, 0, 0, DPR, 0, 0);
  // dipped beam: ground rows from 2 m to ~48 m. Intensity ~ aim profile x inverse-square; lateral soft falloff;
  // UK pattern kicks up on the nearside (left) so the kerb and pavement get more reach.
  const yTop = HZ + cam.h * F / 48, yBot = SH;
  const I = z => sstep(1.6, 6.5, z) * 1 / (1 + Math.pow(z / 17, 2)) * (1 - .35 * wet);
  for (let y = Math.floor(yTop); y < yBot; y += 3) {
    const z = cam.h * F / (y + 1.5 - HZ); if (z < 1.2) continue;
    const a = I(z); if (a < .004) continue;
    const hwR = (.45 + z * .2) * F / z, hwL = (.6 + z * .3) * F / z;
    const lg = g.createLinearGradient(cx - hwL * 1.6, 0, cx + hwR * 1.6, 0);
    lg.addColorStop(0, 'rgba(255,255,255,0)'); lg.addColorStop(.2, 'rgba(255,255,255,' + (a * .55).toFixed(3) + ')');
    lg.addColorStop(hwL * 1.6 / (hwL * 1.6 + hwR * 1.6), 'rgba(255,255,255,' + a.toFixed(3) + ')');
    lg.addColorStop(.86, 'rgba(255,255,255,' + (a * .4).toFixed(3) + ')'); lg.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = lg; g.fillRect(cx - hwL * 1.6, y, (hwL + hwR) * 1.6, 3.2);
  }
  // upright things in the beam (car backs, legs, bollards) sit above the ground rows: light a band up to the
  // cut-off line, which falls ~1% from the lamp, so it only reaches low on anything far away
  // (drawn with 'lighten' = max, so overlapping soft half-ellipses never build up rings)
  const cut = z => HZ + (cam.h - (lampH - .012 * z)) * F / z;
  g.globalCompositeOperation = 'lighten';
  for (let z = 3; z < 40; z *= 1.12) {
    const a = I(z) * .8, yA = cut(z), yB = HZ + cam.h * F / z; if (yB - yA < 2) continue;
    const hw = (.6 + z * .24) * F / z, ex = cx - hw * .15, ry = yB - yA, rx = hw * 1.35;
    const rg = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    rg.addColorStop(0, 'rgba(255,255,255,' + a.toFixed(3) + ')'); rg.addColorStop(.55, 'rgba(255,255,255,' + (a * .75).toFixed(3) + ')'); rg.addColorStop(1, 'rgba(255,255,255,0)');
    g.save(); g.translate(ex, yB); g.scale(rx, ry); g.fillStyle = rg; g.fillRect(-1, -1, 2, 1); g.restore();
  }
  g.globalCompositeOperation = 'source-over';
  // modulate: light map x frame, added back 'gain' times. 'screen' adds in proportion to (1 - pixel), so dark
  // surfaces brighten while things that are already bright (lamps, tail lights, glare) are left alone.
  // (the lit copy is doubled onto itself rather than composited many times: fewer full-band blits)
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-in'; g.drawImage(cv, 0, y0, W, bh, 0, y0, W, bh);
  let k = gain; g.globalCompositeOperation = 'lighter';
  while (k > 2.2) { g.drawImage(HLC, 0, y0, W, bh, 0, y0, W, bh); k /= 2; }
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'screen';
  for (; k > .01; k -= 1) { ctx.globalAlpha = Math.min(1, k); ctx.drawImage(HLC, 0, y0, W, bh, 0, y0, W, bh); }
  ctx.restore();
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  // a little warm fill so pitch-black surfaces still read, and the hot spot just ahead
  const near = P(0, 0, 8), sp = ctx.createRadialGradient(near[0], near[1], 0, near[0], near[1], SW * .32);
  sp.addColorStop(0, 'rgba(255,236,200,' + (.05 * hlOn * gain / 5.5).toFixed(3) + ')'); sp.addColorStop(1, 'rgba(255,236,200,0)');
  ctx.translate(near[0], near[1]); ctx.scale(1, .3); ctx.translate(-near[0], -near[1]); ctx.fillStyle = sp; ctx.fillRect(near[0] - SW * .32, near[1] - SW * .32, SW * .64, SW * .64);
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  // wet tarmac: a long glossy streak of the lamp mirrored in the road, and the beam visible in rain or fog
  if (wet > .2) { const top = P(0, 0, 30)[1], bot = P(0, 0, 3)[1]; ctx.save(); ctx.translate(cx, (top + bot) * .55); ctx.scale(1, (bot - top) / (SW * .09)); glow(0, 0, SW * .045, [255, 244, 214], .1 * wet * hlOn); ctx.restore(); }
  const haze = Math.min(1, env.rain * .9 + Math.max(0, env.fog - .005) * 40) * hlOn;
  if (haze > .05) { // the beam itself, scattered by rain or fog: a soft wedge of glow ahead, no hard edges
    const m = P(0, .6, 9); ctx.save(); ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.translate(cx, m[1]); ctx.scale(1.25, .5); glow(0, 0, SH * .55, [255, 240, 214], .09 * haze); ctx.restore();
  }
  ctx.restore();
}
let HLC = null, HLG = null;
