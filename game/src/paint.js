// paint.js — every pixel of STASIUN SENJA is drawn here, in code: the dusk
// sky, the station, the train, Rani, Pak Darno and the cat, plus the HUD
// (departure board, inventory strip, dialogue box, journal). No image files.
import { HOTSPOTS, VIEW } from './config.js';
import { clockText, currentObjective, hasItem, itemBlurb, itemName } from './state.js';

const W = VIEW.width;
const H = VIEW.height;

/** Main entry: draw the whole frame for `state` onto `ctx`. */
export function paintScene(ctx, state, hover) {
  paintSky(ctx, state);
  paintDistantHills(ctx);
  paintStationBuilding(ctx, state);
  paintTracksAndTrain(ctx, state);
  paintPlatform(ctx, state);
  paintBenchAndCat(ctx, state);
  paintCupboard(ctx, state);
  paintNoticeBoard(ctx, state);
  paintBooth(ctx, state);
  paintLampPost(ctx, state);
  paintClock(ctx, state);
  paintRani(ctx, state);
  paintDarno(ctx, state);
  paintHotspotGlows(ctx, state, hover);
  paintDepartureBoard(ctx, state);
  paintJournal(ctx, state);
  paintInventoryStrip(ctx, state, hover);
  paintNarration(ctx, state);
  paintDialogueBox(ctx, state);
  if (state.ended) paintEndingOverlay(ctx, state);
}

/** Dusk gradient, low sun, drifting clouds. Darker as the clock runs down. */
export function paintSky(ctx, state) {
  const dusk = 1 - state.secondsLeft / 720; // 0 at start, 1 at departure
  const top = mixColor([58, 44, 92], [22, 16, 44], dusk);
  const mid = mixColor([214, 108, 72], [120, 52, 84], dusk);
  const low = mixColor([250, 183, 102], [150, 82, 90], dusk);
  const g = ctx.createLinearGradient(0, 0, 0, 430);
  g.addColorStop(0, top);
  g.addColorStop(0.55, mid);
  g.addColorStop(1, low);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, 430);
  // Low sun, half-sunk behind the hills, over the empty left sky.
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath();
  ctx.arc(240, 290, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 217, 138, 0.25)';
  ctx.beginPath();
  ctx.arc(240, 290, 78, 0, Math.PI * 2);
  ctx.fill();
  // Clouds.
  ctx.fillStyle = 'rgba(255, 205, 170, 0.5)';
  cloud(ctx, 180, 90, 1.1);
  cloud(ctx, 520, 140, 0.8);
  cloud(ctx, 830, 70, 1.0);
  cloud(ctx, 1150, 160, 0.7);
}

function cloud(ctx, x, y, s) {
  ctx.beginPath();
  ctx.ellipse(x, y, 70 * s, 18 * s, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 40 * s, y + 6 * s, 50 * s, 14 * s, 0, 0, Math.PI * 2);
  ctx.ellipse(x - 45 * s, y + 8 * s, 45 * s, 12 * s, 0, 0, Math.PI * 2);
  ctx.fill();
}

function paintDistantHills(ctx) {
  ctx.fillStyle = '#5a3a5e';
  ctx.beginPath();
  ctx.moveTo(0, 430);
  ctx.quadraticCurveTo(220, 330, 460, 420);
  ctx.quadraticCurveTo(700, 490, 900, 410);
  ctx.quadraticCurveTo(1120, 350, 1280, 420);
  ctx.lineTo(1280, 430);
  ctx.closePath();
  ctx.fill();
  // Palm silhouettes on the ridge.
  ctx.fillStyle = '#3d2742';
  palm(ctx, 90, 392);
  palm(ctx, 1180, 398);
}

function palm(ctx, x, y) {
  ctx.fillRect(x - 2, y - 34, 4, 34);
  ctx.beginPath();
  for (let i = 0; i < 5; i += 1) {
    const a = (-0.3 - i * 0.35) * Math.PI;
    ctx.moveTo(x, y - 34);
    ctx.quadraticCurveTo(x + Math.cos(a) * 26, y - 34 + Math.sin(a) * 10 - 8, x + Math.cos(a) * 34, y - 34 + Math.sin(a) * 22);
    ctx.quadraticCurveTo(x + Math.cos(a) * 18, y - 34 + Math.sin(a) * 6, x, y - 34);
  }
  ctx.fill();
}

/** The station house: tiled roof, warm windows, sign, platform edge. */
export function paintStationBuilding(ctx, state) {
  // Main wall.
  ctx.fillStyle = '#e8d9b0';
  ctx.fillRect(380, 250, 560, 180);
  // Roof: layered terracotta tiles.
  ctx.fillStyle = '#a34a2e';
  ctx.beginPath();
  ctx.moveTo(350, 255);
  ctx.lineTo(670, 170);
  ctx.lineTo(970, 255);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c65f3a';
  for (let i = 0; i < 12; i += 1) {
    ctx.fillRect(392 + i * 48, 236 - Math.abs(6 - i) * 5, 40, 6);
  }
  // Sign.
  ctx.fillStyle = '#2e2a4a';
  roundRect(ctx, 520, 200, 300, 44, 6);
  ctx.fill();
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('STASIUN SENJA', 670, 230);
  ctx.font = '13px Georgia, serif';
  ctx.fillStyle = '#e8d9b0';
  ctx.fillText('· small town · last train 19:07 ·', 670, 300);
  // Warm windows.
  ctx.fillStyle = '#ffca6a';
  ctx.fillRect(420, 310, 70, 80);
  ctx.fillRect(850, 310, 70, 80);
  ctx.strokeStyle = '#7a5a34';
  ctx.lineWidth = 4;
  ctx.strokeRect(420, 310, 70, 80);
  ctx.strokeRect(850, 310, 70, 80);
  ctx.beginPath();
  ctx.moveTo(455, 310); ctx.lineTo(455, 390);
  ctx.moveTo(420, 350); ctx.lineTo(490, 350);
  ctx.moveTo(885, 310); ctx.lineTo(885, 390);
  ctx.moveTo(850, 350); ctx.lineTo(920, 350);
  ctx.stroke();
  // Door.
  ctx.fillStyle = '#5a3a28';
  ctx.fillRect(640, 300, 60, 130);
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath();
  ctx.arc(692, 368, 4, 0, Math.PI * 2);
  ctx.fill();
  if (state.flags.lampLit) {
    ctx.fillStyle = 'rgba(255, 202, 106, 0.18)';
    ctx.fillRect(380, 250, 560, 180);
  }
}

/** Rails, sleepers and the teal train KA Senja 07 on the right. */
export function paintTracksAndTrain(ctx, state) {
  // Ballast + rails.
  ctx.fillStyle = '#4a4038';
  ctx.fillRect(0, 560, W, 60);
  ctx.fillStyle = '#8a7a68';
  for (let x = 0; x < W; x += 46) ctx.fillRect(x, 566, 26, 10);
  ctx.fillStyle = '#c9c2b4';
  ctx.fillRect(0, 578, W, 6);
  ctx.fillRect(0, 604, W, 6);
  // Train body: tall enough to read above the platform edge; its wheels
  // hide behind the platform, as on a far track.
  ctx.fillStyle = '#1f4d4a';
  roundRect(ctx, 1000, 270, 280, 180, 18);
  ctx.fill();
  ctx.fillStyle = '#2e6b66';
  ctx.fillRect(1000, 270, 280, 34);
  // Lit windows.
  ctx.fillStyle = '#ffe9a8';
  for (let i = 0; i < 4; i += 1) roundRect(ctx, 1022 + i * 62, 314, 38, 44, 6), ctx.fill();
  ctx.fillStyle = '#1f4d4a';
  ctx.fillRect(1022 + 3 * 62, 314, 38, 44);
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('KA SENJA 07', 1140, 392);
  // Headlamp on the nose.
  ctx.fillStyle = '#fff2b0';
  ctx.beginPath();
  ctx.arc(1270, 400, 8, 0, Math.PI * 2);
  ctx.fill();
  if (state.ended && state.ending === 'good') {
    ctx.fillStyle = '#ffe9a8';
    ctx.font = 'bold 14px Georgia, serif';
    ctx.fillText('parcel aboard ✓', 1140, 292);
  }
}

function paintPlatform(ctx, state) {
  ctx.fillStyle = '#b8a88a';
  ctx.fillRect(0, 430, W, 130);
  ctx.fillStyle = '#9a8a6e';
  ctx.fillRect(0, 430, W, 8);
  ctx.fillStyle = '#e8d9b0';
  ctx.fillRect(0, 556, W, 4);
  // Yellow safety line.
  ctx.fillStyle = '#e8c33a';
  ctx.fillRect(0, 540, W, 6);
  if (state.flags.lampLit) {
    const g = ctx.createRadialGradient(550, 430, 20, 550, 430, 260);
    g.addColorStop(0, 'rgba(255, 214, 130, 0.35)');
    g.addColorStop(1, 'rgba(255, 214, 130, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(290, 170, 520, 390);
  }
}

/** Bench with the sleeping cat; the key glints once the cat moves. */
export function paintBenchAndCat(ctx, state) {
  // Bench.
  ctx.fillStyle = '#6b4a2e';
  ctx.fillRect(210, 470, 190, 14);
  ctx.fillRect(210, 500, 190, 10);
  ctx.fillRect(220, 514, 12, 46);
  ctx.fillRect(378, 514, 12, 46);
  ctx.fillRect(210, 440, 190, 12);
  ctx.strokeStyle = '#4a3018';
  ctx.lineWidth = 3;
  ctx.strokeRect(210, 470, 190, 14);
  // Cat.
  if (!state.flags.catFed) {
    ctx.fillStyle = '#d98a3a';
    ctx.beginPath();
    ctx.ellipse(318, 448, 42, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(356, 436, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(346, 424); ctx.lineTo(350, 410); ctx.lineTo(356, 423);
    ctx.moveTo(360, 423); ctx.lineTo(366, 410); ctx.lineTo(368, 424);
    ctx.fill();
    ctx.fillStyle = '#8a5a20';
    ctx.fillRect(288, 440, 8, 16);
    ctx.fillRect(306, 440, 8, 16);
    ctx.fillStyle = '#222';
    ctx.beginPath();
    ctx.arc(360, 434, 2, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Cat moved aside, washing its paws.
    ctx.fillStyle = '#d98a3a';
    ctx.beginPath();
    ctx.ellipse(390, 452, 30, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(412, 440, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(404, 432); ctx.lineTo(407, 420); ctx.lineTo(411, 431);
    ctx.fill();
  }
  // Brass key glint on the cushion.
  if (state.flags.catFed && !state.flags.keyTaken) {
    ctx.fillStyle = '#ffd94a';
    ctx.beginPath();
    ctx.arc(290, 462, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 217, 74, 0.5)';
    ctx.beginPath();
    ctx.arc(290, 462, 11, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Lost-and-found cupboard, locked until the brass key turns. */
export function paintCupboard(ctx, state) {
  ctx.fillStyle = '#7a4a28';
  ctx.fillRect(620, 300, 130, 180);
  ctx.fillStyle = '#8f5a32';
  ctx.fillRect(630, 310, 110, 160);
  ctx.strokeStyle = '#4a2c14';
  ctx.lineWidth = 4;
  ctx.strokeRect(620, 300, 130, 180);
  ctx.beginPath();
  ctx.moveTo(685, 310); ctx.lineTo(685, 470);
  ctx.stroke();
  // Brass plate + keyhole, both wearing the maker's star crest.
  ctx.fillStyle = '#c9a227';
  ctx.fillRect(668, 340, 34, 16);
  ctx.fillStyle = '#7a5a10';
  ctx.font = 'bold 11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('★', 685, 352);
  ctx.fillStyle = '#2a1a08';
  ctx.beginPath();
  ctx.arc(685, 400, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(683, 400, 4, 10);
  // When Rani holds the brass key, the keyhole answers with a gold ring.
  if (hasItem(state, 'brassKey') && !state.flags.cupboardOpen) {
    const t = Date.now() / 400;
    const pulse = 0.5 + 0.5 * Math.sin(t);
    ctx.strokeStyle = `rgba(255, 217, 74, ${0.5 + pulse * 0.5})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(685, 400, 14 + pulse * 4, 0, Math.PI * 2);
    ctx.stroke();
  }
  if (state.flags.cupboardOpen) {
    ctx.fillStyle = '#2a1a08';
    ctx.fillRect(630, 310, 110, 160);
    ctx.fillStyle = '#c9a06a';
    ctx.fillRect(640, 330, 40, 34);
    ctx.fillStyle = '#8a5a20';
    ctx.font = '10px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('1 shoe', 660, 380);
    ctx.fillText('umbrellas', 700, 420);
  }
  ctx.fillStyle = '#2e2a4a';
  ctx.font = 'bold 12px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('LOST & FOUND', 685, 292);
}

/** Notice board with timetables and Darno's chalk note. */
export function paintNoticeBoard(ctx, state) {
  ctx.fillStyle = '#6b4a2e';
  ctx.fillRect(790, 300, 120, 130);
  ctx.fillStyle = '#e8dcc0';
  ctx.fillRect(798, 308, 104, 114);
  ctx.fillStyle = '#2e2a4a';
  ctx.font = 'bold 11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('TIMETABLE', 850, 326);
  ctx.fillStyle = '#5a4a3a';
  ctx.font = '10px Georgia, serif';
  ctx.fillText('KA Senja 07 — 19:07', 850, 344);
  ctx.fillText('KA Pagi — 06:15', 850, 360);
  ctx.fillText('LOST DOG: "Kopi"', 850, 382);
  ctx.fillText('LAMP OUT — use', 850, 402);
  ctx.fillText('matches. -D.', 850, 414);
  // Chalk code revealed by the lantern, on the wall left of the board.
  if (state.flags.codeSeen) {
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 22px Georgia, serif';
    ctx.fillText('B', 770, 340);
  }
}

/** Rani's ticket booth, window glowing warm — far left of the platform. */
export function paintBooth(ctx, state) {
  ctx.fillStyle = '#3a5a7a';
  ctx.fillRect(40, 300, 150, 180);
  ctx.fillStyle = '#ffca6a';
  ctx.fillRect(55, 320, 120, 60);
  ctx.strokeStyle = '#2a4258';
  ctx.lineWidth = 4;
  ctx.strokeRect(55, 320, 120, 60);
  ctx.beginPath();
  ctx.moveTo(115, 320); ctx.lineTo(115, 380);
  ctx.stroke();
  ctx.fillStyle = '#e8d9b0';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('TICKETS', 115, 410);
  ctx.fillStyle = '#2e2a4a';
  ctx.font = '11px Georgia, serif';
  ctx.fillText('RANI — keeper', 115, 428);
  ctx.fillStyle = '#5a3a28';
  ctx.fillRect(80, 440, 70, 40);
}

/** The platform lantern: kerosene tank, trimmed wick, cold until lit. */
export function paintLampPost(ctx, state) {
  ctx.fillStyle = '#2a2a30';
  ctx.fillRect(546, 210, 8, 220);
  ctx.fillStyle = '#2a2a30';
  ctx.beginPath();
  ctx.moveTo(530, 210); ctx.lineTo(570, 210); ctx.lineTo(562, 186); ctx.lineTo(538, 186);
  ctx.closePath();
  ctx.fill();
  // Kerosene reservoir + wick under the lamp head.
  ctx.fillStyle = '#4a3a28';
  ctx.fillRect(540, 210, 20, 14);
  ctx.fillStyle = '#c9a227';
  ctx.fillRect(540, 210, 20, 3);
  ctx.fillStyle = '#d8c9a0';
  ctx.fillRect(548, 206, 4, 6);
  if (state.flags.lampLit) {
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.arc(550, 198, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 233, 168, 0.35)';
    ctx.beginPath();
    ctx.arc(550, 198, 26, 0, Math.PI * 2);
    ctx.fill();
    // Chalk on the wall the lantern light reveals: BAGASI B.
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('BAGASI', 578, 330);
    ctx.font = 'bold 24px Georgia, serif';
    ctx.fillText('B', 578, 356);
  } else {
    ctx.fillStyle = '#555';
    ctx.beginPath();
    ctx.arc(550, 198, 9, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Station clock above the platform. */
export function paintClock(ctx, state) {
  ctx.fillStyle = '#f4ead0';
  ctx.beginPath();
  ctx.arc(465, 215, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2e2a4a';
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.fillStyle = '#2e2a4a';
  ctx.font = 'bold 11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('12', 465, 196);
  ctx.fillText('6', 465, 240);
  ctx.fillText('3', 492, 218);
  ctx.fillText('9', 438, 218);
  // Hands: nearly 19:07 — the train's time.
  const a = ((7 / 60) * Math.PI * 2) - Math.PI / 2;
  ctx.beginPath();
  ctx.moveTo(465, 215);
  ctx.lineTo(465 + Math.cos(a) * 24, 215 + Math.sin(a) * 24);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(465, 215);
  ctx.lineTo(465 + Math.cos(-Math.PI / 2 + 0.5) * 16, 215 + Math.sin(-Math.PI / 2 + 0.5) * 16);
  ctx.stroke();
}

/** Rani, the player character: red jacket, dark bun, reads by silhouette.
 * She stands by the train door, where the story ends. */
export function paintRani(ctx, state) {
  const x = 1180;
  const y = 560; // feet on the platform
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.ellipse(x, y, 34, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  // Dress / jacket.
  ctx.fillStyle = '#b8322e';
  ctx.beginPath();
  ctx.moveTo(x - 16, y);
  ctx.lineTo(x - 12, y - 62);
  ctx.quadraticCurveTo(x, y - 72, x + 12, y - 62);
  ctx.lineTo(x + 16, y);
  ctx.closePath();
  ctx.fill();
  // Arms.
  ctx.strokeStyle = '#b8322e';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(x - 10, y - 58); ctx.lineTo(x - 22, y - 30);
  ctx.moveTo(x + 10, y - 58); ctx.lineTo(x + 22, y - 30);
  ctx.stroke();
  // Head + bun.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(x, y - 78, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1c1410';
  ctx.beginPath();
  ctx.arc(x, y - 82, 13, Math.PI, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x, y - 94, 6, 0, Math.PI * 2);
  ctx.fill();
  // Scarf flutter.
  ctx.fillStyle = '#e8c33a';
  ctx.fillRect(x - 14, y - 68, 28, 5);
  ctx.fillRect(x + 12, y - 66, 16, 4);
  // Name tag on a dark pill so it reads over the tracks.
  ctx.font = 'bold 12px Georgia, serif';
  const rw = ctx.measureText('RANI').width + 16;
  ctx.fillStyle = 'rgba(20, 18, 36, 0.85)';
  roundRect(ctx, x - rw / 2, y + 8, rw, 20, 6);
  ctx.fill();
  ctx.fillStyle = '#ffd94a';
  ctx.textAlign = 'center';
  ctx.fillText('RANI', x, y + 22);
}

/** Pak Darno, conductor: navy uniform, cap, white moustache. */
export function paintDarno(ctx, state) {
  const x = 1105;
  const y = 500;
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.ellipse(x, y, 30, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // Uniform.
  ctx.fillStyle = '#22355e';
  ctx.beginPath();
  ctx.moveTo(x - 15, y);
  ctx.lineTo(x - 11, y - 58);
  ctx.quadraticCurveTo(x, y - 66, x + 11, y - 58);
  ctx.lineTo(x + 15, y);
  ctx.closePath();
  ctx.fill();
  // Gold buttons + pocket watch chain.
  ctx.fillStyle = '#e8c33a';
  ctx.beginPath();
  ctx.arc(x, y - 44, 2.5, 0, Math.PI * 2);
  ctx.arc(x, y - 32, 2.5, 0, Math.PI * 2);
  ctx.arc(x, y - 20, 2.5, 0, Math.PI * 2);
  ctx.fill();
  // Head, moustache, cap.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(x, y - 72, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#eee';
  ctx.fillRect(x - 9, y - 68, 18, 4);
  ctx.fillStyle = '#22355e';
  ctx.beginPath();
  ctx.arc(x, y - 78, 12, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(x - 14, y - 80, 28, 4);
  ctx.fillStyle = '#e8c33a';
  ctx.fillRect(x - 3, y - 80, 6, 4);
  ctx.font = 'bold 12px Georgia, serif';
  const dw = ctx.measureText('PAK DARNO').width + 16;
  ctx.fillStyle = 'rgba(20, 18, 36, 0.85)';
  roundRect(ctx, x - dw / 2, y + 6, dw, 20, 6);
  ctx.fill();
  ctx.fillStyle = '#ffd94a';
  ctx.textAlign = 'center';
  ctx.fillText('PAK DARNO', x, y + 20);
}

/** Hotspot markers: only the hovered target glows — the rest show a small
 * quiet dot, so the scene keeps its focal point instead of reading as UI. */
export function paintHotspotGlows(ctx, state, hover) {
  if (state.ended) return;
  const active = ['bench', 'cat', 'cupboard', 'noticeBoard', 'booth', 'lampPost', 'darno', 'train', 'clock'];
  for (const id of active) {
    const h = HOTSPOTS[id];
    const cx = h.rect[0] + h.rect[2] / 2;
    const cy = h.rect[1] - 8;
    const isHover = hover && hover.hotspot === id;
    if (isHover) {
      const t = Date.now() / 500;
      const pulse = 0.5 + 0.5 * Math.sin(t);
      ctx.fillStyle = `rgba(255, 217, 74, ${0.7 + pulse * 0.3})`;
      ctx.beginPath();
      ctx.arc(cx, cy, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.stroke();
      const label = h.label + (state.selectedItem ? ` — use ${itemName(state.selectedItem)}` : '');
      ctx.font = 'bold 14px Georgia, serif';
      const w = ctx.measureText(label).width + 20;
      ctx.fillStyle = 'rgba(30, 26, 46, 0.92)';
      roundRect(ctx, cx - w / 2, h.rect[1] - 40, w, 26, 6);
      ctx.fill();
      ctx.fillStyle = '#ffd94a';
      ctx.textAlign = 'center';
      ctx.fillText(label, cx, h.rect[1] - 22);
    } else {
      ctx.fillStyle = 'rgba(255, 217, 74, 0.4)';
      ctx.beginPath();
      ctx.arc(cx, cy, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

/** Top-left departure board with the live countdown. */
export function paintDepartureBoard(ctx, state) {
  ctx.fillStyle = 'rgba(20, 18, 36, 0.9)';
  roundRect(ctx, 16, 14, 300, 64, 8);
  ctx.fill();
  ctx.fillStyle = '#ffd94a';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('KA SENJA 07  →  DEPARTS IN', 30, 38);
  ctx.fillStyle = state.secondsLeft <= 180 ? '#ff6a5a' : '#fff';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText(clockText(state), 30, 66);
  ctx.fillStyle = '#e8d9b0';
  ctx.font = '12px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(state.flags.delivered ? 'PARCEL ABOARD ✓' : 'parcel not aboard yet', 302, 66);
}

/** Objective journal, top-right. */
export function paintJournal(ctx, state) {
  ctx.fillStyle = 'rgba(20, 18, 36, 0.85)';
  roundRect(ctx, 940, 14, 324, 58, 8);
  ctx.fill();
  ctx.fillStyle = '#ffd94a';
  ctx.font = 'bold 12px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('CATATAN RANI — OBJECTIVE', 954, 34);
  ctx.fillStyle = '#fff';
  ctx.font = '13px Georgia, serif';
  wrapText(ctx, currentObjective(state), 954, 52, 296, 15);
}

/** Inventory strip along the bottom: two objects at start, more as found. */
export function paintInventoryStrip(ctx, state, hover) {
  ctx.fillStyle = 'rgba(20, 18, 36, 0.92)';
  ctx.fillRect(0, 640, W, 80);
  ctx.fillStyle = '#ffd94a';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('INVENTORY', 20, 664);
  ctx.fillStyle = '#e8d9b0';
  ctx.font = '12px Georgia, serif';
  ctx.fillText('click an item, then click the world to use it', 20, 700);
  state.inventory.forEach((id, i) => {
    const x = 300 + i * 92;
    const y = 648;
    const isSel = state.selectedItem === id;
    const isHover = hover && hover.slot === i;
    ctx.fillStyle = isSel ? '#ffd94a' : isHover ? '#3a3550' : '#2a2540';
    roundRect(ctx, x, y, 80, 64, 8);
    ctx.fill();
    ctx.strokeStyle = isSel ? '#fff' : '#5a5470';
    ctx.lineWidth = isSel ? 3 : 1;
    ctx.stroke();
    paintItemIcon(ctx, id, x + 40, y + 26);
    ctx.fillStyle = isSel ? '#2e2a4a' : '#fff';
    ctx.font = 'bold 11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(itemName(id), x + 40, y + 56);
  });
  // Hint button.
  ctx.fillStyle = '#3a3550';
  roundRect(ctx, 1120, 656, 140, 48, 8);
  ctx.fill();
  ctx.strokeStyle = '#ffd94a';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = '#ffd94a';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('ASK DARNO 💡', 1190, 685);
}

/** Small painted icon per inventory item. */
export function paintItemIcon(ctx, id, cx, cy) {
  switch (id) {
    case 'lunchbox':
      ctx.fillStyle = '#b8322e';
      roundRect(ctx, cx - 18, cy - 10, 36, 22, 4);
      ctx.fill();
      ctx.fillStyle = '#e8c33a';
      ctx.fillRect(cx - 18, cy - 12, 36, 5);
      break;
    case 'fish':
      ctx.fillStyle = '#e8a33a';
      ctx.beginPath();
      ctx.ellipse(cx, cy, 18, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(cx + 16, cy); ctx.lineTo(cx + 26, cy - 8); ctx.lineTo(cx + 26, cy + 8);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#222';
      ctx.beginPath();
      ctx.arc(cx - 10, cy - 2, 2, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'punch':
      // A brass parcel stamp: handle, neck, base block.
      ctx.fillStyle = '#8a5a20';
      ctx.beginPath();
      ctx.arc(cx, cy - 14, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#c9a227';
      ctx.fillRect(cx - 3, cy - 10, 6, 14);
      ctx.fillStyle = '#2e2a4a';
      roundRect(ctx, cx - 13, cy + 4, 26, 10, 2);
      ctx.fill();
      ctx.fillStyle = '#b8322e';
      ctx.font = 'bold 8px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('SENJA', cx, cy + 12);
      break;
    case 'brassKey':
      ctx.strokeStyle = '#ffd94a';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(cx - 8, cy, 7, 0, Math.PI * 2);
      ctx.moveTo(cx - 1, cy); ctx.lineTo(cx + 16, cy);
      ctx.moveTo(cx + 10, cy); ctx.lineTo(cx + 10, cy + 7);
      ctx.moveTo(cx + 16, cy); ctx.lineTo(cx + 16, cy + 7);
      ctx.stroke();
      ctx.fillStyle = '#7a5a10';
      ctx.font = 'bold 8px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('★', cx - 8, cy + 3);
      break;
    case 'parcel':
    case 'stampedParcel':
      ctx.fillStyle = '#c9a06a';
      ctx.fillRect(cx - 16, cy - 12, 32, 24);
      ctx.strokeStyle = '#8a5a20';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy - 12); ctx.lineTo(cx, cy + 12);
      ctx.moveTo(cx - 16, cy); ctx.lineTo(cx + 16, cy);
      ctx.stroke();
      if (id === 'stampedParcel') {
        ctx.fillStyle = '#b8322e';
        ctx.font = 'bold 9px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText('SENJA', cx, cy + 3);
      }
      break;
    case 'matches':
      ctx.fillStyle = '#b8322e';
      ctx.fillRect(cx - 14, cy - 8, 28, 16);
      ctx.fillStyle = '#e8c33a';
      ctx.fillRect(cx - 14, cy - 8, 28, 4);
      ctx.strokeStyle = '#e8d9b0';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx - 6, cy + 12); ctx.lineTo(cx - 6, cy + 18);
      ctx.moveTo(cx + 6, cy + 12); ctx.lineTo(cx + 6, cy + 18);
      ctx.stroke();
      break;
    case 'lamp':
      ctx.fillStyle = '#ffd94a';
      ctx.beginPath();
      ctx.arc(cx, cy, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 217, 74, 0.4)';
      ctx.beginPath();
      ctx.arc(cx, cy, 16, 0, Math.PI * 2);
      ctx.fill();
      break;
    default:
      ctx.fillStyle = '#888';
      ctx.fillRect(cx - 10, cy - 10, 20, 20);
  }
}

/** One-line narration above the inventory strip. */
export function paintNarration(ctx, state) {
  if (!state.message) return;
  ctx.font = 'italic 15px Georgia, serif';
  const w = ctx.measureText(state.message).width + 24;
  ctx.fillStyle = 'rgba(20, 18, 36, 0.85)';
  roundRect(ctx, (W - w) / 2, 596, w, 30, 8);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.fillText(state.message, W / 2, 616);
}

/** Dialogue box at the bottom when someone is speaking. */
export function paintDialogueBox(ctx, state) {
  if (!state.dialogue) return;
  const d = state.dialogue;
  ctx.fillStyle = 'rgba(20, 18, 36, 0.94)';
  roundRect(ctx, 180, 470, 860, 130, 10);
  ctx.fill();
  ctx.strokeStyle = '#ffd94a';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#ffd94a';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(d.speaker.toUpperCase(), 205, 500);
  ctx.fillStyle = '#fff';
  ctx.font = '16px Georgia, serif';
  wrapText(ctx, d.lines[d.index], 205, 526, 810, 22);
  ctx.fillStyle = '#e8d9b0';
  ctx.font = '12px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(`click to continue  (${d.index + 1}/${d.lines.length})`, 1015, 586);
}

/** Ending overlay: good (stars) or late. */
export function paintEndingOverlay(ctx, state) {
  ctx.fillStyle = 'rgba(16, 12, 32, 0.72)';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#ffd94a';
  ctx.font = 'bold 44px Georgia, serif';
  ctx.textAlign = 'center';
  if (state.ending === 'good') {
    ctx.fillText('THE PARCEL IS ABOARD!', W / 2, 280);
    ctx.fillStyle = '#fff';
    ctx.font = '20px Georgia, serif';
    ctx.fillText(`Bu Lastri gets her medicine tonight — with ${Math.ceil(state.secondsLeft / 60)} minutes to spare.`, W / 2, 330);
    ctx.font = 'bold 40px Georgia, serif';
    ctx.fillStyle = '#ffd94a';
    ctx.fillText('★'.repeat(state.stars) + '☆'.repeat(3 - state.stars), W / 2, 400);
    ctx.fillStyle = '#e8d9b0';
    ctx.font = '15px Georgia, serif';
    ctx.fillText(`Hints used: ${state.hintsUsed}   ·   Click RESTART to play again`, W / 2, 450);
    ctx.fillStyle = '#fff';
    ctx.font = 'italic 15px Georgia, serif';
    ctx.fillText('Bu Lastri’s granddaughter will meet the train at dawn — parcel, shawl and note, all aboard.', W / 2, 478);
  } else {
    ctx.fillStyle = '#ff6a5a';
    ctx.fillText('THE TRAIN HAS LEFT…', W / 2, 280);
    ctx.fillStyle = '#fff';
    ctx.font = '20px Georgia, serif';
    ctx.fillText('KA Senja 07 pulled away without the parcel. Bu Lastri waits one more night.', W / 2, 330);
    ctx.fillStyle = '#e8d9b0';
    ctx.font = '15px Georgia, serif';
    ctx.fillText('Click RESTART to try again — the cat still wants that fish.', W / 2, 400);
  }
  ctx.fillStyle = '#ffd94a';
  roundRect(ctx, W / 2 - 90, 500, 180, 52, 10);
  ctx.fill();
  ctx.fillStyle = '#2e2a4a';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('↻  RESTART', W / 2, 534);
}

// ---- helpers ----
export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let yy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, yy);
      line = word;
      yy += lineHeight;
    } else line = test;
  }
  ctx.fillText(line, x, yy);
}

function mixColor(a, b, t) {
  const c = a.map((v, i) => Math.round(v + (b[i] - v) * t));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}
