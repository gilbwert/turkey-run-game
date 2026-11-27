'use strict';

// All drawing for Pardon Me!: autumn scenery that changes with the stage,
// Wattle the turkey, Farmer Buck, the obstacles and the corn. Everything is
// canvas paths in a flat autumn palette — no image files at all.

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawSkyAndHills(ctx, world) {
  const stage = world.stage;
  const gradient = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  gradient.addColorStop(0, stage.sky);
  gradient.addColorStop(1, '#f9e2ae');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, VIEW_WIDTH, GROUND_Y);

  // A low sun that sinks as the run goes on.
  const sunX = 1060 - world.distance * 0.12;
  const sunY = 120 + world.distance * 0.05;
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.arc(Math.max(880, sunX), Math.min(215, sunY), 52, 0, Math.PI * 2);
  ctx.fill();

  // Two parallax hill layers, offset by the scroll.
  drawHillLayer(ctx, world.scroll * 0.18, stage.far, 330, 120);
  drawHillLayer(ctx, world.scroll * 0.42, stage.hill, 430, 90);
}

function drawHillLayer(ctx, offset, color, baseY, amplitude) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  const phase = offset % 640;
  for (let x = -640; x <= VIEW_WIDTH + 640; x += 160) {
    const peak = baseY - Math.abs(Math.sin((x + phase) * 0.011)) * amplitude;
    ctx.lineTo(x - phase + 640, peak);
  }
  ctx.lineTo(VIEW_WIDTH, GROUND_Y);
  ctx.closePath();
  ctx.fill();
}

function drawStageSet(ctx, world) {
  // Stage landmarks scroll past at full speed: fences and a barn early,
  // the farmhouse kitchen later, pines near the forest gate.
  const stage = world.stageIndex;
  const spacing = 460;
  const first = Math.floor(world.scroll / spacing);
  for (let i = first; i < first + 5; i++) {
    const x = i * spacing - world.scroll + (i % 3) * 90;
    if (x < -260 || x > VIEW_WIDTH + 260) continue;
    if (stage === 0) drawBarnSilhouette(ctx, x, i);
    else if (stage === 1) drawFarmShed(ctx, x, i);
    else if (stage === 2) drawKitchenHouse(ctx, x, i);
    else drawPineTree(ctx, x, i);
  }
  drawForestGate(ctx, world);
}

function drawBarnSilhouette(ctx, x, i) {
  if (i % 2 !== 0) { drawFenceRun(ctx, x); return; }
  ctx.fillStyle = '#a03d2a';
  ctx.fillRect(x, GROUND_Y - 150, 150, 150);
  ctx.fillStyle = '#7e2f20';
  ctx.beginPath();
  ctx.moveTo(x - 12, GROUND_Y - 150);
  ctx.lineTo(x + 75, GROUND_Y - 205);
  ctx.lineTo(x + 162, GROUND_Y - 150);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f3e2c7';
  ctx.fillRect(x + 58, GROUND_Y - 92, 34, 92);
}

function drawFarmShed(ctx, x, i) {
  if (i % 3 === 0) { drawFenceRun(ctx, x); return; }
  ctx.fillStyle = '#8a5a33';
  ctx.fillRect(x, GROUND_Y - 104, 120, 104);
  ctx.fillStyle = '#6d4525';
  ctx.beginPath();
  ctx.moveTo(x - 10, GROUND_Y - 104);
  ctx.lineTo(x + 60, GROUND_Y - 142);
  ctx.lineTo(x + 130, GROUND_Y - 104);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#59391d';
  for (let p = 0; p < 3; p++) ctx.fillRect(x + 12 + p * 38, GROUND_Y - 96, 5, 96);
}

function drawKitchenHouse(ctx, x, i) {
  if (i % 2 === 0) { drawFenceRun(ctx, x); return; }
  ctx.fillStyle = '#e8dcc4';
  ctx.fillRect(x, GROUND_Y - 176, 168, 176);
  ctx.fillStyle = '#5d4a38';
  ctx.beginPath();
  ctx.moveTo(x - 12, GROUND_Y - 176);
  ctx.lineTo(x + 84, GROUND_Y - 232);
  ctx.lineTo(x + 180, GROUND_Y - 176);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7a6a55';
  ctx.fillRect(x + 118, GROUND_Y - 246, 22, 52);
  // A warm window with a pie cooling on the sill — the danger is near.
  ctx.fillStyle = '#ffca6a';
  ctx.fillRect(x + 30, GROUND_Y - 128, 46, 40);
  ctx.strokeStyle = '#5d4a38';
  ctx.lineWidth = 4;
  ctx.strokeRect(x + 30, GROUND_Y - 128, 46, 40);
  ctx.fillStyle = '#c96f2e';
  ctx.beginPath();
  ctx.ellipse(x + 53, GROUND_Y - 92, 17, 6, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawPineTree(ctx, x, i) {
  const h = 130 + (i % 3) * 34;
  ctx.fillStyle = '#6d4525';
  ctx.fillRect(x + 12, GROUND_Y - 30, 12, 30);
  ctx.fillStyle = '#3f6b35';
  for (let tier = 0; tier < 3; tier++) {
    const w = 96 - tier * 24;
    const y = GROUND_Y - 24 - tier * (h / 3.4);
    ctx.beginPath();
    ctx.moveTo(x + 18 - w / 2, y);
    ctx.lineTo(x + 18 + w / 2, y);
    ctx.lineTo(x + 18, y - h / 2.6);
    ctx.closePath();
    ctx.fill();
  }
}

function drawFenceRun(ctx, x) {
  ctx.fillStyle = '#9c6b3d';
  for (let p = 0; p < 3; p++) ctx.fillRect(x + p * 62, GROUND_Y - 56, 9, 56);
  ctx.fillRect(x - 4, GROUND_Y - 50, 190, 8);
  ctx.fillRect(x - 4, GROUND_Y - 26, 190, 8);
}

function drawForestGate(ctx, world) {
  // The gate stands at the escape distance; its screen position is the
  // turkey's position plus the ground still left to cover.
  const remainingPx = (ESCAPE_DISTANCE - world.distance) / METERS_PER_PIXEL;
  const x = TURKEY_X + remainingPx - 68;
  if (x > VIEW_WIDTH + 220) return;
  ctx.fillStyle = '#3f6b35';
  ctx.fillRect(x, GROUND_Y - 240, 16, 240);
  ctx.fillRect(x + 120, GROUND_Y - 240, 16, 240);
  ctx.fillStyle = '#2f5527';
  ctx.beginPath();
  ctx.moveTo(x - 22, GROUND_Y - 240);
  ctx.lineTo(x + 158, GROUND_Y - 240);
  ctx.lineTo(x + 68, GROUND_Y - 292);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fff7dd';
  ctx.font = '700 25px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('FREEDOM', x + 68, GROUND_Y - 246);
}

function drawGround(ctx, world) {
  ctx.fillStyle = '#b5814a';
  ctx.fillRect(0, GROUND_Y, VIEW_WIDTH, VIEW_HEIGHT - GROUND_Y);
  ctx.fillStyle = '#8a5a2e';
  ctx.fillRect(0, GROUND_Y, VIEW_WIDTH, 10);
  // Scrolling dirt dashes and fallen leaves.
  const dashOffset = world.scroll % 90;
  ctx.fillStyle = '#96683a';
  for (let x = -90; x < VIEW_WIDTH + 90; x += 90) {
    ctx.fillRect(x - dashOffset + 20, GROUND_Y + 44, 42, 7);
  }
  const leafColors = ['#d2691e', '#e0a458', '#b5482e', '#caa53d'];
  for (let i = 0; i < 14; i++) {
    const lx = ((i * 173 - world.scroll * 1) % (VIEW_WIDTH + 60) + VIEW_WIDTH + 60) % (VIEW_WIDTH + 60) - 30;
    const ly = GROUND_Y + 18 + (i * 37) % 78;
    ctx.fillStyle = leafColors[i % leafColors.length];
    ctx.beginPath();
    ctx.ellipse(lx, ly, 9, 4, i, 0, Math.PI * 2);
    ctx.fill();
  }
  if (world.distance > 4) drawStartBanner(ctx, world);
}

function drawStartBanner(ctx, world) {
  const x = 340 - world.scroll;
  if (x < -200) return;
  ctx.fillStyle = '#7a4a21';
  ctx.fillRect(x, GROUND_Y - 120, 8, 120);
  ctx.fillRect(x + 130, GROUND_Y - 120, 8, 120);
  ctx.fillStyle = '#f6e3bb';
  ctx.fillRect(x - 8, GROUND_Y - 128, 154, 34);
  ctx.fillStyle = '#7a4a21';
  ctx.font = '700 19px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('TURKEY COOP', x + 69, GROUND_Y - 105);
}

function drawTurkey(ctx, turkey, time) {
  const blink = turkey.invulnerableLeft > 0 && Math.floor(time * 14) % 2 === 0;
  ctx.save();
  ctx.globalAlpha = blink ? 0.35 : 1;
  const box = turkey.hitBox();
  const cx = turkey.x;
  const feetY = turkey.y;
  const crouch = turkey.ducking && turkey.onGround;
  const bodyY = feetY - (crouch ? 26 : 40);
  const legSwing = turkey.onGround ? Math.sin(turkey.runPhase) * 12 : 6;

  // Legs.
  ctx.strokeStyle = '#e09112';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - 6, bodyY + 16);
  ctx.lineTo(cx - 6 + legSwing, feetY);
  ctx.moveTo(cx + 12, bodyY + 16);
  ctx.lineTo(cx + 12 - legSwing, feetY);
  ctx.stroke();

  // Tail fan.
  const fanColors = ['#8a4b23', '#a85f2a', '#c47b3a', '#a85f2a', '#8a4b23'];
  for (let i = 0; i < 5; i++) {
    const angle = -0.5 + i * 0.26 + (turkey.onGround ? 0 : -0.3);
    ctx.save();
    ctx.translate(cx - 30, bodyY - 4);
    ctx.rotate(angle - Math.PI / 2.4);
    ctx.fillStyle = fanColors[i];
    ctx.beginPath();
    ctx.ellipse(0, -26, 11, 30, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8c07a';
    ctx.beginPath();
    ctx.ellipse(0, -44, 6, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Body.
  const bodyGradient = ctx.createLinearGradient(cx - 36, bodyY - 30, cx + 36, bodyY + 24);
  bodyGradient.addColorStop(0, '#9c5a28');
  bodyGradient.addColorStop(1, '#74401b');
  ctx.fillStyle = bodyGradient;
  ctx.beginPath();
  ctx.ellipse(cx, bodyY, crouch ? 42 : 38, crouch ? 22 : 28, 0, 0, Math.PI * 2);
  ctx.fill();

  // Wing (flaps on the double hop).
  const wingLift = !turkey.onGround && turkey.hopsUsed === 2 ? -16 : 0;
  ctx.fillStyle = '#b06f33';
  ctx.beginPath();
  ctx.ellipse(cx - 2, bodyY + 2 + wingLift, 22, 12, wingLift * 0.02, 0, Math.PI * 2);
  ctx.fill();

  // Neck and head.
  const headX = cx + (crouch ? 40 : 34);
  const headY = bodyY - (crouch ? 8 : 26);
  ctx.strokeStyle = '#7a7f8c';
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(cx + 22, bodyY - 8);
  ctx.lineTo(headX, headY + 6);
  ctx.stroke();
  ctx.fillStyle = '#8f96a3';
  ctx.beginPath();
  ctx.arc(headX, headY, 14, 0, Math.PI * 2);
  ctx.fill();
  // Beak.
  ctx.fillStyle = '#f2a81c';
  ctx.beginPath();
  ctx.moveTo(headX + 11, headY - 3);
  ctx.lineTo(headX + 27, headY + 2);
  ctx.lineTo(headX + 11, headY + 7);
  ctx.closePath();
  ctx.fill();
  // Wattle.
  ctx.fillStyle = '#d23b2e';
  ctx.beginPath();
  ctx.ellipse(headX + 8, headY + 12, 5, 9, 0.3, 0, Math.PI * 2);
  ctx.fill();
  // Eye (blinks).
  ctx.fillStyle = '#1d1a16';
  ctx.beginPath();
  if (turkey.blinkLeft < 0) ctx.ellipse(headX + 4, headY - 4, 3.4, 0.8, 0, 0, Math.PI * 2);
  else ctx.arc(headX + 4, headY - 4, 3.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
  return box;
}

function drawFarmer(ctx, farmer, time) {
  const x = farmer.x;
  if (x < -120) return;
  const feetY = GROUND_Y;
  const bob = Math.abs(Math.sin(farmer.runPhase)) * 6;
  const hipY = feetY - 74 - bob;
  const legSwing = Math.sin(farmer.runPhase) * 20;

  ctx.save();
  // Legs in overalls.
  ctx.strokeStyle = '#33549e';
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, hipY);
  ctx.lineTo(x - 6 + legSwing, feetY);
  ctx.moveTo(x, hipY);
  ctx.lineTo(x - 6 - legSwing, feetY);
  ctx.stroke();
  // Boots.
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(x - 14 + legSwing, feetY - 8, 18, 8);
  ctx.fillRect(x - 14 - legSwing, feetY - 8, 18, 8);
  // Torso: plaid shirt and overall bib.
  ctx.fillStyle = '#b5482e';
  ctx.fillRect(x - 21, hipY - 52, 42, 56);
  ctx.fillStyle = '#33549e';
  ctx.fillRect(x - 15, hipY - 30, 30, 34);
  // Arms pumping; the front arm holds the net.
  ctx.strokeStyle = '#b5482e';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(x - 14, hipY - 44);
  ctx.lineTo(x - 26, hipY - 16 + legSwing * 0.5);
  ctx.stroke();
  const lunge = farmer.lungeLeft > 0 ? 22 : 0;
  ctx.beginPath();
  ctx.moveTo(x + 14, hipY - 44);
  ctx.lineTo(x + 34 + lunge, hipY - 20);
  ctx.stroke();
  // Net: pole and hoop ahead of him.
  const netX = x + 40 + lunge;
  const netY = hipY - 26;
  ctx.strokeStyle = '#8a5a2e';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + 30 + lunge, hipY - 22);
  ctx.lineTo(netX, netY);
  ctx.stroke();
  ctx.strokeStyle = '#e8e2d2';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(netX + 16, netY, 24, 17, 0.4, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(232,226,210,0.55)';
  ctx.lineWidth = 1;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(netX + 16 - 22, netY + i * 8);
    ctx.lineTo(netX + 16 + 22, netY + i * 8);
    ctx.stroke();
  }
  // Head and straw hat.
  ctx.fillStyle = '#e8b48c';
  ctx.beginPath();
  ctx.arc(x, hipY - 68, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8c84a';
  ctx.fillRect(x - 24, hipY - 78, 48, 7);
  ctx.fillRect(x - 12, hipY - 92, 24, 15);
  // Determined face.
  ctx.fillStyle = '#1d1a16';
  ctx.fillRect(x + 6, hipY - 70, 4, 4);
  ctx.strokeStyle = '#1d1a16';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 3, hipY - 58);
  ctx.lineTo(x + 12, hipY - 58);
  ctx.stroke();
  ctx.restore();

  // A shout when he is close enough to taste gravy.
  if (farmer.gap < 190 && farmer.lungeLeft <= 0) {
    ctx.fillStyle = 'rgba(255,250,235,0.95)';
    roundRectPath(ctx, x - 8, hipY - 138, 128, 34, 9);
    ctx.fill();
    ctx.fillStyle = '#7a2d1d';
    ctx.font = '700 17px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('COME BACK HERE!', x + 56, hipY - 116);
  }
}

function drawObstacle(ctx, obstacle) {
  switch (obstacle.kind) {
    case 'fence': drawFenceObstacle(ctx, obstacle); break;
    case 'hay': drawHayBale(ctx, obstacle); break;
    case 'oven': drawOven(ctx, obstacle); break;
    case 'knifeHigh': drawKnife(ctx, obstacle, true); break;
    case 'knifeLow': drawKnife(ctx, obstacle, false); break;
    case 'mud': drawMud(ctx, obstacle); break;
  }
}

function drawFenceObstacle(ctx, obstacle) {
  ctx.fillStyle = '#8a5a2e';
  ctx.fillRect(obstacle.x, GROUND_Y - 64, 16, 64);
  ctx.fillRect(obstacle.x - 26, GROUND_Y - 56, 68, 9);
  ctx.fillRect(obstacle.x - 26, GROUND_Y - 30, 68, 9);
  ctx.fillStyle = '#a8743f';
  ctx.fillRect(obstacle.x, GROUND_Y - 64, 5, 64);
}

function drawHayBale(ctx, obstacle) {
  const cx = obstacle.x + obstacle.width / 2;
  const cy = GROUND_Y - obstacle.height / 2;
  ctx.fillStyle = '#dfa92e';
  ctx.beginPath();
  ctx.arc(cx, cy, obstacle.height / 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b9861d';
  ctx.lineWidth = 4;
  for (const r of [10, 18, 25]) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawOven(ctx, obstacle) {
  const x = obstacle.x;
  const top = GROUND_Y - obstacle.height;
  ctx.fillStyle = '#3c3f45';
  roundRectPath(ctx, x, top, obstacle.width, obstacle.height, 8);
  ctx.fill();
  ctx.fillStyle = '#23252a';
  roundRectPath(ctx, x + 12, top + 26, obstacle.width - 24, 44, 6);
  ctx.fill();
  // Fire glow behind the oven glass.
  const flicker = 0.75 + Math.sin(performance.now() * 0.02 + x) * 0.25;
  ctx.fillStyle = `rgba(255, ${Math.floor(120 * flicker)}, 30, 0.9)`;
  roundRectPath(ctx, x + 18, top + 34, obstacle.width - 36, 28, 4);
  ctx.fill();
  ctx.fillStyle = '#565b63';
  ctx.fillRect(x + 8, top + 8, obstacle.width - 16, 10);
  for (let k = 0; k < 3; k++) {
    ctx.fillStyle = '#191b1f';
    ctx.beginPath();
    ctx.arc(x + 22 + k * 26, top + 13, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#c8ccd2';
  ctx.font = '700 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('ROAST-O-MATIC', x + obstacle.width / 2, top - 6);
}

function drawKnife(ctx, obstacle, high) {
  const cx = obstacle.x;
  const cy = obstacle.y;
  ctx.save();
  ctx.translate(cx, cy);
  // Motion streaks behind the blade.
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 3;
  for (const dy of [-8, 0, 8]) {
    ctx.beginPath();
    ctx.moveTo(28, dy);
    ctx.lineTo(58, dy);
    ctx.stroke();
  }
  // Blade pointing back toward the turkey (flying left).
  ctx.fillStyle = '#d7dbe0';
  ctx.beginPath();
  ctx.moveTo(-34, 0);
  ctx.lineTo(6, -11);
  ctx.lineTo(16, 0);
  ctx.lineTo(6, 11);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8a5a2e';
  roundRectPath(ctx, 14, -5, 24, 10, 4);
  ctx.fill();
  ctx.restore();
  if (high) {
    // A faint dotted line shows the duck-under path.
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.setLineDash([4, 8]);
    ctx.beginPath();
    ctx.moveTo(cx - 40, cy + 26);
    ctx.lineTo(cx + 60, cy + 26);
    ctx.stroke();
    ctx.setLineDash([]);
  }
}

function drawMud(ctx, obstacle) {
  ctx.fillStyle = '#5e4126';
  ctx.beginPath();
  ctx.ellipse(obstacle.x + obstacle.width / 2, GROUND_Y + 4, obstacle.width / 2, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#77562f';
  ctx.beginPath();
  ctx.ellipse(obstacle.x + obstacle.width / 2 - 14, GROUND_Y + 2, obstacle.width / 3, 6, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawCorn(ctx, corn, time) {
  const bob = Math.sin(corn.bobPhase) * 5;
  const x = corn.x;
  const y = corn.y + bob;
  ctx.save();
  ctx.translate(x, y);
  if (corn.golden) {
    ctx.fillStyle = 'rgba(255,214,90,0.35)';
    ctx.beginPath();
    ctx.arc(0, 0, 26 + Math.sin(time * 6) * 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.rotate(0.5);
  ctx.fillStyle = corn.golden ? '#ffd94d' : '#f2b21c';
  ctx.beginPath();
  ctx.ellipse(0, 0, 9, 17, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = corn.golden ? '#e8a90c' : '#d18f0a';
  for (let row = -2; row <= 2; row++) {
    for (let col = -1; col <= 1; col++) {
      ctx.beginPath();
      ctx.arc(col * 5, row * 6, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.fillStyle = '#4e7d32';
  ctx.beginPath();
  ctx.ellipse(-6, 12, 5, 10, 0.6, 0, Math.PI * 2);
  ctx.ellipse(6, 12, 5, 10, -0.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// Feather and sparkle particles, pooled by the main loop.
function createParticles() {
  return {
    list: [],
    burstFeathers(x, y) {
      for (let i = 0; i < 12; i++) {
        this.list.push({
          kind: 'feather', x, y,
          vx: randomBetween(Math.random, -160, 160),
          vy: randomBetween(Math.random, -260, -40),
          life: randomBetween(Math.random, 0.6, 1.1),
          age: 0, spin: randomBetween(Math.random, -6, 6),
        });
      }
    },
    burstSparkle(x, y) {
      for (let i = 0; i < 8; i++) {
        this.list.push({
          kind: 'sparkle', x, y,
          vx: randomBetween(Math.random, -70, 70),
          vy: randomBetween(Math.random, -120, 10),
          life: 0.5, age: 0, spin: 0,
        });
      }
    },
    dust(x, y) {
      this.list.push({
        kind: 'dust', x, y,
        vx: randomBetween(Math.random, -60, -20),
        vy: randomBetween(Math.random, -30, -6),
        life: 0.45, age: 0, spin: 0,
      });
    },
    update(dt) {
      for (const p of this.list) {
        p.age += dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.kind === 'feather') { p.vy += 300 * dt; p.vx *= 0.98; }
      }
      this.list = this.list.filter((p) => p.age < p.life);
    },
    draw(ctx) {
      for (const p of this.list) {
        const fade = 1 - p.age / p.life;
        ctx.save();
        ctx.globalAlpha = fade;
        ctx.translate(p.x, p.y);
        if (p.kind === 'feather') {
          ctx.rotate(p.age * p.spin);
          ctx.fillStyle = '#a85f2a';
          ctx.beginPath();
          ctx.ellipse(0, 0, 5, 10, 0, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.kind === 'sparkle') {
          ctx.fillStyle = '#ffd94d';
          ctx.beginPath();
          ctx.arc(0, 0, 4 * fade + 1, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = 'rgba(190,150,100,0.7)';
          ctx.beginPath();
          ctx.arc(0, 0, 6 * (1 - fade) + 2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    },
  };
}
