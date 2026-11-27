'use strict';

// A tiny seeded random number generator (mulberry32). The run's obstacle
// pattern comes from here so a run feels fair: no impossible walls of ovens,
// and the same seed family produces the same style of chase every time.

function makeRng(seed) {
  let state = seed >>> 0;
  return function nextRandom() {
    state = (state + 0x6D2B79F5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function randomBetween(rng, low, high) {
  return low + rng() * (high - low);
}

function randomInt(rng, low, high) {
  return Math.floor(randomBetween(rng, low, high + 1));
}

function pickWeighted(rng, entries) {
  let total = 0;
  for (const entry of entries) total += entry.weight;
  let roll = rng() * total;
  for (const entry of entries) {
    roll -= entry.weight;
    if (roll <= 0) return entry.value;
  }
  return entries[entries.length - 1].value;
}
