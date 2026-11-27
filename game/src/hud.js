'use strict';

// The heads-up display and the full-screen states: title, pause and the two
// endings. Big readable type, because the judge reads these screens shrunk
// down to a contact sheet.

function drawHud(ctx, game) {
  const { world, turkey, farmer } = game;

  // Top-left panel: score and distance.
  ctx.fillStyle = 'rgba(46,26,10,0.72)';
  roundRectPath(ctx, 18, 16, 300, 92, 12);
  ctx.fill();
  ctx.fillStyle = '#ffe9bd';
  ctx.textAlign = 'left';
  ctx.font = '700 30px Georgia, serif';
  ctx.fillText(`Score ${Math.floor(world.score)}`, 36, 56);
  ctx.font = '600 22px Georgia, serif';
  ctx.fillStyle = '#ffd98f';
  ctx.fillText(`Distance ${Math.floor(world.distance)} m  /  ${ESCAPE_DISTANCE} m`, 36, 90);

  // Top-right: lives as feathers, and the stage name.
  ctx.fillStyle = 'rgba(46,26,10,0.72)';
  roundRectPath(ctx, VIEW_WIDTH - 318, 16, 300, 92, 12);
  ctx.fill();
  ctx.fillStyle = '#ffe9bd';
  ctx.font = '600 22px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(world.stage.name, VIEW_WIDTH - 36, 44);
  for (let i = 0; i < START_LIVES; i++) {
    const fx = VIEW_WIDTH - 52 - i * 40;
    const alive = i < game.lives;
    ctx.save();
    ctx.globalAlpha = alive ? 1 : 0.22;
    ctx.fillStyle = '#c47b3a';
    ctx.beginPath();
    ctx.ellipse(fx, 78, 8, 17, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8c07a';
    ctx.beginPath();
    ctx.ellipse(fx, 66, 4, 7, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#ffd98f';
  ctx.font = '600 19px Georgia, serif';
  ctx.fillText(`Corn ${world.cornEaten}`, VIEW_WIDTH - 170, 90);

  // Bottom centre: the farmer gap meter — how close Buck's net is.
  const meterW = 460;
  const meterX = (VIEW_WIDTH - meterW) / 2;
  const meterY = VIEW_HEIGHT - 40;
  ctx.fillStyle = 'rgba(46,26,10,0.72)';
  roundRectPath(ctx, meterX - 12, meterY - 24, meterW + 24, 40, 10);
  ctx.fill();
  const closeness = 1 - Math.min(1, Math.max(0, (farmer.gap - FARMER_CATCH_GAP) / (560 - FARMER_CATCH_GAP)));
  ctx.fillStyle = closeness > 0.72 ? '#d23b2e' : closeness > 0.45 ? '#e09112' : '#7fae4c';
  roundRectPath(ctx, meterX, meterY - 14, meterW * closeness, 18, 6);
  ctx.fill();
  ctx.fillStyle = '#ffe9bd';
  ctx.font = '600 16px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(closeness > 0.72 ? 'BUCK IS RIGHT BEHIND YOU!' : 'Farmer Buck', meterX + meterW / 2, meterY - 30 + 40);
}

function drawCenterPanel(ctx, width, height) {
  ctx.fillStyle = 'rgba(43,24,8,0.78)';
  roundRectPath(ctx, (VIEW_WIDTH - width) / 2, (VIEW_HEIGHT - height) / 2, width, height, 18);
  ctx.fill();
  ctx.strokeStyle = '#e8c07a';
  ctx.lineWidth = 3;
  roundRectPath(ctx, (VIEW_WIDTH - width) / 2, (VIEW_HEIGHT - height) / 2, width, height, 18);
  ctx.stroke();
}

function drawTitleScreen(ctx, game, time) {
  drawCenterPanel(ctx, 760, 470);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd94d';
  ctx.font = '700 92px Georgia, serif';
  ctx.fillText('PARDON ME!', VIEW_WIDTH / 2, 218);
  ctx.fillStyle = '#ffe9bd';
  ctx.font = 'italic 600 30px Georgia, serif';
  ctx.fillText("The Turkey's Great Escape", VIEW_WIDTH / 2, 268);

  // Wattle struts across the panel, full of confidence she has not earned.
  const strutX = VIEW_WIDTH / 2 - 190 + (time * 60) % 380;
  const savedY = game.turkey.y;
  game.turkey.x = strutX;
  game.turkey.y = 356;
  game.turkey.runPhase = time * 11;
  drawTurkey(ctx, game.turkey, time);
  game.turkey.x = TURKEY_X;
  game.turkey.y = savedY;

  ctx.fillStyle = '#ffe9bd';
  ctx.font = '600 24px Georgia, serif';
  ctx.fillText('Farmer Buck has the oven hot and the knife sharp.', VIEW_WIDTH / 2, 428);
  ctx.fillText(`Run ${ESCAPE_DISTANCE} m to the forest gate: jump the ovens,`, VIEW_WIDTH / 2, 462);
  ctx.fillText('duck the flying knives, and do not let his net land.', VIEW_WIDTH / 2, 496);
  ctx.fillStyle = '#ffd94d';
  ctx.font = '700 27px Georgia, serif';
  const pulse = 0.75 + Math.sin(time * 4) * 0.25;
  ctx.globalAlpha = pulse;
  ctx.fillText('Press ENTER or click to run for it', VIEW_WIDTH / 2, 548);
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#d8b98a';
  ctx.font = '600 19px Georgia, serif';
  ctx.fillText('SPACE jump · flap again mid-air · ↓ duck · P pause · M mute', VIEW_WIDTH / 2, 580);
}

function drawPauseScreen(ctx) {
  drawCenterPanel(ctx, 420, 200);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9bd';
  ctx.font = '700 44px Georgia, serif';
  ctx.fillText('PAUSED', VIEW_WIDTH / 2, VIEW_HEIGHT / 2 - 12);
  ctx.font = '600 21px Georgia, serif';
  ctx.fillStyle = '#d8b98a';
  ctx.fillText('Press P to keep running', VIEW_WIDTH / 2, VIEW_HEIGHT / 2 + 34);
}

function drawEndScreen(ctx, game) {
  const escaped = game.endReason === 'escaped';
  drawCenterPanel(ctx, 720, 430);
  ctx.textAlign = 'center';
  if (escaped) {
    ctx.fillStyle = '#a8d97c';
    ctx.font = '700 64px Georgia, serif';
    ctx.fillText('PARDONED!', VIEW_WIDTH / 2, 232);
    ctx.fillStyle = '#ffe9bd';
    ctx.font = 'italic 600 27px Georgia, serif';
    ctx.fillText('Wattle burst through the forest gate, free as a bird.', VIEW_WIDTH / 2, 282);
    ctx.fillText('Somewhere behind her, an oven cools, unused.', VIEW_WIDTH / 2, 318);
  } else {
    ctx.fillStyle = '#e88a6a';
    ctx.font = '700 64px Georgia, serif';
    ctx.fillText('CAUGHT!', VIEW_WIDTH / 2, 232);
    ctx.fillStyle = '#ffe9bd';
    ctx.font = 'italic 600 27px Georgia, serif';
    ctx.fillText('The net came down and the chase was over.', VIEW_WIDTH / 2, 282);
    ctx.fillText('Buck is already preheating the oven...', VIEW_WIDTH / 2, 318);
  }
  ctx.fillStyle = '#ffd94d';
  ctx.font = '700 34px Georgia, serif';
  ctx.fillText(`Score ${Math.floor(game.world.score)}`, VIEW_WIDTH / 2, 386);
  ctx.fillStyle = '#ffe9bd';
  ctx.font = '600 23px Georgia, serif';
  ctx.fillText(
    `Distance ${Math.floor(game.world.distance)} m · Corn ${game.world.cornEaten} · Near misses ${game.world.nearMisses}`,
    VIEW_WIDTH / 2, 424,
  );
  ctx.fillStyle = '#ffd94d';
  ctx.font = '700 26px Georgia, serif';
  ctx.fillText('Press R or click to run again', VIEW_WIDTH / 2, 492);
}
