'use strict';

// Pardon Me! — tuning constants for the whole game.
// One place for every number the other files share, so the feel of the run
// can be adjusted without hunting through the physics or the renderer.

const VIEW_WIDTH = 1280;
const VIEW_HEIGHT = 720;
const GROUND_Y = 612;               // top edge of the dirt the turkey runs on
const METERS_PER_PIXEL = 1 / 46;     // world scroll -> distance travelled
const ESCAPE_DISTANCE = 1200;        // metres to the forest gate

const GRAVITY = 2500;                // px/s^2 pulling the turkey back down
const JUMP_VELOCITY = 980;           // px/s of the first hop
const FLAP_VELOCITY = 860;           // px/s of the mid-air second hop
const FAST_FALL = 3400;              // extra gravity while ducking in the air
const TURKEY_X = 300;                // the turkey's fixed screen position

const START_SPEED = 330;             // px/s the world scrolls at the start
const TOP_SPEED = 640;               // px/s late in the run
const STUMBLE_SPEED_FRACTION = 0.38; // scroll speed while the turkey stumbles
const STUMBLE_SECONDS = 0.9;

const FARMER_START_GAP = 330;        // px behind the turkey when a run begins
const FARMER_CATCH_GAP = 44;         // px at which the farmer's net lands
const FARMER_RESET_GAP = 360;        // px the farmer falls back after a grab
const CORN_BURST_SECONDS = 0.55;     // speed burst from eating corn

const START_LIVES = 3;
const INVULNERABLE_SECONDS = 1.6;    // grace period after any hit

// The run crosses four stages; each adds scenery and fresh trouble.
const STAGES = [
  { until: 340,  name: 'Maple Farmyard',  sky: '#f7c873', hill: '#d98e4a', far: '#e8a95c' },
  { until: 720,  name: 'The Barnyard',    sky: '#f2a65e', hill: '#c97b3f', far: '#dd9250' },
  { until: 1050, name: 'Kitchen Yard',    sky: '#e88a52', hill: '#b5652f', far: '#cf7f42' },
  { until: 1200, name: 'Forest Edge',     sky: '#d97e63', hill: '#8f5a35', far: '#b06a3c' },
];

const SCORE_PER_METER = 1;
const SCORE_CORN = 25;
const SCORE_GOLDEN_CORN = 100;
const SCORE_NEAR_MISS = 10;
