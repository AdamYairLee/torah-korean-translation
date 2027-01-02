import {valleySound} from './tirzaSound.js?v=3.50.0';
import {flightSounds} from './recordings.js?v=3.50.0';
import {memorial,letter,invitation as royalInvitation} from './royal.js?v=3.50.1';
import {watch,horn} from './muster.js?v=3.48.3';
import {backdrop,lakeStamp} from './backdrop.js?v=3.47.4';
import {region as warRegion,enlist,settleWar,schedule as warSchedule,rewards as warPay} from './fronts.js?v=3.50.7';
import {aerie} from "./aerie.js?v=3.49.1";
import {clubFight,score,pounce,endJump} from "./fieldCombat.js?v=3.43.7";
import {outposts,campAsset,tr as warText,title as warName} from './warCamp.js?v=3.44.3';
import {clipBatch as clipGround} from './portView.js?v=3.47.3';
import {lakeEncounter} from "./catfish.js?v=3.42.8";
import * as Lake from "./kinneret.js?v=3.44.4";
import {runnerDetail} from "./runnerDetail.js?v=3.40.1";
import * as Wadi from "./westBank.js?v=3.40.0";
import {buildWadi} from "./oasis.js?v=3.40.0";
import {raceHost,openRace} from './parkour.js?v=3.45.0';
import {invitation,openDerby,title as lakeRaceTitle} from './regatta.js?v=3.45.0';
import {say as raceText} from './raceUI.js?v=3.48.3';
import {loadTracks,terrainFootfalls} from "./animalSteps.js?v=3.37.0";
import {attachCourtRange} from "./courtRange.js?v=3.36.1";
import {flockDraw,trimPalms} from "./flockDraw.js?v=3.36.1";
import {createImpacts} from "./pulses.js?v=3.46.1";
import {stoneMesh,scatter,dryStone} from "./flints.js?v=3.36.0-r1";
import {buildJericho} from "./jericho.js?v=3.36.0-r1";
import {cinema,followPivot} from "./lens.js?v=3.36.1";
import {trough as drinkingWater} from './hydrology.js?v=3.33.0';
import {landmarks} from './landmarks.js?v=3.43.9';
import {settleScenery,animalCoat,loadLevels,fitFleece,chooseResolution} from "./living.js?v=3.36.1";
import {outcrops as weatheredStone,stoneNoise as groundNoise} from "./limestone.js?v=3.4.0";
import {terrainField,finishTerrain,screeField,rootShade} from "./strata.js?v=3.47.2";
import {daylight,compileWorld,terrainNormal,coatShade,hearth} from "./daylight.js?v=3.33.0";
import {journey} from "./journey.js?v=3.45.0";
import {miniControls} from "./northMap.js?v=3.42.4";
import * as north from "./north.js?v=3.44.4";
import {highlands} from "./northView.js?v=3.50.0";
import {outletBridge} from "./outletBridge.js?v=3.42.5";
import {Sheepdog,tend} from "./Sheepdog.js?v=3.25.0";
import {CamelRig} from "./CamelRig.js?v=3.25.0";
import * as watering from "./wells.js?v=3.42.0";
import {bindAtlas} from "./atlas.js?v=3.44.0";
import * as rift from "./travel.js?v=3.42.4";
import {landscape as eastWorld,damp} from "./basin.js?v=3.47.3";
import {closet} from "./attire.js?v=3.16.0";
import {workshop,doorArrow,walk as walkRoom,counter,exit as loomExit} from "./loomRoom.js?v=3.29.0";
import {boutique,tr as loomText} from "./boutique.js?v=3.38.4-r1";
import {oliveLevels} from "./oliveLods.js?v=3.25.1";
import {mobileActors} from "./mobileGraphics.js?v=3.29.0";
import {lamp,strawButt,oilJar} from "./artisan.js?v=3.13.0";
import {frameDavid} from "./follow.js?v=3.13.1";
import {groves,prepareFlora} from "./groves.js?v=3.35.1";
import {desert,eastAltar,sconces} from "./craft.js?v=3.9.0";
import {fieldMap,splash,previewCity} from "./field.js?v=3.44.0";
import * as raider from "./bandit.js?v=3.43.7";
import {paintMobileRaider,guardRig,animate as poseBandit,resetFade,curvedSword,fitSword} from "./shaftArt.js?v=3.47.1";
import * as passage from "./tsinor.js?v=3.34.0";
import {openingHarp,viewHands,makeGuide,forkMuzzle} from "./gear.js?v=3.47.0";
import * as town from "./town.js?v=3.31.0";
import {flockLevel,streets,loadSteps,footstep,drip} from "./soundscape.js?v=3.12.0";
import {createGuide,gather,pasture,slopePace} from "./flock.js?v=3.32.0";
import {scree,plantSlopes,buildCaves,buildGrain,dressPen,dressPalace,coverStall,dressHall,palaceAvenue,springEnclosure,prepareOlives,oliveBatch,breeze,windTime} from "./landscape.js?v=3.35.0";
import * as geo from "./geography.js?v=3.42.1";
import { installAtmosphere,polishCopper,separateBasin } from "./atmosphere.js?v=3.47.1";
import * as t from "./three.module.js";
import { clone as cloneRig } from "./SkeletonUtils.js";
import { GLTFLoader } from "./GLTFLoader.js";
import { mergeGeometries } from "./BufferGeometryUtils.js";
import { JERUSALEM_DATA } from "./jerusalemData.js";
import { createDavidModel,finishHuman } from "./davidModel.js?v=3.36.0-r1";
let jerusalemMapReady = false;
let jerusalemMapBaseY = 0;
let jerusalemMapDeformedMinY = JERUSALEM_DATA.minY;
const JERUSALEM_SCALE = JERUSALEM_DATA.scale || 260;

function sampleJerusalemGround(worldX, worldZ) {
  const [xmin, xmax, zmin, zmax] = JERUSALEM_DATA.bounds;
  const lx = worldX / JERUSALEM_SCALE;
  const lz = worldZ / JERUSALEM_SCALE;
  if (lx < xmin || lx > xmax || lz < zmin || lz > zmax) return null;
  const n = JERUSALEM_DATA.heightN;
  const gx = ((lx - xmin) / (xmax - xmin)) * (n - 1);
  const gz = ((lz - zmin) / (zmax - zmin)) * (n - 1);
  const x0 = Math.max(0, Math.min(n - 1, Math.floor(gx)));
  const z0 = Math.max(0, Math.min(n - 1, Math.floor(gz)));
  const x1 = Math.min(n - 1, x0 + 1);
  const z1 = Math.min(n - 1, z0 + 1);
  const fx = gx - x0, fz = gz - z0;
  const h = JERUSALEM_DATA.height;
  const a = h[z0 * n + x0], b = h[z0 * n + x1];
  const c = h[z1 * n + x0], d = h[z1 * n + x1];
  const localY = (a * (1 - fx) + b * fx) * (1 - fz) + (c * (1 - fx) + d * fx) * fz;
  const southernDrop = 132 * t.MathUtils.smoothstep(worldZ, 320, 2700) *
    Math.exp(-(worldX * worldX) / 1300000);
  // This is the exact transform used by the visible GLB after its southern
  // vertices have been regraded.  Using the old procedural te() height here
  // buried every added house below the imported city surface.
  return jerusalemMapBaseY +
    (localY - southernDrop / JERUSALEM_SCALE - jerusalemMapDeformedMinY) *
      JERUSALEM_SCALE;
}

function loadJerusalemMap() {
  // Disabled deliberately. The imported city GLB uses a completely different
  // scale and surface from the playable procedural Jerusalem. Loading it here
  // created a second oversized ground layer around the camera. The original
  // city, Temple Mount, walls and their collision data remain authoritative.
  jerusalemMapReady = false;
  if (mt.jerusalem) mt.jerusalem.visible = true;
}

const e = (t) => document.querySelector(t),
  o = [...document.querySelectorAll(".screen")],
  n = (() => {
    const ua = navigator.userAgent || "";
    const touchPoints = navigator.maxTouchPoints || 0;
    const coarsePointer = window.matchMedia?.("(pointer: coarse)")?.matches || false;
    const iPadDesktopMode = navigator.platform === "MacIntel" && touchPoints > 1;
    return (
      /Android|iPhone|iPad|iPod|Mobile|IEMobile|Opera Mini|Silk|Kindle/i.test(ua) ||
      iPadDesktopMode ||
      (touchPoints > 1 && coarsePointer && Math.min(screen.width, screen.height) < 1366)
    );
  })();
document.body.classList.toggle("mobile-device", n);
const IS_MOBILE_DEVICE = n;
// SkinnedMesh.copy carries these local bounds into each clone. Compute them
// once in the rest pose instead of skinning every vertex on each new spawn.
function preparePredator(model,type){
  animalCoat(prepareImportedAnimalModel(model),type);
  model.updateMatrixWorld(true);
  model.traverse(o=>{
    if(!o.isSkinnedMesh)return;
    o.computeBoundingBox();
    o.boundingSphere=o.boundingBox.getBoundingSphere(new t.Sphere());
  });
  return model;
}
function cloneSkinnedModel(source){
  const model=cloneRig(source);
  return IS_MOBILE_DEVICE ? mobileActors(model) : model;
}
const MOBILE_MODEL_ASSETS = new Set([
  "animals/sheep_rigged_game.glb",
  "animals/lion_rigged_game.glb",
  "animals/fox_rigged_game.glb",
  "animals/wolf_rigged_game.glb",
  "bandit_rigged_game.glb",
  "kohen_rigged_game.glb",
  "south_gate_guard.glb",
  "city_boy_rigged_game.glb",
  "city_boy1_walk_game.glb",
  "city_girl2_walk_game.glb",
  "city_girl1_rigged_game.glb",
  "olive_tree_game.glb",
  "date_palm_tall_game.glb",
  "first_temple_game.glb",
  "camp_tent_game.glb",
  "camp_hay_trough_game.glb",
  "david_rotating_sling.glb",
]);
function modelAssetPath(path) {
  if (!n || typeof path !== "string") return path;
  const prefix = "./assets/models/";
  if (!path.startsWith(prefix)) return path;
  const relativePath = path.slice(prefix.length);
  return MOBILE_MODEL_ASSETS.has(relativePath)
    ? `${prefix}mobile/${relativePath}`
    : path;
}
function getVisibleViewportSize() {
  const viewport = window.visualViewport;
  return {
    width: Math.max(1, Math.round(viewport?.width || window.innerWidth || document.documentElement.clientWidth)),
    height: Math.max(1, Math.round(viewport?.height || window.innerHeight || document.documentElement.clientHeight)),
  };
}
function syncMobileViewport() {
  const { width, height } = getVisibleViewportSize();
  const rootStyle = document.documentElement.style;
  rootStyle.setProperty("--app-width", `${width}px`);
  rootStyle.setProperty("--app-height", `${height}px`);
  rootStyle.setProperty("--viewport-top", "0px");
  document.body.classList.toggle("short-mobile-landscape", n && width >= height && height <= 560);
}
syncMobileViewport();
const mobileInput = {
  active: false,
  forward: 0,
  strafe: 0,
  targetForward: 0,
  targetStrafe: 0,
  magnitude: 0,
  targetMagnitude: 0,
  steeringAngle: 0,
  targetSteeringAngle: 0,
  steeringInitialized: false,
  running: false,
  joystickPointerId: null,
  lookPointerId: null,
  response: 1.1,
  precision: .55,
  height: 245,
  eyePitch: -.06,
  lookX: 0,
  lookY: 0,
  movementYaw: Math.PI,
  desiredWorldHeading: Math.PI,
};
let pausedForPortrait=false;
let distributionAdPauseActive = false;
let distributionWasPausedBeforeAd = false;
function updateOrientationGate() {
  syncMobileViewport();
  const gate = e("#orientationGate");
  if (!gate) return;
  const viewport = getVisibleViewportSize();
  const portrait = viewport.height > viewport.width;
  document.body.classList.toggle("portrait-device", n && portrait);
  gate.classList.toggle("hidden", !n || !portrait);
  if (n && portrait && S) {
    if(!b)pausedForPortrait=true;
    mobileInput.cancelAll?.();
    b = true;
    Object.keys(K).forEach((key) => (K[key] = false));
    mobileInput.active = false;
    mobileInput.running = false;
    pauseAllGameAudio();
  } else if (pausedForPortrait && n && S && !distributionAdPauseActive &&
             e("#pause")?.classList.contains("hidden") &&
             e("#quitConfirm")?.classList.contains("hidden") &&
             ["#worldPanel","#settingsPanel","#penMenu","#keyGuidePanel","#marketPanel"].every(id=>e(id)?.classList.contains("hidden"))) {
    pausedForPortrait=false;
    b = false;
    Bt();
  }
}
async function requestLandscapeMode() {
  if (!IS_MOBILE_DEVICE) return;
  try {
    if (!document.fullscreenElement)
      await document.documentElement.requestFullscreen?.({ navigationUI: "hide" });
  } catch {}
  try {
    await screen.orientation?.lock?.("landscape-primary");
  } catch {
    try {
      await screen.orientation?.lock?.("landscape");
    } catch {}
  }
  await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  syncMobileViewport();
  updateOrientationGate();
}
addEventListener("orientationchange", updateOrientationGate);
addEventListener("resize", updateOrientationGate);
window.visualViewport?.addEventListener?.("resize", updateOrientationGate);
window.visualViewport?.addEventListener?.("scroll", syncMobileViewport);
document.addEventListener("fullscreenchange", updateOrientationGate);
document.querySelectorAll("#languageGate [data-lang]").forEach((button) => {
  button.addEventListener("click", () => requestLandscapeMode(), { capture: true });
});
if (n) {
  // Mobile browsers only permit fullscreen/orientation locking from a user
  // gesture. Use the very first touch anywhere in the game, then repeat on the
  // explicit start controls below so the lock survives browser UI changes.
  document.addEventListener(
    "pointerup",
    () => requestLandscapeMode(),
    { capture: true, once: true },
  );
  document
    .querySelectorAll("#startBtn,#continueBtn,#playBtn,#davidCard")
    .forEach((button) =>
      button.addEventListener("click", () => requestLandscapeMode(), {
        capture: true,
      }),
    );
}
const s = e("#minimap").getContext("2d"),
  a = e("#rendererHost");
s.scale(2,2);
let i,
  r,
  c,
  h = null,
  d = null,
  p = null,
  m = null,
  f = null,
  w = null,
  M = null,
  y = "0" !== localStorage.getItem("shepherdSoundEnabled"),
  x = 0,
  g = 0,
  v = Number(localStorage.getItem("shepherdVolume") ?? 55) / 100;
const z = [];
const performanceState = {
  nextOcclusionAt: 0,
  nextMinimapAt: 0,
  nextTargetLockAt: 0,
  nextHudAt: 0,
  nextAdaptiveQualityAt: 0,
  nextAutoSaveAt: 0,
  currentPixelRatio: 0,
  hiddenCameraMeshes: [],
  occlusionRaycaster: new t.Raycaster(),
  targetRaycaster: new t.Raycaster(),
  targetCenter: new t.Vector2(0, 0),
  targetEnd: new t.Vector3(),
  onOliveMount: false,
  smoothedFrameMs: 16.7,
  lastObservedFrameMs: 16.7,
  nextDisplayAt:null,lastDisplayAt:null,
  lastMobileFrameCompletedAt: 0,
  slowFrameFor: 0,
  mobileFrameInterval: 1000 / 30,
  mobileTargetFps: 30,
  mobileRenderCostMs: 0,
  mobileThermalPressure: 0,
  mobileThermalTier: 0,
  mobileRenderCalls: 0,
  mobileTriangles: 0,
  nextThermalEvaluationAt: 0,
  campStoneNear: false,
  distantFogDensity: 0.00029,
  cityStaticBatches: [],
  cityCitizenAccumulator: 0,
  nextLightingAt: 0,
  nextAmbientAudioAt: 0,
  nextRegionUiAt: 0,
  nextEnemyHealthUiAt: 0,
  nextCosmeticAt: 0,
  sheepUpdatePhase: 0,
};
function targetPixelRatio(slow = false, onOliveMount = false, insideCity = false) {
  const dpr = Math.max(1, Number(window.devicePixelRatio) || 1);
  if (!n) {
    const target = slow
      ? onOliveMount
        ? 0.68
        : insideCity
          ? 0.72
          : 0.76
      : onOliveMount
        ? 0.84
        : insideCity
          ? 0.9
          : 0.96;
    return Math.min(dpr, target);
  }
  const viewport = getVisibleViewportSize();
  const cssPixels = Math.max(1, viewport.width * viewport.height);
  // MDN recommends treating the drawing buffer as a per-pixel VRAM/GPU
  // budget. A hard pixel budget is more reliable than a fixed DPR floor on
  // very high-resolution phones, where even DPR < 1 can still submit well
  // over a million shaded pixels every frame.
  let pixelBudget =
    performanceState.mobileThermalTier >= 2
      ? 171000
      : performanceState.mobileThermalTier === 1
        ? 235000
        : 330000;
  if (onOliveMount || insideCity) pixelBudget *= 0.93;
  if (slow) pixelBudget *= 0.9;
  const budgetRatio = Math.sqrt(pixelBudget / cssPixels);
  // Fit the existing pixel budget on high-DPR phones as well as tablets.
  const cap = performanceState.mobileThermalTier >= 2 ? .72 : performanceState.mobileThermalTier ? .85 : .98;
  return Math.min(dpr,cap,Math.max(.42,budgetRatio));
}
let D = "",
  S = !1,
  b = !1,
  G = !1,
  P = !1,
  T = 0,
  L = "sling",
  C = !1,
  k = 0,
  B = Math.PI,
  I = -0.1,
  E = Number(localStorage.getItem("shepherdMouseSensitivity")) || 0.006,
  R = 156,
  V = 96,
  U = 58,
  A = 0;
let startupPromise = null;
let startupComplete = false;
const F = [
    { name: "기본 시점", distance: 156, height: 96, fov: 58 },
    { name: "사람 확대 시점", distance: 78, height: 75, fov: 52 },
    { name: "눈 시점", distance: 0, height: 77, fov: 64, firstPerson: !0 },
    { name: "원거리 시점", distance: 278, height: 155, fov: 61 },
  ],
  W = 1900,
  q = [];
let N = !1,
  O = 0,
  j = 0,
  H = !1;
const K = {},
  X = 2 * geo.HALF;
updateOrientationGate();
let Z = new t.Vector3(-1150, 0, 1050),
  Y = "",
  templeObjText = "",
  templeObjPromise = null,
  firstTempleModelPromise = null,
  firstTempleModelTemplate = null,
  pendingFirstTemplePlacement = null,
  lionModelPromise = null,
  lionModelTemplate = null,
  foxModelPromise = null,
  foxModelTemplate = null,
  wolfModelPromise = null,
  wolfModelTemplate = null,
  sheepModelPromise = null,
  sheepModelTemplate = null,
  banditModelPromise = null,
  banditModelTemplate = null,
  kohenModelPromise = null,
  kohenModelTemplate = null,
  cityBoyModelPromise = null,
  cityBoyModelTemplate = null,
  cityBoy1ModelPromise = null,
  cityBoy1ModelTemplate = null,
  cityGirlModelPromise = null,
  cityGirlModelTemplate = null,
  cityGirl1ModelPromise = null,
  cityGirl1ModelTemplate = null,
  guardModelPromise = null,
  guardModelTemplate = null,
  oliveTreeModelPromise = null,
  datePalmModelPromise = null,
  datePalmModelTemplate = null,
  datePalmPlacements = [],
  _ = null,
  J = null,
  Q = null,
  $ = 1,
  tt = null,
  et = 0,
  ot = 0,
  nt = !1,
  st = [],
  at = {
    active: !1,
    shotsLeft: 0,
    hit: !1,
    target: null,
    previousCameraMode: 0,
  },
  it = 0,
  rt = 0,
  ct = !1,
  lt = !1,
  ht = 0,
  dt = null,
  citySheepWaitingForPickup = !1,
  playerWasInsideJerusalem = !1,
  citizensPlayerWasInsideJerusalem = !1,
  cityBanditEmergencyActive = !1,
  templeRecoveryArmed = !0;
const nightWatch = {
  active: !1,
  camp: new t.Vector3(),
  startedAt: 0,
  lastPhase: "",
  sheepLocked: !1,
};
const lightingPerformance = {
  nextTorchUpdateAt: 0,

  maxLocalPointLights: n ? 1 : 2,
  torchLightDistance: n ? 520 : 680,
  torchVisualDistance: n ? 1450 : 1800,

};
const combatFeedback = {
  shakeUntil: 0,
  shakeDuration: 0,
  shakeStrength: 0,
  lastDamagePulseAt: 0,
};
const specialSlingAttack = {
  active: false,
  target: null,
  targetLocked: false,
  aimDirection: new t.Vector3(0, 0, 1),
  elapsed: 0,
  charge: 0,
  released: false,
  projectile: null,
  energyGroup: null,
  heldStone: null,
  cameraStart: new t.Vector3(),
  previousFov: 58,
  // The source animation reaches its throwing pose at roughly 1.48 seconds.
  // The charging half is deliberately played at 0.5x speed, holding the
  // front-facing cinematic for nearly three seconds before the rear cut.
  cameraSwitchAt: 2750,
  releaseAt: 2960,
  endAt: 4380,
};
const fullCharge=5;
let mount=null,rest=null;
const routeChoice = {
  id: "",
  name: "",
  spawnMultiplier: 1,
  rewardRespect: 0,
  lastNoticeAt: 0,
};
const southernJerusalemUpgrade = {
  created: false,
  perimeter: [],
  roads: [],
  houses: [],
  detailedGroup: null,
  proceduralGroup: null,
  detailedVisible: false,
  projectileColliders: new Set(["galileeWall","northernStone","shelter","spring-rock","acacia","rough-altar","building", "wall", "bridge", "parapet", "temple", "temple-wall", "jerusalem-map"]),
};
const playerRadius = 13;
const pt = town.human.david / 2,
  ut = {
    hp: 100,
    stones: 15,
    quality: "좋은 돌",
    money: 0,
    respect: 0,
    invincible: !1,
    skill: 0,
    missionDone: !1,
    cheatUsed: !1,
    thirst: 100,
    thirstFailed: !1,
    flockLost: !1,
    worldTime: 0.29,
  },
  mt = {
    player: null,
    sheep: [],
    rocks: [],
    enemies: [],
    projectiles: [],
    npcs: [],
    terrain: null,
    goal: null,
    goalSite: null,
    campStoneFar: null,
    campStoneNear: null,
    campStonePlacements: [],
    aimRig: null,
    jordan: null,
    deadSea: null,
    gihon: null,
    practiceTarget: null,
    cityTorches: [],
    staffNightLight: null,
    templeNightLight: null,
    stars: null,
    eastPanorama: null,
    datePalmGrove: null,
    southGateGuard: null,
    eastGateGuard: null,
    kohen: null,
    cityCitizens: [],
    cityCitizensLoading: false,
  },
  ft = geo.spring,
  wt = new t.Vector3(),
  Mt = new t.Vector3(),
  yt = -2050,
  xt = 540,
  gt = 460;
let vt = null;
function zt(t, e, o = 0) {
  return Math.abs(t - 260) < xt + o && Math.abs(e - yt) < gt + o;
}
function Dt(t) {
  o.forEach((e) => e.classList.toggle("active", e.id === t));
}
mt.wellSeed=Math.floor(Math.random()*4294967296);
mt.wells=watering.sites(mt.wellSeed);
const worldAtlas=bindAtlas(mt,()=>performanceState.nextMinimapAt=0,previewCity);
const CAMP_SUCCESS_AD_CHANCE = 0.33;
async function requestMobileInterstitial(placement) {
  if (!n) return false;
  try {
    return !!(await window.GameDistributionBridge?.showInterstitial?.(placement));
  } catch (error) {
    console.warn("Mobile ad hook skipped:", error);
    return false;
  }
}
async function startGameWithDistributionAd(continueFromSave) {
  await requestLandscapeMode();
  if (continueFromSave) {
    await ensureSaveStorageReady();
    await requestMobileInterstitial("saved-game-reopen");
  }
  // A phone can still be rotating after the player has cancelled selection.
  if (!continueFromSave && !e("#characterScreen").classList.contains("active")) return;
  return At(continueFromSave);
}
function returnToTitle(){
  if (startupPromise || !e("#characterScreen").classList.contains("active")) return;
  Dt("titleScreen");
  refreshContinueAvailability();
  const resume = e("#continueBtn");
  (resume.disabled ? e("#startBtn") : resume).focus({preventScroll:true});
}
e("#characterBackBtn").onclick = returnToTitle;
let lessonMode='';
const track = (name, fields) => window.shepherdEvent?.(name, fields);
const visitedRegions = new Set();
function trackDefeat(reason) {
  if (!lessonMode && e('#gameOver').classList.contains('hidden')) track('game_over', {reason});
}

// Release the current world, input handlers and renderer on navigation.
// The language gate consumes this only once, before the first paint.
function exitToMenu(){
  const flockMenu=window.ShepherdI18n.getLanguage();
  S=false;
  document.exitPointerLock?.();
  try {
    history.replaceState({...history.state,flockMenu},'');
  } catch {
    try {sessionStorage.setItem('flockMenu',flockMenu)} catch {}
  }
  location.reload();
}
async function enterJourney(mode){
  if(lessonMode||startupPromise||startupComplete)return;
  lessonMode=mode;
  await requestLandscapeMode();
  await At(false);
}
e("#aboutBtn").onclick=()=>enterJourney('about');
e("#tutorialBtn").onclick=()=>enterJourney('title');

// The guided session gets a disposable world. The actual controls, equipment,
// projectiles, animal rigs, well and camp use the same code as normal play.
function setupJourney(){
  const mobile=IS_MOBILE_DEVICE;
  Z.set(-932,0,-6940);ce();
  Object.assign(ut,{worldTime:.268,stones:0,thirst:18,lowThirstWarned:true});
  $e();
  mt.journey=journey(lessonMode,{
    mt,state:ut,scene:i,camera:r,camp:Z,feet:pt,ground:te,rock:be,spawn:Pe,mobile,exit:exitToMenu,
    animate:updateRiggedAnimalAnimation,bleat:kt,
    position(q){
      Jt(q.x,q.z);mt.player.rotation.y=B=2.65;I=-.16;
      mobileInput.desiredWorldHeading=mobileInput.movementYaw=B;
    },
    placeWell(w){
      Object.assign(z.find(c=>c.type==='well'),{x:w.x,z:w.z});collisionRevision++;
      // The exercise is outside the city route grid. The local camp graph
      // uses live collision probes, so no city reconstruction is needed.
      mt.guideDirty=false;
    },
    get yaw(){return B},set yaw(v){B=v},
    get pitch(){return I},set pitch(v){I=v},
    get aim(){return G},get spin(){return P},get charge(){return T},
    get running(){return !!K.Space||mobileInput.running},
    get resting(){return !!rest},get rod(){return L==='staff'},
    startPitch(v){mobileInput.lastPitch=v;if(!mobile)I=v},
    stop(){mobileInput.cancelAll?.();resetMobileMovement();N=false;stopIdle()},
    disarm(){
      G=P=false;T=0;L='sling';Re();
      e('#crosshair').style.display=e('#charge').style.display='none';
    },
    refill(){ut.stones=6;$e()},
    practice(rack){Object.assign(at,{active:!!rack,hit:false,target:rack,shotsLeft:3})},
    music(song,time){if(m&&M&&y)song.play(m,M,13+time)},
    vista(){updateJerusalemBuildingLOD()}
  });
}

(e("#startBtn").onclick = async () => {
  await requestLandscapeMode();
  Dt("characterScreen");
}),
  (e("#continueBtn").onclick = () => {
    startGameWithDistributionAd(!0);
  }),
  (e("#playBtn").onclick = () => {
    startGameWithDistributionAd(!1);
  }),
  (e("#davidCard").onclick = () => {
    startGameWithDistributionAd(!1);
  }),
  (e("#settingsBtn").onclick = () => Pt(!1));
const St = e("#soundEnabled");
St.checked = y;
const bt = e("#volumeRange"),
  Gt = e("#volumeValue");
function Pt(o = !0) {
  const n = e("#sensitivityRange");
  var s;
  (n.value = String(
    ((s = E), Math.round(t.MathUtils.clamp(s / 1e-4, 10, 100))),
  )),
    (e("#sensitivityValue").textContent = n.value),
    (e("#settingsPanel").dataset.fromPause = o ? "1" : "0"),
    document.body.classList.toggle("title-settings-open", !o && !S),
    e("#settingsPanel").classList.remove("hidden"),
    S && ((b = !0), document.exitPointerLock?.()),
    setTimeout(() => ke(e("#settingsPanel"), 0), 0);
}
function Tt() {
  e("#settingsPanel").classList.add("hidden");
  const t = "1" === e("#settingsPanel").dataset.fromPause;
  document.body.classList.remove("title-settings-open");
  S &&
    (t
      ? (e("#pause").classList.remove("hidden"), (b = !0))
      : ((b = !1), n || c?.domElement.requestPointerLock?.()));
}
let guideOrigin="settings";
// The guide borrows the live icons and labels, including the purchased
// replacement. Keep the physical controls in the same order in RTL.
function refreshTouchGuide(){
  for(const sample of document.querySelectorAll("[data-pad]")){
    const control=document.getElementById(sample.dataset.pad);
    const icon=control.querySelector("svg:not(.torchAction)")?.cloneNode(true);
    if(icon)sample.replaceChildren(icon);
    sample.classList.toggle("fork",control.classList.contains("fork"));
    sample.nextElementSibling.textContent=control.getAttribute("aria-label");
  }
  e("#keyGuidePanel .key-guide-panel").scrollTop=0;
}
function openKeyGuide(source) {
  if(n)refreshTouchGuide();
  guideOrigin=typeof source==="string"?source:"settings";
  if(guideOrigin==="title") document.body.classList.add("title-settings-open");
  if(guideOrigin==="pause") e("#pause").classList.add("hidden");
  e("#keyGuideCloseBtn").textContent=window.ShepherdI18n?.tr?.(
    guideOrigin==="settings"?"설정으로 돌아가기":"닫기") || "닫기";
  e("#settingsPanel").classList.add("hidden");
  e("#keyGuidePanel").classList.remove("hidden");
  setTimeout(() => ke(e("#keyGuidePanel"), 0), 0);
}
function closeKeyGuide() {
  e("#keyGuidePanel").classList.add("hidden");
  if(guideOrigin==="title"){
    document.body.classList.remove("title-settings-open");
    e("#titleGuideBtn").focus();
    return;
  }
  if(guideOrigin==="pause"){
    e("#pause").classList.remove("hidden");
    e("#pauseGuideBtn").focus();
    return;
  }
  e("#settingsPanel").classList.remove("hidden");
  setTimeout(() => ke(e("#settingsPanel"), 0), 0);
}
(bt.value = Math.round(100 * v)),
  (Gt.textContent = bt.value);
let lens=null,panBlur=false;
  const blurToggle=e("#motionBlur");
  if(blurToggle){
    blurToggle.parentElement.hidden=IS_MOBILE_DEVICE;
    if(IS_MOBILE_DEVICE)blurToggle.parentElement.style.display="none";
    try{panBlur=!IS_MOBILE_DEVICE&&localStorage.getItem("shepherd.camera.blur")==="on"}catch{}
    blurToggle.checked=panBlur;
    blurToggle.onchange=()=>{
      panBlur=!IS_MOBILE_DEVICE&&blurToggle.checked;
      try{localStorage.setItem("shepherd.camera.blur",panBlur?"on":"off")}catch{}
    };
  }
  e("#sensitivityRange").addEventListener("input", (t) => {
    var o;
    (o = t.target.value),
      (E = 1e-4 * Number(o)),
      (e("#sensitivityValue").textContent = t.target.value),
      localStorage.setItem("shepherdMouseSensitivity", String(E));
  }),
  (e("#settingsCloseBtn").onclick = Tt),
  (e("#titleGuideBtn").onclick = ()=>openKeyGuide("title")),
  (e("#pauseGuideBtn").onclick = ()=>openKeyGuide("pause")),
  (e("#keyGuideBtn").onclick = openKeyGuide),
  (e("#keyGuideCloseBtn").onclick = closeKeyGuide),
  St.addEventListener("change", () => {
    (y = St.checked),
      localStorage.setItem("shepherdSoundEnabled", y ? "1" : "0"),
      Rt(),
      m?.resume?.(),
      Vt(y),
      playOpeningHarp(),
      Ct(),
      y && setTimeout(() => Ut(620, 0.12, 0.07, "sine", 180), 80);
  }),
  bt.addEventListener("input", () => {
    (v = Number(bt.value) / 100),
      (Gt.textContent = bt.value);
      localStorage.setItem("shepherdVolume", String(bt.value)),
      Rt(),
      m?.resume?.(),
      Vt(y),
      playOpeningHarp(),
      Ct(),
      y && Ut(520, 0.05, 0.025, "sine", 60);
  }),
  (function bindPauseSoundControls() {
    const pauseSound = e("#pauseSoundEnabled");
    const pauseVolume = e("#pauseVolumeRange");
    const pauseVolumeValue = e("#pauseVolumeValue");
    if (!pauseSound || !pauseVolume || !pauseVolumeValue) return;
    pauseSound.checked = y;
    pauseVolume.value = bt.value;
    pauseVolumeValue.textContent = bt.value;
    pauseSound.addEventListener("change", () => {
      St.checked = pauseSound.checked;
      St.dispatchEvent(new Event("change", { bubbles: true }));
    });
    pauseVolume.addEventListener("input", () => {
      bt.value = pauseVolume.value;
      pauseVolumeValue.textContent = pauseVolume.value;
      bt.dispatchEvent(new Event("input", { bubbles: true }));
    });
  })(),
  (e("#pauseSettingsBtn").onclick = () => {
    e("#pause").classList.add("hidden"), Pt(!0);
  });
const Lt = {
  wind: new Audio("./assets/audio/wind.wav"),
  birds: new Audio("./assets/audio/day_birds.wav"),
  night: new Audio("./assets/audio/night_insects.wav"),
  pickup: new Audio("./assets/audio/pickup.wav"),
  mission: new Audio("./assets/audio/mission.wav"),
  danger: new Audio("./assets/audio/danger.wav"),
  staff: new Audio("./assets/audio/staff.wav"),
  fall: new Audio("./assets/audio/wall-cry.mp3"),
  sheep: Array.from({length:6},(_,j)=>new Audio("./assets/audio/flock"+(j+1)+".mp3")),
};
Lt.sheep.forEach((audio) => {
  audio.preload = "auto";
  audio.addEventListener("error", () => {
    audio.dataset.unavailable = "1";
  });
  audio.addEventListener("canplaythrough", () => {
    delete audio.dataset.unavailable;
  });
});
let currentSheepBleatAudio = null;
let flockVolume=1;
const bleatGains=new WeakMap();
function setBleatVolume(audio,volume){
  // Some mobile browsers ignore HTMLMediaElement.volume. Route the track
  // through a gain node where possible, keeping one source per recording.
  if(m?.state==="running" && m.createMediaElementSource && !bleatGains.has(audio)){
    try {
      const gain=m.createGain();
      gain.connect(m.destination);
      m.createMediaElementSource(audio).connect(gain);
      bleatGains.set(audio,gain);
      audio.volume=1;
    } catch { bleatGains.set(audio,null); }
  }
  const node=bleatGains.get(audio);
  if(node) node.gain.value=volume;
  else audio.volume=volume;
  audio.muted=volume<=0;
}
function updateSceneAudio(delta) {
  const p=mt.player?.position;
  if(!p)return;
  const inside=playerInCity(0);
  const target=mt.airHold||mt.sky?.flying?0:flockLevel(p,inside,citySheepWaitingForPickup);
  flockVolume=target===0?0:flockVolume+(target-flockVolume)*(1-Math.exp(-8*delta));
  if(currentSheepBleatAudio) setBleatVolume(currentSheepBleatAudio,y ? .55*v*flockVolume : 0);
  streets(m,M,mt,!mt.sky?.flying&&inside && !isInsideTempleCourt(p.x,p.z),mt.darkness>.5,y&&v>0);
}
function Ct() {
  const t = y ? v : 0;
  (Lt.wind.volume = 0.45 * t),
    (Lt.birds.volume = 0.55 * t),
    (Lt.night.volume = 0.45 * t),
    (Lt.pickup.volume = 0.8 * t),
    (Lt.mission.volume = 0.85 * t),
    (Lt.danger.volume = 0.92 * t),
    (Lt.staff.volume = 0.7 * t),
    (Lt.fall.volume = 0.55 * t),
    Lt.sheep.forEach(audio=>setBleatVolume(audio,.55*t*flockVolume));
}
function kt(t) {
  if (!y) return;
  if ("sheep" === t) {
    if(!mt.sheep.length || flockVolume<.005) return;
    const playAvailableBleat = (attempt = 0) => {
      try {
        currentSheepBleatAudio &&
          (currentSheepBleatAudio.pause(),
          (currentSheepBleatAudio.currentTime = 0));
        const available = Lt.sheep.filter(
          (audio) => audio.dataset.unavailable !== "1",
        );
        if (!available.length || attempt >= Lt.sheep.length) return;
        const audio = available[Math.floor(Math.random() * available.length)];
        currentSheepBleatAudio = audio;
        setBleatVolume(audio,.55*v*flockVolume);
        audio.playbackRate=.95+.1*Math.random();
        audio.currentTime = 0;
        audio.play().catch((error) => {
          if(error?.name==="AbortError" || currentSheepBleatAudio!==audio)return;
          audio.dataset.unavailable = "1";
          playAvailableBleat(attempt + 1);
        });
      } catch {}
    };
    playAvailableBleat();
    return;
  }
  const e = Lt[t];
  if (e)
    try {
      (e.currentTime = 0), e.play();
    } catch {}
}
let endOpeningHarp=null;
function playOpeningHarp(){
  if(S||!y||endOpeningHarp)return;
  try{
    Rt();
    if(m&&M)endOpeningHarp=openingHarp(m,M);
  }catch(error){console.warn("Opening harp unavailable",error);}
}
function Bt() {
  raceMusic("sync");desertScore("sync");
  m && "suspended" === m.state && m.resume().catch(() => {}), y && It();
}
function It() {
  if(!S||mt.tunnel)return;
  if (!y||mt.sky?.flying||battle?.valley) return Lt.wind.pause(), Lt.birds.pause(), void Lt.night.pause();
  Lt.wind.paused && Lt.wind.play().catch(() => {});
  const t = Ze(ut.worldTime).name;
  ["아침", "점심", "오후"].includes(t)
    ? (Lt.night.pause(), Lt.birds.paused && Lt.birds.play().catch(() => {}))
    : "밤" === t
      ? (Lt.birds.pause(), Lt.night.paused && Lt.night.play().catch(() => {}))
      : (Lt.birds.pause(), Lt.night.pause());
}
async function Et() {
  if ((Rt(), m))
    try {
      "running" !== m.state && (await m.resume()), Vt(y);
    } catch {}
}
function Rt() {
  if (m) return;
  const t = window.AudioContext || window.webkitAudioContext;
  if (!t) return;
  (m = new t()),
    (M = m.createGain()),
    (M.gain.value = y ? v : 0),
    M.connect(m.destination);
  loadSteps(m);
  loadTracks(m);
  const e = 2 * m.sampleRate,
    o = m.createBuffer(1, e, m.sampleRate),
    n = o.getChannelData(0);
  for (let t = 0; t < e; t++)
    n[t] = (2 * Math.random() - 1) * (0.65 - Math.min(0.55, (t / e) * 0.25));
  (f = m.createBufferSource()), (f.buffer = o), (f.loop = !0);
  const s = m.createBiquadFilter();
  (s.type = "lowpass"),
    (s.frequency.value = 650),
    (s.Q.value = 0.25),
    (w = m.createGain()),
    (w.gain.value = S ? 0.22 : 0),
    f.connect(s).connect(w).connect(M),
    f.start();
}
function Vt(t) {
  raceMusic("sync");desertScore("sync");
  m &&
    M &&
    (M.gain.cancelScheduledValues(m.currentTime),
    M.gain.linearRampToValueAtTime(
      t ? v : 0,
      m.currentTime + 0.15,
    ));
}
function pauseAllGameAudio() {
  raceMusic("suspend");desertScore("suspend");fieldMusic.pause();musicCheck=0;
  stopIdle();
  const audioTracks = [
    Lt.wind,
    Lt.birds,
    Lt.night,
    Lt.pickup,
    Lt.mission,
    Lt.danger,
    Lt.staff,
    Lt.fall,
    ...Lt.sheep,
  ];
  audioTracks.forEach((audio) => {
    try {
      audio.pause();
    } catch {}
  });
  if (m && m.state === "running") m.suspend().catch(() => {});
}
function Ut(t = 440, e = 0.12, o = 0.05, n = "sine", s = 0) {
  if (!y) return;
  if ((Rt(), !m || !M)) return;
  const a = m.createOscillator(),
    i = m.createGain();
  (a.type = n),
    a.frequency.setValueAtTime(t, m.currentTime),
    s &&
      a.frequency.exponentialRampToValueAtTime(
        Math.max(30, t + s),
        m.currentTime + e,
      ),
    i.gain.setValueAtTime(1e-4, m.currentTime),
    i.gain.exponentialRampToValueAtTime(o, m.currentTime + 0.015),
    i.gain.exponentialRampToValueAtTime(1e-4, m.currentTime + e),
    a.connect(i).connect(M),
    a.start(),
    a.stop(m.currentTime + e + 0.02);
}

function createWildernessTexture(done) {
  const texture = new t.TextureLoader().load(
    "assets/terrain/judean_wilderness_diffuse_2k.jpg",done,undefined,done,
  );
  texture.wrapS = texture.wrapT = t.RepeatWrapping;
  texture.repeat.set(18, 18);
  texture.colorSpace = t.SRGBColorSpace;
  texture.anisotropy = Math.min(8, c?.capabilities?.getMaxAnisotropy?.() || 1);
  return texture;
}

function createWildernessNormalTexture(done) {
  const texture = new t.TextureLoader().load(
    "assets/terrain/judean_wilderness_normal_1k.jpg",done,undefined,done,
  );
  texture.wrapS = texture.wrapT = t.RepeatWrapping;
  texture.repeat.set(18, 18);
  texture.colorSpace = t.NoColorSpace;
  texture.anisotropy = Math.min(4, c?.capabilities?.getMaxAnisotropy?.() || 1);
  return texture;
}
function parseTempleObj(text) {
  const vertices = [];
  const groupedPositions = new Map();
  let currentGroup = "TempleMain";
  let minX = Infinity,
    minY = Infinity,
    minZ = Infinity,
    maxX = -Infinity,
    maxY = -Infinity,
    maxZ = -Infinity;

  const positionsFor = (name) => {
    if (!groupedPositions.has(name)) groupedPositions.set(name, []);
    return groupedPositions.get(name);
  };

  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const parts = line.split(/\s+/);
    if (parts[0] === "v" && parts.length >= 4) {
      const vertex = [Number(parts[1]), Number(parts[2]), Number(parts[3])];
      vertices.push(vertex);
      minX = Math.min(minX, vertex[0]);
      minY = Math.min(minY, vertex[1]);
      minZ = Math.min(minZ, vertex[2]);
      maxX = Math.max(maxX, vertex[0]);
      maxY = Math.max(maxY, vertex[1]);
      maxZ = Math.max(maxZ, vertex[2]);
    } else if ((parts[0] === "g" || parts[0] === "o") && parts.length >= 2) {
      currentGroup = parts.slice(1).join("_") || "TempleMain";
    } else if (parts[0] === "f" && parts.length >= 4) {
      const face = parts.slice(1).map((token) => {
        const value = Number(token.split("/")[0]);
        return value < 0 ? vertices.length + value : value - 1;
      });
      const positions = positionsFor(currentGroup);
      for (let k = 1; k < face.length - 1; k++) {
        for (const index of [face[0], face[k], face[k + 1]]) {
          const v = vertices[index];
          if (v) positions.push(v[0], v[1], v[2]);
        }
      }
    }
  }

  const meshes = [];
  const centerX = (minX + maxX) * 0.5;
  const centerZ = (minZ + maxZ) * 0.5;
  for (const [name, positions] of groupedPositions) {
    if (positions.length < 9) continue;
    const geometry = new t.BufferGeometry();
    geometry.setAttribute("position", new t.Float32BufferAttribute(positions, 3));
    geometry.translate(-centerX, -minY, -centerZ);
    geometry.computeVertexNormals();
    geometry.computeBoundingBox();
    meshes.push({ name, geometry });
  }

  if (!meshes.length)
    throw new Error("성전 OBJ에 유효한 면 데이터가 없습니다.");

  return {
    meshes,
    size: new t.Vector3(maxX - minX, maxY - minY, maxZ - minZ),
  };
}
function templeMaterialForGroup(name) {
  const lower = name.toLowerCase();
  let color = 0xe8d7b0;
  if (lower.includes("column")) color = 0xd9ad45;
  else if (lower.includes("door")) color = 0x7b4025;
  else if (lower.includes("platform")) color = 0xb99a68;
  else if (lower.includes("wall")) color = 0xd7c29b;
  else if (lower.includes("building")) color = 0xf0dfb7;
  return new t.MeshToonMaterial({
    color,
    gradientMap: xe(),
  });
}
function addImportedTempleModel(parent, courtY) {
  if (!templeObjText) return false;
  try {
    const parsed = parseTempleObj(templeObjText);
    const horizontal = Math.max(parsed.size.x, parsed.size.z, 1);
    const scale = 540 / horizontal;
    const templeGroup = new t.Group();
    templeGroup.name = "ImportedTempleHolyPlace";

    for (const entry of parsed.meshes) {
      const mesh = new t.Mesh(
        entry.geometry,
        templeMaterialForGroup(entry.name),
      );
      mesh.name = entry.name;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.userData.neverOcclude = true;
      templeGroup.add(mesh);
    }

    templeGroup.scale.setScalar(scale);
    templeGroup.position.set(-210, courtY + 2, 0);
    // The source model's entrance axis now faces east in the game world.
    templeGroup.rotation.y = 0;
    parent.add(templeGroup);
    mt.importedTemple = templeGroup;
    return true;
  } catch (error) {
    console.error("성전 모델 적용 실패:", error);
    return false;
  }
}
const STARTUP_LOADING_MESSAGES = Object.freeze({
  ko: {
    starting: "게임을 준비하고 있습니다…",
    essential: "필수 캐릭터와 양떼를 준비하고 있습니다…",
    world: "유대 광야와 예루샬라임을 만들고 있습니다…",
    graphics: "휴대폰 그래픽을 준비하고 있습니다…",
    finalizing: "양떼와 성 안의 길을 마지막으로 배치하고 있습니다…",
    ready: "준비가 끝났습니다.",
  },
  en: {
    starting: "Preparing the game…",
    essential: "Preparing the flock and essential characters…",
    world: "Building the Judean wilderness and Jerusalem…",
    graphics: "Preparing mobile graphics…",
    finalizing: "Finishing the flock and city routes…",
    ready: "Ready.",
  },
  he: {
    starting: "מכין את המשחק…",
    essential: "מכין את הצאן ואת הדמויות החיוניות…",
    world: "בונה את מדבר יהודה ואת ירושלים…",
    graphics: "מכין את התצוגה לנייד…",
    finalizing: "משלים את הצאן ואת דרכי העיר…",
    ready: "המשחק מוכן.",
  },
});

function loadingMessage(key) {
  const language = document.documentElement.lang?.toLowerCase().startsWith("he")
    ? "he"
    : document.documentElement.lang?.toLowerCase().startsWith("en")
      ? "en"
      : "ko";
  return STARTUP_LOADING_MESSAGES[language][key] || STARTUP_LOADING_MESSAGES.ko[key];
}

function settleWithin(promise, timeoutMs, label) {
  return new Promise((resolve) => {
    let settled = false;
    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      console.warn(`${label} startup wait ended after ${timeoutMs}ms; continuing with fallback.`);
      resolve(null);
    }, timeoutMs);
    Promise.resolve(promise).then(
      (value) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        resolve(value);
      },
      (error) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        console.warn(`${label} startup asset skipped:`, error);
        resolve(null);
      },
    );
  });
}

async function loadStartupAssets(setLoadingStage) {
  const davidObjTask = Y
    ? Promise.resolve(Y)
    : (_ ||
        (_ = fetch("./assets/models/david_lowpoly.obj")
          .then((response) => {
            if (!response.ok) throw new Error(`David OBJ ${response.status}`);
            return response.text();
          })
          .then((text) => {
            Y = text;
            return text;
          })
          .catch((error) => {
            console.error("다비드 OBJ 로드 실패:", error);
            Y = "";
            return "";
          })),
      _);

  setLoadingStage(18, "essential");
  if(!lessonMode)void campAsset().catch(()=>{});
  if (n) {
    // Everything visible in the opening world is decoded behind the loading
    // overlay. The optimized Temple and vegetation assets are small enough to
    // prepare here, and doing so prevents the obsolete fallback Temple or an
    // empty grove from appearing during play.
    await Promise.allSettled([
      settleWithin(davidObjTask, 10000, "David OBJ"),
      settleWithin(loadSheepModel(), 16000, "Sheep model"),
      settleWithin(loadFirstTempleModel(), 30000, "First Temple"),
      settleWithin(loadOliveTreeModel(),20000,"Olive tree"),
      settleWithin(loadDatePalmModel(), 20000, "Date palm"),
    ]);
    return;
  }

  const desktopAssets = [
    [davidObjTask, "David OBJ"],
    [loadFirstTempleModel(), "First Temple"],
    [loadLionModel(), "Lion"],
    [loadFoxModel(), "Fox"],
    [loadWolfModel(), "Wolf"],
    [loadSheepModel(), "Sheep"],
    [loadBanditModel(), "Bandit"],
    [loadOliveTreeModel(),"Olive tree"],
    [loadDatePalmModel(), "Date palm"],
    [loadSouthGateGuardModel(), "South gate guard"],
    [loadCityBoy1Model(), "City boy 1"],
    [loadCityBoyModel(), "City boy 2"],
    [loadCityGirl1Model(), "City girl 1"],
    [loadCityGirlModel(), "City girl 2"],
  ];
  await Promise.allSettled(
    desktopAssets.map(([task, label]) => settleWithin(task, 45000, label)),
  );
}

let deferredMobileAssetWarmupStarted = false;
function scheduleDeferredMobileAssetWarmup() {
  if (!n || deferredMobileAssetWarmupStarted) return;
  deferredMobileAssetWarmupStarted = true;
  // Do not decode every possible enemy and citizen immediately after play
  // begins. That background queue competed with rendering for several minutes
  // and was a major source of heat and stutter. Each optional model already
  // loads safely when its actor is actually created or Jerusalem is approached.
}

const paintFrame=()=>new Promise(resolve=>requestAnimationFrame(resolve));
  // The world pass only renders the visible walking-world branches. Keep the
  // engine's own propagation for rigs, bones and specialised scene nodes.
  // A scene with automatic matrices used to force propagation into all
  // baked meshes even when its world transform was still the identity.
  const priorWorld=new t.Matrix4();
  const worldRoots=new WeakSet();
  function updateBranch(o,force=false){
   if(!o.visible){if(force)o.matrixWorldNeedsUpdate=true;return}
   if(o.isBone||o.isSkinnedMesh||o.updateMatrixWorld!==t.Object3D.prototype.updateMatrixWorld){
    o.updateMatrixWorld(true);return
   }
   if(!o.matrixAutoUpdate&&o.parent===i&&!worldRoots.has(o)){
    worldRoots.add(o);force=true
   }
   if(o.matrixAutoUpdate||o.matrixWorldNeedsUpdate||force){
    if(o===i)priorWorld.copy(o.matrixWorld);
    o.updateWorldMatrix(false,false);o.matrixWorldNeedsUpdate=false;
    force=o!==i||!priorWorld.equals(o.matrixWorld);
   }
   for(let j=0;j<o.children.length;j++)updateBranch(o.children[j],force)
  }
// Three uploads vertex attributes while building its render list, before
// testing material visibility. Invisible proxies submit no draw calls.
// Their geometries are the original tiles with the same disposal path.
function stageLakeTiles(){
  const batch=new t.Scene(),camera=new t.Camera(),hidden=new t.MeshBasicMaterial();
  hidden.visible=false;
  const empty=new t.BufferGeometry(),ground=new t.Mesh(empty,hidden),water=new t.Mesh(empty,hidden);
  ground.frustumCulled=water.frustumCulled=false;
  batch.add(ground,water);
  return (tile,river)=>{
    if(!c||document.hidden||c.getRenderTarget()||c.getContext().isContextLost())return;
    const clear=c.autoClear,shadows=c.shadowMap.autoUpdate,dirty=c.shadowMap.needsUpdate;
    try{
      c.autoClear=c.shadowMap.autoUpdate=c.shadowMap.needsUpdate=false;
      ground.geometry=tile;water.visible=!!river;water.geometry=river||empty;
      c.render(batch,camera)
    }finally{
      ground.geometry=water.geometry=empty;
      c.autoClear=clear;c.shadowMap.autoUpdate=shadows;c.shadowMap.needsUpdate=dirty
    }
  }
}
function renderPlay(dt){
  if(mt.swim&&r.position.y<Lake.surface&&!mt.insideLoom&&!mt.tunnel){
    return mt.north.dive(r,()=>renderView(dt));
  }
  renderView(dt);
}
function directTouchView(scene){
  return IS_MOBILE_DEVICE&&scene===i&&!mt.journey&&!mt.tunnel;
}
function renderView(dt){
  const [scene,camera]=playView();
  // Only suppress the default full-tree update during this world pass.
  // Restore it even if an effect or another render target fails.
  if(scene===i)mt.runnerDetail?.view(mt,camera);
  const auto=scene===i&&scene.matrixWorldAutoUpdate;
  try{
    if(auto){updateBranch(scene);scene.matrixWorldAutoUpdate=false}
    paintScene(scene,camera,dt);
  }finally{if(auto)scene.matrixWorldAutoUpdate=true}
}
function paintScene(scene,camera,dt){
  // Lake views already clip their resident ridge cells in portViews.
  // Apply the same exact view planes to the distant northern panorama.
  if(IS_MOBILE_DEVICE&&scene===i&&camera.position.z>=-30900){
    pedestrianFrustum.setFromProjectionMatrix(viewProjection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    mt.distantMountains?.userData.northCoverage?.(null,pedestrianFrustum);
  }
  // Mobile free-roam and racing render directly to the sRGB back buffer.
  // Keep ACES and material lighting. Reserve the HDR post chain for the
  // cinematic sequences and the shaft, including its exposure transition.
  if(!lens||directTouchView(scene)){c.render(scene,camera);return}
  const step=mt.journey?.step;
  const film=step==="about"||step==="finale"||step==="title"||step==="pet";
  const distance=film&&mt.player?camera.position.distanceTo(mt.player.position):0;
  lens.draw(scene,camera,{shop:!!mt.insideLoom,cave:!!mt.tunnel,hot:!!mt.race?.active||performanceState.mobileThermalTier>=1||
    performanceState.slowFrameFor>1.4,aim:G||P,cinematic:film,focus:distance>900?1900:distance,
    sun:mt.sunAmount>.015?mt.sunVector:null,blur:panBlur&&!specialSlingAttack.active&&!mt.crossing},dt);
}
function playView(){
  if(mt.insideLoom){
    const room=mt.fitting?.active?mt.fitting:mt.loomRoom;
    return [room.scene,room.camera];
  }
  return mt.tunnel?[mt.tunnelWorld.scene,mt.tunnelWorld.camera]:[i,r];
}
async function presentFrame(){
  renderPlay(1/60);
  // A pair of animation callbacks alone doesn't tell us whether the GPU
  // finished the first frame, especially after a resize or a restored save.
  const gl=c.getContext?.();
  if(gl?.fenceSync){
    const fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
    if(fence){
      try{
        gl.flush();
        while(gl.clientWaitSync(fence,0,0)===gl.TIMEOUT_EXPIRED){
          if(gl.isContextLost())throw new Error("WebGL context lost during startup");
          await paintFrame();
        }
      }finally{gl.deleteSync(fence);}
    }
  }
  await paintFrame();
}
// The finisher cuts to the opposite side of the player. Shader compilation
// alone does not upload the buffers, textures or driver pipelines in that view.
// Submit only the first representative of each heavy surface while covered by
// the loading screen, with the play pass's lights, fog and target format.
function primeReverseView(){
  const batch=new t.Scene(),saved=[],seen=new Set();
  batch.matrixWorldAutoUpdate=false;batch.environment=i.environment;batch.fog=i.fog;
  const viewport=c.getViewport(new t.Vector4());
  const shadow=c.shadowMap,auto=shadow.autoUpdate,update=shadow.needsUpdate;
  function pick(o){
    if(!o?.isMesh||!o.material||seen.has(o.material))return;
    seen.add(o.material);
    saved.push([o,o.visible,o.frustumCulled]);
    o.visible=true;o.frustumCulled=false;
    // Non-owning references, never detach the live rig from the game.
    batch.children.push(o);
  }
  try{
    i.traverseVisible(o=>{if(o.isLight)batch.children.push(o)});
    for(const name of ["Distant rampart","Altar smoke","Stitched hide awning","Silwan cave 2",
                       "Club afterglow","Impact fragments","Spiralling light","Bethel ascent","Bethel stone"])pick(i.getObjectByName(name));
    const grove=i.getObjectByName("OliveGroveSpatialBatch");
    // Warm the real shader variants during the existing 4 px pass.
    // Shared buffers only, with no second copy of the landscape.
    if(grove)for(const lod of grove.children)pick(lod);
    pick(i.getObjectByName("Quarter houses"));
    // Upload one representative per harbour surface in the existing tiny
    // startup pass. Keep the real objects attached to the walking world.
    const wharf=mt.north?.raceModels?.();
    if(wharf)for(const k of [1,3,5,6])wharf[k]?.traverse(pick);
    const cell=mt.landTiles?.find(o=>o.geometry.attributes.soil);
    if(cell)for(const mat of [mt.east?.rock,mt.north?.material]){
      if(!mat)continue;
      const sample=new t.Mesh(cell.geometry,mat);
      sample.receiveShadow=true;pick(sample)
    }
    i.traverse(o=>{if(o.name.startsWith("Waystone · "))pick(o)});
    mt.southGateGuard?.userData.importedModel?.traverse(pick);
    for(const o of i.userData.prewarm||[])if(o.name==="Impact fragments")pick(o);
    shadow.autoUpdate=shadow.needsUpdate=false;
    const draw=()=>{c.setViewport(0,0,4,4);c.render(batch,r)};
    if(lens&&!directTouchView(i))lens.warm(draw);else draw();
  }finally{
    for(const [o,visible,culled] of saved){o.visible=visible;o.frustumCulled=culled}
    shadow.autoUpdate=auto;shadow.needsUpdate=update;
    c.setViewport(viewport);batch.children.length=0;
  }
}
async function finishStartupWarmup(loadingScreen, loadingBar, loadingPercent, loadingStatus) {
  // Compile the dressed mesh, including its mobile surface, before play.
  if(mt.player?.userData.avatarReady)await settleWithin(mt.player.userData.avatarReady,4200,"David rig");
  if(!lessonMode&&mt.outposts)await settleWithin(mt.outposts.prepare(),1200,"Desert tents");
  // Put the camera at David's actual starting point before compiling.
  _e(1/60,performance.now()/1000);
  if(mt.player&&!mt.player.userData.powerAura){
    createSpecialSlingEnergy();hideSpecialSlingVisuals();
  }
  // Distance culling hides these materials from traverseVisible at spawn.
  // Register one representative per variant without changing visibility or LOD.
  const warm=i.userData.prewarm??=[];
  const sample=o=>{if(o?.geometry&&o.material)warm.push(o)};
  mt.wellGroup?.children[0]?.traverse(sample);
  const camp=mt.outposts?.sites[0];
  if(camp){
    camp.site.traverse(sample);sample(camp.smoke[0]);sample(camp.flame);
    const mat=camp.site.children.find(o=>o.isInstancedMesh&&o.userData.keepMaps)?.material;
    if(!n&&mat)for(const tex of new Set([mat.map,mat.normalMap,mat.roughnessMap,mat.metalnessMap]))
      if(tex?.image)c.initTexture(tex);
  }
  for(const field of (mt.grainFields||[]).slice(0,1))sample(field);
  for(const name of ["Distant rampart","Altar smoke","Striped awnings","Window returns and cedar shutters","Evening windows","Fire","Torch glow"]){
    const part=i.getObjectByName(name);
    if(part)sample(part);
  }
  if(!n)for(const template of [lionModelTemplate,wolfModelTemplate,foxModelTemplate])
    template?.traverse(sample);
  // Avoid a shader/link burst at the first shallow water crossing.
  if(mt.player?.userData.bodyRoot)damp(mt.player,0,true);
  lens??=cinema(c,IS_MOBILE_DEVICE);
  const [scene,camera]=playView();
  try{
    const cave=mt.tunnelWorld;
    if(cave&&scene!==cave.scene){
      cave.scene.environment=i.environment;
      cave.pose(passage.begin(0,null,()=>.68),Math.PI,-.12,r.aspect,0,1,mt.player?.userData.currentAttire?.());
      await settleWithin(lens.warm(()=>compileWorld(c,cave.scene,cave.camera)),n?2300:4500,"Gihon shader warmup");
    }
    await settleWithin(directTouchView(scene)?compileWorld(c,scene,camera):lens.warm(()=>compileWorld(c,scene,camera)),n?5500:14000,"GPU shader warmup");
  }catch(error){console.warn("Shader warmup skipped",error);}
  if(scene===i&&!lessonMode){
    try{primeReverseView()}catch(err){console.warn("Reverse view warmup skipped",err)}
  }
  await presentFrame();
  if (loadingBar) loadingBar.style.width = "97%";
  if (loadingPercent) loadingPercent.textContent = "97%";
  if (loadingStatus) loadingStatus.textContent = loadingMessage("finalizing");
}

async function revealPlayableGame(loadingScreen, loadingBar, loadingPercent, loadingStatus) {
  await presentFrame();
  if (loadingBar) loadingBar.style.width = "100%";
  if (loadingPercent) loadingPercent.textContent = "100%";
  if (loadingStatus) loadingStatus.textContent = loadingMessage("ready");
  await paintFrame();
  performanceState.nextDisplayAt=performanceState.lastDisplayAt=null;
  S=true;b=false;
  endOpeningHarp?.();endOpeningHarp=null;
  It();
  Qe(performance.now());
  await paintFrame();
  if(loadingScreen){
    loadingScreen.style.transition="opacity .34s ease";
    loadingScreen.style.pointerEvents="none";
    loadingScreen.style.opacity="0";
    setTimeout(()=>loadingScreen.classList.add("hidden"),370);
  }
}

function updateJerusalemBuildingLOD() {
  mt.runnerDetail?.update(mt,r,sheepLevels);
  const detailed = southernJerusalemUpgrade.detailedGroup;
  const procedural = southernJerusalemUpgrade.proceduralGroup;
  // The new eastern basin puts the city well behind several ridges.
  // Keep its collision and simulation active but skip the costly model draws.
  const eye=mt.journey?.skyline?r.position:mt.player?.position;
  const high=mt.sky?.flying&&eye.y-te(eye.x,eye.z)>1160;
  const nearCity=!eye||!high&&Math.hypot(eye.x,Math.max(0,Math.abs(eye.z)-3000))<(IS_MOBILE_DEVICE?3750:4700);
  if(mt.citySilhouette&&eye){
    const d=Math.hypot(eye.x,Math.max(0,Math.abs(eye.z)-2900));
    const distant=high||d>(IS_MOBILE_DEVICE?2900:3700);
    mt.citySilhouette.visible=distant;
    if(mt.gateMasonry)mt.gateMasonry.visible=!distant;
    if(mt.councilDecor)mt.councilDecor.visible=nearCity;
    if(mt.courtDecor)mt.courtDecor.visible=nearCity;
  }
  if(mt.purchasedFirstTemple)mt.purchasedFirstTemple.visible=nearCity;
  if(IS_MOBILE_DEVICE&&nearCity)mt.purchasedFirstTemple?.userData.mobileRange?.(r.position);
  // The camp moves between regions independently of Jerusalem.
  if(!IS_MOBILE_DEVICE&&!mt.race&&mt.goalSite&&eye){
    const camp=mt.goalSite,p=camp.position,range=4700+(camp.visible?200:0);
    camp.visible=(p.x-eye.x)**2+(p.z-eye.z)**2<range*range;
  }
  if(!IS_MOBILE_DEVICE)for(const obj of [mt.sheepShop,mt.gihon,mt.siloam]){
    if(obj)obj.visible=nearCity;
  }
  southernJerusalemUpgrade.detailedVisible = false;
  if (detailed) detailed.visible = false;
  if (procedural) procedural.visible = nearCity;
  if (mt.davidPalaceDetailed) mt.davidPalaceDetailed.visible = false;
  if (mt.davidPalaceProcedural) mt.davidPalaceProcedural.visible = nearCity;
}

function At(e) {
  if (startupComplete) {
    Dt("gameScreen");
    n || c?.domElement.requestPointerLock?.();
    return Promise.resolve();
  }
  if (startupPromise) return startupPromise;
  b = true;
  const playButton = document.querySelector("#playBtn");
  const davidCard = document.querySelector("#davidCard");
  if (playButton) playButton.disabled = true;
  if (davidCard) davidCard.disabled = true;
  const mode = lessonMode==='about' ? 'intro' : lessonMode ? 'tutorial' : e ? 'continue' : 'new';
  const began = performance.now();
  if (!lessonMode) track('game_start_click', {play_mode:mode});
  startupPromise = runGameStartup(e)
    .then(() => {
      startupComplete = true;
      track('game_load_complete', {play_mode:mode, load_ms:Math.round(performance.now()-began)});
      if (!lessonMode) {
        track('game_start', {play_mode:mode});
        if (mt.restoredGame) track('game_continue');
      } else if (mode==='tutorial') track('tutorial_begin');
    })
    .catch((error) => {
      track('game_load_error', {play_mode:mode});
      console.error("게임 시작 실패:", error);
      if(lessonMode){lessonMode='';document.getElementById("journey")?.remove();document.body.classList.remove("inJourney","cinematic");mt.journey=null;}
      document.querySelector("#gameLoading")?.classList.add("hidden");
      Dt("characterScreen");
      eo("게임을 시작하지 못했습니다. 잠시 후 다시 시도해 주세요.");
    })
    .finally(() => {
      b = false;
      startupPromise = null;
      if (playButton) playButton.disabled = false;
      if (davidCard) davidCard.disabled = false;
    });
  return startupPromise;
}

async function runGameStartup(e) {
  const loadingScreen = document.querySelector("#gameLoading");
  const loadingBar = document.querySelector("#loadingBar");
  const loadingPercent = document.querySelector("#loadingPercent");
  const loadingStatus = document.querySelector("#loadingStatus");
  const setLoadingStage = (percent, messageKey) => {
    if (loadingBar) loadingBar.style.width = `${percent}%`;
    if (loadingPercent) loadingPercent.textContent = `${Math.round(percent)}%`;
    if (loadingStatus) loadingStatus.textContent = loadingMessage(messageKey);
  };
  if(loadingScreen){
    loadingScreen.style.opacity="1";loadingScreen.style.pointerEvents="auto";
    loadingScreen.classList.remove("hidden");
  }
  setLoadingStage(8, "starting");
  await paintFrame();
  t.ColorManagement.enabled=true;
  t.ColorManagement.workingColorSpace=t.LinearSRGBColorSpace;
  c??=new t.WebGLRenderer({antialias:false,powerPreference:n?'default':'high-performance',failIfMajorPerformanceCaveat:false});
  const floraReady=mt.flora||settleWithin(prepareFlora(),8000,"Regional vegetation");
  const shellReady=settleWithin(passage.prepareShell(IS_MOBILE_DEVICE),6500,"Gihon mesh");
  const texturesReady=Promise.all([
    new Promise(done=>mt.dirtMap=createWildernessTexture(done)),
    terrainNormal(c,n).then(tex=>{
      if(tex){mt.dirtNormal=tex;return}
      return new Promise(done=>mt.dirtNormal=createWildernessNormalTexture(done))
    })
  ]);
  await Promise.all([loadStartupAssets(setLoadingStage),settleWithin(texturesReady,12000,"Terrain maps")]),
    mt.flora=await floraReady,
    mt.tunnelWorld??=passage.create(IS_MOBILE_DEVICE,await shellReady,mt.dirtNormal),
    Ct(),
    Et(),
    Dt("gameScreen"),
    setLoadingStage(46, "world"),
    i ||
      (function () {
        (i = new t.Scene()),
          (i.background = new t.Color(7846632)),
          // GTA-era low-detail distance treatment: nearby actors stay readable,
          // while terrain and flock members lose contrast progressively in a
          // cheap exponential haze instead of an expensive depth-blur pass.
          (i.fog = new t.FogExp2(13423565, performanceState.distantFogDensity)),
          (r = new t.PerspectiveCamera(
            58,
            innerWidth / innerHeight,
            0.75,
            36500,
          )),
          (performanceState.currentPixelRatio = targetPixelRatio(false, false, false)),
          c.setPixelRatio(performanceState.currentPixelRatio),
          c.setSize(innerWidth, innerHeight),
          (c.shadowMap.enabled = true),
          (c.shadowMap.type = t.PCFSoftShadowMap),
          // The sun completes a cycle over many real minutes. Re-rendering the
          // entire city shadow map every display frame wastes a second city
          // draw with no visible benefit, so refresh it on a measured cadence.
          (c.shadowMap.autoUpdate = !1),
          (c.shadowMap.needsUpdate = !0),
          (c.outputColorSpace = t.SRGBColorSpace),
          (c.toneMapping = t.ACESFilmicToneMapping),
          (c.toneMappingExposure = 1.13),
          a.appendChild(c.domElement),
          (d = new t.HemisphereLight(13098736, 6243373, 2.2)),
          i.add(d);
        const e = new t.DirectionalLight(16769706, 3);
        (h = e),
          e.position.set(-700, 1200, 500),
          i.add(e.target),
          i.add(e),
          (function () {
            const e = new t.SphereGeometry(18000, 24, 12),
              o = new t.ShaderMaterial({
                side: t.BackSide,
                depthWrite: !1,
                uniforms: {
                  solar: {value:new t.Vector3(1,1,0)},day:{value:0},
                  top: { value: new t.Color(4034513) },
                  middle: { value: new t.Color(7715304) },
                  bottom: { value: new t.Color(13032941) },
                },
                vertexShader:
                  "varying vec3 vPos; void main(){vPos=position;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.0);}",
                fragmentShader:
                  `varying vec3 vPos;uniform vec3 top,middle,bottom,solar;uniform float day;
                   void main(){
                     vec3 dir=normalize(vPos);float h=dir.y;
                     vec3 c=mix(bottom,middle,smoothstep(-.065,.245,h));
                     c=mix(c,top,smoothstep(.155,.87,h));
                     float dust=smoothstep(1200.,1740.,max(abs(cameraPosition.x),abs(cameraPosition.z)*.52));
                     c=mix(c,bottom,.48*dust*(1.-smoothstep(.00,.31,h)));
                     float forward=max(dot(solar,dir),0.);
                     c+=vec3(1.,.72,.42)*day*(.16*pow(forward,10.)+.28*pow(forward,180.)+2.8*pow(forward,6200.));
                     gl_FragColor=vec4(c,1.);
                     #include <colorspace_fragment>
                   }`,
              });
            p = o;
            const n = new t.Mesh(e, o);
            // Never overwrite distant ridges with a late sky draw on a 16-bit depth buffer.
            n.renderOrder = -100;n.frustumCulled=false;
            i.add(n);
            // A single GPU draw call supplies the whole star field.  Per-star
            // reveal thresholds let dusk uncover stars gradually without
            // creating lights, meshes, shadows or per-frame object loops.
            const fieldCount=IS_MOBILE_DEVICE?260:560, starCount=fieldCount+(IS_MOBILE_DEVICE?2200:5800),
              starPositions = new Float32Array(3 * starCount),
              starColors = new Float32Array(3 * starCount),
              starReveal = new Float32Array(starCount),
              starSizes = new Float32Array(starCount);
            for (let starIndex = 0; starIndex < starCount; starIndex++) {
              // A softly split band on a tilted great circle shares the sky draw.
              if(starIndex>=fieldCount){
                const longitude=Math.random()*Math.PI;
                const dust=Math.sin(longitude*6)*.025+.015*Math.cos(longitude*13);
                const latitude=dust+(Math.random()<.52?-1:1)*(.012+Math.pow(Math.random(),1.65)*.26);
                const a=Math.sin(longitude)*Math.cos(latitude),b=Math.sin(latitude);
                const skyY=.83*a-.558*b;
                starPositions.set([4700*Math.cos(longitude)*Math.cos(latitude),4700*skyY,4700*(.558*a+.83*b)],starIndex*3);
                const glow=(.1+.27*Math.random())*(1-.48*Math.abs(latitude))*(.8+.2*Math.cos(longitude*18));
                starColors.set([glow*.8,glow*.87,glow],starIndex*3);
                starSizes[starIndex]=.9+Math.random()**3*3.8;
                starReveal[starIndex]=skyY<.035?2:.6+.4*Math.random();
                continue;
              }
              const azimuth = Math.random() * Math.PI * 2,
                elevation = 0.08 + Math.pow(Math.random(), 0.72) * 1.34,
                radius = 4700,
                horizontalRadius = Math.cos(elevation) * radius,
                brightness = 0.48 + Math.pow(Math.random(), 2.1) * 0.52;
              starPositions[3 * starIndex] =
                Math.cos(azimuth) * horizontalRadius;
              starPositions[3 * starIndex + 1] =
                Math.sin(elevation) * radius;
              starPositions[3 * starIndex + 2] =
                Math.sin(azimuth) * horizontalRadius;
              starColors[3 * starIndex] = 0.78 * brightness;
              starColors[3 * starIndex + 1] = 0.86 * brightness;
              starColors[3 * starIndex + 2] = brightness;
              starReveal[starIndex] = Math.pow(Math.random(), 0.82);
              starSizes[starIndex] =
                1.45 + Math.pow(Math.random(), 3.2) * 3.4;
            }
            const starGeometry = new t.BufferGeometry();
            starGeometry.setAttribute(
              "position",
              new t.BufferAttribute(starPositions, 3),
            );
            starGeometry.setAttribute(
              "color",
              new t.BufferAttribute(starColors, 3),
            );
            starGeometry.setAttribute(
              "reveal",
              new t.BufferAttribute(starReveal, 1),
            );
            starGeometry.setAttribute(
              "starSize",
              new t.BufferAttribute(starSizes, 1),
            );
            const starMaterial = new t.ShaderMaterial({
              transparent: !0,
              depthWrite: !1,
              blending: t.AdditiveBlending,
              uniforms: {
                revealLimit: { value: 0 },
                starOpacity: { value: 0 },
              },
              vertexShader:
                "attribute vec3 color; attribute float reveal; attribute float starSize; varying vec3 vColor; varying float vReveal; void main(){vColor=color;vReveal=reveal;vec4 mv=modelViewMatrix*vec4(position,1.0);gl_PointSize=starSize;gl_Position=projectionMatrix*mv;}",
              fragmentShader:
                "uniform float revealLimit; uniform float starOpacity; varying vec3 vColor; varying float vReveal; void main(){if(vReveal>revealLimit)discard;float d=length(gl_PointCoord-vec2(0.5));float a=(1.0-smoothstep(0.08,0.5,d))*starOpacity;if(a<0.015)discard;gl_FragColor=vec4(vColor,a);}",
            });
            const stars = new t.Points(starGeometry, starMaterial);
            (stars.frustumCulled = !1),
              // Draw after the opaque sky dome; terrain still occludes the
              // points through the normal depth test.
              (stars.renderOrder = 1),
              i.add(stars),
              (mt.stars = stars);
          })(),
          (function () {
            const e = new t.PlaneGeometry(X, X, geo.CELLS, geo.CELLS);
            e.rotateX(-Math.PI / 2);
            const o = e.attributes.position,
              n = [],
              // Warm pale Jerusalem-limestone palette.  The values stay close
              // to the Western Wall's cream, honey and softly weathered stone
              // range while retaining enough variation to read the terrain.
              s = new t.Color(13352351),
              a = new t.Color(14603193),
              r = new t.Color(11970441),
              c = new t.Color(12563087),
              l = new t.Color(11640713),
              h = new t.Color(15199431),
              d = new t.Color(10853515),
              p = new t.Color(14341809),
              u = new t.Color(12628878),
              wornStone = new t.Color(0xedd4a9);
            for (let e = 0; e < o.count; e++) {
              const i = o.getX(e),
                m = o.getZ(e),
                f = geo.ground(i, m);
              o.setY(e, f);
              const w = t.MathUtils.smoothstep(m, -1700, 1700),
                M = t.MathUtils.smoothstep(i, 650, 2800),
                y = 0,
                x =
                  .5+.48*groundNoise(.011*i,.014*m,162),
                g = .5+.48*groundNoise(.003*i,.0027*m,163),
                v =
                  0.58 * g +
                  0.28 * x +
                  (.5+.5*groundNoise(i*.006,m*.005,164)) * 0.14;
              let z = s.clone().lerp(r, 0.075 * w * (1 - M));
              m > 2500 && z.lerp(c, 0.035 * (1 - M)),
                z.lerp(l, 0.68 * M),
                z.lerp(h, 0.82 * y),
                z.lerp(a, 0.18 + 0.26 * v),
                z.lerp(p, Math.max(0, 0.18 - 0.16 * x)),
                z.lerp(u, Math.max(0, 0.2 * (g - 0.72))),
                x > 0.72 && z.offsetHSL(0, -0.025, 0.025),
                x < 0.24 && z.offsetHSL(0, 0.01, -0.055),
                z.lerp(d, Math.min(0.2, Math.max(0, f / 1450))),
                geo.surfaceTint(z, i, m),
                z.lerp(wornStone,town.streetWear(i,m)*(.55+.2*x)),
                n.push(z.r, z.g, z.b);
            }
            e.setAttribute("color", new t.Float32BufferAttribute(n, 3)),
              e.computeVertexNormals();
            const m = mt.dirtMap;
            const normalMap = mt.dirtNormal;
            const f = new t.MeshStandardMaterial({
                vertexColors: !0,
                flatShading: false,
                map: m,
                normalMap,
                normalScale: new t.Vector2(0.42, 0.42),
                roughness: 1,
                metalness: 0,
              }),
              w = new t.Mesh(e, f);
            (w.receiveShadow = !0),
              i.add(w),
              (mt.terrain = w),
              (function () {
                // Only immutable ground dressing goes into these cells.
                // Collectible stones keep their independent respawn state.
                const dressing = mt.wilderness = new t.Group();
                dressing.name="Wilderness";
                i.add(dressing);
                mt.tufts=plantSlopes(dressing,Yt,IS_MOBILE_DEVICE);
              })();
          })(),
          (function () {
            !(function (e) {
              const { x: o, z: n } = e,
                s = e.wallRX || e.wallR,
                a = e.wallRZ || e.wallR,
                r = new t.Group(),
                c = [ge(10454629), ge(12099192), ge(13810577)],
                l = c[1];
              mt.wallStone = l;
              r.position.set(o, 0, n);
              // Size foundations and walls against the same terrain as the player.
              initializeCourt(o, n);
              const h = 132,
                d = [
                  { name: "남문", x: 0, z: a, rot: 0 },
                  { name: "북문", x: 0, z: -a, rot: 0 },
                  { name: "서문", x:-1016,z:-120,rot:-Math.PI/2 },
                  { name: "성전산 동쪽 작은 문", x:980,z:-2097,rot:Math.PI/2,width:138,scale:.61,gap:119 },
                  { name: "동문", x: s, z: -120, rot: Math.PI / 2 },
                ],
                p = [];
              for (let wallIndex = 0; wallIndex < h; wallIndex++) {
                const e = (wallIndex / h) * Math.PI * 2,
                  o = 1 + 0.035 * Math.sin(3 * e) - 0.018 * Math.cos(5 * e);
                let wallX = Math.sin(e) * s * o,
                  wallZ = Math.cos(e) * a * o;
                // Both shoulders enclose the court. Keep the western hill
                // and the valley floors outside the gates.
                if (wallX < 0) wallX -= geo.westShoulder(wallZ)+72*(1-t.MathUtils.smoothstep(Math.abs(wallZ+2600),45,310));
                if (wallX > 0 && wallZ < -700) {
                  const northBlend = t.MathUtils.smoothstep(-wallZ, 700, 2350),
                    eastBlend = t.MathUtils.smoothstep(wallX, 0, s);
                  wallX += 330 * northBlend * eastBlend;
                  // Keep an exterior lane around the NE corner of the court.
                  wallX += northBypassWidth(wallX, wallZ);
                }
                p.push({ a: e, x: wallX, z: wallZ });
              }
              // Keep the exact outline, including the gate spans and NE extension.
              southernJerusalemUpgrade.perimeter = p.map(point => ({
                x: o + point.x, z: n + point.z,
              }));
              const u = (t, e) =>
                d.some((o) => Math.hypot(t - o.x, e - o.z) < (o.gap||189));
              for (let e = 0; e < h; e++) {
                const s = p[e],
                  a = p[(e + 1) % h],
                  i = s.a,
                  d = s.x,
                  m = s.z,
                  f = a.x,
                  w = a.z,
                  M = (d + f) / 2,
                  y = (m + w) / 2,
                  x = Math.hypot(f - d, w - m) + 15;
                if (u(M, y)) continue;
                const g = f - d,
                  v = w - m,
                  z = Math.hypot(g, v) || 1,
                  D = -v / z,
                  S = g / z,
                  b = [];
                for (let e = 0; e <= 8; e++) {
                  const s = e / 8,
                    a = t.MathUtils.lerp(d, f, s),
                    i = t.MathUtils.lerp(m, w, s);
                  for (const t of [-52, -26, 0, 26, 52])
                    b.push(te(o + a + D * t, n + i + S * t));
                }
                const G = Math.min(...b),
                  P = Math.max(...b),
                  T = Math.atan2(-v, g),
                  southWallBlend = t.MathUtils.smoothstep(y, 2050, 2760),
                  L = t.MathUtils.lerp(320 + 32 * Math.sin(3 * i), 260, southWallBlend),
                  C = G - 18,
                  k = P + L,
                  B = k - C,
                  I = new t.Mesh(
                    new t.BoxGeometry(x + 14, Math.max(70, P - G + 52), 96),
                    c[0],
                  );
                I.position.set(M, G + Math.max(70, P - G + 52) / 2 - 15, y),
                  (I.rotation.y = T),
                  (I.castShadow = !0),
                  (I.receiveShadow = !0),
                  // The plinth and cap overlap the full wall by half a
                  // unit. A single full-height shell avoids depth fighting.
                  !IS_MOBILE_DEVICE && r.add(I);
                const E = new t.Mesh(new t.BoxGeometry(x + 14, B, IS_MOBILE_DEVICE?96:95), l);
                E.position.set(M, C + B / 2, y),
                  (E.rotation.y = T),
                  (E.castShadow = !0),
                  (E.receiveShadow = !0),
                  r.add(E);
                const V = new t.Mesh(new t.BoxGeometry(x + 14, 12, 96), c[2]);
                if (
                  (V.position.set(M, k - 8, y),
                  (V.rotation.y = T),
                  (V.receiveShadow = !0),
                  !IS_MOBILE_DEVICE && r.add(V),
                  de(
                    r,
                    x,
                    k + 4,
                    M,
                    y,
                    T,
                    l,
                    26,
                    34 * Math.sign(M * Math.sin(T) + y * Math.cos(T)),
                  ),
                  Ot(o + M, n + y, x + 14, 96, T, "wall", -Infinity, k),
                  e % 15 == 0)
                ) {
                  const e = Math.max(418, L + 112),
                    o = 118,
                    n = 122,
                    s = new t.Mesh(new t.BoxGeometry(o, e + (P - G), n), c[2]);
                  s.position.set(M, G + (e + (P - G)) / 2 - 12, y),
                    (s.rotation.y = T),
                    (s.castShadow = !0),
                    (s.receiveShadow = !0),
                    r.add(s),
                    Ot(r.position.x + M, r.position.z + y, o, n, T, "wall", -Infinity, P + e - 12),
                    de(
                      r,
                      o,
                      G + e + (P - G) - 12,
                      M,
                      y,
                      T,
                      c[2],
                      27,
                      34 * Math.sign(M * Math.sin(T) + y * Math.cos(T) || 1),
                    );
                }
              }
              for (const t of d) pe(r, o, n, t.x, t.z, t.width||270, l, 0, t.rot, t.scale||1);
              (function (e, o, n, s) {
                  // Both terraces open south. The main stair, court and doors
                  // share a clear centreline, with columns on the sides only.
                  for(const royal of [false,true]){
                    const site=new t.Group(), x=royal?-45:40;
                    const w=royal?772:590, depth=royal?470:412;
                    const edge=royal?-827.5:-155, zc=edge-depth/2;
                    const samples=[];
                    for(const u of [-.5,0,.5])for(const v of [-.5,0,.5])
                      samples.push(te(n+x+w*u,s+zc+depth*v));
                    const bottom=Math.min(...samples)-16;
                    const top=Math.max(...samples)+(royal?36:25);
                    site.name=royal?"DavidPalaceProceduralLOD":"Council terrace";
                    if(royal){mt.davidPalaceProcedural=site;mt.palaceDeck=top;}else {mt.guardHallTop=top;mt.councilDecor=site;}
                    e.add(site);
                    function solid(cx,cz,width,length,lo,hi,material){
                      const part=new t.Mesh(new t.BoxGeometry(width,hi-lo,length),material);
                      part.position.set(cx,(lo+hi)/2,cz);
                      part.castShadow=part.receiveShadow=true;
                      site.add(part);
                    }
                    solid(x,zc,w-4,depth-4,bottom,top-10,o[0]);
                    solid(x,zc,w,depth,top-10,top,o[2]);
                    Ot(n+x,s+zc,w,depth,0,royal?"palace":"government",-Infinity,top);
                    const wings=royal?
                      [[0,-103,316,214,355],[-246,-79,166,198,251],[246,-79,166,198,251],
                        [-249,73,136,100,174],[249,73,136,100,174]]:
                      [[0,-102,256,142,146],[-185,-46,100,232,182],[185,-62,102,204,114]];
                    for(const [dx,dz,width,length,height] of wings){
                      solid(x+dx,zc+dz,width,length,top,top+height,o[1]);
                      solid(x+dx,zc+dz,width+8,length+8,top+height,top+height+10,o[2]);
                      Ot(n+x+dx,s+zc+dz,width+8,length+8,0,"building",-Infinity,top+height+10);
                    }
                    const column=(u,v,width,length,h,lo=0)=>Ot(n+x+u,s+zc+v,width,length,0,"building",top+lo,top+h);
                    if(royal)dressPalace(site,x,zc,top-16,bottom,wings,column);
                    else dressHall(site,x,top-18,zc,wings,column);
                    civicStairs(site,x,edge,royal?424:404,royal?81:125,top,o);
                  }
                })(r, c, o, n),
                town.dressBlocks(r,IS_MOBILE_DEVICE),
                (function (e, o, n, s) {
                  const a = 70, i = -2050, d = dt.courtY, r = new t.Group();
                  r.position.set(a, 0, i);
                  if (mt.terrain?.geometry?.attributes?.position) {
                    const e = mt.terrain.geometry.attributes.position;
                    // Rebuild the visible terrain from the same height function used by
                    // player/animal movement. This prevents the eastern approach from
                    // visually or physically dropping below the ground.
                    for (let t = 0; t < e.count; t++) {
                      const terrainX = e.getX(t), terrainZ = e.getZ(t);
                      const underTempleCourt =
                        terrainX >= dt.courtXMin &&
                        terrainX <= dt.courtXMax &&
                        terrainZ >= dt.courtZMin &&
                        terrainZ <= dt.courtZMax;
                      // The visible terrain is deliberately recessed below the marble slab.
                      // Player/animal movement still uses the exact marble surface height via te().
                      // This separation removes z-fighting, brown ridge bleed-through and pits.
                      e.setY(t, underTempleCourt ? d - 3 : geo.ground(terrainX, terrainZ));
                    }
                    e.needsUpdate = true;
                    mt.terrain.geometry.computeVertexNormals();
                    mt.terrain.geometry.computeBoundingSphere();
                  }
                  const templeMarble = mt.courtMarble = new t.MeshStandardMaterial({
                    roughness:.68,metalness:0,
                    emissive: 0x010101,
                    color: 15790320,
                  });
                  // The temple court is now cut directly into the summit terrain.
                  // Keep only a shallow buried footing instead of a raised platform.
                  const foundationBase = d - 4;
                  const foundationHeight = 4;
                  const foundation = new t.Mesh(
                    new t.BoxGeometry(1300, foundationHeight, 1040),
                    o[0],
                  );
                  foundation.position.set(0, foundationBase + foundationHeight / 2, 0);
                  foundation.castShadow = true;
                  foundation.receiveShadow = true;
                  r.add(foundation);
                  // One continuous marble slab covers the entire court. A shallow box is
                  // used instead of a single plane so the floor never flickers or reveals
                  // terrain cracks when the camera is close to the surface.
                  const u = new t.Mesh(
                    new t.BoxGeometry(1312, 8, 1052),
                    templeMarble,
                  );
                  u.position.y = d;
                  u.receiveShadow = !0;
                  u.castShadow = !1;
                  r.add(u);
                  // Keep the marble slab. Low-detail backups follow the same
                  // footprint as the mobile and desktop sanctuary.
                  const backup = new t.Group();
                  backup.name="TempleLoading";
                  function solid(x,z,w,h,depth,base=4){
                    const part=new t.Mesh(new t.BoxGeometry(w,h,depth),o[1]);
                    part.position.set(x,d+base+h/2,z);
                    backup.add(part);
                  }
                  solid(-132,-48,435,54,315);
                  solid(-182,-47,334,255,265,58);
                  solid(-15,-46,44,192,186,58);
                  solid(268,-273,92,38,92);
                  for(let k=0;k<10;k++)solid(94+6.2*k,-52,6.3,54-5*k,103);
                  for(const u of [-1,1])for(const v of [-1,1])solid(268+26*u,-273+26*v,7,27,7,42);
                  solid(-646,0,8,167,1034);
                  for(const side of [-1,1])solid(0,side*516,1292,166,8);
                  mt.courtDecor=r;
                  town.courtEdge(r,d,(x,z,w,h,lo,hi)=>Ot(n+a+x,s+i+z,w,h,0,"temple-wall",d+lo,d+hi),o[1]);
                  r.add(backup);
                  const templeFallbackChildren = [backup];
                  if (
                    !addPurchasedFirstTemple(
                      r,
                      d,
                      n + a,
                      s + i,
                      templeFallbackChildren,
                    )
                  ) {
                    // On mobile the 28 MB sanctuary mesh is intentionally
                    // decoded after play begins. Preserve exactly the old
                    // fallback children so the late swap cannot remove fire,
                    // smoke, the laver or other effects added below.
                    pendingFirstTemplePlacement = {
                      parent: r,
                      courtY: d,
                      worldCenterX: n + a,
                      worldCenterZ: s + i,
                      removableChildren: templeFallbackChildren,
                    };
                  }
                  // Measured inner rim of the fitted large bronze basin.
                  const fill=mt.basinWater=new t.Mesh(new t.CircleGeometry(17.55,64),
                    new t.MeshBasicMaterial({color:0x29778b}));
                  fill.name="Water inside bronze basin";
                  fill.rotation.x=-Math.PI/2;
                  fill.position.set(217.85,d+72.85,107.49);
                  r.add(fill);
                  registerCourt(n+a,s+i,d);
                  mt.altarFire = new t.Vector3(dt.altarX,dt.altarTopY+1,dt.altarZ);
                  // One shadow-free light keeps the Temple readable at night.
                  // It is enabled only while David is near the Temple Mount.
                  const templeNightLight = new t.PointLight(
                    16765872,
                    0,
                    980,
                    1.45,
                  );
                  templeNightLight.position.set(90, d + 345, 0);
                  templeNightLight.castShadow = false;
                  r.add(templeNightLight);
                  mt.templeNightLight = templeNightLight;
                  // Do not recreate the later procedural bronze basin. The purchased
                  // model contains the original authored laver restored in the GLB.
                  e.add(r);
                })(r, c, o, n);
              (function (e, o, n) {
                const candidates = [];
                for (const [start, end, width] of Xt) {
                  const dx = end[0] - start[0];
                  const dz = end[1] - start[1];
                  const length = Math.hypot(dx, dz);
                  const count = Math.max(1, Math.floor(length / 330));
                  for (let index = 0; index <= count; index++) {
                    const amount = index / count;
                    const cx = t.MathUtils.lerp(start[0], end[0], amount);
                    const cz = t.MathUtils.lerp(start[1], end[1], amount);
                    const side = (index + candidates.length) % 2 ? 1 : -1;
                    const offset = Math.min(34, Math.max(22, width * 0.36));
                    candidates.push([
                      cx - (dz / (length || 1)) * offset * side,
                      cz + (dx / (length || 1)) * offset * side,
                    ]);
                  }
                }
                const accepted = [];
                for (const [a, i] of candidates) {
                  const worldX = o + a;
                  const worldZ = n + i;
                  if (
                    !Kt(worldX, worldZ, -130) ||
                    jt(new t.Vector3(worldX, te(worldX, worldZ) + 36, worldZ), 14) ||
                    accepted.some(([x, z]) => Math.hypot(x - a, z - i) < 170)
                  ) continue;
                  accepted.push([a, i]);
                  fe(e, o, n, a, i);
                }
              })(r, o, n),
                batchJerusalemStaticGeometry(r),
                i.add(r),
                (mt.jerusalem = r);
            })(Ft[0]),
              (function () {
                // The two olive regions share one prebuilt set of foliage buffers.
                createMountOfOlivesGrove();
              })(),
              createDistantMountainHorizon(),
              (function () {
                const e = new t.LineBasicMaterial({
                    color: 5984583,
                    transparent: !0,
                    opacity: 0.75,
                  }),
                  o = new t.Group();
                for (let n = 0; n < 13; n++) {
                  const s = new t.BufferGeometry().setFromPoints([
                      new t.Vector3(-8, 0, 0),
                      new t.Vector3(0, 4, 0),
                      new t.Vector3(8, 0, 0),
                    ]),
                    a = new t.Line(s, e);
                  a.position.set(
                    (n % 5) * 42,
                    25 * Math.floor(n / 5),
                    (n % 3) * 28,
                  ),
                    (a.rotation.y = (n % 4) * 0.25),
                    o.add(a);
                }
                o.position.set(500, 720, -1900),
                  (o.userData.drift = 0),
                  i.add(o),
                  (mt.birds = o);
              })(),
              [
                [-980, -2750, 0.95],
                [-720, -1550, 0.8],
                [520, -1450, 0.85],
                [430, -100, 0.75],
                [-820, 850, 0.8],
                [690, 1820, 0.85],
                [-560, 2520, 0.75],
              ].forEach((t) => oe(...t));
            oe(-1750, 850, 0.8),
              rebuildDatePalmInstances(),
              (function () {
                const { x: e, z: o, r: n } = ft, spring=new t.Group();
                spring.position.set(e,te(e,o),o);
                springEnclosure(spring,Ot,IS_MOBILE_DEVICE);
                i.add(spring);mt.gihon=spring;
                q.push({ x: e, z: o, r: n });
              })(),
              (function () {
                // Below the southern tip of the ridge, in the Tyropoeon.
                const poolX = geo.pool.x,
                  e = geo.pool.z,
                  o = new t.Group(),
                  n = ge(10849385),
                  s = ge(7889999),
                  a = new t.MeshToonMaterial({
                    color: 5212048,
                    transparent: !0,
                    opacity: 0.92,
                    side: t.DoubleSide,
                  }),
                  r = te(poolX, e),
                  c = 18,
                  l = new t.Mesh(new t.BoxGeometry(88, 18, 8), s);
                (l.position.y = -72), (l.receiveShadow = !0), o.add(l);
                // Fill the stepped pool so that only the uppermost stair remains
                // above the water line; the lower six steps are submerged.
                const h = new t.Mesh(new t.PlaneGeometry(304, 224), a);
                (h.rotation.x = -Math.PI / 2), (h.position.y = -7.5), o.add(h);
                const damp=new t.MeshStandardMaterial({color:0x766950,roughness:.32});
                const soaked=new t.MeshStandardMaterial({color:0x48554a,roughness:.2});
                for (let e = 0; e < 7; e++) {
                  const slab=e>1?soaked:e===1?damp:n;
                  const s = 9 * -e,
                    a = 340 - e * c * 2,
                    i = 260 - e * c * 2,
                    r = new t.Mesh(new t.BoxGeometry(a, 9, c), slab);
                  r.position.set(0, s, i / 2 - 9), o.add(r);
                  const l = r.clone();
                  (l.position.z = -i / 2 + 9), o.add(l);
                  const h = Math.max(20, i - 36),
                    d = new t.Mesh(new t.BoxGeometry(c, 9, h), slab);
                  d.position.set(a / 2 - 9, s, 0), o.add(d);
                  const p = d.clone();
                  (p.position.x = -a / 2 + 9), o.add(p);
                }
                o.position.set(poolX, r + 12.5, e),
                  i.add(o),
                  (mt.siloam = o),
                  q.push({ x: poolX, z: e, r: geo.pool.r, name: "쉴로악흐" });
              })();
          })(),
          (function () {
            const e = new t.Mesh(
              new t.RingGeometry(283, 292, 72),
              new t.MeshBasicMaterial({
                color: 15124576,
                side: t.DoubleSide,
                transparent: !0,
                opacity: 0.75,
              }),
            );
            (e.rotation.x = -Math.PI / 2),
              i.add(e),
              (mt.goal = e),
              (function () {
                const e = new t.Group(),
                  o = ge(11969151),
                  n = ge(8150085);
                ge(6833192);
                const campStoneFar = new t.Group();
                campStoneFar.name = "CampStoneFarLOD";
                const campStonePlacements = [];
                for (let n = 0; n < 18; n++) {
                  const s = (n / 18) * Math.PI * 2;
                  if (Math.abs(Math.sin(s)) < 0.2 && Math.cos(s) < 0) continue;
                  const a = new t.Mesh(new t.BoxGeometry(38, 22, 18), o);
                  const localX = 326 * Math.sin(s);
                  const localZ = 240 * Math.cos(s);
                  a.position.set(localX, 11, localZ),
                    (a.rotation.y = s),
                    (a.castShadow = !1),
                    (a.receiveShadow = !0),
                    campStoneFar.add(a),
                    campStonePlacements.push({
                      x: localX,
                      z: localZ,
                      rotation: s,
                    });
                }
                e.add(campStoneFar);
                const stoneTextureLoader = new t.TextureLoader();
                const stoneMap = stoneTextureLoader.load(
                  "./assets/models/camp_stone_basecolor.jpg",
                );
                stoneMap.colorSpace = t.SRGBColorSpace;
                stoneMap.anisotropy = Math.min(
                  2,
                  c?.capabilities?.getMaxAnisotropy?.() || 1,
                );
                const stoneNormalMap = stoneTextureLoader.load(
                  "./assets/models/camp_stone_normal.jpg",
                );
                stoneNormalMap.anisotropy = 1;
                const detailedStoneMaterial = new t.MeshStandardMaterial({
                  color: 0xffffff,
                  map: stoneMap,
                  normalMap: stoneNormalMap,
                  roughness: 0.92,
                  metalness: 0,
                });
                const detailedStoneGeometry = new t.BoxGeometry(38, 22, 18, 2, 2, 2);
                const campStoneNear = new t.InstancedMesh(
                  detailedStoneGeometry,
                  detailedStoneMaterial,
                  campStonePlacements.length,
                );
                campStoneNear.name = "CampStoneDetailedNearLOD";
                campStoneNear.castShadow = false;
                campStoneNear.receiveShadow = true;
                campStoneNear.frustumCulled = true;
                campStoneNear.visible = false;
                e.add(campStoneNear);
                mt.campStoneFar = campStoneFar;
                mt.campStoneNear = campStoneNear;
                mt.campStonePlacements = campStonePlacements;
                // Detailed camp furniture is loaded asynchronously so it does
                // not hold up first play.  Every holder is grounded again when
                // the travelling camp moves.
                e.userData.campProps = [];
                loadCampProp(e, {
                  name: "CampTent",
                  url: "./assets/models/camp_tent_game.glb",
                  position: [205, 35],
                  size: 260,
                  // Tripo's open/front end is the model's +Z side. Point it at
                  // the camp centre in local space, regardless of camp rotation.
                  faceCampCenter: true,
                });
                const a = createDatePalmClone();
                a &&
                  (a.position.set(292, 0, 18),
                  a.scale.setScalar(118),
                  (a.rotation.y = 1.15),
                  e.add(a)),
                  (e.userData.campTreeLocal = new t.Vector3(292, 0, 18)),
                  (e.userData.campTreeRadius = 18);
                const d = new t.Group();
                d.position.set(126, 0, -64);
                lamp(d,true);
                e.add(d);
                mt.cityTorches.push(d);
                mt.hearth=hearth(e,mergeGeometries);
                const w=oilJar();
                w.position.set(160, 11, -35), e.add(w);
                e.userData.groundAnchors = [[d,0],[w,11]];
                if (a) e.userData.groundAnchors.push([a,0]);
                else delete e.userData.campTreeLocal;
                loadCampProp(e, {
                  name: "CampHayTrough",
                  url: "./assets/models/camp_hay_trough_game.glb",
                  position: [-236, 78],
                  size: 63,
                  yaw: Math.PI / 2,
                });
                loadCampProp(e, {
                  name: "CampWaterTrough",
                  // Desktop GLB is truncated (10,944,512 of 16,132,264 bytes).
                  // Use the complete same-design asset on both profiles.
                  url: "./assets/models/mobile/camp_water_trough_game.glb",
                  position: [-204, -76],
                  size: 63,
                  yaw: Math.PI / 2,
                });
                // The obsolete four-stone cairn was removed.  It had no
                // gameplay function and read as an unexplained stone tower.
                i.add(e), (mt.goalSite = e), ce();
              })(),
              ce();
          })(),
          (function () {
            mt.aimRig && r.remove(mt.aimRig);
            const e = new t.Group();
            e.name = "DavidFirstPersonSlingRig";

            const grip=new t.Group();
            const slingSpin = new t.Group();
            slingSpin.name = "HistoricalRotatingSlingSpinPivot";
            grip.add(slingSpin);
            const slingDisplay=new t.Group();
            slingSpin.add(slingDisplay);
            const stone = stoneMesh(3.9,IS_MOBILE_DEVICE);
            stone.name = "LoadedSlingStone";
            stone.position.set(0, -41, 0);
            stone.scale.set(1.18, 0.82, 0.92);
            stone.castShadow = true;
            slingDisplay.add(stone);

            e.userData.sling = slingSpin;
            e.userData.slingDisplay = slingDisplay;
            e.userData.slingStone=stone;
            e.userData.pose=viewHands(e,grip,slingSpin,stone,IS_MOBILE_DEVICE);
            mt.arc=makeGuide(i);
            e.visible=false;
            r.add(e);mt.aimRig=e;
          })(),
          i.add(r),
          addEventListener("resize", Le),
          c.setAnimationLoop(Qe);
      })();

  // All heavy synchronous world work stays behind the loading screen. This is
  // the stage that used to run after the overlay disappeared on mobile.
  setLoadingStage(90, "finalizing");
  await paintFrame();
  placeSheepStall();
  Te();
  try {
    createSouthernJerusalemUpgrade();
  } catch (error) {
    console.error("예루샬라임 주택·골목 생성 실패:", error);
  }
  buildGateApproaches();
  plantPalacePalms();
  sconces(mt);
  mt.fittings=[i.getObjectByName("Merchant fittings"),mt.sheepShop?.getObjectByName("Sheepfold furnishings"),
    i.getObjectByName("Cedar gallery rafters"),i.getObjectByName("Cast bronze lamp brackets")].filter(Boolean).map(mesh=>{
    const origin=mesh.getWorldPosition(new t.Vector3());
    if(mesh.name==="Cast bronze lamp brackets")origin.set(-45,mt.palaceDeck,-1062);
    return [mesh,origin];
  });
  if (southernJerusalemUpgrade.proceduralGroup)
    mt.updateAtmosphere = installAtmosphere(i,mt,southernJerusalemUpgrade,
      IS_MOBILE_DEVICE,te,samplePlayerSurface,pt,z);
  mt.east=eastWorld(i,mt.terrain,IS_MOBILE_DEVICE);
  mt.outposts=outposts(i,te,(x,z)=>!rift.outside(x,z,245)&&rift.shore(x,z)>260&&!Wadi.inside(x,z),IS_MOBILE_DEVICE,()=>mt.openTent);
  mt.lakeHunter=lakeEncounter(i,IS_MOBILE_DEVICE,rift.depth);
  mt.crossingView=outletBridge(i,Ot,IS_MOBILE_DEVICE);
  mt.north=highlands(i,mt,Ot,IS_MOBILE_DEVICE,marketText("가축 보호소"),stageLakeTiles());
  mt.landmarks=landmarks(i,Ot,IS_MOBILE_DEVICE);
  terrainField(mt.terrain.geometry,geo.ground,(x,y,z)=>
    .19+.29*(1-t.MathUtils.smoothstep(Math.abs(x-geo.kidron(z)),240,1530))+.11*t.MathUtils.smoothstep(-z,1100,3800));
  finishTerrain(mt.terrain.material,IS_MOBILE_DEVICE,"central");
  mt.landTiles=geo.tileGround(mt.terrain);
  // Each tile owns its indices. Test each triangle run independently
  // for camera and sun, leaving the original collision geometry intact.
  for(const tile of mt.landTiles||[])clipGround(tile,!IS_MOBILE_DEVICE);
  mt.scree=screeField(i,IS_MOBILE_DEVICE,geo.ground,(x,z)=>{
    if(rift.outside(x,z,16)||rift.shore(x,z)<205)return false;
    if(z< -3800)return z> -30000&&x<8200&&Math.abs(x-north.road(z))>126&&!north.towns.some(q=>Math.hypot((x-q.x)/q.rx,(z-q.z)/q.rz)<1.32)&&
      !north.camps.some(p=>Math.abs(p[0]-x)<289&&Math.abs(p[1]-z)<289)&&north.basin(x,z)>230;
    return x>3800||Math.abs(x)>2470&&!geo.nearCave(x,z,105);
  },weatheredStone,mt.dirtNormal);
  mt.impacts=createImpacts(i,IS_MOBILE_DEVICE);
  mt.duel=clubFight(i,IS_MOBILE_DEVICE,landClub,()=>Ut(145,.13,.055,"triangle",-97));
  mt.wadi=buildWadi(i,geo.ground,IS_MOBILE_DEVICE,Ot,mt.terrain.userData.air);
  mt.jericho=buildJericho(i,geo.ground,Ot,IS_MOBILE_DEVICE);
  mt.flints=scatter(i,IS_MOBILE_DEVICE,(x,y,z)=>jt({x,y:y+pt,z},21)||
    mt.wells?.some(w=>Math.hypot(x-w.x,z-w.z)<85)||
    (mt.goalSite&&Math.hypot(x-mt.goalSite.position.x,z-mt.goalSite.position.z)<240));
  mt.dog??=new Sheepdog(IS_MOBILE_DEVICE);i.add(mt.dog);
  mt.sky??=installFlight();
  mt.guide=createGuide(isSheepBlockedAt);
  if(!lessonMode)mt.guide.build(mt.goalSite?.position);
  mt.guideDirty=false;
  mt.huntGuide=createGuide(predatorBlocked);
  if(!lessonMode)mt.huntGuide.build(mt.goalSite?.position);
  // The temple has a culled parent. Removing its light from the render list
  // invalidates every lit shader at the city/desert boundary, even by day.
  // Keep the original world transform and the existing night/distance fade.
  if(mt.templeNightLight)i.attach(mt.templeNightLight);
  mt.torchPool=Array.from({length:lightingPerformance.maxLocalPointLights},()=>{
    const light=new t.PointLight(0xffae61,0,430,1.25);
    i.add(light);
    return light;
  });
  mt.handLight = new t.PointLight(0xffb667,0,510,1.15);
  i.add(mt.handLight);
  mt.restoredGame = e && no();
  // Build once behind the loading overlay instead of hitching at the gate.
  getCitizenGrid();
  // Desktop has already decoded the four templates. Clone their rigs now
  // instead of measuring four skinned bounds on the frame of gate entry.
  if(!IS_MOBILE_DEVICE&&!lessonMode)await settleWithin(ensureCityCitizens(),2400,"City rigs");
  mt.riverSteps=splash(i,IS_MOBILE_DEVICE);
  mt.miniView??=miniControls(document.getElementById("minimap"),mt);
  if(lessonMode!=="about")mt.fieldMap=fieldMap(southernJerusalemUpgrade,mt.gateFlights,dt?.points,mt);
  if(lessonMode)setupJourney();
  mt.lighting=daylight(c,i,h,d,p,mt,IS_MOBILE_DEVICE);
  // Compile the outlying river and ridge materials once with the same
  // lights as the play view, even if starting inside Jerusalem.
  (i.userData.prewarm??=[]).push(...[mt.east.water,mt.east.rock,mt.north.material,mt.north.volcanic].map(m=>{
    const mesh=new t.Mesh(mt.terrain.geometry,m);mesh.receiveShadow=true;return mesh;
  }));
  for(const citizen of mt.cityCitizens)citizen.traverse(o=>{
    if(o.isMesh&&o.material)i.userData.prewarm.push(o);
  });
  mt.runnerDetail??=runnerDetail(IS_MOBILE_DEVICE);
  settleScenery(i,mt,performanceState.cityStaticBatches);
  // The two architectural LODs have private indices and fixed vertices.
  // Never apply this to a waving awning, a skinned mesh or a shared prop.
  i.traverse(o=>{
   if(o.name==='Quarter houses'&&o.userData.lod&&o.isMesh&&!o.isInstancedMesh)clipGround(o)
  });
  setLoadingStage(94, "graphics");
  await paintFrame();
  await finishStartupWarmup(
    loadingScreen,
    loadingBar,
    loadingPercent,
    loadingStatus,
  );
  await revealPlayableGame(
    loadingScreen,
    loadingBar,
    loadingPercent,
    loadingStatus,
  );
  scheduleDeferredMobileAssetWarmup();
  if (!n&&!lessonMode) {
    performanceState.firstLookUntil=performance.now()+1200;
    c.domElement.requestPointerLock?.();
  }
  if(!playerInCity(-70) || mt.player.position.z> -827.5)eo(
    `다비드의 도시 · 성전산 · 키드론 골짜기 · 올리브산
성문과 골목을 따라 성전산까지 올라갈 수 있습니다.`,
  );
}
(Lt.wind.loop = !0), (Lt.birds.loop = !0), (Lt.night.loop = !0);
const Ft = [
    {
      name: "예루샬라임",
      x: 0,
      z: 0,
      r: 2280,
      size: "capital",
      wallR: 2100,
      wallRX: 980,
      wallRZ: 3000,
    },
  ],
  Wt = "3.50.8",
  SAVE_SCHEMA_VERSION = 3,
  SAVE_PRIMARY_KEY = "shepherdGame3DSave",
  SAVE_BACKUP_KEY = "shepherdGame3DSaveBackup",
  qt = { x: -1180, z: 1650 };
const SAVE_DB_NAME = "protectTheFlockSaves";
const SAVE_DB_STORE = "gameSaves";
const SAVE_DB_SLOT = "latest";
let indexedSaveCache = null;
let saveDatabasePromise = null;
function Nt(t, e, o, n = "solid") {
  z.push({ shape: "circle", x: t, z: e, r: o, type: n });
  collisionRevision++;
}
function Ot(t, e, o, n, s = 0, a = "building", yMin = -Infinity, yMax = Infinity) {
  z.push({ shape: "rect", x: t, z: e, w: o, d: n, rotation: s, type: a, yMin, yMax });
  if(a==="galileeTile"){z[z.length-1].type="galileeWall";z[z.length-1].roofTile=true;}
  collisionRevision++;
}
const COLLISION_CELL_SIZE = 320;
let collisionRevision = 0,
  indexedCollisionRevision = -1,
  collisionQueryStamp = 0;
const collisionGrid = new Map(),
  globalCollisionObjects = [];
function collisionCellKey(x, z) {
  // The world spans fewer than 256 cells per axis. No key strings in
  // camera sweeps, citizen path checks or flock collision loops.
  return x*65536+z;
}
function rebuildCollisionIndex() {
  collisionGrid.clear();
  globalCollisionObjects.length = 0;
  for (const collider of z) {
    let halfX, halfZ;
    if ("rect" === collider.shape) {
      const cos = Math.abs(Math.cos(collider.rotation || 0)),
        sin = Math.abs(Math.sin(collider.rotation || 0));
      halfX = 0.5 * (cos * collider.w + sin * collider.d);
      halfZ = 0.5 * (sin * collider.w + cos * collider.d);
    } else {
      halfX = halfZ = collider.r;
    }
    // The landing query uses one bucket. Include David's clearance even
    // when a rotated roof edge sits just across a cell boundary.
    if (collider.type==="building" || collider.type==="wall" || collider.type==="spring-rock") {
      halfX+=25;
      halfZ+=25;
    }
    // Account for the radius of a stone including diagonal rect corners.
    halfX+=5;halfZ+=5;
    const minX = Math.floor((collider.x - halfX) / COLLISION_CELL_SIZE),
      maxX = Math.floor((collider.x + halfX) / COLLISION_CELL_SIZE),
      minZ = Math.floor((collider.z - halfZ) / COLLISION_CELL_SIZE),
      maxZ = Math.floor((collider.z + halfZ) / COLLISION_CELL_SIZE),
      occupiedCells = (maxX - minX + 1) * (maxZ - minZ + 1);
    if (occupiedCells > 196) {
      globalCollisionObjects.push(collider);
      continue;
    }
    for (let cellX = minX; cellX <= maxX; cellX++)
      for (let cellZ = minZ; cellZ <= maxZ; cellZ++) {
        const key = collisionCellKey(cellX, cellZ);
        let bucket = collisionGrid.get(key);
        bucket || (collisionGrid.set(key, (bucket = [])));
        bucket.push(collider);
      }
  }
  indexedCollisionRevision = collisionRevision;
}
const playerPlatforms = new Set(["galileeWall","ruin","spring-rock","civic-step","camp", "building", "bridge", "parapet", "wall", "government", "palace", "lintel", "stairs", "rampart"]);
function outsideColliderHeight(collider, y, padding) {
  // Missing Y is a ground-navigation query. Preserve temple stair tolerance.
  const tolerance = playerPlatforms.has(collider.type) ? 0.001 : 5;
  return y - padding >= collider.yMax - tolerance || y + padding <= collider.yMin;
}
function colliderBlocksPoint(collider, point, clearance, verticalPadding = 0) {
  if(collider.trough && verticalPadding===pt){
    // A solid rim surrounds the recessed interior. Sheep still see a single
    // solid rectangle, even while David is standing in it.
    if(colliderBlocksHorizontal(collider,point.x,point.z,-5))return false;
  }
  // A jump from the adjoining 58-unit plinth can clear short vessels
  // and land inside them. Keep their footprints closed to the player.
  if(collider.type==="temple" && verticalPadding===pt && point.y < collider.yMin+168)
    return colliderBlocksHorizontal(collider,point.x,point.z,clearance);
  return !outsideColliderHeight(collider, point.y, verticalPadding) &&
    colliderBlocksHorizontal(collider, point.x, point.z,
      (collider.type === "civic-step" || collider.type === "stairs" || collider.type === "rampart") && verticalPadding === pt ? 0 : clearance);
}
function colliderBlocksHorizontal(collider, x, zValue, clearance) {
  if ("rect" === collider.shape) {
    const dx = x - collider.x,
      dz = zValue - collider.z,
      cos = Math.cos(collider.rotation || 0),
      sin = Math.sin(collider.rotation || 0),
      localX = dx * cos - dz * sin,
      localZ = dx * sin + dz * cos;
    return (
      Math.abs(localX) < collider.w / 2 + clearance &&
      Math.abs(localZ) < collider.d / 2 + clearance
    );
  }
  return Math.hypot(x - collider.x, zValue - collider.z) <
    collider.r + clearance;
}
// Local X/Z extents from horizontal sections of first_temple_game.glb
// after the east-facing rotation and the 930-unit court fit.
function registerCourt(cx,cz,base){
  const rect=(x,z,w,d,h)=>Ot(cx+x,cz+z,w,d,0,"temple",base,base+h);
  const round=(x,w,r,h)=>{
    z.push({shape:"circle",x:cx+x,z:cz+w,r,type:"temple",yMin:base,yMax:base+h});
    collisionRevision++;
  };
  // The east is open. Three outside walls and three rows of pillars.
  const edgeX=u=>(u+461)*1294/946-647,edgeZ=v=>(v+450)*1034/895-517;
  rect(-646,0,11,1040,208);
  for(const edge of [-451,445])rect(0,edgeZ(edge),1296,10,208);
  for(const side of [-438,430]) {
    round(edgeX(-450),edgeZ(side),11,160);
    for(let j=0;j<23;j++)round(edgeX(-412+j*40.18),edgeZ(side),11,160);
  }
  for(let j=0;j<15;j++)round(edgeX(-450),edgeZ(-398+j*40.3),11,160);
  for(const w of [216,256,308,348,389])round(edgeX(-450),edgeZ(w),11,160);
  rect(-182,-47,334,265,355);
  rect(-15,-47,44,187,350);
  for(const w of [-128,34])rect(23,w,39,26,297);
  for(const w of [-98,3])round(24,w,8,204);
  // Eight wheeled stands, the large basin and the altar. Keep the incline
  // accessible up to the altar, with an unjumpable exclusion above it.
  for(let j=0;j<4;j++){
    rect(-91+47.5*j,-251,32,28,50);
    rect(-101+47.5*j,173,32,28,50);
  }
  round(218,108,41,80);
  rect(268,-280,94,80,350);
  for(const side of [-1,1]) rect(268+side*35,-233,24,14,100);
}
function forbiddenApproach(p){
  if(!dt || !isInsideTempleCourt(p.x,p.z))return false;
  const x=p.x-dt.centerX, w=p.z-dt.centerZ;
  return (x>=0 && x<=25 && w>=-80 && w<=-15) ||
    (Math.abs(x-268)<66 && w>=-338 && w<=-222);
}
function courtWarning(){
  if(typeof document==="undefined")return;
  const panel=document.querySelector("#courtWarning");
  if(!panel || performance.now()<(courtWarning.until||0))return;
  courtWarning.until=performance.now()+3250;
  panel.classList.remove("hidden");
  setTimeout(()=>panel.classList.add("hidden"),1900);
}
function campTreePoint(camp){
  // This prop is fixed between camp moves. Avoid a recursive world matrix
  // update and a new vector for every collision probe along a flock path.
  const d=camp.userData,local=d.campTreeLocal,angle=camp.rotation.y;
  if(!d.treeXZ||d.treeYaw!==angle||d.treeX!==camp.position.x||d.treeZ!==camp.position.z||
      d.treeU!==local.x||d.treeV!==local.z){
    d.treeYaw=angle;d.treeX=camp.position.x;d.treeZ=camp.position.z;d.treeU=local.x;d.treeV=local.z;
    d.treeXZ=camp.localToWorld(local.clone());
  }
  return d.treeXZ;
}
function jt(t, e = 18) {
  if(Wadi.blocked(t.x,t.y,t.z,e))return true;
  if (rift.outside(t.x,t.z)) return !0;
  indexedCollisionRevision !== collisionRevision && rebuildCollisionIndex();
  collisionQueryStamp++;
  const testCollider = (collider) => {
    if (collider._collisionQueryStamp === collisionQueryStamp) return !1;
    collider._collisionQueryStamp = collisionQueryStamp;
    return colliderBlocksPoint(collider, t, e, pt);
  };
  for (const collider of globalCollisionObjects)
    if (testCollider(collider)) return !0;
  const minX = Math.floor((t.x - e) / COLLISION_CELL_SIZE),
    maxX = Math.floor((t.x + e) / COLLISION_CELL_SIZE),
    minZ = Math.floor((t.z - e) / COLLISION_CELL_SIZE),
    maxZ = Math.floor((t.z + e) / COLLISION_CELL_SIZE);
  for (let cellX = minX; cellX <= maxX; cellX++)
    for (let cellZ = minZ; cellZ <= maxZ; cellZ++) {
      const bucket = collisionGrid.get(collisionCellKey(cellX, cellZ));
      if (!bucket) continue;
      for (const collider of bucket) if (testCollider(collider)) return !0;
    }
  if (mt.goalSite?.userData?.campTreeLocal) {
    const o = campTreePoint(mt.goalSite);
    if (
      Math.hypot(t.x - o.x, t.z - o.z) <
      mt.goalSite.userData.campTreeRadius + e
    )
      return !0;
  }
  return !1;
}
function collisionPenetrationScore(point, clearance = 18) {
  // A player can occasionally finish a frame just inside camp furniture or a
  // tree collider.  A boolean-only collision test then rejects every following
  // step, including the step that would leave the collider.  Measure overlap so
  // movement that strictly reduces it can be allowed without permitting entry.
  let score = 0;
  indexedCollisionRevision !== collisionRevision && rebuildCollisionIndex();
  collisionQueryStamp++;
  const nearby = [];
  const collect = (collider) => {
    if (collider._collisionQueryStamp === collisionQueryStamp) return;
    collider._collisionQueryStamp = collisionQueryStamp;
    nearby.push(collider);
  };
  for (const collider of globalCollisionObjects) collect(collider);
  const minX = Math.floor((point.x - clearance) / COLLISION_CELL_SIZE);
  const maxX = Math.floor((point.x + clearance) / COLLISION_CELL_SIZE);
  const minZ = Math.floor((point.z - clearance) / COLLISION_CELL_SIZE);
  const maxZ = Math.floor((point.z + clearance) / COLLISION_CELL_SIZE);
  for (let cellX = minX; cellX <= maxX; cellX++)
    for (let cellZ = minZ; cellZ <= maxZ; cellZ++) {
      const bucket = collisionGrid.get(collisionCellKey(cellX, cellZ));
      if (bucket) for (const collider of bucket) collect(collider);
    }
  for (const collider of nearby) {
    if (outsideColliderHeight(collider, point.y, pt)) continue;
    if(collider.trough && colliderBlocksHorizontal(collider,point.x,point.z,-5))continue;
    if ((collider.type === "civic-step" || collider.type === "stairs" || collider.type === "rampart") && !colliderBlocksHorizontal(collider,point.x,point.z,0)) continue;
    if ("rect" === collider.shape) {
      const dx = point.x - collider.x,
        dz = point.z - collider.z,
        cos = Math.cos(collider.rotation || 0),
        sin = Math.sin(collider.rotation || 0),
        localX = dx * cos - dz * sin,
        localZ = dx * sin + dz * cos,
        overlapX = collider.w / 2 + clearance - Math.abs(localX),
        overlapZ = collider.d / 2 + clearance - Math.abs(localZ);
      if (overlapX > 0 && overlapZ > 0) score += Math.min(overlapX, overlapZ);
    } else {
      const overlap =
        collider.r +
        clearance -
        Math.hypot(point.x - collider.x, point.z - collider.z);
      if (overlap > 0) score += overlap;
    }
  }
  if (mt.goalSite?.userData?.campTreeLocal) {
    const tree = campTreePoint(mt.goalSite),
      overlap =
        mt.goalSite.userData.campTreeRadius +
        clearance -
        Math.hypot(point.x - tree.x, point.z - tree.z);
    if (overlap > 0) score += overlap;
  }
  return score;
}
function canPlayerMoveTo(current, candidate, clearance = playerRadius) {
  if(candidate.z< -31135&&!mt.voyage&&candidate.y>Lake.surface-21&&candidate.y<Lake.surface+pt+12)
    for(const ship of mt.north.fleet)if(gunwale(ship,candidate.x,candidate.z)<clearance&&
     gunwale(ship,current.x,current.z)>gunwale(ship,candidate.x,candidate.z))return false;
  if(!mt.swim&&candidate.z< -31135&&!Lake.onPier(candidate.x,candidate.z)){
    const water=rift.depth(candidate.x,candidate.z);
    if(water>32&&(Lake.onPier(current.x,current.z)||water>=rift.depth(current.x,current.z)))return false;
  }
  if(candidate.x>4740&&candidate.x<6500&&candidate.z>9200&&candidate.z<15480){
    if(Wadi.blocked(candidate.x,current.y,candidate.z,clearance))return false;
    const a=samplePlayerSurface(current.x,current.z,current.y);
    const b=samplePlayerSurface(candidate.x,candidate.z,current.y);
    if(b>current.y-pt+.05&&b-a>2.05*Math.hypot(candidate.x-current.x,candidate.z-current.z)+.001)return false;
  }
  // Do not snap uphill through the Azazel cliff, even at short frame steps.
  if(candidate.x>4250&&candidate.x<5120&&candidate.z>2050&&candidate.z<3130){
    const rise=te(candidate.x,candidate.z)-te(current.x,current.z);
    if(rise>2.05*Math.hypot(candidate.x-current.x,candidate.z-current.z)+.001 &&
       te(candidate.x,candidate.z)>current.y-pt+.05)return false;
  }
  if(mount&&mt.camel===mount){
    const x=candidate.x,z=candidate.z;
    if(rift.depth(x,z)>10||jt(candidate,23)||Yt(x,z,58))return false;
    for(const k of [-24,32]){
      const px=x+k*Math.sin(mt.player.rotation.y),pz=z+k*Math.cos(mt.player.rotation.y);
      if(jt({x:px,y:candidate.y,z:pz},16)||rift.depth(px,pz)>11)return false;
    }
  }else if(mount && isSheepBlockedAt({x:candidate.x,y:te(candidate.x,candidate.z)+1,z:candidate.z},18))return false;
  if(isInsideTempleCourt(candidate.x,candidate.z)){
    clearance=Math.max(17,clearance);
    if(forbiddenApproach(candidate) && !forbiddenApproach(current)){
      courtWarning();
      return false;
    }
    // Do not snap up onto the plinth through its vertical side.
    if(te(candidate.x,candidate.z)>current.y-pt+10.1 &&
        te(candidate.x,candidate.z)>te(current.x,current.z)+.01)return false;
  }
  if (!jt(candidate, clearance)) return !0;
  // Reducing contact with a prop cannot authorize leaving the map.
  if (candidate.z < -29600 && rift.outside(candidate.x,candidate.z)) return false;
  // The first axis of a step may already be over a low course. Compare
  // both overlaps at the probe height so it cannot "pay" for pushing
  // the second axis into a different, taller stone before the floor snap.
  const origin=candidate.y>current.y?{x:current.x,z:current.z,y:candidate.y}:current;
  const currentOverlap = collisionPenetrationScore(origin, clearance);
  if (currentOverlap <= 0) return !1;
  return (
    collisionPenetrationScore(candidate, clearance) <
    currentOverlap - 0.001
  );
}
// Resolve the player's location separately from world queries for sheep,
// spawn sites and guards. The ellipse misses towers and the north extension.
function aboveCityWall(point) {
  if (!point || !Number.isFinite(point.y)) return false;
  if (indexedCollisionRevision!==collisionRevision) rebuildCollisionIndex();
  const bucket=collisionGrid.get(collisionCellKey(Math.floor(point.x/COLLISION_CELL_SIZE),
    Math.floor(point.z/COLLISION_CELL_SIZE)));
  if (!bucket) return false;
  for(const c of bucket) {
    if(c.type!=="rampart" && c.type!=="stairs" && c.type!=="lintel" &&
       !(c.type==="wall" && c.d!==98)) continue;
    if(point.y-pt>=c.yMax-0.01 && colliderBlocksHorizontal(c,point.x,point.z,0)) return true;
  }
  return false;
}
function playerInCity(margin=0) {
  const p=mt.player?.position;
  return !!p && (Yt(p.x,p.z,margin) || aboveCityWall(p));
}
function samplePlayerSurface(worldX, worldZ, currentPlayerY) {
  let surface = te(worldX, worldZ);
  if(worldZ< -31135 && Lake.onPier(worldX,worldZ))surface=Math.max(surface,Lake.surface+14);
  if(currentPlayerY>=-1300&&Wadi.inside(worldX,worldZ))surface=geo.ground(worldX,worldZ);
  // Level tread over the narrow gaps between the livestock stall boards.
  const deck=mt.penSite;
  if(deck&&Math.abs(worldX-deck.x)<82.5&&worldZ>=deck.z-64&&worldZ<=deck.z+68)
    surface=Math.max(surface,deck.y+5);
  const feet = currentPlayerY - pt;
  const passage=geo.passage(worldX,worldZ);
  // The open strip has no ground triangles above the mouth. Walk off its
  // lip normally instead of following the deleted face down through rock.
  if(passage && feet>passage.y+115 && worldX>=passage.lip)
    surface=geo.ground(worldX,worldZ);
  // Use the previous foot height before integrating gravity. The top itself
  // is outside the solid, so a volume test at yMax cannot detect a landing.
  if (feet < surface - 0.001) return surface;
  if (indexedCollisionRevision !== collisionRevision) rebuildCollisionIndex();
  const bucket = collisionGrid.get(collisionCellKey(
    Math.floor(worldX / COLLISION_CELL_SIZE), Math.floor(worldZ / COLLISION_CELL_SIZE),
  ));
  // A centre-only floor could let David fall between two overlapping body
  // clearances. Bridge only a narrow seam, never a free roof edge.
  const terrain = surface;
  let edges = 0, ledge = surface;
  for (const collider of bucket || []) {
    if ((collider.type === "galileeWall" || collider.type === "wall" || collider.type === "building") &&
        collider.yMax > terrain && colliderBlocksHorizontal(collider,worldX,worldZ,playerRadius)) {
      edges++;
      if (feet+0.001 >= collider.yMax) ledge = Math.max(ledge,collider.yMax);
    }
    if (playerPlatforms.has(collider.type) && collider.yMax > surface &&
        feet + 0.001 >= collider.yMax &&
        // Match the swept body at a rock edge, including seams between courses.
        colliderBlocksHorizontal(collider, worldX, worldZ, collider.type==="spring-rock"?playerRadius:collider.type==="galileeWall"&&collider.roofTile?playerRadius:0))
      surface = collider.trough && colliderBlocksHorizontal(collider,worldX,worldZ,-5)
        ? Math.max(surface,collider.yMax-collider.trough.userData.footprint.y+2)
        : collider.yMax;
  }
  return edges>1 ? Math.max(surface,ledge) : surface;
}
// A walking player must keep support through a stair turn. Test each axis
// separately so sliding along a lip remains possible, even on a long frame.
function onGateStair(p){
  const bucket=collisionGrid.get(collisionCellKey(Math.floor(p.x/COLLISION_CELL_SIZE),
    Math.floor(p.z/COLLISION_CELL_SIZE)));
  return bucket?.some(c=>(c.type==="stairs" || c.type==="civic-step") && Math.abs(c.yMax+pt-p.y)<10.01 &&
    colliderBlocksHorizontal(c,p.x,p.z,0));
}
function stepSupported(p,next){
  if(!onGateStair(p))return true;
  const floor=samplePlayerSurface(next.x,next.z,p.y+10)+pt;
  return floor>=p.y-10.001;
}

// Stop at the near side of a real vertical face. Only an intentional jump
// can start a pull-up, and ordinary jump-height obstacles use normal physics.
function catchLedge(player,dx,dz){
  const p=player.position,d=player.userData,feet=p.y-pt;
  if(d.takeoff==null || mount || d.verticalVelocity< -410 || d.climb ||
      isInsideTempleCourt(p.x,p.z,20))return false;
  const forward=Math.hypot(dx,dz);
  if(forward<.001)return false;
  const lookX=p.x+dx/forward*24,lookZ=p.z+dz/forward*24;
  const bucket=collisionGrid.get(collisionCellKey(Math.floor(lookX/COLLISION_CELL_SIZE),
    Math.floor(lookZ/COLLISION_CELL_SIZE)));
  for(const c of bucket||[]){
    const local=c.type==="galileeWall",rock=c.type==="spring-rock",rise=c.yMax-feet;
    if(!Number.isFinite(c.yMax)||c.yMin>feet+35||!colliderBlocksHorizontal(c,lookX,lookZ,local?8:0))continue;
    if(rock){
      if(d.verticalVelocity< -42||c.yMax-d.takeoff<=66||c.yMax-d.takeoff>126||rise>64||rise<14)continue;
    }else{
      if(!["galileeWall","building","wall","palace","government","rampart","lintel","ruin"].includes(c.type)||
        rise<5 || (d.verticalVelocity>=0 && (feet-d.takeoff<12||c.yMax-d.takeoff<=66)))continue;
    }
    const co=Math.cos(c.rotation),si=Math.sin(c.rotation);
    const u=(p.x-c.x)*co-(p.z-c.z)*si,v=(p.x-c.x)*si+(p.z-c.z)*co;
    const a=Math.abs(u)-c.w/2,b=Math.abs(v)-c.d/2;
    const gap=Math.max(a,b);
    if(gap<.001 || gap>24 || Math.min(a,b)>(local?-2:-12) || (a>b?c.w:c.d)<(local?8:36))continue;
    const nx=a>b?-Math.sign(u)*co:-Math.sign(v)*si;
    const nz=a>b?Math.sign(u)*si:-Math.sign(v)*co;
    if((dx*nx+dz*nz)/forward<.56)continue;
    const inset=rock?16:local?Math.min(32,Math.max(24,(a>b?c.w:c.d)*.5)):Math.min(33,(a>b?c.w:c.d)*.5);
    const start=p.clone(),end=new t.Vector3(p.x+nx*(gap+inset),c.yMax+pt,p.z+nz*(gap+inset));
    if(isInsideTempleCourt(end.x,end.z,20))continue;
    // Include the lip in the mantle arc without treating an unrelated
    // storey or an overhead bridge as an extension of this wall.
    let lip=c.yMax;
    if(!rock)for(let j=0;j<=6;j++){
      const x=p.x+nx*(gap+inset*j/6),z=p.z+nz*(gap+inset*j/6);
      const cell=collisionGrid.get(collisionCellKey(Math.floor(x/COLLISION_CELL_SIZE),Math.floor(z/COLLISION_CELL_SIZE)));
      for(const edge of cell||[])if(edge.yMax>lip && edge.yMax<=c.yMax+(local?90:75) &&
        ["galileeWall","parapet","rampart","wall","lintel"].includes(edge.type)&&
        colliderBlocksHorizontal(edge,x,z,edge.type==="rampart"?0:playerRadius))lip=edge.yMax;
    }
    if(local){
      const at=collisionGrid.get(collisionCellKey(Math.floor(end.x/COLLISION_CELL_SIZE),Math.floor(end.z/COLLISION_CELL_SIZE)));
      // Tiles and contiguous gate caps can be higher than the wall hit
      // below. Resolve the crown before sweeping across it.
      for(const q of at||[])if(q.type==="galileeWall"&&q.yMax>lip&&q.yMax<=c.yMax+90&&colliderBlocksHorizontal(q,end.x,end.z,playerRadius))lip=q.yMax;
    }
    const peak=lip+pt;
    // A narrow curtain wall has no roof behind it. Keep the landing
    // inside its width, away from the unsupported edge.
    if(local&&(a>b?c.w:c.d)>=22&&(a>b?c.w:c.d)<48){
      const depth=gap+(a>b?c.w:c.d)*.5;
      end.x=p.x+nx*depth;end.z=p.z+nz*depth;
    }
    end.y=samplePlayerSurface(end.x,end.z,peak)+pt;
    if(local&&jt(end,playerRadius)){
      for(let extra=3;extra<=24;extra+=3){
        end.x=p.x+nx*(gap+inset+extra);end.z=p.z+nz*(gap+inset+extra);
        const floor=samplePlayerSurface(end.x,end.z,peak)+pt;
        if(floor<c.yMax+pt-.01)break;
        end.y=floor;
        if(!jt(end,playerRadius))break;
      }
      if(end.y!==samplePlayerSurface(end.x,end.z,peak)+pt)continue;
    }
    if(end.y<c.yMax+pt-.01||end.y>peak+.01)continue;
    // Sweep up outside the wall, then across the top. A roof overhang,
    // a second wall or a low ceiling invalidates the entire move.
    let clear=true;
    const probe=start.clone();
    function blocked(){
      // Allow the gripping arms under a shallow eave. The centre line
      // must remain open and the final standing volume must be clear.
      const radius=local&&probe.y<peak?3:playerRadius;
      return jt(probe,radius)||jt({x:probe.x,z:probe.z,y:probe.y+2},radius);
    }
    for(let y=start.y;y<peak;y+=4){
      probe.y=y;
      if(blocked()){clear=false;break;}
    }
    for(let k=0;clear && k<=12;k++){
      probe.lerpVectors(start,end,k/12);probe.y=peak;
      if(blocked())clear=false;
    }
    probe.copy(end);
    for(let y=end.y;clear&&y<peak;y+=4){probe.y=y;if(blocked())clear=false;}
    if(!clear||local&&jt(end,playerRadius))continue;
    const travel=Math.max(0,peak-start.y-46);
    d.climb={start,end,gap,peak,travel,duration:travel/78,yaw:Math.atan2(nx,nz),time:0};
    d.verticalVelocity=0;d.wallDeparture=false;d.takeoff=null;
    return true;
  }
  return false;
}
function pullUp(player,delta){
  const d=player.userData,c=d.climb;
  const elapsed=(c.time+=delta),smooth=t.MathUtils.smoothstep;
  const stride=Math.max(0,elapsed-.12),phase=stride*9.6;
  const u=t.MathUtils.clamp((stride-c.duration)/.87,0,1);
  const glide=smooth(u,.62,.93),lift=smooth(u,.02,.62);
  const crawl=c.duration?smooth(elapsed,0,.15)*(1-smooth(u,0,.25)):0;
  const p=player.position;
  p.lerpVectors(c.start,c.end,glide);
  p.y=c.start.y+Math.min(c.travel,stride*78)+1.25*Math.sin(phase*2)*crawl+
      (c.peak-c.start.y-c.travel)*lift-(c.peak-c.end.y)*smooth(u,.93,1);
  const dy=c.yaw-player.rotation.y;
  player.rotation.y+=Math.atan2(Math.sin(dy),Math.cos(dy))*(1-Math.exp(-delta*27));
  c.blend=smooth(elapsed,0,.22)*(1-smooth(u,.65,1));
  d.poseClimb?.(u,c.gap,c.peak-p.y,crawl,phase,elapsed);
  if(u<1)return;
  d.climb=null;d.grounded=true;d.departure=null;d.verticalVelocity=0;
  d.clearFooting=p.clone();
}
function updatePlayerHeight(player, delta, jump) {
  const data = player.userData, position = player.position;
  if(data.climb)return pullUp(player,delta);
  const floor = samplePlayerSurface(position.x, position.z, position.y) + pt;
  if(data.grounded && aboveCityWall(position))data.wallDeparture=position.y;
  // Remember the last clear departure, not an airborne frame. A deeper pocket
  // may fit the player yet have no way out within the normal jump arc.
  if (data.grounded && (jump || position.y > floor+10) && data.clearFooting)
    data.departure = data.clearFooting.clone();
  if (data.grounded && !jump && position.y > floor + 10) {
    data.grounded = false;
    data.verticalVelocity = 0;
  }
  if (data.grounded && jump) {
    data.takeoff=position.y-pt;
    data.verticalVelocity = 245;
    data.grounded = false;
  }
  if (!data.grounded) {
    data.verticalVelocity -= 455 * delta;
    // Compensate for the extra gravity of long frames, using the existing
    // 60 Hz jump arc as the ceiling. Faster frames retain their original arc.
    if (data.verticalVelocity>0) {
      const cell=collisionGrid.get(collisionCellKey(Math.floor(position.x/COLLISION_CELL_SIZE),
        Math.floor(position.z/COLLISION_CELL_SIZE)));
      for(const c of cell || []) {
        if((c.type!=="stairs" && c.type!=="bridge" && c.type!=="spring-rock" && c.type!=="cave") || c.yMin<position.y+pt-0.001 ||
           c.yMin>position.y+pt+data.verticalVelocity*delta+1 ||
           !colliderBlocksHorizontal(c,position.x,position.z,c.type==="spring-rock"?playerRadius:0)) continue;
        data.verticalVelocity=0;
        return;
      }
    }
    position.y += (data.verticalVelocity + 455 * 0.5 * Math.max(0, delta - 1/60)) * delta;
    if(Wadi.low(position.x,position.y,position.z)){
      const limit=Wadi.ceiling(position.x,position.z)-pt;
      if(position.y>limit){position.y=Math.max(floor,limit);data.verticalVelocity=0}
    }
    if (position.y > floor) return;
  }
  position.y = floor;
  data.verticalVelocity = 0;
  data.grounded = true;
  if (data.departure && position.y < data.departure.y-66 &&
      position.distanceToSquared(data.departure)<650*650) {
    let exits = 0;
    for (let j=0;j<12 && !exits;j++) {
      const angle = j*Math.PI/6;
      let clear=true;
      for (let d=6;d<=48;d+=6) {
        if (jt({x:position.x+d*Math.cos(angle),z:position.z+d*Math.sin(angle),
                y:position.y+60},playerRadius)) {clear=false; break;}
      }
      if (clear) exits++;
    }
    // A narrow corridor may have a valid exit in just one direction.
    // Also recover if gravity put the body inside opposing solid faces.
    if ((!exits || jt(position,playerRadius)) && !jt(data.departure,playerRadius))
      position.copy(data.departure);
  }
  data.departure = null;
  data.takeoff=null;
  data.wallDeparture=false;
  if ((!data.clearFooting || !data.clearFooting.equals(position)) && !jt(position,playerRadius))
    (data.clearFooting ??= position.clone()).copy(position);
}
function movePlayerWithSweptCollision(player, delta) {
  // Check the whole travelled segment instead of only its end point.  This
  // prevents fast diagonal movement and frame-time spikes from crossing walls.
  const distance = Math.hypot(delta.x, delta.z);
  const steps = Math.max(1, Math.min(10, Math.ceil(distance / 5)));
  const stepX = delta.x / steps;
  const stepZ = delta.z / steps;
  // Walk over minor seams between adjacent wall sections. Airborne players
  // must clear the full height before moving across a side face.
  if(player.userData.climb)return;
  const canStep = player.userData.grounded;
  if(!canStep && !player.userData.aimingWall && catchLedge(player,delta.x,delta.z))return;
  if(canStep && aboveCityWall(player.position))player.userData.wallDeparture=player.position.y;
  if (canStep && !player.userData.clearFooting && !jt(player.position,playerRadius))
    player.userData.clearFooting=player.position.clone();
  const height = canStep ? 10 : 0;
  for (let step = 0; step < steps; step++) {
    const p = player.position;
    const xProbe = player.position.clone();
    xProbe.y += height;
    xProbe.x += stepX;
    if (canPlayerMoveTo(p, xProbe,playerRadius) && (!canStep || stepSupported(p,xProbe)))
      player.position.x = xProbe.x;
    const zProbe = player.position.clone();
    zProbe.y += height;
    zProbe.z += stepZ;
    if (canPlayerMoveTo(p, zProbe,playerRadius) && (!canStep || stepSupported(p,zProbe)))
      player.position.z = zProbe.z;
    if (canStep) {
      const stepFloor = samplePlayerSurface(p.x,p.z,p.y+height)+pt;
      if ((stepFloor>p.y || stepFloor>te(p.x,p.z)+pt+0.001) && Math.abs(stepFloor-p.y)<=height) p.y = stepFloor;
    }
  }
}
// Pull the camera in when a solid stands between it and David.
// Reuse collision buckets instead of raycasting the whole residential mesh.
function shortenCameraBoom(pivot,end) {
  if (pivot.z>=-3800 && !insideCityPerimeter(pivot.x,pivot.z) && !aboveCityWall(pivot) && !geo.nearCave(pivot.x,pivot.z,300) && Math.hypot(pivot.x-ft.x,pivot.z-ft.z)>410) return;
  if (indexedCollisionRevision!==collisionRevision) rebuildCollisionIndex();
  const count=Math.ceil(pivot.distanceTo(end)/12);
  const point=new t.Vector3();
  function blocked(fraction){
    point.lerpVectors(pivot,end,fraction);
    const cell=collisionCellKey(Math.floor(point.x/COLLISION_CELL_SIZE),Math.floor(point.z/COLLISION_CELL_SIZE));
    const bucket=collisionGrid.get(cell);
    return bucket?.some(c=>(playerPlatforms.has(c.type)||c.type==="cave"||c.type==="spring-rock"||c.type==="rough-altar"||
      c.type==="temple"||c.type==="pen-post"||c.type==="northernStone"||c.type==="shelter") && colliderBlocksPoint(c,point,4,4));
  }
  for(let j=1;j<=count;j++) {
    if(!blocked(j/count))continue;
    // Refine the contact instead of snapping the view in 12-unit increments.
    let lo=(j-1)/count,hi=j/count;
    for(let k=0;k<6;k++){
      const mid=(lo+hi)/2;
      if(blocked(mid))hi=mid;else lo=mid;
    }
    end.lerp(pivot,1-lo);
    break;
  }
}
function northBypassWidth(x, z) {
  if (x <= 0 || z >= -1400) return 0;
  return 240 * t.MathUtils.smoothstep(x, 0, 320) * Math.exp(-(((z + 2650) / 300) ** 2));
}
function Ht(t, e, o, n = 0) {
  let s = (t.wallRX || t.wallR) + n;
  const a = (t.wallRZ || t.wallR) + n,
    localX = e - t.x - northBypassWidth(e - t.x, o - t.z) +
      (e < t.x ? geo.westShoulder(o - t.z) : 0),
    localZ = o - t.z;
  // Match the visible north-east wall extension. This preserves the Kidron drop
  // outside the wall while giving the Temple Mount a usable interior forecourt.
  if (localX > 0 && localZ < -700) {
    const northBlend = Math.max(0, Math.min(1, (-localZ - 700) / 1650)),
      eastBlend = Math.max(0, Math.min(1, localX / Math.max(s, 1)));
    s += 330 * northBlend * eastBlend;
  }
  return (localX * localX) / (s * s) + (localZ * localZ) / (a * a);
}
function Kt(t, e, o = 0) {
  return Ht(Ft[0], t, e, o) < 1;
}
const Xt=town.roads;
const eastSteps=town.terraceSteps(geo.ground);

// 성내 양 이동용 도로 그래프. 양은 건물 사이를 직선으로 가로지르지
// 않고 이 도로망의 중심선을 따라가며, 각 선분의 폭은 안전 여유로 쓴다.
let citySheepRoadGraph = null;
function closestPointOnCityRoad(x, z) {
  let best = null;
  for (let index = 0; index < Xt.length; index++) {
    const [start, end, width] = Xt[index];
    const dx = end[0] - start[0];
    const dz = end[1] - start[1];
    const lengthSq = dx * dx + dz * dz || 1;
    const amount = Math.max(
      0,
      Math.min(1, ((x - start[0]) * dx + (z - start[1]) * dz) / lengthSq),
    );
    const px = start[0] + dx * amount;
    const pz = start[1] + dz * amount;
    const distance = Math.hypot(x - px, z - pz);
    if (!best || distance < best.distance) {
      best = { x: px, z: pz, distance, index, amount, width };
    }
  }
  return best;
}
function buildCitySheepRoadGraph() {
  if (citySheepRoadGraph) return citySheepRoadGraph;
  const nodes = [];
  const keyToIndex = new Map();
  const nodeIndex = (point) => {
    const key = `${point[0].toFixed(3)},${point[1].toFixed(3)}`;
    if (!keyToIndex.has(key)) {
      keyToIndex.set(key, nodes.length);
      nodes.push({ x: point[0], z: point[1], edges: [] });
    }
    return keyToIndex.get(key);
  };
  const pointsBySegment = Xt.map(([start, end]) => [
    { point: [...start], amount: 0 },
    { point: [...end], amount: 1 },
  ]);
  for (let first = 0; first < Xt.length; first++) {
    const [a, b] = Xt[first];
    const rX = b[0] - a[0];
    const rZ = b[1] - a[1];
    for (let second = first + 1; second < Xt.length; second++) {
      const [c, d] = Xt[second];
      const sX = d[0] - c[0];
      const sZ = d[1] - c[1];
      const denominator = rX * sZ - rZ * sX;
      if (Math.abs(denominator) < 1e-6) continue;
      const cax = c[0] - a[0];
      const caz = c[1] - a[1];
      const firstAmount = (cax * sZ - caz * sX) / denominator;
      const secondAmount = (cax * rZ - caz * rX) / denominator;
      if (
        firstAmount < -1e-6 ||
        firstAmount > 1 + 1e-6 ||
        secondAmount < -1e-6 ||
        secondAmount > 1 + 1e-6
      )
        continue;
      const point = [
        a[0] + rX * firstAmount,
        a[1] + rZ * firstAmount,
      ];
      pointsBySegment[first].push({ point, amount: firstAmount });
      pointsBySegment[second].push({ point, amount: secondAmount });
    }
  }
  for (const segmentPoints of pointsBySegment) {
    segmentPoints.sort((a, b) => a.amount - b.amount);
    for (let index = 1; index < segmentPoints.length; index++) {
      const start = segmentPoints[index - 1].point;
      const end = segmentPoints[index].point;
      if (Math.hypot(end[0] - start[0], end[1] - start[1]) < 0.01)
        continue;
      const from = nodeIndex(start);
      const to = nodeIndex(end);
      const distance = Math.hypot(end[0] - start[0], end[1] - start[1]);
      nodes[from].edges.push({ to, distance });
      nodes[to].edges.push({ to: from, distance });
    }
  }
  citySheepRoadGraph = { nodes };
  return citySheepRoadGraph;
}
function cityRoadPointKey(point) {
  return `${Math.round(point.x)},${Math.round(point.z)}`;
}
function cityRoadEdgeKey(first, second) {
  const a = cityRoadPointKey(first);
  const b = cityRoadPointKey(second);
  return a < b ? `${a}|${b}` : `${b}|${a}`;
}
function shortestCityRoadNodePath(startIndex, goalIndex, options = null) {
  const { nodes } = buildCitySheepRoadGraph();
  const blockedEdges = options?.blockedEdges;
  const discouragedEdges = options?.discouragedEdges;
  const cachedTree = options?.pathTreeCache?.get(startIndex);
  if (cachedTree) {
    if (!Number.isFinite(cachedTree.distances[goalIndex])) return null;
    const path = [];
    for (let at = goalIndex; at >= 0; at = cachedTree.previous[at]) {
      path.push(at);
      if (at === startIndex) break;
    }
    return {
      indices: path.reverse(),
      distance: cachedTree.distances[goalIndex],
    };
  }
  const distances = nodes.map(() => Infinity);
  const previous = nodes.map(() => -1);
  const visited = nodes.map(() => false);
  distances[startIndex] = 0;
  for (let pass = 0; pass < nodes.length; pass++) {
    let current = -1;
    for (let index = 0; index < nodes.length; index++) {
      if (
        !visited[index] &&
        (current < 0 || distances[index] < distances[current])
      )
        current = index;
    }
    if (current < 0 || !Number.isFinite(distances[current])) break;
    // Route selection evaluates many destinations from the same two
    // road exits. Build the complete tree once when a cache is supplied;
    // otherwise a normal sheep query can still stop at its requested goal.
    if (current === goalIndex && !options?.pathTreeCache) break;
    visited[current] = true;
    for (const edge of nodes[current].edges) {
      const edgeKey = cityRoadEdgeKey(nodes[current], nodes[edge.to]);
      if (blockedEdges?.has(edgeKey)) continue;
      const repeatPenalty = discouragedEdges?.has(edgeKey)
        ? 180 + edge.distance * 1.4
        : 0;
      const nextDistance = distances[current] + edge.distance + repeatPenalty;
      if (nextDistance < distances[edge.to]) {
        distances[edge.to] = nextDistance;
        previous[edge.to] = current;
      }
    }
  }
  if (options?.pathTreeCache)
    options.pathTreeCache.set(startIndex, { distances, previous });
  if (!Number.isFinite(distances[goalIndex])) return null;
  const path = [];
  for (let at = goalIndex; at >= 0; at = previous[at]) {
    path.push(at);
    if (at === startIndex) break;
  }
  return { indices: path.reverse(), distance: distances[goalIndex] };
}
function makeCitySheepPath(startX, startZ, goalX, goalZ, options = null) {
  const startRoad = closestPointOnCityRoad(startX, startZ);
  const goalRoad = closestPointOnCityRoad(goalX, goalZ);
  if (!startRoad || !goalRoad) return [];
  if (startRoad.index === goalRoad.index && !options?.forceGraphRoute) {
    return [
      { x: startRoad.x, z: startRoad.z },
      { x: goalRoad.x, z: goalRoad.z },
    ];
  }
  const graph = buildCitySheepRoadGraph();
  const startSegment = Xt[startRoad.index];
  const goalSegment = Xt[goalRoad.index];
  const nodeFor = (point) =>
    graph.nodes.findIndex(
      (node) => node.x === point[0] && node.z === point[1],
    );
  const startCandidates = [startSegment[0], startSegment[1]];
  const goalCandidates = [goalSegment[0], goalSegment[1]];
  let best = null;
  for (const startPoint of startCandidates) {
    if (options?.blockedWaypoints?.has(cityRoadPointKey({ x: startPoint[0], z: startPoint[1] })))
      continue;
    for (const goalPoint of goalCandidates) {
      const startIndex = nodeFor(startPoint);
      const goalIndex = nodeFor(goalPoint);
      const route = shortestCityRoadNodePath(startIndex, goalIndex, options);
      if (!route) continue;
      const total =
        Math.hypot(startRoad.x - startPoint[0], startRoad.z - startPoint[1]) +
        route.distance +
        Math.hypot(goalRoad.x - goalPoint[0], goalRoad.z - goalPoint[1]);
      if (!best || total < best.total) best = { total, route };
    }
  }
  if (!best)
    return options?.requireConnectedRoute
      ? []
      : [{ x: goalRoad.x, z: goalRoad.z }];
  return [
    { x: startRoad.x, z: startRoad.z },
    ...best.route.indices.map((index) => ({
      x: graph.nodes[index].x,
      z: graph.nodes[index].z,
    })),
    { x: goalRoad.x, z: goalRoad.z },
  ];
}
function nearestClearCityRoadPoint(x, z, clearance = 24) {
  const nearest = closestPointOnCityRoad(x, z);
  if (!nearest) return null;
  if (!jt(nearest, clearance)) return nearest;
  const [start, end] = Xt[nearest.index];
  for (let step = 1; step <= 12; step++) {
    for (const direction of [-1, 1]) {
      const amount = Math.max(
        0,
        Math.min(1, nearest.amount + direction * step * 0.035),
      );
      const point = {
        x: start[0] + (end[0] - start[0]) * amount,
        z: start[1] + (end[1] - start[1]) * amount,
      };
      if (!jt(point, clearance)) return point;
    }
  }
  let bestClear = null;
  for (const [start, end] of Xt) {
    for (let step = 0; step <= 20; step++) {
      const amount = step / 20;
      const point = {
        x: start[0] + (end[0] - start[0]) * amount,
        z: start[1] + (end[1] - start[1]) * amount,
      };
      if (jt(point, clearance)) continue;
      const distance = Math.hypot(point.x - x, point.z - z);
      if (!bestClear || distance < bestClear.distance) {
        bestClear = { ...point, distance };
      }
    }
  }
  return bestClear;
}
function Zt(t, e, o = 95) {
  return Xt.some(
    ([n, s, a]) =>
      (function (t, e, o, n, s, a) {
        const i = s - o,
          r = a - n,
          c = i * (t - o) + r * (e - n);
        if (c <= 0) return Math.hypot(t - o, e - n);
        const l = i * i + r * r;
        if (l <= c) return Math.hypot(t - s, e - a);
        const h = c / l;
        return Math.hypot(t - (o + h * i), e - (n + h * r));
      })(t, e, n[0], n[1], s[0], s[1]) < Math.max(o, 0.72 * a),
  );
}
function Yt(t, e, o = 0) {
  return Ft.some((n) => Ht(n, t, e, o) < 1);
}
// The navigation grid tests the same ground-height collision volume as
// David. Keep away from the map edge, cave ceilings and steep cliff lips.
function predatorBlocked(p,pad){
  return rift.outside(p.x,p.z,pad)||rift.saline(p.x,p.z)||rift.depth(p.x,p.z)>4 ||
    Yt(p.x,p.z,-70) || geo.passage(p.x,p.z)!=null ||
    jt({x:p.x,z:p.z,y:p.y-5+pt},pad) || he(p.x,p.z,18)>.82;
}
function wildSpawn(origin,index,camp=null){
  const guide=mt.huntGuide;
  if(guide.closed(origin.x,origin.z,17))return null;
  for(let j=0;j<48;j++){
    const angle=Math.random()*Math.PI*2,radius=720+420*Math.random()+50*index;
    const p={x:origin.x+Math.sin(angle)*radius,z:origin.z+Math.cos(angle)*radius};
    if((camp&&Math.hypot(p.x-camp.x,p.z-camp.z)<440)||guide.closed(p.x,p.z,32) || he(p.x,p.z)>.62 ||
       insideCityPerimeter(p.x,p.z) || geo.nearCave(p.x,p.z,44) ||
       mt.enemies.some(e=>Math.hypot(e.position.x-p.x,e.position.z-p.z)<82))continue;
    const path=guide.route(p,origin);
    if(path)return {p,path};
  }
  return null;
}
function pursueWildAnimal(animal,target,delta,now){
  const p=animal.position,d=animal.userData,guide=mt.huntGuide;
  if(d.recoil>0){
    d.recoil=Math.max(0,d.recoil-delta);
    const bend=Math.sin(Math.PI*d.recoil/d.recoilMax);
    animal.rotation.x=bend*(d.recoilMax>.3?-.48:-.17);
    p.y=te(p.x,p.z)+1+bend*(d.recoilMax>.3?11:2);
    return "recover";
  }
  const leap=pounce(animal,target,delta,guide,te);
  if(leap)return leap;
  const goal=target.position,gap=Math.hypot(goal.x-p.x,goal.z-p.z);
  // A short horizontal distance does not give a bite through stone.
  if(gap<=(d.contact||42)+2 && Math.abs(te(goal.x,goal.z)-te(p.x,p.z))<=32 &&
     !guide.closed(p.x,p.z,16) && guide.clear(p,goal,13)){
    d.blockedTime=0;
    return "recover";
  }
  const path=d.huntPath,last=path?.at(-1);
  if(d.huntTarget!==target || (last && Math.hypot(goal.x-last.x,goal.z-last.z)>42 && now>=d.huntRefresh)){
    d.huntPath=null;d.huntRefresh=0;d.huntTarget=target;
  }
  if(!d.huntPath && now>=(d.huntRefresh||0)){
    d.huntPath=guide.route(p,goal);d.huntRefresh=now+400;
    d.huntIndex=0;
  }
  const route=d.huntPath;
  if(route){
    let k=d.huntIndex||0;
    while(k<route.length && Math.hypot(p.x-route[k].x,p.z-route[k].z)<.01)k++;
    // Cut corners only when the entire shortcut is clear.
    if(now>=(d.shortcutAt||0)){
      for(let j=Math.min(k+4,route.length-1);j>k;j--)
        if(guide.clear(p,route[j],18)){k=j;break;}
      d.shortcutAt=now+320;
    }
    d.huntIndex=k;
    if(k<route.length){
      const dx=route[k].x-p.x,dz=route[k].z-p.z;
      const f=Math.min(1,d.speed*delta/Math.hypot(dx,dz));
      const next={x:p.x+dx*f,z:p.z+dz*f};
      if(guide.clear(p,next,17)){
        p.x=next.x;p.z=next.z;
        animal.rotation.y=Math.atan2(dx,dz);
        d.blockedTime=0;
        return "move";
      }
    }
    d.huntPath=null;d.huntRefresh=0;
  }
  d.blockedTime=(d.blockedTime||0)+delta;
  if(target!==mt.player){d.targetEntity=mt.player;d.nextTargetAt=now+2500;}
  // A moving camp, inaccessible ledge or blocked exit can invalidate a path.
  // Retire without a kill reward instead of leaving an active frozen threat.
  return d.blockedTime>2?"retire":"wait";
}
function isSheepBlockedAt(point, clearance = 24) {
  if (!point || !Number.isFinite(point.x) || !Number.isFinite(point.z)) return !0;
  if (rift.depth(point.x,point.z)>7||jt(point, clearance)) return !0;
  // Sheep never enter Jerusalem. This also prevents a sheep from being
  // squeezed into a wall segment while trying to follow a player through a gate.
  if (Yt(point.x, point.z, 72 + clearance)) return !0;
  const pen=mt.penSite;
  if (
    pen &&
    Math.hypot(
      point.x - pen.x,
      point.z - pen.z,
    ) <
      158 + clearance
  )
    return !0;
  if (
    mt.siloam &&
    Math.hypot(point.x - mt.siloam.position.x, point.z - mt.siloam.position.z) <
      218 + clearance
  )
    return !0;
  return !1;
}
function isNearJerusalemWall(point) {
  if (!point) return false;
  const wallBand = Ht(Ft[0], point.x, point.z, 0);
  return wallBand > 0.68 && wallBand < 1.48;
}
function findSheepWallEscape(point, clearance = 38) {
  const city = Ft[0];
  let outwardX = point.x - city.x;
  let outwardZ = point.z - city.z;
  let length = Math.hypot(outwardX, outwardZ);
  if (length < 0.001) {
    outwardX = 0;
    outwardZ = 1;
    length = 1;
  }
  outwardX /= length;
  outwardZ /= length;
  for (let distance = 24; distance <= 1200; distance += 24) {
    const x = point.x + outwardX * distance;
    const z = point.z + outwardZ * distance;
    const candidate = { x, y: te(x, z) + 5, z };
    if (!isSheepBlockedAt(candidate, clearance)) return candidate;
  }
  return null;
}
function _t(e, o, forSheep = false) {
  const n = [[e, o]];
  for (let t = 1; t <= 24; t++) {
    const s = 95 * t;
    for (let t = 0; t < 20; t++) {
      const a = (t / 20) * Math.PI * 2;
      n.push([e + Math.sin(a) * s, o + Math.cos(a) * s]);
    }
  }
  for (const [e, o] of n)
    if (
      !(
        rift.outside(e,o) ||
        he(e, o) > 0.68 ||
        (forSheep && isSheepBlockedAt({x:e,z:o},30)) ||
        (!forSheep && forbiddenApproach({x:e,z:o})) ||
        jt(new t.Vector3(e, te(e, o) + 4, o), 28)
      )
    )
      return { x: e, z: o };
  return { x: qt.x, z: qt.z };
}
function Jt(t, e, savedFloor) {
  const player = mt.player;
  player.userData.climb=null;player.userData.takeoff=null;
  player.userData.restoreFallPose?.();
  player.userData.airTime=player.userData.landTime=0;
  player.userData.cameraFloor=undefined;
  player.userData.wallDeparture=false;
  player.userData.departure = player.userData.clearFooting = null;
  player.userData.grounded = true;
  player.userData.verticalVelocity = 0;
  if (Number.isFinite(savedFloor) && !rift.outside(t,e)) {
    // Recover an old save on a lower wall ledge under the rebuilt turn.
    // Verify the old support before moving anyone, including near gate arches.
    for(const {course} of mt.gateFlights||[]){
      const turn=course.at(-2),landing=course.at(-1);
      if(Math.hypot(t-turn.x,e-turn.z)>115 || savedFloor<=te(t,e)+60 ||
         savedFloor>=landing.y-25)continue;
      if(!z.some(c=>["wall","lintel","rampart"].includes(c.type) &&
          Math.abs(c.yMax-savedFloor)<.001 && colliderBlocksHorizontal(c,t,e,0)))continue;
      const safe={x:turn.x,y:landing.y+1+pt,z:turn.z};
      if(!jt(safe,playerRadius) && !forbiddenApproach(safe)){
        player.position.copy(safe);
        return safe;
      }
    }
    // The new crowns are higher. Recover pre-rebuild wall saves only on
    // verified rampart footprints, never inside or beneath a gate.
    if(savedFloor>te(t,e)+140){
      const crown=mt.rampartRoute?.reduce((best,p)=>{
        const d=Math.hypot(t-p.x,e-p.z);
        return d<best.d?{p,d}:best;
      },{d:49});
      if(crown?.p && savedFloor<crown.p.y-10 &&
          z.some(c=>c.type==="wall" && colliderBlocksHorizontal(c,t,e,0))){
        const safe={x:crown.p.x,z:crown.p.z,y:crown.p.y+1+pt};
        if(!jt(safe,playerRadius)){
          player.position.copy(safe);
          return safe;
        }
      }
    }
    const floor = samplePlayerSurface(t, e, savedFloor + pt);
    const point = { x: t, y: floor + pt, z: e };
    if (Math.abs(savedFloor-floor)<0.001) {
      // A v2.4.0 wall save can now be inside a new watchtower tread.
      // Lift only a verified old crown, never a save underneath a gate.
      if (jt(point,playerRadius) && z.some(c=>(c.type==="wall" || c.type==="lintel") &&
          Math.abs(c.yMax-savedFloor)<0.001 && colliderBlocksHorizontal(c,t,e,0))) {
        for(const c of z) {
          if(c.type==="rampart" && c.yMax>point.y-pt && colliderBlocksHorizontal(c,t,e,0))
            point.y=c.yMax+pt;
        }
      }
      if(!jt(point,playerRadius) && !forbiddenApproach(point)) {
        player.position.copy(point);
        return point;
      }
    }
  }
  const o = _t(t, e);
  return mt.player.position.set(o.x, te(o.x, o.z) + pt, o.z), o;
}
function Qt(t) {
  if (D === t) return;
  if (!lessonMode && (t==='사해'||t==='쇼므론 산지') && !visitedRegions.has(t)) {
    visitedRegions.add(t);
    track(t==='사해'?'dead_sea_visit':'shomron_visit');
  }
  D = t;
  const o = e("#worldRegionLabel");
  if (!o) return;
  o.textContent = window.ShepherdI18n?.tr?.(t) || t;
  o.classList.add("show");
  clearTimeout(Qt.timer);
  Qt.timer = setTimeout(() => o.classList.remove("show"), 4500);
}
function $t(e, o) {
  return geo.ground(e, o);
}
function plantPalacePalms(){
  const sites=[];
  for(const side of [-1,1]){
    for(const [offset,w] of [[422,-1145],[422,-959],[252,-754]]){
      const x=-45+side*offset,y=te(x,w);
      if(jt({x,y:y+pt,z:w},32))continue;
      sites.push({x,y,z:w});
      z.push({shape:"circle",x,z:w,r:11,type:"palace-palm",yMin:y-12,yMax:y+136});
      collisionRevision++;
    }
  }
  // Flank the porticoes, leaving the columns, doors and approach open.
  for(const [kind,offset,front,back,size] of [
    ["palace",355,152,-172,.82],["government",264,153,-129,.72]
  ]){
    const slab=z.find(c=>c.type===kind);
    for(const side of [-1,1])for(const depth of [front,back]){
      const x=slab.x+side*offset;
      const w=slab.z+depth,y=slab.yMax;
      sites.push({x,y,z:w,size});
      z.push({shape:"circle",x,z:w,r:11,type:"palace-palm",yMin:y-2,yMax:y+136*size});
      collisionRevision++;
    }
  }
  for(const [localX,w,size] of [[16180,-115,.95],[16210,246,.82],[16673,-304,1.07],[16817,287,.91],[17137,-93,1.14],[17175,-125,.87]]){
    const x=localX-8950;
    const y=te(x,w);sites.push({x,y,z:w,size});Ot(x,w,15,15,0,"date-palm",y-5,y+130*size);
  }
  const place=template=>{
    const source=getBakedInstancingSource(template);
    if(source && !mt.palacePalms)mt.palacePalms=palaceAvenue(i,sites,source,IS_MOBILE_DEVICE);
  };
  if(datePalmModelTemplate)place(datePalmModelTemplate);
  else loadDatePalmModel().then(place).catch(()=>{});
}
function regionAt(p,inside){
  const shoreName=Wadi.region(p);if(shoreName)return shoreName;
  if(mt.jericho?.contains(p))return "예릭호";
  const landmark=mt.landmarks?.near(p);if(landmark)return landmark;
  if(isInsideTempleCourt(p.x,p.z))return "성전산";
  if(!inside&&mt.wells&&watering.atSummit(p))return "아자젤 산";
  if(!inside)return geo.district(p.x,p.z);
  if(Math.hypot(Math.max(0,Math.abs(p.x+45)-386),Math.max(0,Math.abs(p.z+1062.5)-235))<115)
    return "다비드 왕가의 궁전";
  return p.z> -827.5?"다비드의 도시":"성전산";
}
function initializeCourt(n, s) {
  const a = 70,
    i = -2050;
  const c = 650,
    l = 520,
    d = geo.court,
    p = [
      { x: n + 360, z: s - 720 },
      { x: n + 470, z: s - 980 },
      { x: n + 590, z: s - 1240 },
      { x: n + 670, z: s - 1480 },
      { x: n + 690, z: s - 1700 },
      { x: n + 700, z: s - 1880 },
      { x: n + a + c, z: s + i },
    ];
  dt = {
    points: p,
    halfWidth: 410,
    courtY: d,
    startY: $t(p[0].x, p[0].z) + 2,
    steps: 0,
    courtXMin: n + a - c,
    courtXMax: n + a + c,
    courtZMin: s + i - l,
    courtZMax: s + i + l,
    centerX:n+a, centerZ:s+i,
    courtSurfaceY: d + 4,
    // Bounds measured from first_temple_game.glb after applying
    // the exact runtime rotation and non-uniform scale.
    altarX: n + a + 268,
    altarZ: s + i - 273,
    altarHalfX: 47,
    altarHalfZ: 47,
    altarTopY: d + 41.65,
    altarRampXMin: n + a + 246,
    altarRampXMax: n + a + 290,
    altarRampZMin: s + i - 226,
    altarRampZMax: s + i - 159,
    templeStageXMin: n + a - 349,
    templeStageXMax: n + a + 90,
    templeStageZMin: s + i - 205,
    templeStageZMax: s + i + 110,
    templeStageTopY: d + 58.43,
    templeStageRampXMin: n + a + 90,
    templeStageRampXMax: n + a + 155,
    templeStageRampZMin: s + i - 105,
    templeStageRampZMax: s + i + 5,
    templeStageSteps: 10,
  };
}
function te(e, o) {
  if(Lake.onBridge(e,o))return rift.floor(e,o);
  if(Wadi.inside(e,o))return Wadi.bed(o-Wadi.lip.z);
  const s = dt;
  if (s && e >= s.courtXMin && e <= s.courtXMax &&
      o >= s.courtZMin && o <= s.courtZMax) {
    const courtSurfaceY = s.courtSurfaceY ?? s.courtY + 4;

    // Purchased temple entrance: the broad eastern approach rises smoothly to
    // the authored sanctuary platform. This collision height is deliberately
    // simple and continuous so David cannot fall between decorative steps.
    const onTempleStageRamp =
      e >= s.templeStageRampXMin &&
      e <= s.templeStageRampXMax &&
      o >= s.templeStageRampZMin &&
      o <= s.templeStageRampZMax;
    if (onTempleStageRamp) {
      // Exact tread tops sampled from the transformed GLB. The former equal
      // interpolation did not match the authored tread widths or riser heights.
      const localX = e - (s.templeStageRampXMin - 90);
      if (localX > 151) return courtSurfaceY;
      if (localX > 143) return s.courtY + 11.32;
      if (localX > 137) return s.courtY + 16.5;
      if (localX > 132) return s.courtY + 22;
      if (localX > 123) return s.courtY + 27.03;
      if (localX > 117) return s.courtY + 32.52;
      if (localX > 112) return s.courtY + 37.5;
      if (localX > 107) return s.courtY + 42.5;
      if (localX > 98) return s.courtY + 47.97;
      if (localX > 92) return s.courtY + 53;
      return s.templeStageTopY;
    }
    if (
      e >= s.templeStageXMin &&
      e <= s.templeStageXMax &&
      o >= s.templeStageZMin &&
      o <= s.templeStageZMax
    )
      return s.templeStageTopY;

    // Walkable altar ramp: the southern end begins flush with the marble court
    // and rises continuously to the altar platform.
    const onAltarRamp =
      e >= s.altarRampXMin &&
      e <= s.altarRampXMax &&
      o >= s.altarRampZMin &&
      o <= s.altarRampZMax;
    if (onAltarRamp) {
      return t.MathUtils.lerp(courtSurfaceY,s.altarTopY,(s.altarRampZMax-o)/(s.altarRampZMax-s.altarRampZMin));
    }

    // Every other point inside the Temple court uses the exact marble height.
    // No natural terrain height is allowed to leak through this area.
    return courtSurfaceY;
  }
  if(e>=319 && e<=391 && o>=1360 && o<1560){
    const tread=eastSteps[Math.floor((o-1360)/40)];
    return Math.max(tread.y,geo.ground(e,o));
  }
  return geo.passage(e,o)?.y ?? geo.ground(e, o);
}
function ee(t) {
  let e = t >>> 0;
  return () => {
    e += 1831565813;
    let t = Math.imul(e ^ (e >>> 15), 1 | e);
    return (
      (t ^= t + Math.imul(t ^ (t >>> 7), 61 | t)),
      ((t ^ (t >>> 14)) >>> 0) / 4294967296
    );
  };
}
function oe(e, o, n = 1) {
  if (zt(e, o, 120) || Kt(e, o, -20)) return null;
  datePalmPlacements.push({
    x: e,
    z: o,
    y: te(e, o),
    scale: 112 * n,
    rotation: (0.73 * datePalmPlacements.length) % (Math.PI * 2),
  });
  Nt(e, o, 8.5 * n, "date-palm");
  return mt.datePalmGrove;
}
function ne(t = 4300) {
  const o = e("#mission");
  o &&
    ((o.textContent =
      nightWatch.active
        ? "양치기 개가 새벽까지 야영지를 지킵니다. 자유롭게 다녀오세요."
        : "양을 다음 구유가 있는 야영지까지 보호하십시오."),
    (o.style.display = "block"),
    o.classList.remove("prompt-show"),
    o.offsetWidth,
    o.classList.add("prompt-show"),
    clearTimeout(tt),
    (tt = setTimeout(() => {
      o.classList.remove("prompt-show"), (o.style.display = "none");
    }, t)));
}
function se() {
  const t = e("#skillToast");
  t &&
    ((e("#skillToastValue").textContent = ut.skill + "/50"),
    (e("#skillToastBar").style.width = (ut.skill / 50) * 100 + "%"),
    t.classList.remove("show"),
    t.offsetWidth,
    t.classList.add("show"),
    clearTimeout(se.timer),
    (se.timer = setTimeout(() => t.classList.remove("show"), 3600)));
}
function ae() {
  mt.practiceTarget &&
    (i.remove(mt.practiceTarget), (mt.practiceTarget = null));
}
function ie() {
  (ut.missionDone = !1),
    ne(4300),
    eo(
      nightWatch.active
        ? "양치기 개가 야영지에서 양 떼를 지키고 있습니다."
        : "멀리 새로운 목동 야영지가 정해졌습니다.",
    );
}
function re(t) {
  (at.active = !1),
    (G = !1),
    (P = !1),
    (e("#crosshair").style.display = "none"),
    (e("#charge").style.display = "none"),
    (A = at.previousCameraMode || 0),
    ae(),
    t
      ? ((ut.skill = Math.min(50, ut.skill + 2)),
        eo("돌팔매 조준 및 타격 기술이 향상되었습니다."),
        se())
      : eo("돌팔매 연습을 마쳤습니다."),
    setTimeout(ie, 900);
}
function ce() {
  mt.spottedCamp=null;
  const refresh=mt.guideDirty||(mt.goalSite?.position.x<4100&&mt.goalSite.position.z>=-3800);
  clearCampShapes();
  // Retire the previous palm collider before validating the next camp.
  if(mt.goalSite)mt.goalSite.userData.campTreeLocal=null;
  rest=null;
  for(const sheep of mt.sheep)sheep.userData.feeding=null;
  if (!le(Z.x, Z.z)) {
    const t = [
      [-1500, 1500],
      [-1700, -1300],
      [1550, 1500],
      [1450, -1500],
      [-2200, 300],
    ].find(([t, e]) => le(t, e)) || [-1800, 1200];
    Z.set(t[0], 0, t[1]);
  }
  var t;
  mt.goal && mt.goal.position.set(Z.x, te(Z.x, Z.z) + 3, Z.z),
    mt.goalSite &&
      (mt.goalSite.position.set(Z.x, te(Z.x, Z.z), Z.z),
      (mt.goalSite.rotation.y = Math.atan2(
        ((t = Z.z), 90 * Math.sin(8e-4 * t) - 120 - Z.x),
        420,
      )),
      updateCampStoneGrounding(),
      groundFurniture());
  if (mt.guide) mt.guideDirty=refresh||(Z.x<4100&&Z.z>=-3800);
  mt.sheep.forEach((sheep) => {
    sheep.userData.campArrivalCycle = -1;
  });
}

function loadCampProp(camp, config) {
  const holder = new t.Group();
  holder.name = `${config.name}GroundedHolder`;
  holder.userData.campLocalX = config.position[0];
  holder.userData.campLocalZ = config.position[1];
  holder.userData.campYaw = config.faceCampCenter
    ? Math.atan2(-config.position[0], -config.position[1])
    : config.yaw || 0;
  holder.position.set(config.position[0], 0, config.position[1]);
  holder.visible = false;
  camp.add(holder);
  camp.userData.campProps.push(holder);

  new GLTFLoader().load(
    modelAssetPath(config.url),
    (gltf) => {
      const model = gltf.scene;
      const sourceBounds = new t.Box3().setFromObject(model);
      const sourceSize = sourceBounds.getSize(new t.Vector3());
      const longestSide = Math.max(sourceSize.x, sourceSize.z);
      const scale = config.size / Math.max(longestSide, 0.0001);
      model.scale.setScalar(scale);
      if(config.name==="CampHayTrough")model.scale.y*=.65;
      model.updateMatrixWorld(true);

      // Correct the imported origin from measured geometry rather than using
      // an asset-specific magic Y offset. This guarantees the actual lowest
      // vertex rests on the holder's ground plane.
      const scaledBounds = new t.Box3().setFromObject(model);
      const center=scaledBounds.getCenter(new t.Vector3());
      model.position.x-=center.x;
      model.position.z-=center.z;
      model.position.y -= scaledBounds.min.y;
      holder.userData.footprint=scaledBounds.getSize(new t.Vector3());
      if(config.faceCampCenter){
        // The source mesh has a centre pole across its +Z doorway. Open just
        // this panel, leaving the awning, other walls and tie ropes intact.
        model.updateMatrixWorld(true);
        const v=new t.Vector3();
        model.traverse(mesh=>{
          if(!mesh.isMesh)return;
          const geom=mesh.geometry,pos=geom.attributes.position,idx=geom.index;
          const inside=new Uint8Array(pos.count),keep=[];
          for(let j=0;j<pos.count;j++){
            v.fromBufferAttribute(pos,j).applyMatrix4(mesh.matrixWorld);
            inside[j]=v.z>29&&Math.abs(v.x)<37&&v.y<76;
          }
          for(let j=0;j<(idx?.count??pos.count);j+=3){
            const a=idx?idx.getX(j):j,b=idx?idx.getX(j+1):j+1,c=idx?idx.getX(j+2):j+2;
            if(!inside[a]&&!inside[b]&&!inside[c])keep.push(a,b,c);
          }
          geom.setIndex(keep);
          for(const mat of [].concat(mesh.material))mat.side=t.DoubleSide;
        });
        mt.openTent=holder;
      }else{
        const water=config.name==="CampWaterTrough";
        if(water)drinkingWater(holder,mt,IS_MOBILE_DEVICE);
        holder.userData.filling=water?"water":"hay";
        const spray=new t.InstancedMesh(water?new t.SphereGeometry(1,5,4):new t.BoxGeometry(.54,.54,4.4),
          new t.MeshBasicMaterial({color:water?0x9adff4:0xeebf60,transparent:true,opacity:.84,depthWrite:false}),20);
        spray.visible=false;spray.frustumCulled=false;
        holder.add(spray);holder.userData.spray=spray;
      }
      model.traverse((part) => {
        if (!part.isMesh) return;
        part.castShadow = config.name==="CampTent";
        part.receiveShadow = true;
        part.frustumCulled = true;
        if (part.material) {
          const materials = Array.isArray(part.material)
            ? part.material
            : [part.material];
          materials.forEach((material) => {
            material.metalness = 0;
            material.roughness = Math.max(material.roughness ?? 0.8, 0.72);
          });
        }
      });
      holder.add(model);
      holder.visible = true;
      groundFurniture();
    },
    undefined,
    (error) => console.error(`${config.name} 모델 로딩 실패:`, error),
  );
}

// Camp solids travel with the camp. Replace their grid entries as a unit so
// that neither a late GLB nor a save restore leaves a second, invisible camp.
function clearCampShapes(){
  // The collision buckets still invalidate. A remote camp must not also
  // invalidate the entire Jerusalem street graph on the next city visit.
  let reuse=citizenGrid?.revision===collisionRevision;
  for(let j=z.length-1;j>=0;j--)if(z[j].type==="camp"){
    if(reuse&&Kt(z[j].x,z[j].z,340))reuse=false;
    z.splice(j,1);
  }
  collisionRevision++;
  if(reuse)citizenGrid.revision=collisionRevision;
  mt.troughs=[];
}
function campPoint(x,z){
  const camp=mt.goalSite,c=Math.cos(camp.rotation.y),s=Math.sin(camp.rotation.y);
  return {x:camp.position.x+c*x+s*z,z:camp.position.z-s*x+c*z};
}
function groundFurniture(){
  const camp=mt.goalSite;
  if(!camp)return;
  clearCampShapes();
  const yaw=camp.rotation.y;
  function solid(x,localZ,w,d,a,height){
    const p=campPoint(x,localZ);
    const reuse=citizenGrid?.revision===collisionRevision&&!Kt(p.x,p.z,340);
    Ot(p.x,p.z,w,d,yaw+a,"camp",-Infinity,te(p.x,p.z)+height);
    if(reuse)citizenGrid.revision=collisionRevision;
    return z.at(-1);
  }
  for(const b of mt.campStonePlacements)solid(b.x,b.z,38,18,b.rotation,22);
  for(const [obj,offset] of camp.userData.groundAnchors.slice(0,2))
    solid(obj.position.x,obj.position.z,offset?16:14,offset?16:14,0,offset?22:103);
  for(const h of camp.userData.campProps){
    if(!h.visible)continue;
    const {campLocalX:x,campLocalZ:z,campYaw:a,footprint:f}=h.userData;
    const c=Math.cos(a),s=Math.sin(a);
    const samples=[];
    // Fit the plane across the entire base in object space, then support
    // the downhill feet as well. A centre derivative misses convex ridges.
    let xx=0,zz=0,xy=0,zy=0;
    for(const i of [-1,0,1])for(const j of [-1,0,1]){
      const u=i*f.x*.46,v=j*f.z*.46;
      const p=campPoint(x+c*u+s*v,z-s*u+c*v),y=te(p.x,p.z);
      samples.push([u,v,y]);xx+=u*u;zz+=v*v;xy+=u*y;zy+=v*y;
    }
    const dx=xy/xx,dz=zy/zz;
    const normal=new t.Vector3(-dx,1,-dz).normalize();
    h.quaternion.setFromAxisAngle(new t.Vector3(0,1,0),a)
      .multiply(new t.Quaternion().setFromUnitVectors(new t.Vector3(0,1,0),normal));
    const base=Math.min(...samples.map(([u,v,y])=>y-u*dx-v*dz));
    h.position.set(x,base-camp.position.y-.7,z);
    if(h.name==="CampTentGroundedHolder" || f.x>200){
      // Split side walls, back and front cheeks leave a 74 unit entrance.
      const wall=(u,v,w,d)=>solid(x+c*u+s*v,z-s*u+c*v,w,d,a,138);
      wall(0,-71,182,31);
      for(const side of [-1,1]){
        wall(side*91,0,18,142);
        wall(side*60,64,46,34);
      }
    }else{
      const shape=solid(x,z,f.x,f.z,a,f.y);
      mt.troughs.push(shape);
      shape.trough=h;
    }
  }
  if(Z.z>=-3800)mt.guideDirty=true;
  if(rest)rest=null;
}
function startRest(){
  const places=[];
  function add(x,z,kind,face=null){
    const p=campPoint(x,z);
    if(mt.guide.closed(p.x,p.z,22) || places.some(q=>Math.hypot(q.x-p.x,q.z-p.z)<43))return;
    places.push({...p,kind,face});
  }
  for(const offset of [-22,22]){
    add(-163,-76+offset,"water",campPoint(-204,-76+offset));
    add(-196,78+offset,"hay",campPoint(-236,78+offset));
    add(7,offset,"wander");
  }
  for(let v=-184;v<=184;v+=47)for(let u=-173;u<=175;u+=47)
    if((u/270)**2+(v/214)**2<1)add(u,v,"wander");
  // Legacy saves may hold up to fifty sheep, even with a shop limit of 30.
  if(places.length<mt.sheep.length){
    for(let j=0;j<80;j++){
      const a=j*2.39996;
      add(Math.cos(a)*269,Math.sin(a)*255,"wander");
    }
  }
  rest={places,elapsed:0,herd:mt.sheep.length,assigned:new Map()};
  for(const sheep of mt.sheep){
    sheep.userData.target.set(0,0,0);
    sheep.userData.hop=null;
    sheep.userData.recallUntil=sheep.userData.urgeUntil=0;
    sheep.userData.terrain=null;
    sheep.userData.lostSince=0;
  }
  if(!nightWatch.active)eo("양 떼가 물을 마시고 풀을 먹으며 쉽니다.");
}
// Connect the coarse wilderness graph to the narrow spaces between troughs.
// Only build this small visibility graph when direct travel is obstructed.
function routeIntoCamp(p,goal){
  const g=mt.guide;
  const clear=(a,b)=>g.clear(a,b,20);
  if(clear(p,goal))return [goal];
  if(!rest.nodes){
    // Six backward neighbours exhaust the <90 radius of a 44-unit grid.
    // Keep row order so paths at equal cost resolve as before.
    const nodes=[],grid=[];
    for(let row=0;row<19;row++)for(let col=0;col<19;col++){
      const q=campPoint((col-9)*44,(row-9)*44);
      if(g.closed(q.x,q.z,21))continue;
      q.edges=[];
      const join=(x,y)=>{
        if(x<0||x>=19||y<0)return;
        const b=grid[y*19+x];
        if(b&&clear(q,b)){q.edges.push(b);b.edges.push(q);}
      };
      join(col,row-2);join(col-1,row-1);join(col,row-1);
      join(col+1,row-1);join(col-2,row);join(col-1,row);
      grid[row*19+col]=q;nodes.push(q);
    }
    rest.nodes=nodes;
  }
  const queue=[],prev=new Map();
  for(const q of rest.nodes){
    if(Math.hypot(goal.x-q.x,goal.z-q.z)<114 && clear(q,goal)){
      queue.push(q);prev.set(q,goal);
    }
  }
  const distant=Math.hypot(p.x-Z.x,p.z-Z.z)>550;
  for(let j=0;j<queue.length;j++){
    const q=queue[j];
    if(!distant && Math.hypot(q.x-p.x,q.z-p.z)<220 && clear(p,q)){
      const path=[];
      for(let a=q;a;a=prev.get(a))path.push(a);
      return path;
    }
    for(const b of q.edges)if(!prev.has(b)){prev.set(b,q);queue.push(b);}
  }
  queue.sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z));
  for(const q of queue.slice(0,12)){
    const path=g.route(p,q);
    if(!path)continue;
    for(let a=prev.get(q);a;a=prev.get(a))path.push(a);
    return path;
  }
  return [];
}
function campWalk(s,index,dt){
  const d=s.userData,p=s.position;
  let a=rest.assigned.get(s);
  if(!a){
    const site=rest.places[index];
    if(!site)return;
    a={site,goal:site,path:[],pause:0,arrived:false,turn:0};
    rest.assigned.set(s,a);
  }
  if(mt.guide.closed(p.x,p.z,17)){
    const safe=_t(p.x,p.z,true);
    p.set(safe.x,te(safe.x,safe.z)+1,safe.z);
    a.path=[];
  }
  const distance=q=>Math.hypot(q.x-p.x,q.z-p.z);
  const remaining=distance(a.goal);
  const walking=remaining>2;
  let dx=0,dz=0;
  if(walking){
    if(!a.path.length && !(a.retry>0)){
      a.path=routeIntoCamp(p,a.goal);
      // If an animal arrives in a narrow pocket between furniture, walk
      // to a free resting spot on its side instead of stalling the herd.
      if(!a.path.length){
        const used=new Set([...rest.assigned.values()].map(b=>b.site));
        for(const site of rest.places.slice(rest.herd)){
          if(used.has(site)||!mt.guide.clear(p,site,20))continue;
          a.site=a.goal=site;a.path=[site];break;
        }
      }
      a.retry=a.path.length?0:.65;
    }
    a.retry-=dt;
    while(a.path.length>1 && distance(a.path[0])<.01)a.path.shift();
    if(a.path.length){
      const q=a.path[0],len=distance(q);
      dx=q.x-p.x;dz=q.z-p.z;
      const factor=Math.min(1,dt*(a.arrived?23:remaining>270?118:62)/Math.max(len,.01));
      p.x+=dx*factor;p.z+=dz*factor;
    }
  }else{
    a.arrived=true;
    a.pause+=dt;
    if(a.site.face){
      dx=a.site.face.x-p.x;dz=a.site.face.z-p.z;
    }else if(a.pause>1.3+d.phase%2){
      const theta=d.phase+2.4*a.turn++;
      const q={x:a.site.x+18*Math.cos(theta),z:a.site.z+18*Math.sin(theta)};
      if(mt.guide.clear(p,q,18)){a.goal=q;a.path=[q];}
      a.pause=0;
    }
  }
  if(dx||dz){
    const turn=Math.atan2(-dz,dx)-s.rotation.y;
    s.rotation.y+=Math.atan2(Math.sin(turn),Math.cos(turn))*Math.min(1,dt*7);
  }
  if(!a.arrived&&Math.hypot(p.x-Z.x,p.z-Z.z)<300&&!a.path.length){
    a.still=(a.still||0)+dt;
    if(a.still>3&& !mt.guide.closed(p.x,p.z,17)){
      a.site=a.goal={x:p.x,z:p.z,kind:"wander"};a.arrived=true;
    }
  }
  const moving=walking && !!a.path.length;
  d.feeding=a.arrived && !moving && a.site.face && a.pause%6<4.9 ? a.site.kind : null;
  if(d.feeding==="water"){
    const trough=mt.troughs?.find(c=>c.trough?.userData.filling==="water")?.trough;
    if(trough)d.sipSurface=mt.goalSite.position.y+trough.position.y+16.28;
  }
  d.runPhase+=dt*(moving?8:1);
  p.y=te(p.x,p.z)+1+(moving?Math.abs(Math.sin(d.runPhase))*.85:0);
  s.rotation.z=t.MathUtils.lerp(s.rotation.z,d.feeding?-.14:0,Math.min(1,4*dt));
  d.lastPos.copy(p);
  updateRiggedAnimalAnimation(s,moving,a.arrived ? .18 : .48);
  if(!d.importedSheepModel)d.legs.forEach((leg,j)=>{
    leg.rotation.z=moving?.37*Math.sin(d.runPhase+(j===0||j===3?0:Math.PI)):0;
  });
}
// One active camp, attached to the same marker, colliders and save slot.
function desertCamp(p,previous){
  let best=null,score=Infinity;
  for(let j=0;j<104;j++){
    const a=j*2.399963+ut.worldTime*6.28;
    const radius=1550+((j*397)%1660);
    const x=t.MathUtils.clamp(p.x+Math.cos(a)*radius,4270,8160);
    const z=t.MathUtils.clamp(p.z+Math.sin(a)*radius,-3240,rift.southLimit-600);
    const gap=Math.hypot(x-p.x,z-p.z);
    if(gap<1260||Math.hypot(x-previous.x,z-previous.z)<1350||
       st.some(a=>Math.hypot(x-a.x,z-a.z)<860)||!le(x,z))continue;
    const quality=he(x,z,106)*2800+Math.abs(gap-2160)*.19;
    if(quality<score){best={x,z};score=quality;}
    if(j>=19&&best)break;
  }
  if(best)return best;
  // Widely spaced benches sampled on the ground mesh. Check live well
  // locations and colliders again before using a fallback.
  const benches=rift.ledges;
  for(const [x,z] of benches){
    const gap=Math.hypot(p.x-x,p.z-z);
    if(gap<970||Math.hypot(previous.x-x,previous.z-z)<1150)continue;
    const cost=Math.abs(2050-gap)+(st.some(a=>Math.hypot(x-a.x,z-a.z)<860)?1400:0);
    if(cost<score&&le(x,z)){score=cost;best={x,z}}
  }
  return best;
}
// Accumulate active seconds, never a wall-clock deadline. A mid-activity
// save holds the elapsed time and latch, but no browser timestamps.
const missingFlock={seconds:0,shown:false,stamp:null,sample:0,apart:false};
function resetLongAbsence(saved){
 const m=missingFlock;
 m.seconds=t.MathUtils.clamp(savedNumber(saved?.seconds,0),0,600);
 m.shown=saved?.shown===true;
 m.sample=0;m.stamp=null;m.apart=m.seconds>0||m.shown;
}
function absenceRecord(){
 return {seconds:missingFlock.seconds,shown:missingFlock.shown};
}
function suspendAbsence(){
 // On return check for a reunion before spending another second.
 missingFlock.stamp=null;
 missingFlock.sample=0;
}
function absencePaused(p){
 // Preserve the accumulated time and the one-shot latch throughout
 // an activity, including its transitions, countdown and results.
 if(battle||battleCurtain||mt.race||at.active||mt.crossing||mt.tunnel)return true;
 if(Wadi.low(p.x,p.y,p.z)||caveDepth(p)>0)return true;
 return isInsideTempleCourt(p.x,p.z)&&!aboveCityWall(p);
}
document.addEventListener("visibilitychange",suspendAbsence);
function trackAbsence(stamp){
 const m=missingFlock;
 if(!S||b||document.hidden||lessonMode||mt.journey||!mt.player||!mt.sheep?.length||ut.flockLost||
    absencePaused(mt.player.position)){
   suspendAbsence();return;
 }
 const elapsed=m.stamp===null?0:(stamp-m.stamp)/1000;
 m.stamp=stamp;
 if(elapsed<0||elapsed>2)return;
 m.sample-=elapsed;
 if(m.sample<=0){
   m.sample=.5;
   if(mt.boarded||mt.insideLoom)m.apart=true;
   else{
     const p=mt.player.position;
     let close=0,near=0;
     for(const s of mt.sheep){
       const d=p.distanceToSquared(s.position);
       if(d<460*460)close++;
       if(d<850*850)near++;
     }
     if(close*2>=mt.sheep.length){
       m.apart=false;m.seconds=0;m.shown=false;
     }else if(near*2<mt.sheep.length)m.apart=true;
   }
 }
 if(!m.apart||m.shown)return;
 m.seconds=Math.min(600,m.seconds+elapsed);
 if(m.seconds<600||mt.insideLoom||
    mt.duel?.active||H||specialSlingAttack.active||mt.swim?.deep||
    mt.enemies.some(a=>a.userData.hp>0)||mt.southGateGuard?.alerted||mt.eastGateGuard?.alerted||
    e('#notice').textContent.trim()||e('#dangerNotice').textContent.trim())return;
 m.shown=true;
 eo(warText("양 떼가 당신을 그리워하고 있습니다.","Your flock misses you.","הצאן שלך מתגעגע אליך."));
}

// Keep assignments on the bank the shepherd can reach. Switching banks
// is deliberate at either crossing, never a straight-line shortcut through water.
function lakeBank(p){
  return p.x>(p.z< -35900?Lake.upper(p.z):p.z> -31110?9380:9600)?1:0;
}
function inLakePastures(p){
  return p.z< -30200&&p.x>5600;
}
function lakesideCamp(p,prev){
  const side=lakeBank(p);
  let best=null,score=Infinity;
  for(const [x,z] of Lake.pastures){
    if(lakeBank({x,z})!==side||Math.hypot(x-prev.x,z-prev.z)<1220)continue;
    const distance=Math.hypot(p.x-x,p.z-z);
    if(distance<920||!le(x,z))continue;
    const recent=st.slice(-2).some(v=>v.x===x&&v.z===z);
    const cost=distance+(recent?1250:0)+Math.random()*700;
    if(cost<score){score=cost;best=new t.Vector3(x,0,z)}
  }
  return best;
}
function campNotice(){
  if(inLakePastures(Z))eo(warText("키네레트 호숫가에 새 야영지가 정해졌습니다.","A new camp awaits by Lake Kinneret.","נקבע מחנה חדש לחוף הכנרת."));
  else eo("쇼므론에 새 야영지가 정해졌습니다.");
}

function northernCamp(p,prev){
 if(inLakePastures(p)){
   const site=lakesideCamp(p,prev);
   if(site)return site;
 }
 const spots=north.camps.filter(([x,z])=>(z> -30000||p.z< -27600&&p.x>5100&&x<9600)&&Math.hypot(x-p.x,z-p.z)>955&&Math.hypot(x-prev.x,z-prev.z)>1220&&le(x,z))
  .map(([x,z])=>({x,z,cost:Math.hypot(x-p.x,z-p.z)+Math.random()*930+(z>p.z?550:0)})).sort((a,b)=>a.cost-b.cost);
 if(spots.length)return new t.Vector3(spots[0].x,0,spots[0].z);
}
function regionalCamp(dt){
  if(!mt.goalSite||!mt.sheep.length||mt.airHold||mt.boarded||citySheepWaitingForPickup||rest||nightWatch.active||at.active||ut.missionDone)return;
  mt.checkCampIn=(mt.checkCampIn||0)-dt;
  if(mt.checkCampIn>0)return;
  mt.checkCampIn=1.25;
  const p=mt.player.position;
  if(p.z< -3800){
    const lake=inLakePastures(p);
    const target=inLakePastures(Z);
    const swap=lake&&(!target||lakeBank(p)!==lakeBank(Z))&&!Lake.onBridge(p.x,p.z,75);
    if(p.z< -4310&&(swap||Z.z>=-3800||Math.hypot(Z.x-p.x,Z.z-p.z)>(lake?5600:4820))&&
       mt.sheep.some(s=>!s.userData.safeHold&&Math.hypot(s.position.x-p.x,s.position.z-p.z)<640)){
      const next=northernCamp(p,Z);
      if(next){Z.copy(next);ce();campNotice();}
    }
    return;
  }
  if((Z.x>4100||Z.z< -3800)&&p.x<3080&&!playerInCity(-55)&&Math.hypot(Z.x-p.x,Z.z-p.z)>4100&&
      mt.sheep.some(s=>!s.userData.safeHold&&s.position.distanceToSquared(p)<620**2)){
    const site=[[2160,1650],[2230,-1520],[2630,210],[-1700,-1300],[-1700,1550],[-2400,300]]
      .filter(([x,z])=>Math.hypot(p.x-x,p.z-z)>940&&le(x,z))
      .sort(([x,z],[u,v])=>Math.hypot(x-p.x,z-p.z)-Math.hypot(u-p.x,v-p.z))[0];
    if(site){Z.set(site[0],0,site[1]);ce();eo("멀리 새로운 목동 야영지가 정해졌습니다.");}
    return;
  }
  if(p.x<4180||rift.saline(p.x,p.z)||rift.depth(p.x,p.z)>0||
     (Z.x>3800&&Math.hypot(Z.x-p.x,Z.z-p.z)<4850)||
     !mt.sheep.some(s=>!s.userData.safeHold&&Math.hypot(p.x-s.position.x,p.z-s.position.z)<620))return;
  const next=desertCamp(p,Z);
  if(next){Z.set(next.x,0,next.z);ce();eo("유대 광야에 새 야영지가 정해졌습니다.");}
}
function campTick(dt){
  if(mt.boarded)return;
  if(!mt.goalSite||!mt.sheep.length||!mt.guide)return;
  const p=mt.player.position;
  const gap=q=>Math.hypot(q.x-Z.x,q.z-Z.z);
  if(!nightWatch.active && (citySheepWaitingForPickup || playerInCity(0) || gap(p)>650)){
    if(rest){rest=null;for(const sheep of mt.sheep)sheep.userData.feeding=null;}
    return;
  }
  if(!rest && !nightWatch.active && gap(p)>362 && !mt.sheep.some(s=>gap(s.position)<295))return;
  // The rider stays seated. The other sheep start feeding immediately.
  if(!rest || rest.herd!==mt.sheep.length)startRest();
  if(mt.sheep.some(s=>gap(s.position)<295))ut.thirst=100;
  if((mount&&!isCamel())||!mt.sheep.every(s=>rest.assigned.get(s)?.arrived))return;
  rest.elapsed+=dt;
}

function updateCampStoneGrounding() {
  const camp = mt.goalSite;
  const far = mt.campStoneFar;
  const near = mt.campStoneNear;
  const placements = mt.campStonePlacements;
  if (!camp || !far || !near || !placements?.length) return;
  const dummy = new t.Object3D();
  const up = new t.Vector3(0, 1, 0);
  const normal = new t.Vector3();
  const yaw = camp.rotation.y;
  const cosYaw = Math.cos(yaw);
  const sinYaw = Math.sin(yaw);
  const worldPoint = (localX, localZ) => ({
    x: camp.position.x + localX * cosYaw + localZ * sinYaw,
    z: camp.position.z - localX * sinYaw + localZ * cosYaw,
  });
  const palm=camp.userData.groundAnchors?.[2]?.[0];
  if (palm) {
    const tree=worldPoint(palm.position.x,palm.position.z);
    palm.visible=geo.district(tree.x,tree.z)!=="올리브산";
    camp.userData.campTreeLocal=palm.visible?palm.position.clone():null;
  }
  // The fire circle is horizontal in local X/Y before its -90 degree
  // rotation. Match each vertex to the hillside, including its inner edge.
  const ring = mt.goal?.geometry;
  if (ring) {
    const points = ring.attributes.position;
    for (let j=0; j<points.count; j++) {
      const x=camp.position.x+points.getX(j), z=camp.position.z-points.getY(j);
      points.setZ(j,te(x,z)-mt.goal.position.y+1.2);
    }
    points.needsUpdate=true;
    ring.computeBoundingSphere();
  }
  for (const [prop,offset] of camp.userData.groundAnchors || []) {
    const p=worldPoint(prop.position.x,prop.position.z);
    prop.position.y=te(p.x,p.z)-camp.position.y+offset;
  }
  if(mt.hearth){
    const coal=mt.hearth.mesh,site=worldPoint(coal.position.x,coal.position.z);
    coal.position.y=te(site.x,site.z)-camp.position.y;
    normal.set(te(site.x-12,site.z)-te(site.x+12,site.z),24,
       te(site.x,site.z-12)-te(site.x,site.z+12)).normalize().applyAxisAngle(up,-camp.rotation.y);
    coal.quaternion.setFromUnitVectors(up,normal);
  }
  placements.forEach((placement, index) => {
    const center = worldPoint(placement.x, placement.z);
    const plusX = worldPoint(placement.x + 8, placement.z);
    const minusX = worldPoint(placement.x - 8, placement.z);
    const plusZ = worldPoint(placement.x, placement.z + 8);
    const minusZ = worldPoint(placement.x, placement.z - 8);
    const centerY = te(center.x, center.z);
    const slopeX = (te(plusX.x, plusX.z) - te(minusX.x, minusX.z)) / 16;
    const slopeZ = (te(plusZ.x, plusZ.z) - te(minusZ.x, minusZ.z)) / 16;
    normal.set(-slopeX, 1, -slopeZ).normalize();
    dummy.position.set(placement.x, centerY - camp.position.y + 11, placement.z);
    dummy.quaternion.setFromUnitVectors(up, normal);
    dummy.rotateY(placement.rotation);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    near.setMatrixAt(index, dummy.matrix);
    const lowStone = far.children[index];
    if (lowStone) {
      lowStone.position.copy(dummy.position);
      lowStone.quaternion.copy(dummy.quaternion);
    }
  });
  near.instanceMatrix.needsUpdate = true;
  near.computeBoundingSphere();
}
function le(e, o) {
  if (!Number.isFinite(e) || !Number.isFinite(o)) return !1;
  if(o< -30000){
    if(!Lake.pastures.some(([x,z])=>Math.hypot(e-x,o-z)<1)||
       rift.outside(e,o,370)||Lake.distance(e,o)<420||Lake.onBridge(e,o,410)||
       Lake.ports.some(q=>Math.hypot((e-q.x)/(q.rx+420),(o-q.z)/(q.rz+420))<1))return false;
    const y=te(e,o);
    if(!Number.isFinite(y)||jt({x:e,y:y+pt,z:o},345))return false;
    for(let j=0;j<16;j++){
      const a=j*Math.PI/8,x=e+360*Math.cos(a),z=o+360*Math.sin(a);
      if(rift.outside(x,z,18)||Lake.distance(x,z)<45||rift.depth(x,z)>0||Math.abs(te(x,z)-y)>19)return false;
    }
    return true;
  }
  if(o< -3800)return north.camps.some(([x,z])=>Math.hypot(e-x,o-z)<1)&&!jt({x:e,y:te(e,o)+pt,z:o},320);
  if(e>=4200){
    // Allow negative elevations along the descent. Keep the site and its
    // approach clear of wells, steep wadi banks and the salt marsh.
    if(rift.outside(e,o,360)||rift.saline(e,o)||rift.shore(e,o)<880||e>8200||
       mt.wells?.some(w=>Math.hypot(w.x-e,w.z-o)<450)||he(e,o,62)>.23)return false;
    const y=te(e,o);
    if(!Number.isFinite(y)||jt({x:e,y:y+pt,z:o},340))return false;
    for(let j=0;j<12;j++){
      const a=j*Math.PI/6,x=e+285*Math.cos(a),z=o+285*Math.sin(a);
      if(Math.abs(te(x,z)-y)>77||he(x,z,55)>.5||rift.saline(x,z))return false;
    }
    return true;
  }
  if (Math.abs(e) > 3280 || Math.abs(o) > 3280 || geo.reserved(e,o,220)) return !1;
  if (Kt(e, o, 760)) return !1;
  if (e > 3040) return !1;
  const n = te(e, o);
  return (
    !(!Number.isFinite(n) || n < -120 || n > 610 || he(e, o) > 0.34) &&
    !jt(new t.Vector3(e, n + 3, o), 230)
  );
}
function he(t, e, o = 42) {
  const n = te(t, e);
  return (
    Math.max(
      Math.abs(te(t + o, e) - n),
      Math.abs(te(t - o, e) - n),
      Math.abs(te(t, e + o) - n),
      Math.abs(te(t, e - o) - n),
    ) / o
  );
}
function de(e, o, n, s, a, i, r, c = 34, l = 0) {
  const h = Math.max(2, Math.floor(o / c)),
    d = o / h,
    p = Math.sin(i),
    u = Math.cos(i);
  for (let o = 0; o < h; o++) {
    const c = (o - (h - 1) / 2) * d,
      m = new t.Mesh(new t.BoxGeometry(18, 42, 22), r);
    m.position.set(
      s + Math.cos(i) * c + p * l,
      n + 21,
      a - Math.sin(i) * c + u * l,
    ),
      (m.rotation.y = i),
      (m.castShadow = !0),
      e.add(m);
  }
}
function pe(e, o, n, s, a, i, r, c, l = 0, h = 1) {
  const d = 138 * h,
    p = 410 * h,
    u = 132 * h,
    m = Math.cos(l),
    f = -Math.sin(l),
    w = Math.sin(l),
    M = Math.cos(l),
    y = [];
  for (const t of [0.55 * -i, 0, 0.55 * i])
    for (const e of [0.55 * -u, 0, 0.55 * u])
      y.push(te(o + s + m * t + w * e, n + a + f * t + M * e));
  const x = Math.min(...y),
    g = Math.max(...y);
  for (const c of [-1, 1]) {
    const h = c * (i / 2 + d / 2),
      y = s + m * h,
      x = a + f * h,
      g = [];
    for (const t of [0.5 * -d, 0, 0.5 * d])
      for (const e of [0.5 * -u, 0, 0.5 * u])
        g.push(te(o + y + m * t + w * e, n + x + f * t + M * e));
    const v = Math.min(...g),
      z = Math.max(...g),
      D = z - v + 42,
      S = new t.Mesh(new t.BoxGeometry(d + 16, D, u + 16), ge(10191458));
    S.position.set(y, v + D / 2 - 8, x),
      (S.rotation.y = l),
      (S.castShadow = !0),
      (S.receiveShadow = !0),
      e.add(S);
    const b = new t.Mesh(new t.BoxGeometry(d, p, u+12), r);
    b.position.set(y, z - 4 + p / 2, x),
      (b.rotation.y = l),
      (b.castShadow = !0),
      (b.receiveShadow = !0),
      e.add(b),
      de(
        e,
        d,
        z - 4 + p,
        y,
        x,
        l,
        r,
        28,
        Math.sign(y * w + x * M || 1) * u * 0.34,
      ),
      Ot(o + y, n + x, d + 16, u + 16, l, "wall", -Infinity, z - 4 + p);
  }
  const v = g + p - 70 * h,
    z = new t.Mesh(new t.BoxGeometry(i, 82 * h, 86 * h), r);
  z.position.set(s, v, a), (z.rotation.y = l), (z.castShadow = !0), e.add(z);
  const D = new t.Mesh(new t.BoxGeometry(i + 24, 18, 98), ge(13678991));
  D.position.set(s, v + 48, a), (D.rotation.y = l), e.add(D);
  // Bonded voussoir-like facing above the opening. Relief stays on the
  // original lintel and flanking towers, away from the stair landings.
  function facing(u,Y,z,w,H,d,tone){
    const q=new t.Mesh(new t.BoxGeometry(w,H,d),ge(tone));
    q.position.set(s+m*u+z*wAxis,Y,a+f*u+z*M);
    q.rotation.y=l;q.castShadow=q.receiveShadow=true;e.add(q);
  }
  const wAxis=w,stones=Math.max(5,2*Math.floor(i/62)+1);
  for(const k of [-1,1]){
    for(let j=0;j<stones;j++){
      const off=j-(stones-1)*.5;
      facing(off*i/stones,v-12*h,k*(43*h+1),i/stones-.48,(off===0?55:46)*h,off===0?11:7,
        j%3?0xc9a87d:0xe2c49d);
    }
    const face=k*(u*.5+6.5);
    for(const side of [-1,1]){
      const x=side*(i+d)*.5;
      for(const rise of [0,1]){
        facing(x,v-(rise?96:18)*h,face,d+3,8*h,9,0xe0be91);
      }
      for(const dx of [-.235,0,.235]){
        const y=v-55*h;
        const slit=new t.Mesh(new t.BoxGeometry(9*h,29*h,3),ge(0x352922));
        slit.position.set(s+m*(x+d*dx)+wAxis*(face+k*1.3),y,a+f*(x+d*dx)+M*(face+k*1.3));
        slit.rotation.y=l;e.add(slit);
        facing(x+d*dx,y+16*h,face,19*h,5*h,7,0xd3b991);
      }
    }
  }
  // A lintel supports feet from above, while the passage below stays open.
  Ot(o + s, n + a, i + 24, 98, l, "lintel", v - 41 * h, v + 57);
  for (const o of [-1, 1]) {
    const n = new t.Mesh(new t.BoxGeometry(24, g - x + 96, 92), ge(10980972)),
      r = o * (0.5 * i - 12);
    Ot(e.position.x + s + m * r, e.position.z + a + f * r, 42, 98, l, "wall", -Infinity, g + 103);
    n.position.set(s + m * r, x + (g - x + 96) / 2, a + f * r),
      (n.rotation.y = l),
      e.add(n);
    for (let n = 0; n < 5; n++) {
      const i = new t.Mesh(
        new t.BoxGeometry(34, 18, 98),
        ge(n % 2 ? 12033142 : 13086084),
      );
      i.position.set(s + m * (r - 4 * o), g + 18 + 19 * n, a + f * (r - 4 * o)),
        (i.rotation.y = l),
        (i.castShadow = !0),
        e.add(i);
    }
  }
  // Outer approach of each city gate. The north gate faces -Z.
  const sign=!l&&a< -2000?-1:1;
  const mark=new t.Mesh(new t.BoxGeometry(2.5,8,2).rotateZ(.22).rotateX(-.16),ge(0x482714));
  mark.rotation.y=l+(sign<0?Math.PI:0);
  mark.position.set(s+sign*(m*(i/2+1)+w*66.4),g+(v-41*h-g)*2/3+4,
    a+sign*(f*(i/2+1)+M*66.4));
  e.add(mark);
  de(e, i + 12, v + 58, s, a, l, r, 34, 36 * Math.sign(s * w + a * M || 1));
}
function createSouthernJerusalemUpgrade() {
  if (southernJerusalemUpgrade.created || !i || !mt.jerusalem) return;
  southernJerusalemUpgrade.created = true;
  const group = new t.Group();
  group.name = "JerusalemProceduralSurfaceResidentialLayer";
  town.buildQuarter(t,group,southernJerusalemUpgrade,geo.footing,te,Ot,eastSteps);
  mt.loomHouse=southernJerusalemUpgrade.houses.find(h=>h.district==="east"&&h.z<1600&&h.x>350);
  southernJerusalemUpgrade.proceduralGroup = group;

  // City torches are created before this residential layer. Revalidate them
  // after all new house colliders exist, place them on an actual mapped lane,
  // and keep only well-spaced fixtures. This prevents a later-added house from
  // swallowing a torch while retaining the distance-based light optimisation.
  const acceptedTorchPositions = [];
  for (const torch of mt.cityTorches || []) {
    if (!torch?.parent || torch.userData?.campTorch) continue;
    torch.getWorldPosition(wt);
    const road = closestPointOnCityRoad(wt.x, wt.z);
    if (!road) {
      torch.visible = false;
      torch.userData.disabledByRoadValidation = true;
      continue;
    }
    let placement = null;
    const [roadStart, roadEnd] = Xt[road.index];
    for (let step = 0; step <= 16 && !placement; step++) {
      for (const direction of step ? [-1, 1] : [0]) {
        const amount = t.MathUtils.clamp(
          road.amount + direction * step * 0.022,
          0,
          1,
        );
        const dx=roadEnd[0]-roadStart[0],dz=roadEnd[1]-roadStart[1];
        const edge=(road.index%2 ? 1 : -1)*Math.max(22,road.width*.5)/Math.max(1,Math.hypot(dx,dz));
        const x = roadStart[0]+amount*dx-dz*edge;
        const z = roadStart[1]+amount*dz+dx*edge;
        if ((Math.abs(x+45)<247&&z>-856&&z< -653)||(Math.abs(x-40)<239&&z>-172&&z<20)||amount<.06 || amount>.94 || isInsideTempleCourt(x,z,80) ||
            (Math.abs(x)<180 && Math.abs(z)>2360)) continue;
        const probe = new t.Vector3(x, te(x, z) + 48, z);
        if (
          jt(probe, 11) ||
          acceptedTorchPositions.some(
            (other) => Math.hypot(other.x - x, other.z - z) < 310,
          )
        )
          continue;
        placement = { x, z };
        break;
      }
    }
    if (!placement) {
      torch.visible = false;
      torch.userData.disabledByRoadValidation = true;
      continue;
    }
    const local = torch.parent.worldToLocal(
      new t.Vector3(placement.x, te(placement.x, placement.z), placement.z),
    );
    torch.position.copy(local);
    torch.userData.roadOnly = true;
    torch.userData.disabledByRoadValidation = false;
    acceptedTorchPositions.push(placement);
  }

  i.add(group);
  mt.southernJerusalemUpgrade = group;
}
function fe(e, o, n, s, a, i = 0) {
  const r = new t.Group(),
    worldX = o + s,
    worldZ = n + a;
  // Road-derived city torches must not appear inside the purchased Temple
  // architecture.  The Temple keeps its dedicated shadow-free night light.
  if (
    dt &&
    worldX >= dt.courtXMin - 30 &&
    worldX <= dt.courtXMax + 30 &&
    worldZ >= dt.courtZMin - 30 &&
    worldZ <= dt.courtZMax + 30
  )
    return null;
  const c = te(worldX, worldZ) + i;
  r.position.set(s, c, a);
  lamp(r);
  return (
    e.add(r),
    mt.cityTorches.push(r),
    r
  );
}
function placeSheepStall(){
  if(mt.penSite)return;
  // Tie the rear beam to the outer face of the south gate's east tower.
  // Register the posts once, even when the player starts another game.
  const eastTower=z.find(c=>c.type==="wall" && c.x>0 && c.z===3000 && c.d===148);
  const pen=mt.penSite=new t.Vector3(eastTower.x,0,eastTower.z+eastTower.d/2+62);
  pen.y=te(pen.x,pen.z)+1;
  for(const side of [-1,1]){
    Ot(pen.x+side*78,pen.z-31,8,70,0,"pen-post",-Infinity,pen.y+115);
    Ot(pen.x+side*34,pen.z-14,36,42,0,"pen-display",-Infinity,pen.y+40);
  }
}
// The city wall is generated in perimeter order. Follow its actual crowns,
// replacing the missing segments at the gates with their tower and arch tops.
// Run the stairs up to the existing portico level. The final landing is
// wider than David's radius so the slab cannot block the last riser.
function civicStairs(group,x,edge,width,run,top,stone){
  const landing=17;
  const floor=te(x,edge+run),rise=top-floor;
  const count=Math.ceil(rise/9);
  const tread=(run-landing)/count;
  for(let j=0;j<count;j++){
    const length=tread+(j===count-1?landing:0);
    const center=edge+run-tread*j-length/2;
    const y=floor+rise*(j+1)/count;
    const h=y-floor+9;
    const part=new t.Mesh(new t.BoxGeometry(width,h,length),stone[j%3===0?2:1]);
    part.position.set(x,y-h/2,center);
    part.receiveShadow=true;
    group.add(part);
    Ot(x,center,width,length+.02,0,"civic-step",-Infinity,y);
  }
}

function buildGateApproaches() {
  placeSheepStall();
  if (mt.gateMasonry) return;
  const blocks = [];
  function block(x,y,z,width,height,depth,color,rotation=0) {
    blocks.push({x,y,z,width,height,depth,color,rotation});
  }
  const walls=z.filter(c=>c.type==="wall" && c.d===96);
  const crowns=z.filter(c=>c.type==="lintel" || (c.type==="wall" && c.d!==98));
  const points=[];
  const add=(x,z)=>points.push(new t.Vector3(x,0,z));
  add(0,3000);
  add(190,3000);
  for(const c of walls) {
    if(c.x>900 && c.z>0 && c.z<100) {
      add(980,84); add(980,-120); add(980,-324);
    } else if(c.x>900 && c.z<0 && c.z>-400) continue;
    else if(c.z<-3040) {
      add(204,-3000); add(0,-3000); add(-204,-3000);
    } else if(c.z < (c.x<0?2870:2900) || c.x>290) add(c.x,c.z);
  }
  add(-174,2896); add(-178,2960); add(-143,2997);
  const curve=new t.CatmullRomCurve3(points,true);
  curve.arcLengthDivisions=points.length*14;
  const count=Math.ceil(curve.getLength()/12);
  const ring=mt.rampartRoute=curve.getSpacedPoints(count).slice(0,-1);
  const at=j=>ring[(j%count+count)%count];
  for(const p of ring) {
    // Leave space for David's shoulders before reaching a vertical face.
    for(const c of crowns)
      if(c.yMax>p.y && colliderBlocksHorizontal(c,p.x,p.z,40)) p.y=c.yMax;
  }
  // Propagate the maximum rise in both directions, including the loop seam.
  function grade() {
    for(const sign of [1,-1]) for(let j=0;j<2*count;j++) {
      const p=at(sign*j);
      p.y=Math.max(p.y,at(sign*(j-1)).y-7.5);
    }
  }
  grade();
  // Leave a level pad at each right-angle turn onto the wall.
  for(const [x,w] of [[354,2907],[480,-2938],[949,-489],[-969,-948],[-225,-2885]]) {
    const pad=ring.filter(p=>Math.hypot(p.x-x,p.z-w)<84);
    const height=Math.max(...pad.map(p=>p.y));
    for(const p of pad) p.y=height;
  }
  grade();
  // Continuous silhouette behind the parapet. Its skirt descends below
  // both sides of the terrain even where a coarser LOD spans a ravine.
  const coords=[],faces=[],shades=[];
  for(let j=0;j<count;j+=4){
    const p=at(j),y=te(p.x,p.z);
    const a=coords.length/3;
    coords.push(p.x,Math.min(y-195,p.y-495),p.z,p.x,p.y-6,p.z);
    const k=.76+.09*Math.cos(j*.045);
    shades.push(.19,.135,.092,k,k*.81,k*.56);
    if(a)faces.push(a-2,a-1,a,a,a-1,a+1);
  }
  const last=coords.length/3-2;
  faces.push(last,last+1,0,0,last+1,1);
  const veil=new t.BufferGeometry();
  veil.setAttribute('position',new t.Float32BufferAttribute(coords,3));
  veil.setAttribute('color',new t.Float32BufferAttribute(shades,3));
  veil.setIndex(faces);veil.computeVertexNormals();
  const rampartMat=new t.MeshLambertMaterial({side:t.DoubleSide,vertexColors:true});
  rampartMat.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace("#include <fog_fragment>",`
      vec3 orig=gl_FragColor.rgb;
      #include <fog_fragment>
      gl_FragColor.rgb=mix(orig,gl_FragColor.rgb,.61);
    `);
  };
  mt.citySilhouette=new t.Mesh(veil,rampartMat);
  mt.citySilhouette.name="Distant rampart";mt.citySilhouette.visible=false;i.add(mt.citySilhouette);
  function stone(a,b,width,top,base,overlap,type,j) {
    const x=(a.x+b.x)/2,w=(a.z+b.z)/2;
    const length=Math.hypot(b.x-a.x,b.z-a.z)+overlap;
    const yaw=Math.atan2(a.z-b.z,b.x-a.x);
    const tint=type==="rampart" ? Math.round(top/7.5) : j;
    block(x,(base+top)/2,w,length,top-base,width,tint%2?0xd2b58d:0xdec49d,yaw);
    Ot(x,w,length,width,yaw,type,base,top);
  }
  for(let j=0;j<count;) {
    const p=at(j);
    // Combine consecutive level stones. Limit chord length on bends.
    let end=j+1;
    // A long chord across the north-west bend left a hole at the
    // outer edge. Keep each tread separate and widen its bearing.
    const corner=p.x< -130 && p.x> -410 && p.z< -2760;
    while(!corner && end<count && at(end).y===p.y && end-j<5) end++;
    const a=at(j-1).clone().lerp(p,0.5),b=at(end-1).clone().lerp(at(end),0.5);
    let base=p.y-12;
    for(let k=j;k<end;k++) {
      const q=at(k);
      let support=0;
      for(const c of crowns) if(c.yMax>support && colliderBlocksHorizontal(c,q.x,q.z,0))
        support=c.yMax;
      base=Math.min(base,Math.max(support-3,p.y-210));
    }
    stone(a,b,corner?60:48,p.y+1,base,8,"rampart",j);
    j=end;
  }

  // Narrow corbelled flights run parallel to the inner face. Only the
  // first treads reach the street. Upper slabs are clear underneath.
  mt.gateFlights=[];
  for(const [side,from,to] of [
    ["south",617,354],["north",954,480],["east",-911,-489],["west",-519,-948],
  ]) {
    const strip=walls.filter(c=>side==="south"?c.z>2400 && c.x>0:
      side==="north"?c.z<-2300 && c.x>0:side==="west"?c.x< -900 && c.z<0:c.x>900 && c.z<0);
    const coord=c=>side==="east"||side==="west"?c.z:c.x;
    const index=v=>strip.findIndex(c=>Math.round(coord(c))===v);
    const section=strip.slice(Math.min(index(from),index(to)),Math.max(index(from),index(to))+1);
    if(index(from)>index(to)) section.reverse();
    const path=section.map(c=>new t.Vector3(c.x-74*Math.sin(c.rotation),0,c.z-74*Math.cos(c.rotation)));
    const foot=path[0],end=path.at(-1),wall=section.at(-1);
    const landing=ring.reduce((best,p)=>Math.hypot(p.x-wall.x,p.z-wall.z)<
      Math.hypot(best.x-wall.x,best.z-wall.z)?p:best);
    const top=landing.y+1,ground=te(foot.x,foot.z);
    path[path.length-1]=end.clone().lerp(path.at(-2),44/end.distanceTo(path.at(-2)));
    const flightCurve=new t.CatmullRomCurve3(path);
    const steps=Math.ceil((top-ground)/7.5);
    const course=flightCurve.getSpacedPoints(steps);
    const sign=side==="north"?1:-1;
    const direction=course[1].clone().sub(foot).normalize();
    const approach=foot.clone().addScaledVector(direction,-24);
    const turn=end.clone().addScaledVector(end.clone().sub(course.at(-1)).normalize(),38);
    mt.gateFlights.push({side,course:[approach,...course,end,landing]});
    for(let j=0;j<steps;j++) {
      // Bond each tread into the wall without widening its street edge.
      const a=course[j],b=course[j+1],yaw=Math.atan2(a.z-b.z,b.x-a.x);
      const y=ground+(top-ground)*(j+1)/steps;
      // The corbel touching the wall used to be visible but had no floor.
      // Join it to the tread without projecting farther into the street.
      const towards=new t.Vector3(sign*Math.sin(yaw),0,sign*Math.cos(yaw));
      const base=te(course[j].x,course[j].z);
      const left=a.clone().addScaledVector(towards,11);
      const right=b.clone().addScaledVector(towards,11);
      stone(left,right,64,y,y-base<85?Math.min(base-16,y-14):y-14,1.8,"stairs",j);
    }
    stone(course.at(-1),turn,42,top,top-16,1,"stairs",0);
    // One continuous turning platform overlaps both flights. Its street
    // edge stays flush with the narrow flight, even on a curved section.
    const across=landing.clone().setY(0).sub(end).normalize();
    const inner=end.clone().addScaledVector(across,-20);
    const outer=landing.clone().addScaledVector(across,12);
    stone(inner,outer,76,top,top-16,1,"stairs",0);
    // One return tread bridges the diagonal shortcut from the last riser.
    const along=new t.Vector3(across.z,0,-across.x);
    if(along.dot(course.at(-3).clone().sub(end))<0)along.negate();
    const corner=end.clone().addScaledVector(along,50);
    stone(corner.clone().addScaledVector(across,12),
      corner.clone().addScaledVector(across,81),31,top-7.5,top-22,2,"stairs",1);
  }

  // Attach the awning and counter to the curved inner face west of the south gate.
  const wall=walls.find(c=>Math.round(c.x)===-246 && c.z>2700);
  const yaw=wall.rotation;
  const forward=mt.marketForward=new t.Vector3(-Math.sin(yaw),0,-Math.cos(yaw));
  const x=wall.x+forward.x*88,w=wall.z+forward.z*88,y=te(x,w);
  mt.market=new t.Vector3(x,y,w);
  function stall(right,up,out,width,height,depth,color) {
    block(x-forward.z*right+forward.x*out,y+up,w+forward.x*right+forward.z*out,
      width,height,depth,color,yaw);
  }
  stall(0,-16,0,148,52,94,0xcba574);
  stall(0,23,32,142,30,26,0x7c4727);
  for(const a of [-64,64]) for(const b of [-39,38]) stall(a,49,b,6,90,6,0x65402b);
  for(let j=-4;j<=4;j++) {
    stall(j*16,86,46,16,11+2*Math.sin(j*1.7),4,j%2?0x6c4930:0x735036);
  }
  coverStall(i,x,y+97,w,yaw,false);
  Ot(x,w,148,96,yaw,"building",-Infinity,y+97);
  // Culling one loop-wide batch always submitted every tread on the map.
  const cells=new Map(),dummy=new t.Object3D();
  const group=mt.gateMasonry=new t.Group();
  group.name="Gate stairs and south market";
  const shape=new t.BoxGeometry(),material=new t.MeshStandardMaterial();
  for(const block of blocks){
    const key=Math.floor(block.x/1550)+":"+Math.floor((block.z+640)/1280);
    if(!cells.has(key))cells.set(key,[]);
    cells.get(key).push(block);
  }
  for(const parts of cells.values()){
    const mesh=new t.InstancedMesh(shape,material,parts.length);
    parts.forEach(({x,y,z,width,height,depth,color,rotation},index)=>{
      dummy.position.set(x,y,z);
      dummy.rotation.y=rotation;
      dummy.scale.set(width,height,depth);
      dummy.updateMatrix();
      mesh.setMatrixAt(index,dummy.matrix);
      mesh.setColorAt(index,new t.Color(color));
    });
    mesh.receiveShadow=true;
    mesh.computeBoundingSphere();
    group.add(mesh);
  }
  i.add(group);
}
function Me(e, o, n = 1) {
  if (zt(e, o, 120) || Kt(e, o, -20)) return null;
  const s = new t.Group();
  (s.userData.isTree = !0), ze(s, 12, 20, 105, [0, 52, 0], 6965809, 8);
  for (let e = 0; e < 7; e++) {
    const o = new t.Mesh(
      new t.IcosahedronGeometry(35 + (e % 3) * 8, 1),
      ge(e % 2 ? 6846542 : 8095322),
    );
    o.scale.set(1.2, 0.65, 1),
      o.position.set(
        32 * ((e % 3) - 1),
        105 + (e % 2) * 22,
        26 * (Math.floor(e / 3) - 1),
      ),
      s.add(o);
  }
  s.position.set(e, te(e, o), o), s.scale.setScalar(n), i.add(s);
}
let ye = null;
function xe() {
  if (ye) return ye;
  const e = new Uint8Array([
      38, 38, 38, 100, 100, 100, 174, 174, 174, 235, 235, 235,
    ]),
    o = new t.DataTexture(e, 4, 1, t.RedFormat);
  return (
    (o.minFilter = o.magFilter = t.NearestFilter),
    (o.needsUpdate = !0),
    (ye = o),
    o
  );
}
function ge(e) {
  return new t.MeshToonMaterial({
    color: e,
    gradientMap: xe(),
  });
}

// Jerusalem was authored from many small boxes, cylinders and road pieces.
// Submitting each immutable piece as a separate draw call was the main city
// slowdown. Merge only opaque, untextured toon meshes into spatial cells:
// silhouettes, colours and collision data stay unchanged, while the renderer
// can cull whole neighbourhood cells and draw them in a small number of calls.
function batchJerusalemStaticGeometry(root,wilderness=false) {
  if (!root || root.userData.staticGeometryBatched) return;
  root.userData.staticGeometryBatched = true;
  root.updateMatrixWorld(true);
  const rootInverse = root.matrixWorld.clone().invert();
  const worldPosition = new t.Vector3();
  const relativeMatrix = new t.Matrix4();
  const buckets = new Map();
  const candidates = [];
  const isDynamicOrProtected = (mesh) => {
    for (let node = mesh; node && node !== root; node = node.parent) {
      if (
        node.userData?.neverOcclude ||
        node.userData?.flame ||
        node.userData?.glow ||
        node.userData?.isDynamicCityAsset ||
        /Temple|Altar|Laver|Fire|Torch|Kohen|Guard/i.test(node.name || "")
      ) return true;
    }
    return false;
  };
  root.traverse((mesh) => {
    if (
      !mesh.isMesh ||
      mesh.isSkinnedMesh ||
      mesh.isInstancedMesh ||
      isDynamicOrProtected(mesh)
    ) return;
    const material = mesh.material;
    const geometry = mesh.geometry;
    if (
      Array.isArray(material) ||
      !material?.isMeshToonMaterial ||
      material.transparent ||
      material.opacity < 0.999 ||
      material.map ||
      material.alphaMap ||
      material.aoMap ||
      material.lightMap ||
      material.normalMap ||
      !geometry?.attributes?.position
    ) return;
    mesh.getWorldPosition(worldPosition);
    const cellSize=wilderness?900:620;
    const cellX = Math.floor(worldPosition.x / cellSize);
    const cellZ = Math.floor(worldPosition.z / cellSize);
    // Bake untextured, opaque colours into the vertices. Different tints
    // in a street can then share one draw, keeping the mapped walls separate.
    const bakeTint=material!==mt.wallStone && !geometry.attributes.color &&
      !material.vertexColors && material.emissive.getHex()===0;
    const cast=!wilderness && mesh.castShadow;
    const receive=wilderness || mesh.receiveShadow;
    const attributes = Object.entries(geometry.attributes)
      .map(([name, attribute]) => `${name}:${attribute.itemSize}:${attribute.normalized ? 1 : 0}`)
      .sort()
      .join(",");
    const key = [
      cellX,
      cellZ,
      bakeTint ? "baked" : material.uuid,
      material.gradientMap?.uuid || "no-gradient",
      material.side,
      material.vertexColors ? 1 : 0,
      material.fog ? 1 : 0,
      material.depthTest ? 1 : 0,
      material.depthWrite ? 1 : 0,
      cast ? 1 : 0,
      receive ? 1 : 0,
      geometry.index ? 1 : 0,
      attributes,
    ].join("|");
    if (!buckets.has(key))
      buckets.set(key, {
        geometries: [],
        material: bakeTint ? Object.assign(material.clone(),{
          color:new t.Color(0xffffff),vertexColors:true,
        }) : material,
        castShadow: cast,
        receiveShadow: receive,
      });
    relativeMatrix.multiplyMatrices(rootInverse, mesh.matrixWorld);
    const transformed = wilderness ? geometry : geometry.clone();
    transformed.applyMatrix4(relativeMatrix);
    if (bakeTint) {
      const tint=new t.BufferAttribute(new Uint8Array(transformed.attributes.position.count*3),3,true);
      const {r,g,b}=material.color;
      for (let j=0;j<tint.count;j++) tint.setXYZ(j,r,g,b);
      transformed.setAttribute("color",tint);
    }
    buckets.get(key).geometries.push(transformed);
    candidates.push(mesh);
  });
  if (!candidates.length) return;
  candidates.forEach((mesh) => mesh.parent?.remove(mesh));
  const batches = [];
  let sourceMeshCount = 0;
  for (const bucket of buckets.values()) {
    for (let start = 0; start < bucket.geometries.length; start += 72) {
      const geometries = bucket.geometries.slice(start, start + 72);
      const merged = mergeGeometries(geometries, false);
      if (!merged) continue;
      sourceMeshCount += geometries.length;
      merged.computeBoundingSphere();
      merged.computeBoundingBox();
      // Camera obstruction code uses this lightweight height hint.
      merged.parameters = { height: merged.boundingBox.max.y-merged.boundingBox.min.y };
      const batch = new t.Mesh(merged, bucket.material);
      batch.name = (wilderness?"WildernessCell_":"JerusalemStaticBatch_")+batches.length;
      batch.castShadow = bucket.castShadow;
      batch.receiveShadow = bucket.receiveShadow;
      batch.frustumCulled = true;
      batch.userData.cityStaticBatch = true;
      if(IS_MOBILE_DEVICE && bucket.material.userData.quarried)
        batch.userData.perimeter=true;
      batch.userData.distanceHidden = false;
      const sphere = merged.boundingSphere;
      batch.userData.batchCenterX = sphere?.center.x || 0;
      batch.userData.batchCenterZ = sphere?.center.z || 0;
      batch.userData.batchRadius = sphere?.radius || 0;
      root.add(batch);
      batches.push(batch);
    }
  }
  if(wilderness) {
    // Empty grouping nodes would still be visited every frame.
    for(const node of [...root.children]) if(node.isGroup && !node.children.length) root.remove(node);
    performanceState.wildernessCells=batches;
    return;
  }
  performanceState.cityStaticBatches = batches;
  console.info(
    `[Jerusalem] ${sourceMeshCount} static meshes merged into ${batches.length} spatial batches`,
  );
}
function ve(e, o, n, s) {
  const a = new t.Mesh(new t.BoxGeometry(...o), ge(s));
  return (
    a.position.set(...n),
    (a.castShadow = !0),
    (a.receiveShadow = !0),
    e.add(a),
    a
  );
}
function ze(e, o, n, s, a, i, r = 7) {
  const c = new t.Mesh(new t.CylinderGeometry(o, n, s, r), ge(i));
  return c.position.set(...a), (c.castShadow = !0), e.add(c), c;
}
function De() {
  return createDavidModel({
    THREE: t,
    material: ge,
    groundOffset: pt,
    height: town.human.david,
    scene: i,
    runtime: mt,
  });
  /*
  return (function () {
    const e = new t.Group();
    (e.userData.velocity = new t.Vector3()),
      (e.userData.verticalVelocity = 0),
      (e.userData.grounded = !0),
      (e.userData.walkPhase = 0),
      (e.userData.lastSafePosition = new t.Vector3());
    const o = ge(12155477),
      n = ge(14271887),
      s = ge(16118248),
      a = ge(3043218),
      r = ge(6308651),
      c = ge(13194541),
      l = ge(15260839),
      h = ge(7557166),
      d = new t.Group();
    e.add(d), (e.userData.bodyRoot = d);
    const p = new t.SphereGeometry(1, 16, 12),
      u = p.attributes.position;
    for (let e = 0; e < u.count; e++) {
      let o = u.getX(e),
        n = u.getY(e),
        s = u.getZ(e);
      const a = 1 - 0.34 * t.MathUtils.clamp((0.05 - n) / 1.05, 0, 1);
      u.setXYZ(e, o * a, 1.1 * n, s * a);
    }
    p.computeVertexNormals();
    const m = new t.Mesh(p, o);
    m.scale.set(21.5, 25, 19.5),
      m.position.set(0, 70, 0),
      (m.castShadow = !0),
      d.add(m);
    const f = new t.Mesh(new t.ConeGeometry(3.2, 10, 5), o);
    (f.rotation.x = Math.PI / 2),
      f.position.set(0, 65, 20.5),
      (f.castShadow = !0),
      d.add(f);
    const w = new t.Mesh(new t.SphereGeometry(1, 14, 10), c);
    w.scale.set(20.8, 18.5, 19.8),
      w.position.set(0, 74, -6.2),
      (w.castShadow = !0),
      d.add(w);
    for (let e = 0; e < 16; e++) {
      const o = (e / 16) * Math.PI * 2,
        n = Math.cos(o) * 18.2 - 2;
      if (n > 8 && Math.abs(Math.sin(o)) < 0.62) continue;
      const s = new t.Mesh(new t.IcosahedronGeometry(3.65, 1), c);
      s.position.set(Math.sin(o) * 19.2, 79, n),
        s.scale.set(1.08, 0.88, 1),
        (s.castShadow = !0),
        d.add(s);
    }
    for (let e = 0; e < 2; e++)
      for (let o = 0; o < 13; o++) {
        const n = (o / 13) * Math.PI * 2,
          s = Math.cos(n) * (17.2 - 0.6 * e) - 5;
        if (s > 1) continue;
        const a = new t.Mesh(new t.IcosahedronGeometry(3.65 - 0.2 * e, 1), c);
        a.position.set(Math.sin(n) * (18.5 - 0.6 * e), 73 - 6 * e, s),
          a.scale.set(1.08, 0.9, 1),
          (a.castShadow = !0),
          d.add(a);
      }
    for (let e = 0; e < 4; e++) {
      const o = new t.Mesh(new t.TorusGeometry(21 - 0.7 * e, 3.8, 6, 18), l);
      (o.rotation.x = Math.PI / 2),
        (o.rotation.z = 0.07 * (e - 1.5)),
        (o.position.y = 86 + 3.4 * e),
        (o.castShadow = !0),
        d.add(o);
    }
    const M = new t.Mesh(new t.DodecahedronGeometry(15, 1), l);
    M.scale.set(1.15, 0.55, 1),
      M.position.set(2, 99, -1),
      (M.rotation.z = -0.18),
      d.add(M);
    const y = new t.Mesh(new t.CylinderGeometry(22, 18, 54, 8), n);
    y.position.set(0, 24, 0), (y.castShadow = !0), d.add(y);
    const x = new t.Mesh(new t.CylinderGeometry(22, 17, 28, 8), n);
    x.position.set(0, -17, 0), (x.castShadow = !0), d.add(x);
    const g = new t.Mesh(new t.TorusGeometry(19.5, 3.1, 6, 18), r);
    (g.rotation.x = Math.PI / 2), (g.position.y = -2), d.add(g);
    const v = new t.Mesh(new t.BoxGeometry(47, 54, 3.8), s);
    v.position.set(0, 21, 15.8), (v.castShadow = !0), d.add(v);
    const z = new t.Mesh(new t.BoxGeometry(47, 54, 3.8), s);
    z.position.set(0, 21, -15.8), (z.castShadow = !0), d.add(z);
    const ztFront = new t.Mesh(new t.CircleGeometry(13, 3), s);
    (ztFront.rotation.z = Math.PI / 2),
      (ztFront.scale.y = 0.58),
      ztFront.position.set(0, 43, 16.15),
      (ztFront.castShadow = !0),
      d.add(ztFront);
    const ztBack = new t.Mesh(new t.CircleGeometry(13, 3), s);
    (ztBack.rotation.z = -Math.PI / 2),
      (ztBack.rotation.y = Math.PI),
      (ztBack.scale.y = 0.58),
      ztBack.position.set(0, 43, -16.15),
      (ztBack.castShadow = !0),
      d.add(ztBack);
    for (const e of [-1, 1]) {
      const o = new t.Mesh(new t.BoxGeometry(12, 5, 34), s);
      o.position.set(16.5 * e, 44, 0), d.add(o);
    }
    const D = {};
    for (const [e, s] of [
      [-1, "leftArm"],
      [1, "rightArm"],
    ]) {
      const a = new t.Group();
      a.position.set(27 * e, 43, 0), d.add(a);
      const i = new t.Mesh(new t.CylinderGeometry(6.3, 5.6, 24, 7), n);
      (i.position.y = -12), a.add(i);
      const r = new t.Mesh(new t.CylinderGeometry(5.1, 4.7, 33, 7), o);
      (r.position.y = -40.5), a.add(r);
      const c = new t.Mesh(new t.DodecahedronGeometry(5.4, 1), o);
      c.scale.set(0.8, 1.05, 0.72), (c.position.y = -59), a.add(c), (D[s] = a);
    }
    D.leftArm.rotation.z = -0.18;
    for (const [e, n] of [
      [-1, "leftLeg"],
      [1, "rightLeg"],
    ]) {
      const s = new t.Group();
      s.position.set(10 * e, -30, 0), d.add(s);
      const a = new t.Mesh(new t.CylinderGeometry(4.2, 4.8, 25, 7), o);
      (a.position.y = -12.5), s.add(a);
      const i = new t.Mesh(new t.BoxGeometry(10, 5, 17), r);
      i.position.set(0, -27, 3.2), s.add(i), (D[n] = s);
    }
    e.userData.limbs = D;
    const S = new t.Mesh(new t.CylinderGeometry(3.6, 5.8, 36, 7), h);
    S.position.set(25, -3, -7), (S.rotation.z = 0.12), d.add(S);
    const b = new t.Mesh(new t.CylinderGeometry(7.4, 4.5, 165, 8), h);
    b.position.set(-36, -5, -5),
      (b.rotation.z = -0.02),
      d.add(b),
      (e.userData.staff = b),
      (e.userData.staffSwing = 0);
    const G = ge(16051939);
    for (const [e, o] of [
      [-20, 17],
      [-20, -17],
      [20, 17],
      [20, -17],
    ]) {
      const n = new t.Group();
      n.position.set(e, -5, o);
      for (let e = 0; e < 4; e++) {
        const o = new t.Mesh(
          new t.CylinderGeometry(0.75, 0.75, 31, 5),
          1 === e ? a : G,
        );
        o.position.set(1.9 * (e - 1.5), -16, 0), n.add(o);
      }
      d.add(n);
    }
    return (
      e.scale.setScalar(0.54),
      (e.userData.groundOffset = pt),
      i.add(e),
      (mt.player = e),
      (function (e) {
        if (!e) return;
        const o = new t.Group();
        o.position.set(-36, 70, -5);
        const n = new t.MeshBasicMaterial({
            color: 16742946,
            transparent: !0,
            opacity: 0,
            depthWrite: !1,
          }),
          s = new t.Mesh(new t.ConeGeometry(8.5, 28, 9), n);
        (s.position.y = 18), o.add(s);
        const a = new t.Object3D();
        (a.position.y = 16),
          o.add(a),
          (o.userData = { flame: s, glow: a, phase: 6.28 * Math.random() }),
          e.add(o),
          (mt.staffNightLight = o);
      })(e),
      e
    );
  })(); */
}
function Se(e) {
  const o = new t.Group(),
    n = ge(e % 4 == 0 ? 13220245 : 14668985),
    s = ge(e % 3 == 0 ? 12035971 : 13352349),
    a = ge(e % 5 == 0 ? 4866104 : 3157033),
    r = ge(15854296),
    c = ge(1512723),
    l = ge(2433310),
    h = new t.Mesh(new t.IcosahedronGeometry(30, 2), n);
  h.scale.set(1.36, 0.83, 0.9),
    (h.position.y = 34),
    (h.castShadow = !0),
    o.add(h);
  for (let e = 0; e < 14; e++) {
    const a = (e / 14) * Math.PI * 2,
      i = new t.Mesh(
        new t.IcosahedronGeometry(7 + (e % 3) * 1.2, 1),
        e % 2 ? n : s,
      );
    i.scale.set(1.25, 0.72, 0.86),
      i.position.set(25 * Math.cos(a), 35 + (e % 4) * 4, 18 * Math.sin(a)),
      o.add(i);
  }
  const d = new t.Mesh(new t.CylinderGeometry(6.5, 9.5, 21, 8), a);
  (d.rotation.z = -0.32), d.position.set(29, 39, 0), o.add(d);
  const p = new t.Mesh(new t.IcosahedronGeometry(13.5, 2), a);
  p.scale.set(0.78, 1.22, 0.7),
    p.position.set(43, 42, 0),
    (p.castShadow = !0),
    o.add(p);
  const u = new t.Mesh(new t.ConeGeometry(6.3, 13, 7), a);
  (u.rotation.z = -Math.PI / 2),
    u.scale.set(0.72, 0.92, 0.68),
    u.position.set(47.2, 35.3, 0),
    o.add(u);
  const m = ge(1512723);
  for (const e of [-1, 1]) {
    const n = new t.Mesh(new t.ConeGeometry(4.6, 17, 8), a);
    (n.rotation.z = (e * Math.PI) / 2),
      n.position.set(38.5, 46.5, 12.2 * e),
      n.scale.set(1, 0.62, 1),
      o.add(n);
    const s = new t.Mesh(new t.SphereGeometry(3.4, 10, 8), r);
    s.scale.set(0.42, 1, 0.72), s.position.set(52.3, 44.3, 5.4 * e), o.add(s);
    const i = new t.Mesh(new t.SphereGeometry(1.45, 8, 6), c);
    i.scale.set(0.36, 1, 0.65), i.position.set(53.5, 44.1, 5.45 * e), o.add(i);
    const l = new t.Mesh(new t.SphereGeometry(0.85, 7, 5), m);
    l.scale.set(0.35, 0.75, 0.55),
      l.position.set(52.9, 34.9, 2.15 * e),
      o.add(l);
  }
  const f = [];
  [
    [-18, -11],
    [-18, 11],
    [19, -11],
    [19, 11],
  ].forEach(([e, n]) => {
    const s = new t.Group();
    s.position.set(e, 29, n), o.add(s);
    const i = new t.Mesh(new t.CylinderGeometry(2.8, 3.4, 28, 7), a);
    (i.position.y = -14), s.add(i);
    const r = new t.Mesh(new t.BoxGeometry(5.5, 4, 8), l);
    r.position.set(1.5, -29, 0), s.add(r), f.push(s);
  });
  const w = new t.Mesh(new t.IcosahedronGeometry(6.5, 1), n);
  return (
    w.scale.set(0.9, 1.15, 0.85),
    w.position.set(-40, 39, 0),
    o.add(w),
    (o.userData = {
      phase: 0.73 * e,
      target: new t.Vector3(),
      thirst: 100,
      recallUntil: 0,
      stuckTime: 0,
      lastPos: new t.Vector3(),
      lastBleat: 0,
      legs: f,
      runPhase: 0.9 * e,
      hp: 100,
      maxHp: 100,
      fear: 0,
      fearDirection: new t.Vector3(),
      fearJitter: (e * 1.61803398875 % 1 - 0.5) * 0.9,
      // Preserve the ten existing size variants in both representations.
      modelScale: 0.68 + ((e * 37) % 10) * 0.02,
    }),
    o.scale.setScalar(town.sheepHeight(o.userData.modelScale)/60),
    i.add(o),
    mt.sheep.push(o),
    (mt.sheep.length>=15 && mt.sheep.length%5===0 && chooseRiders()),
    applySheepModel(o),
    o
  );
}
// The council forecourt marks the beginning of the quiet northern district.
function scarceStones(x,z){return z<=65 && insideCityPerimeter(x,z)}
function be(e, o, n) {
  if(!dryStone(o,n))return false;
  if (geo.inCourt(o,n,28) || isInsideTempleCourt(o,n,28)) return false;
  if(scarceStones(o,n)){
    let count=0;
    for(const a of mt.rocks){
      const p=a.position;
      if(scarceStones(p.x,p.z) && (++count>=2 || Math.hypot(o-p.x,n-p.z)<455))return false;
    }
  }
  const a=stoneMesh(e==="큰 돌"?9:6.2,IS_MOBILE_DEVICE,e);
  a.rotation.y=o*.35+n*.12;
  a.position.set(o, te(o, n) + 4, n),
    (a.castShadow = !0),
    (a.userData = { quality: e, pickup: !0 }),
    i.add(a),
    mt.rocks.push(a);
  return true;
}
function Ge(t) {
  t.userData.healthUI?.wrap?.remove(), (t.userData.healthUI = null);
}
// The four Tripo quadrupeds were authored with different local forward axes.
// Movement rotates the predator container so +Z faces its target, while the
// legacy sheep container uses +X as its forward direction. Keep the model-axis
// correction on the imported child only so AI steering, hitboxes, sizes and
// procedural bone animation remain unchanged.
const IMPORTED_ANIMAL_FACING_Y = Object.freeze({
  // Rest-pose heading measured from the rig's tail/spine toward its head.
  sheep: 2.3749,
  lion: 0.7378,
  wolf: 1.5759,
  fox: 0.0265,
});
function loadLionModel() {
  if (lionModelPromise) return lionModelPromise;
  lionModelPromise = new Promise((resolve, reject) => {
    const loader = new GLTFLoader();
    loader.load(
      modelAssetPath("./assets/models/animals/lion_rigged_game.glb"),
      (gltf) => {
        const model = gltf.scene;
        lionModelTemplate = model;
        model.traverse((obj) => {
          if (obj.isMesh || obj.isSkinnedMesh) {
            obj.castShadow = true;
            obj.receiveShadow = true;
            const materials = Array.isArray(obj.material)
              ? obj.material
              : [obj.material];
            for (const material of materials) {
              if (!material) continue;
              material.side = t.FrontSide;
              material.transparent = false;
              material.depthWrite = true;
              if (material.map) {
                material.map.colorSpace = t.SRGBColorSpace;
                material.map.anisotropy = Math.min(4, i?.capabilities?.getMaxAnisotropy?.() || 1);
                material.map.needsUpdate = true;
              }
              material.needsUpdate = true;
            }
          }
        });
        preparePredator(model,"lion");
        resolve(model);
      },
      undefined,
      (error) => {
        console.warn("사자 3D 모델을 불러오지 못해 기존 사자 모델을 사용합니다.", error);
        lionModelPromise = null;
        reject(error);
      },
    );
  });
  return lionModelPromise;
}
// Pool the render rig only. Each encounter gets a new target identity so
// projectiles from the previous one can never home in on a recycled enemy.
const animalSlots={lion:[],wolf:[],fox:[]};
const packLimits={lion:1,wolf:3,fox:2};
const predatorScale={lion:1.18,wolf:.68,fox:.54};
const predatorLoader={lion:loadLionModel,wolf:loadWolfModel,fox:loadFoxModel};

function makeAnimalSlot(template,type){
  const model=cloneSkinnedModel(template),parent=new t.Group();
  model.name=type[0].toUpperCase()+type.slice(1)+"3DModel";
  const box=new t.Box3().setFromObject(model);
  model.scale.setScalar(town.predatorHeight(type)/(predatorScale[type]*Math.max(.001,box.max.y-box.min.y)));
  // The lion was centred before its forward-axis correction in the original asset.
  if(type!=="lion")model.rotation.set(0,IMPORTED_ANIMAL_FACING_Y[type],model.rotation.z);
  model.updateMatrixWorld(true);box.setFromObject(model);
  const center=box.getCenter(new t.Vector3());
  model.position.x-=center.x;model.position.z-=center.z;model.position.y-=box.min.y;
  model.rotation.y=IMPORTED_ANIMAL_FACING_Y[type];
  parent.scale.setScalar(predatorScale[type]);parent.add(model);
  const rig=createRiggedAnimalAnimation(model,type);
  parent.remove(model);
  return {model,rig};
}
function attachPredator(enemy,slot,type=enemy.userData.type){
  const d=enemy.userData,{model,rig}=slot;
  enemy.add(model);d.renderSlot=slot;
  d.importedModel=model;d.importedModelBaseY=model.position.y;
  if(type==="lion")d.lion3D=model;
  d.animalRig=rig;
}
function releaseAnimal(enemy){
  const d=enemy.userData,slots=animalSlots[d.type];
  if(!slots||mt.journey)return;
  enemy.removeFromParent();
  const slot=d.renderSlot;
  if(slot){
    const {model,rig}=slot;
    model.removeFromParent();
    d.renderSlot=d.lion3D=d.importedModel=d.animalRig=null;
    if(slots.length<packLimits[d.type]){
      for(const key in rig.bones){
        const bone=rig.bones[key];
        bone.quaternion.copy(bone.userData.animalRestQuaternion);
      }
      rig.weight=rig.speed=rig.lastUpdateAt=rig.nextUpdateAt=0;
      slots.push(slot);
    }else model.traverse(mesh=>{
      if(!mesh.isSkinnedMesh)return;
      mesh.skeleton.dispose();
      // mobileActors only clones materials for short joint palettes.
      const count=mesh.skeleton.bones.length;
      if(IS_MOBILE_DEVICE&&count>0&&count<=48)
        for(const m of [mesh.material].flat())m.dispose();
    });
  }
  clearAnimalFallback(enemy);
}
function clearAnimalFallback(enemy){
  // Only procedural fallback meshes are owned by the actor. Imported
  // geometries and texture maps are shared with the persistent GLB.
  for(const child of enemy.children){
    child.traverse(part=>{part.geometry?.dispose();part.material?.dispose()});
  }
  enemy.clear();
}
function loadAnimalFallback(enemy,type){
  predatorLoader[type]().then(template=>{
    if(!enemy.parent||enemy.userData.hp<=0)return;
    const slot=animalSlots[type].pop()||makeAnimalSlot(template,type);
    clearAnimalFallback(enemy);
    attachPredator(enemy,slot);
  }).catch(()=>{}); // Keep the procedural body if the asset is unavailable.
}
function readyAnimal(type){
  if(!animalSlots[type])return null;
  const ready=animalSlots[type].pop();
  if(ready)return ready;
  const template=type==="wolf"?wolfModelTemplate:type==="lion"?lionModelTemplate:foxModelTemplate;
  if(template)try{return makeAnimalSlot(template,type)}catch{}
  return null;
}
function prepareImportedAnimalModel(model) {
  model.traverse((obj) => {
    if (!(obj.isMesh || obj.isSkinnedMesh)) return;
    // Imported animal meshes are visually detailed and duplicated across the
    // flock. Keeping them out of the shadow pass removes the largest repeated
    // GPU cost while the terrain still supplies grounding shadows.
    obj.castShadow = false;
    obj.receiveShadow = true;
    const materials = Array.isArray(obj.material) ? obj.material : [obj.material];
    for (const material of materials) {
      if (!material) continue;
      material.side = t.FrontSide;
      material.transparent = false;
      material.depthWrite = true;
      material.roughness = Math.max(0.68, material.roughness ?? 0.68);
      if (material.map) {
        material.map.colorSpace = t.SRGBColorSpace;
        material.map.anisotropy = Math.min(4, c?.capabilities?.getMaxAnisotropy?.() || 1);
        material.map.needsUpdate = true;
      }
      material.needsUpdate = true;
    }
  });
  return model;
}

// Tripo's quadruped export contains a usable skeleton and skin weights, but no
// animation clips. Keep a copy of every relevant rest quaternion and animate
// the bones additively so the original rig pose is never lost or accumulated.
const animalAnimationEuler = new t.Euler();
const animalAnimationOffset = new t.Quaternion();
function createRiggedAnimalAnimation(model, type) {
  const bones = {};
  model.traverse((part) => {
    if (!part.isBone) return;
    bones[part.name] = part;
    part.userData.animalRestQuaternion = part.quaternion.clone();
  });
  // GLTFLoader sanitizes colons in node names. Support both forms.
  const find = name => bones["tripo"+name] || bones["tripo::"+name] || bones[name] || null;
  const rig = {
    type,
    phase: Math.random() * Math.PI * 2,
    idlePhase: Math.random() * Math.PI * 2,
    nextUpdateAt: 0,
    bones,
    spine: [0, 1, 2, 3, 4, 5].map((n) => find(`Spine_${n}`)).filter(Boolean),
    head: [0, 1, 2, 3, 4].map((n) => find(`Head_${n}`)).filter(Boolean),
    tail: [0, 1, 2].map((n) => find(`Tail_${n}`)).filter(Boolean),
    legs: [
      [0, "Left"],
      [0, "Right"],
      [1, "Left"],
      [1, "Right"],
    ].map(([pair, side]) =>
      [0, 1, 2, 3, 4]
        .map((n) => find(`${pair}_${side}_Limb_${n}`))
        .filter(Boolean),
    ),
  };
  if(type!=="sheep"&&model.parent){
    // Each animal asset has different joint axes. Store the root pitch
    // axis in bind space once, so the paws reach forward in every heading.
    model.updateWorldMatrix(true,true);
    const actor=model.parent,inv=actor.matrixWorld.clone().invert();
    const pitch=new t.Vector3(1,0,0).applyQuaternion(actor.getWorldQuaternion(new t.Quaternion()));
    for(const chain of [...rig.legs,rig.head]){
      const joint=chain[0];if(!joint)continue;
      chain.front=new t.Vector3().setFromMatrixPosition(joint.matrixWorld).applyMatrix4(inv).z>0;
      for(const bone of chain)bone.userData.pitch=pitch.clone().applyQuaternion(bone.getWorldQuaternion(new t.Quaternion()).invert());
    }
  }
  return rig;
}
function pitchPredator(bone,angle){
  bone.quaternion.copy(bone.userData.animalRestQuaternion)
    .multiply(animalAnimationOffset.setFromAxisAngle(bone.userData.pitch,angle));
}
function setAnimalBoneRotation(bone, x = 0, y = 0, z = 0) {
  if (!bone?.userData?.animalRestQuaternion) return;
  animalAnimationEuler.set(x, y, z, "XYZ");
  animalAnimationOffset.setFromEuler(animalAnimationEuler);
  bone.quaternion
    .copy(bone.userData.animalRestQuaternion)
    .multiply(animalAnimationOffset);
}
function updateRiggedAnimalAnimation(owner, moving, intensity, attacking = false, frameClock) {
  const rig = owner?.userData?.animalRig;
  if (!rig || !mt.player) return;
  // `frameNow` belongs to the main update function's local scope and is not
  // visible here. Referencing it stopped the render loop as soon as the first
  // rigged animal finished loading. Use this function's own monotonic clock so
  // asynchronous model attachment can never break rendering.
  const now = frameClock ?? performance.now();
  const distance = Math.hypot(
    owner.position.x - mt.player.position.x,
    owner.position.z - mt.player.position.z,
  );
  // Bone matrices are the expensive part for a flock. Near animals remain
  // fluid, while distant/off-action animals update at a progressively lower
  // cadence without changing their AI or travel speed.
  const interval = rig.type==="sheep" && distance<240 ? (n?30:14) : n
    ? distance < 320
      ? 50
      : distance < 700
        ? 145
        : 340
    : distance < 360
      ? 34
      : distance < 780
        ? 105
        : 260;
  if (now < rig.nextUpdateAt&&!owner.userData.leap) return;
  const step = Math.min(0.18, Math.max(0.016, (now - (rig.lastUpdateAt || now - interval)) / 1000));
  rig.lastUpdateAt = now;
  rig.nextUpdateAt = now + interval + (interval<=30?0:((owner.id || 0) % 4) * 4);
  const blend=1-Math.exp(-step*9);
  rig.speed=(rig.speed||0)+((moving?intensity:0)-(rig.speed||0))*blend;
  rig.weight=(rig.weight||0)+((moving?1:0)-(rig.weight||0))*blend;
  intensity=rig.speed;
  const gait=(5.6+7.2*intensity)*rig.weight*(.95+.012*(owner.id%9));
  rig.phase += step * gait;
  rig.idlePhase += step * 1.35;
  const wave = Math.sin(rig.phase);
  const counter = Math.sin(rig.phase + Math.PI);
  const breathe = Math.sin(rig.idlePhase);
  const gaitAmount = rig.weight*(.21+.44*intensity);
  const spring=owner.userData.spring||0,crouch=owner.userData.crouch||0;
  const attackPulse=attacking?spring:0;

  rig.legs.forEach((chain, index) => {
    const trot=index===0||index===3?wave:counter;
    const walk=Math.sin(rig.phase+[0,Math.PI,Math.PI*1.5,Math.PI*.5][index]);
    const gallop=Math.sin(rig.phase+[0,.7,3.2,3.9][index]);
    const diagonal=t.MathUtils.lerp(t.MathUtils.lerp(walk,trot,t.MathUtils.smoothstep(intensity,.22,.61)),
        gallop,t.MathUtils.smoothstep(intensity,.72,1));
    chain.forEach((bone, joint) => {
      const bend = joint === 0
        ? diagonal * gaitAmount
        : joint === 1
          ? -diagonal * gaitAmount * 0.72
          : Math.max(0, -diagonal) * gaitAmount * 0.36;
      if((spring||crouch)&&bone.userData.pitch){
        const stretch=(chain.front?-1:1)*(index%2?.92:1)*spring;
        const leap=joint===0?(.89+(rig.type==="lion"?.12:0))*stretch+.26*crouch:joint===1?.18*stretch-.49*crouch:joint===2?-.24*stretch+.23*crouch:0;
        pitchPredator(bone,leap);
      }else setAnimalBoneRotation(bone,0,0,bend);
    });
  });
  const drinking=rig.type==="sheep"&&!moving&&owner.userData.feeding==="water"&&Number.isFinite(owner.userData.sipSurface);
  const angle=drinking?watering.drinkAngle(owner,rig.idlePhase):0;
  rig.sip=(rig.sip||0)+(angle-(rig.sip||0))*(1-Math.exp(-step*10));
  const dip=rig.sip,settle=Math.min(1,dip*4);
  rig.spine.forEach((bone, index) => {
    const bodyWave = moving
      ? Math.sin(rig.phase * 2 + index * 0.55) * (0.012 + intensity * 0.022)
      : breathe * 0.009;
    setAnimalBoneRotation(bone, 0, bodyWave*(1-settle), attacking && index > 1 ? -0.07 * attackPulse : dip*([0,.22,.22,.20,.14,0][index]||0));
  });
  rig.head.forEach((bone, index) => {
    let nod = moving ? Math.sin(rig.phase * 2) * 0.025 * intensity : breathe * 0.018;
    let look = moving ? 0 : Math.sin(rig.idlePhase * 0.47) * 0.035;
    if (rig.type === "sheep" && !moving) {
      // A calm sheep periodically lowers its head to graze, then looks up.
      const graze=owner.userData.feeding ? 1.65+.18*Math.sin(rig.idlePhase*(owner.userData.feeding==="water"?2:5)) : Math.max(0, Math.sin(rig.idlePhase * 0.31));
      nod += graze * (index === 0 ? 0.16 : 0.07);
      look += Math.sin(rig.idlePhase * 0.23) * 0.025;
    }
    if(attacking&&bone.userData.pitch){
      pitchPredator(bone,(.55*crouch+attackPulse)*(index===0?.26:.055));
      return;
    }
    setAnimalBoneRotation(bone, 0, look*(1-settle), nod*(1-settle)+dip*(index?.08:.36));
  });
  rig.tail.forEach((bone, index) => {
    const tailSpeed = rig.type === "sheep" ? 1.4 : moving ? 1.9 : 0.72;
    const tailAmount = rig.type === "lion" ? 0.12 : rig.type === "fox" ? 0.18 : 0.14;
    setAnimalBoneRotation(
      bone,
      0,
      Math.sin(rig.phase * tailSpeed + index * 0.5+rig.idlePhase*.76) * tailAmount * (moving ? 1 : 0.65),
      moving ? -0.025 * intensity : 0,
    );
  });
}
function loadFoxModel() {
  if (foxModelTemplate) return Promise.resolve(foxModelTemplate);
  if (foxModelPromise) return foxModelPromise;
  foxModelPromise = new Promise((resolve, reject) => {
    new GLTFLoader().load(
      modelAssetPath("./assets/models/animals/fox_rigged_game.glb"),
      (gltf) => {
        const model = gltf.scene;
        foxModelTemplate = preparePredator(model,"fox");
        resolve(foxModelTemplate);
      },
      undefined,
      (error) => {
        console.warn("여우 3D 모델을 불러오지 못해 기존 여우 모델을 사용합니다.", error);
        foxModelPromise = null;
        reject(error);
      },
    );
  });
  return foxModelPromise;
}
function loadWolfModel() {
  if (wolfModelTemplate) return Promise.resolve(wolfModelTemplate);
  if (wolfModelPromise) return wolfModelPromise;
  wolfModelPromise = new Promise((resolve, reject) => {
    new GLTFLoader().load(
      modelAssetPath("./assets/models/animals/wolf_rigged_game.glb"),
      (gltf) => {
        const scene = preparePredator(gltf.scene,"wolf");
        scene.animations = gltf.animations || [];
        wolfModelTemplate = scene;
        resolve(scene);
      },
      undefined,
      (error) => {
        console.warn("늑대 3D 모델을 불러오지 못해 기존 늑대 모델을 사용합니다.", error);
        wolfModelPromise = null;
        reject(error);
      },
    );
  });
  return wolfModelPromise;
}
let sheepLevels=null;
function loadSheepModel() {
  if (sheepModelTemplate) return Promise.resolve(sheepModelTemplate);
  if (sheepModelPromise) return sheepModelPromise;
  sheepModelPromise = new Promise((resolve, reject) => {
    const original=modelAssetPath("./assets/models/animals/sheep_rigged_game.glb");
    const loader=new GLTFLoader();
    import("./meshopt_decoder.module.js").then(({MeshoptDecoder})=>{
       if(!MeshoptDecoder.supported)throw Error("Meshopt unavailable");
       return Promise.all([
         loader.setMeshoptDecoder(MeshoptDecoder).loadAsync(original.replace("_rigged_game.glb","-329.glb")),
         loadLevels(MeshoptDecoder,original.replace("_rigged_game.glb","-lod-332.bin"))
       ]).then(([gltf,levels])=>{sheepLevels=levels;return gltf});
    }).catch(()=>loader.loadAsync(original)).then((gltf)=>{
        const scene = prepareImportedAnimalModel(gltf.scene);
        sheepModelTemplate = scene;
        resolve(scene);
      }).catch((error) => {
        console.warn("양 3D 모델을 불러오지 못해 기존 양 모델을 사용합니다.", error);
        sheepModelPromise = null;
        reject(error);
      },
    );
  });
  return sheepModelPromise;
}
function applySheepModel(sheep) {
  if (!sheep || sheep.userData.sheepModelAttachStarted) return;
  sheep.userData.sheepModelAttachStarted = true;
  const fallbackChildren = [...sheep.children];
  loadSheepModel()
    .then((template) => {
      if (!sheep.parent || !mt.sheep.includes(sheep) || sheep.userData.importedSheepModel) return;
      const model = cloneSkinnedModel(template);
      model.name = "SheepRiggedModel";
      coatShade(sheep,model,IS_MOBILE_DEVICE);
      model.rotation.set(0, IMPORTED_ANIMAL_FACING_Y.sheep, 0);
      model.updateMatrixWorld(true);
      let box = new t.Box3().setFromObject(model);
      const size = box.getSize(new t.Vector3());
      const targetHeight = town.sheepHeight(sheep.userData.modelScale ?? .77);
      model.scale.setScalar(targetHeight / (sheep.scale.y * Math.max(size.y, 0.001)));
      model.updateMatrixWorld(true);
      box = new t.Box3().setFromObject(model);
      const center = box.getCenter(new t.Vector3());
      model.position.x -= center.x;
      model.position.z -= center.z;
      model.position.y -= box.min.y;
      sheep.add(model);
      fallbackChildren.forEach((child) => {
        child.visible = false;
      });
      sheep.userData.importedSheepModel = model;
      sheep.userData.importedSheepBaseY = model.position.y;
      sheep.userData.animalRig = createRiggedAnimalAnimation(model, "sheep");
      sheep.userData.fleece=fitFleece(sheep,model,sheepLevels,IS_MOBILE_DEVICE);
      if(sheep.userData.flockRig&&!mt.flockBatch&&c.capabilities.maxVertexTextures>0&&c.capabilities.maxAttributes>=16)
        mt.flockBatch=flockDraw(i,sheep.userData.flockRig,()=>mt.sheep);
    })
    .catch(() => {
      fallbackChildren.forEach((child) => {
        child.visible = true;
      });
    });
}
function loadBanditModel() {
  if (banditModelTemplate) return Promise.resolve(banditModelTemplate);
  if (banditModelPromise) return banditModelPromise;
  banditModelPromise = new Promise((resolve, reject) => {
    new GLTFLoader().load(
      modelAssetPath("./assets/models/bandit_rigged_game.glb")+"?v=3.12.0",
      (gltf) => {
        const scene = finishHuman(prepareImportedAnimalModel(gltf.scene),n);
        scene.animations = gltf.animations || [];
        fitSword(scene);
        banditModelTemplate = scene;
        resolve(scene);
      },
      undefined,
      (error) => {
        console.warn("강도 3D 모델을 불러오지 못해 기존 강도 모델을 사용합니다.", error);
        banditModelPromise = null;
        reject(error);
      },
    );
  });
  return banditModelPromise;
}
function loadKohenModel() {
  if (kohenModelTemplate) return Promise.resolve(kohenModelTemplate);
  if (kohenModelPromise) return kohenModelPromise;
  kohenModelPromise = new Promise((resolve, reject) => {
    new GLTFLoader().load(
      modelAssetPath("./assets/models/kohen_rigged_game.glb")+"?v=3.12.0",
      (gltf) => {
        const scene = gltf.scene;
        scene.animations = (gltf.animations || []).map((clip) => {
          const groundedClip = clip.clone();
          // World translation belongs to the patrol controller, not the clip.
          // Removing it prevents the imported walk from drifting or hovering.
          groundedClip.tracks = groundedClip.tracks.filter(
            (track) =>
              !/(^|\.)(Root|Armature)\.position$/i.test(track.name),
          );
          return groundedClip;
        });
        scene.traverse((part) => {
          if (!part.isMesh) return;
          part.castShadow = false;
          part.receiveShadow = true;
          part.frustumCulled = true;
          const materials = Array.isArray(part.material)
            ? part.material
            : [part.material];
          materials.forEach((material) => {
            if (!material) return;
            material.side = t.FrontSide;
            material.depthWrite = true;
            material.roughness = Math.max(0.76, material.roughness ?? 0.76);
            if (material.normalMap) {
              material.normalMap.dispose?.();
              material.normalMap = null;
            }
            if (material.roughnessMap) {
              material.roughnessMap.dispose?.();
              material.roughnessMap = null;
            }
            material.metalnessMap = null;
            material.metalness = 0;
            material.needsUpdate = true;
            if (material.map) {
              material.map.colorSpace = t.SRGBColorSpace;
              material.map.anisotropy = Math.min(
                2,
                c?.capabilities?.getMaxAnisotropy?.() || 1,
              );
            }
          });
        });
        kohenModelTemplate = finishHuman(scene,n);
        resolve(scene);
      },
      undefined,
      (error) => {
        console.warn("코헨 모델을 불러오지 못했습니다.", error);
        kohenModelPromise = null;
        reject(error);
      },
    );
  });
  return kohenModelPromise;
}
function loadSouthGateGuardModel() {
  if (guardModelTemplate) return Promise.resolve(guardModelTemplate);
  if (guardModelPromise) return guardModelPromise;
  guardModelPromise = new Promise((resolve, reject) => {
    new GLTFLoader().load(
      modelAssetPath("./assets/models/south_gate_guard.glb")+"?v=3.12.0",
      (gltf) => {
        const scene = gltf.scene;
        scene.traverse((part) => {
          if (!part.isMesh) return;
          part.castShadow = false;
          part.receiveShadow = true;
          part.frustumCulled = true;
          const materials = Array.isArray(part.material)
            ? part.material
            : [part.material];
          materials.forEach((material) => {
            if (!material) return;
            material.side = t.FrontSide;
            material.depthWrite = true;
            material.roughness = Math.max(0.68, material.roughness ?? 0.68);
            if (material.map) {
              material.map.colorSpace = t.SRGBColorSpace;
              material.map.anisotropy = Math.min(
                2,
                c?.capabilities?.getMaxAnisotropy?.() || 1,
              );
            }
          });
        });
        guardModelTemplate = finishHuman(scene,n);
        resolve(scene);
      },
      undefined,
      (error) => {
        console.warn("남문 경비병 모델을 불러오지 못했습니다.", error);
        guardModelPromise = null;
        reject(error);
      },
    );
  });
  return guardModelPromise;
}
function ensureGuardAlertIndicator() {
  let marker = document.querySelector("#guardAlertIndicator");
  if (marker) return marker;
  marker = document.createElement("div");
  marker.id = "guardAlertIndicator";
  marker.innerHTML = '<svg viewBox="0 0 64 64" fill="none" stroke="#ffdf86" stroke-width="4" stroke-linejoin="round" aria-hidden="true"><path d="M32 3 57 46H7Z M32 61 7 18H57Z"/></svg>';
  marker.setAttribute("aria-label", "경비병 경계");
  (document.querySelector("#hud") || document.body).appendChild(marker);
  return marker;
}
function setGuardAlerted(alerted,guard=mt.southGateGuard) {
  if(guard)guard.userData.alerted=!!alerted;
  const shown=!!(mt.southGateGuard?.userData.alerted||mt.eastGateGuard?.userData.alerted);
  const marker=ensureGuardAlertIndicator();
  marker.classList.toggle("show",shown);
  marker.setAttribute("aria-hidden",String(!shown));
}
function createSouthGateGuard() {
  if (!i) return;
  if (mt.southGateGuard?.parent && mt.eastGateGuard?.parent) return;
  // Remove every stale guard left by a restarted/continued session before
  // creating the two independent posts.
  const staleGuards = [];
  i.traverse((object) => {
    if (
      object !== i &&
      (object.name === "SingleSouthGateGuard" ||
        object.name === "SouthGateGuardTripoSingleModel" ||
        object.userData?.isSouthGateGuard || object.userData?.isEastGateGuard)
    ) staleGuards.push(object);
  });
  staleGuards.forEach((object) => object.parent?.remove(object));
  for(const east of [false,true])createWatchman(east);
}
function createWatchman(east){
  const slot=east?"eastGateGuard":"southGateGuard";
  const guard=new t.Group();
  guard.name=east?"EastGateGuard":"SingleSouthGateGuard";
  const homeX=east?1128:-170,homeZ=east?-22:3135;
  guard.position.set(homeX, te(homeX, homeZ), homeZ);
  guard.userData = {
    homeX,
    homeZ,
    alerted: false,
    chaseActivated: false,
    runPhase: 0,
    speed: 126,
    hitRadius: 21,
    importedModel: null,
    importedModelBaseY: 0,
    isSouthGateGuard: !east, isEastGateGuard:east,
    // The extracted guard asset's authored front follows the same +Z heading
    // used by NPC movement. The old PI offset made his back face David.
    facingOffset: 0, postYaw:east?Math.PI/2:0,
    chasePose: 0,
    // Larger than David, but small enough to negotiate the broad city lanes.
    collisionRadius: 20,
    bodyHeight: town.human.guard*(east?1.07:1),
    maxStepUp: 13,
    maxDrop: 16,
    maxSlope: 0.72,
    lastSafePosition: new t.Vector3(homeX, te(homeX, homeZ), homeZ),
    stuckFor: 0,
    searchFor: 0,
    searchPhase: 0,
    searchWaypoint: 0,
    searchWaypointFor: 0,
    searchOriginX: homeX,
    searchOriginZ: homeZ,
    sightCheckFor: 0,
    cachedHasSight: false,
    returningHome: false,
    returnStuckFor: 0,
    sightLostFor: 0,
    lastSeenX: homeX,
    lastSeenZ: homeZ,
    caughtCooldownUntil: 0,
  };
  i.add(guard);
  mt[slot]=guard;guard.rotation.y=guard.userData.postYaw;
  setGuardAlerted(false,guard);
  loadSouthGateGuardModel()
    .then((template) => {
      if (!guard.parent || mt[slot] !== guard) return;
      guard.clear();
      const model = template.clone(true);
      model.name = east?"EastGateGuardModel":"SouthGateGuardTripoSingleModel";
      model.rotation.set(0, 0, 0);
      model.updateMatrixWorld(true);
      let box = new t.Box3().setFromObject(model);
      const size = box.getSize(new t.Vector3());
      // The spear tip projects above the helmet. Head-to-sole span in
      // south_gate_guard.glb is 152.4 / 176 of the overall mesh bounds.
      model.scale.setScalar(town.human.guard / (Math.max(size.y,.001)*152.4/176));
      model.updateMatrixWorld(true);
      box = new t.Box3().setFromObject(model);
      const center = box.getCenter(new t.Vector3());
      model.position.x -= center.x;
      model.position.z -= center.z;
      model.position.y -= box.min.y;
      model.updateMatrixWorld(true);
      guard.userData.poseGuard=guardRig(model,town.human.guard/152.4);
      if(east){
        const frame=new t.Group();
        frame.scale.set(.885,1.07,.91);
        frame.add(model);guard.add(frame);
      }else guard.add(model);
      guard.userData.importedModel = model;
      guard.userData.importedModelBaseY = model.position.y;
    })
    .catch(() => {
      if (guard.parent) i.remove(guard);
      if(mt[slot]===guard){mt[slot]=null;setGuardAlerted(false,guard);}
    });
}
function hitSouthGateGuard(guard=mt.southGateGuard,announce=true) {
  if(!guard?.parent)return false;
  const d=guard.userData,p=mt.player.position;
  setGuardAlerted(true,guard);
  Object.assign(d,{returningHome:false,searchFor:0,sightLostFor:0,stuckFor:0,
    sightCheckFor:0,cachedHasSight:false,lastSeenX:p.x,lastSeenZ:p.z,
    chaseActivated:true,dispatch:true});
  if(d.pursuit)d.pursuit.refresh=0;
  if(announce)eo(d.isEastGateGuard?"동문 경비병이 다비드를 추격합니다.":"남문 경비병이 다비드를 추격합니다.");
  return true;
}
function resetSouthGateGuard(guard, clearAlert = true) {
  if (!guard) return;
  if (clearAlert) setGuardAlerted(false,guard);
  guard.userData.pursuit=null;
  guard.userData.chaseActivated = false;
  guard.userData.stuckFor = 0;
  guard.userData.searchFor = 0;
  guard.userData.searchWaypoint = 0;
  guard.userData.searchWaypointFor = 0;
  guard.userData.returningHome = false;
  guard.userData.returnStuckFor = 0;
  guard.userData.sightLostFor = 0;
  guard.position.set(
    guard.userData.homeX,
    te(guard.userData.homeX, guard.userData.homeZ),
    guard.userData.homeZ,
  );
  guard.userData.lastSafePosition?.copy(guard.position);
  // At the outside post the guard always resumes watching away from the city.
  guard.rotation.y = guard.userData.postYaw||0;
}
function hasClearNpcSight(npc, target) {
  const dx = target.position.x - npc.position.x;
  const dz = target.position.z - npc.position.z;
  const distance = Math.hypot(dx, dz);
  const samples = Math.max(2, Math.min(28, Math.ceil(distance / 30)));
  const bodyY = (npc.userData.bodyHeight ?? 150) * 0.58;
  for (let sample = 1; sample < samples; sample++) {
    const ratio = sample / samples;
    const x = npc.position.x + dx * ratio;
    const z = npc.position.z + dz * ratio;
    const ground = te(x, z);
    if (!Number.isFinite(ground)) return false;
    // A narrow sight probe is intentionally separate from the guard's broad
    // body collision, so corners hide David without making sight too fragile.
    if (jt(new t.Vector3(x, ground + bodyY, z), 5)) return false;
  }
  return true;
}
function beginGuardReturn(guard) {
  if (!guard) return;
  guard.userData.sightCheckFor=0;
  guard.userData.cachedHasSight=false;
  guard.userData.chaseActivated = false;
  guard.userData.searchFor = 0;
  guard.userData.stuckFor = 0;
  guard.userData.sightLostFor = 0;
  guard.userData.returningHome = true;
  guard.userData.returnStuckFor = 0;
}
function caveDepth(p){
  const c=geo.passage(p.x,p.z);
  if(!c || p.y-pt>=c.y+100)return 0;
  return t.MathUtils.smoothstep(p.x-c.mouth,0,72);
}
function footSurface(p){
  if(Lake.onBridge(p.x,p.z))return "stone";
  if(caveDepth(p)>0)return "cave";
  if(isInsideTempleCourt(p.x,p.z) && !aboveCityWall(p))return "bare";
  if(playerInCity() || p.y-pt>te(p.x,p.z)+12)return "stone";
  const {x,z}=p;
  const spring=Math.hypot(x-geo.spring.x,z-geo.spring.z);
  const dx=Math.abs(x-geo.pool.x),dz=Math.abs(z-geo.pool.z);
  if(rift.depth(x,z)>0||geo.waterAt(x,z)||spring<=58 || (dx<152 && dz<112))return "water";
  if(spring<145 || (dx<175 && dz<135))return "stone";
  if(Lake.zone(x,z)&&Lake.distance(x,z)<152)return Lake.beach(x,z)?"sand":"rock";
  if(geo.cropAt(x,z) || pasture(x,z,null,true).grass)return "grass";
  return he(x,z,34)>.46?"rock":"sand";
}
function davidStride(player,x,z,moving,running,dt){
  const d=player.userData,p=player.position;
  const travel=Math.hypot(p.x-x,p.z-z);
  if(!moving || mount || mt.buck || mt.seat || d.climb || !d.grounded || travel<.001 || travel>310*dt+2){
    d.stride=0;return;
  }
  const quick=running && travel>185*dt;
  d.stride=(d.stride||0)+travel/(quick?65:51);
  if(d.stride<1)return;
  d.stride%=1;
  const surface=footSurface(p);
  if(y&&v>0)footstep(m,M,surface,quick);
  if(quick&&surface==="sand")mt.kickDust?.(p.x,p.y-pt,p.z);
}
function updateDavidEvents(player,delta){
  const d=player.userData,p=player.position;
  const inside=isInsideTempleCourt(p.x,p.z) && !aboveCityWall(p);
  if(inside!==d.inCourt){
    d.inCourt=inside;
    d.setBarefoot?.(inside);
    const verse=e("#courtVerse");
    clearTimeout(updateDavidEvents.timer);
    verse.classList.toggle("hidden",!inside);
    if(inside){
      const duration=window.ShepherdI18n?.getLanguage?.()==="he"?11500:9600;
      updateDavidEvents.timer=setTimeout(()=>verse.classList.add("hidden"),duration);
    }
  }
  if(!d.grounded && !d.climb){
    d.airTime=(d.airTime||0)+delta;
    d.landTime=0;
  }else{
    if(d.airTime>.15 && !d.climb)d.landTime=.18;
    d.airTime=0;
  }
  const falling=!d.grounded && d.wallDeparture && d.verticalVelocity< -65 &&
    d.wallDeparture-samplePlayerSurface(p.x,p.z,p.y)-pt>75;
  if(falling){
    if(!d.criedOnFall)wallCry();
    d.criedOnFall=true;
    d.fallTime=(d.fallTime||0)+delta;
    d.poseFall?.(d.fallTime);
  } else {
    d.fallTime=0;
    if(d.grounded)d.criedOnFall=false;
    if(!d.climb && !d.specialSlingPlaying){
      if(d.airTime)d.poseJump?.(d.verticalVelocity,d.airTime);
      else if(d.landTime>0){
        d.landTime=Math.max(0,d.landTime-delta);
        d.poseJump?.(0,0,Math.sin(Math.PI*d.landTime/.18));
      }
    }
  }
}
function wallCry(){
  if(y && v>0)kt("fall");
}
function showGuardCaught(guard) {
  const caught = e("#guardCaught");
  if (!caught || !guard || !caught.classList.contains("hidden")) return;
  // Apply the arrest penalty exactly once, before the overlay blocks another
  // catch event. Values are clamped so neither resource can become negative.
  ut.money = Math.max(0, ut.money - 15);
  ut.respect = Math.max(0, ut.respect - 5);
  caught.classList.remove("hidden");
  b = true;
  document.exitPointerLock?.();
  guard.userData.caughtCooldownUntil = performance.now() + 3400;
  setTimeout(() => {
    caught.classList.add("hidden");
    for(const post of [mt.southGateGuard,mt.eastGateGuard])resetSouthGateGuard(post,true);
    b = false;
    n || c?.domElement?.requestPointerLock?.().catch?.(() => {});
  }, 3000);
}
function canNpcMoveBetween(npc, from, to) {
  const data = npc.userData;
  const clearance = data.collisionRadius ?? 30;
  // Residents never use penetration recovery to push through a wall.
  if (data.isCityCitizen) return citizenSegmentClear(from, to);
  if (data.isKohen && !isKohenPatrolPointClear(to.x, to.z)) return false;
  const fromGround = te(from.x, from.z);
  const toGround = te(to.x, to.z);
  const rise = toGround - fromGround;
  const horizontal = Math.max(0.001, Math.hypot(to.x - from.x, to.z - from.z));
  if (
    !Number.isFinite(toGround) ||
    rise > (data.maxStepUp ?? 12) ||
    rise < -(data.maxDrop ?? 15) ||
    Math.abs(rise) / horizontal > (data.maxSlope ?? 0.75)
  )
    return false;
  // Check both the feet and torso. A single mid-body probe could sit above a
  // low house collider and incorrectly let citizens, guards or enemies pass
  // through the wall below it.
  const bodyHeight = data.bodyHeight ?? 150;
  const probeHeights = [
    4,
    Math.min(bodyHeight * 0.28, 36),
    Math.min(bodyHeight * 0.55, 72),
  ];
  const preventativeClearance = clearance;
  if (
    !npcPositionBlocked(
      to.x,
      to.z,
      toGround,
      preventativeClearance,
      probeHeights,
    )
  )
    return true;
  // If an NPC spawned or was pushed slightly into a collider, permit only a
  // movement that strictly reduces penetration. This is essential for guards
  // returning from a gate threshold instead of becoming permanently wedged.
  const toProbes = probeHeights.map(
    (height) => new t.Vector3(to.x, toGround + height, to.z),
  );
  const fromProbes = probeHeights.map(
    (height) => new t.Vector3(from.x, fromGround + height, from.z),
  );
  return (
    toProbes.reduce(
      (sum, probe) =>
        sum + collisionPenetrationScore(probe, preventativeClearance),
      0,
    ) + 0.001 <
    fromProbes.reduce(
      (sum, probe) =>
        sum + collisionPenetrationScore(probe, preventativeClearance),
      0,
    )
  );
}
const npcCollisionNearby = [],
  npcCollisionProbe = new t.Vector3();
function npcPositionBlocked(x, zValue, ground, clearance, probeHeights) {
  // Gather the nearby collider bucket once for all body probes. Previously
  // each height ran a complete spatial lookup, tripling the busiest city-NPC
  // collision work.
  indexedCollisionRevision !== collisionRevision && rebuildCollisionIndex();
  collisionQueryStamp++;
  const stamp = collisionQueryStamp;
  npcCollisionNearby.length = 0;
  const collect = (collider) => {
    if (collider._npcCollisionQueryStamp === stamp) return;
    collider._npcCollisionQueryStamp = stamp;
    npcCollisionNearby.push(collider);
  };
  for (const collider of globalCollisionObjects) collect(collider);
  const minX = Math.floor((x - clearance) / COLLISION_CELL_SIZE);
  const maxX = Math.floor((x + clearance) / COLLISION_CELL_SIZE);
  const minZ = Math.floor((zValue - clearance) / COLLISION_CELL_SIZE);
  const maxZ = Math.floor((zValue + clearance) / COLLISION_CELL_SIZE);
  for (let cellX = minX; cellX <= maxX; cellX++)
    for (let cellZ = minZ; cellZ <= maxZ; cellZ++) {
      const bucket = collisionGrid.get(collisionCellKey(cellX, cellZ));
      if (bucket) for (const collider of bucket) collect(collider);
    }
  const insideCity = Yt(x, zValue, -80);
  npcCollisionProbe.set(x, ground + 4, zValue);
  for (const collider of npcCollisionNearby) {
    // City buildings and walls are full-height navigation obstacles for ground
    // NPCs. This closes the old loophole where a low yMax let a torso probe
    // cross a house footprint or climb onto a roof.
    const fullHeightCityObstacle =
      insideCity &&
      (collider.type === "building" ||
        collider.type === "wall" ||
        collider.type === "cityWall" ||
        collider.type === "government" ||
        collider.type === "palace" ||
        collider.type === "temple" ||
        collider.type === "temple-wall");
    if (fullHeightCityObstacle) {
      if (colliderBlocksHorizontal(collider, x, zValue, clearance)) return true;
      continue;
    }
    for (const height of probeHeights) {
      npcCollisionProbe.y = ground + height;
      if (colliderBlocksPoint(collider, npcCollisionProbe, clearance, 2))
        return true;
    }
  }
  return false;
}
function moveNpcWithSweptCollision(npc, angle, distance) {
  // A 2.5-unit sweep cannot jump across the thinnest authored city wall.
  const substeps = Math.max(1, Math.min(16, Math.ceil(distance / 2.5)));
  const step = distance / substeps;
  let moved = false;
  for (let index = 0; index < substeps; index++) {
    const from = npc.position.clone();
    const to = from.clone();
    to.x += Math.sin(angle) * step;
    to.z += Math.cos(angle) * step;
    if (!canNpcMoveBetween(npc, from, to)) break;
    to.y = te(to.x, to.z);
    npc.position.copy(to);
    npc.userData.lastSafePosition?.copy(to);
    moved = true;
  }
  return moved;
}
function tryMoveGuard(f,goal){return routePursuit(f,goal);}
function watchZone(d,p,wall){
  if(wall)return true;
  // Both watchmen cover the bridge houses around z=1488. The upper
  // limit at the palace keeps pursuit out of the Temple court.
  const east=d.isEastGateGuard;
  if(insideCityPerimeter(p.x,p.z))
    return east?p.z<=1600&&p.z>=-1360&&!isInsideTempleCourt(p.x,p.z):p.z>=1370;
  if(!east)return Math.hypot(p.x,p.z-3000)<=535;
  return Math.hypot(p.x-(p.x>0?980:-1016),p.z+120)<=415;
}
function updateSouthGateGuard(delta){
  updateWatchman(mt.southGateGuard,delta);
  updateWatchman(mt.eastGateGuard,delta);
}
function updateWatchman(guard,delta){
  if(!guard?.parent||!mt.player)return;
  const data=guard.userData,at=guard.position,player=mt.player;
  const wall=data.alerted&&aboveCityWall(player.position);
  const inZone=data.alerted&&watchZone(data,player.position,wall);
  const hero=heroFeet(),gap=raider.distance(at,hero);
  data.sightCheckFor-=delta;
  if(data.sightCheckFor<=0){
    data.sightCheckFor=.14;
    data.cachedHasSight=(data.alerted?inZone&&gap<660:ut.respect<=70&&gap<(ut.respect<=30?760:495))
      &&banditSight(at,hero);
  }
  if(data.alerted){
    if(!inZone){
      if(!data.returningHome)beginGuardReturn(guard);
    }else if(data.cachedHasSight){
      if(data.returningHome&&data.pursuit)data.pursuit.refresh=0;
      Object.assign(data,{chaseActivated:true,returningHome:false,sightLostFor:0,
        lastSeenX:hero.x,lastSeenZ:hero.z,dispatch:false});
    }else if(!data.returningHome){
      if(data.dispatch||data.lastSeenX==null){
        data.lastSeenX=hero.x;data.lastSeenZ=hero.z;data.dispatch=false;
      }
      data.chaseActivated=true;
      // Approach the reported position first. Search only after reaching it.
      if(wall){data.lastSeenX=hero.x;data.lastSeenZ=hero.z;}
      else if(Math.hypot(at.x-data.lastSeenX,at.z-data.lastSeenZ)<100){
        data.sightLostFor+=delta;
        if(data.sightLostFor>3.8)beginGuardReturn(guard);
      }
    }
  }
  const chase=data.alerted&&data.chaseActivated;
  let moving=false,thrust=0;
  if(chase||data.returningHome){
    const f=data.pursuit??=raider.start(at,at.y);
    const target=!chase?{x:data.homeX,z:data.homeZ}:wall||data.cachedHasSight?hero:
      {x:data.lastSeenX,z:data.lastSeenZ};
    if(f.returning!==data.returningHome){
      f.returning=data.returningHome;f.path=null;f.refresh=0;
    }
    f.moving=false;f.refresh-=delta;
    const nav=mt.guardNav??={net:banditNav().net,ground:pursuitFloor,path:tryMoveGuard};
    raider.track(f,target,delta*(f.node?108:data.speed),nav,!!(chase&&wall));
    moving=f.moving;
    at.set(f.x,f.y,f.z);
    const distance=raider.distance(at,hero);
    if(moving)guard.rotation.y=f.yaw+data.facingOffset;
    data.stuckFor=moving?0:data.stuckFor+delta;
    if(chase){
      if(distance<97&&Math.abs(f.y-hero.y)<30&&banditSight(f,hero)){
        thrust=1-t.MathUtils.smoothstep(distance,42,97);
        guard.rotation.y=Math.atan2(hero.x-f.x,hero.z-f.z)+data.facingOffset;
        if(distance<=46&&performance.now()>=data.caughtCooldownUntil)showGuardCaught(guard);
      }
      if(data.stuckFor>5.2)beginGuardReturn(guard);
    }else if(raider.distance(at,target)<2||data.stuckFor>8)resetSouthGateGuard(guard);
  }else{
    guard.rotation.y=data.cachedHasSight?Math.atan2(hero.x-at.x,hero.z-at.z):(data.postYaw||0);
  }
  if(moving)data.runPhase+=delta*11;
  const blend=1-Math.exp(-10*delta);
  data.chasePose+=((chase?1:0)-data.chasePose)*blend;
  const model=data.importedModel;
  if(model){
    const stride=moving?Math.sin(data.runPhase):0;
    model.position.y=data.importedModelBaseY+Math.abs(stride)*1.22;
    model.rotation.z=stride*.025;
    model.rotation.x=data.chasePose*.085;
    data.poseGuard?.(stride,data.chasePose,thrust);
  }
}

function loadDatePalmModel() {
  if (datePalmModelTemplate) return Promise.resolve(datePalmModelTemplate);
  if (datePalmModelPromise) return datePalmModelPromise;
  datePalmModelPromise = new Promise((resolve, reject) => {
    new GLTFLoader().load(
      modelAssetPath("./assets/models/date_palm_tall_game.glb"),
      (gltf) => {
        const scene = gltf.scene;
        scene.traverse((obj) => {
          if (!obj.isMesh) return;
          // The new palm is one mesh. Lengthen only the lower trunk range and
          // translate the crown upward, preserving the authored frond shape.
          const position = obj.geometry?.attributes?.position;
          if (position && !obj.geometry.userData.tallDatePalmApplied) {
            obj.geometry.computeBoundingBox();
            const bounds = obj.geometry.boundingBox;
            const height = Math.max(0.001, bounds.max.y - bounds.min.y);
            const trunkTop = bounds.min.y + height * 0.57;
            const trunkStretch = 2.85;
            for (let vertex = 0; vertex < position.count; vertex++) {
              const y = position.getY(vertex);
              const relative = y - bounds.min.y;
              position.setY(
                vertex,
                y <= trunkTop
                  ? bounds.min.y + relative * trunkStretch
                  : y + (trunkTop - bounds.min.y) * (trunkStretch - 1),
              );
            }
            position.needsUpdate = true;
            obj.geometry.computeVertexNormals();
            obj.geometry.computeBoundingBox();
            obj.geometry.computeBoundingSphere();
            obj.geometry.userData.tallDatePalmApplied = true;
          }
          obj.castShadow = false;
          obj.receiveShadow = true;
          const materials = Array.isArray(obj.material) ? obj.material : [obj.material];
          materials.forEach((material) => {
            if (!material) return;
            material.side = t.FrontSide;
            material.transparent = false;
            material.depthWrite = true;
            material.roughness = Math.max(0.72, material.roughness ?? 0.72);
            if (material.map) {
              material.map.colorSpace = t.SRGBColorSpace;
              material.map.anisotropy = Math.min(
                2,
                c?.capabilities?.getMaxAnisotropy?.() || 1,
              );
            }
          });
        });
        datePalmModelTemplate = scene;
        if(datePalmPlacements.length&&!mt.datePalmGrove)rebuildDatePalmInstances();
        resolve(scene);
      },
      undefined,
      (error) => {
        console.warn("대추야자나무 모델을 불러오지 못했습니다.", error);
        datePalmModelPromise = null;
        reject(error);
      },
    );
  });
  return datePalmModelPromise;
}
// Only for the quantized mobile sanctuary. At skyline distance, collapse
// subpixel details once, retaining material groups and split vertex normals.
// The original fitted geometry remains intact for the approach and court.
function makeTouchCourtRange(model){
  const pairs=[],origin=new t.Vector3();
  model.traverse(mesh=>{
    if(!mesh.isMesh)return;
    const full=mesh.geometry,pos=full.attributes.position,idx=full.index;
    if(!idx||pos.count<1500)return;
    const points=pos.clone(),clusters=new Map(),rep=new Uint32Array(pos.count);
    for(let j=0;j<pos.count;j++){
      const x=pos.getX(j),y=pos.getY(j),z=pos.getZ(j);
      const key=Math.floor(x/32)+2048*(Math.floor(y/25)+2048*Math.floor(z/32));
      let k=clusters.get(key);
      if(k===undefined){k=j;clusters.set(key,k)}
      else points.setXYZ(j,pos.getX(k),pos.getY(k),pos.getZ(k));
      rep[j]=k;
    }
    const far=new t.BufferGeometry(),ids=new idx.array.constructor(idx.count);
    for(const [name,attr] of Object.entries(full.attributes))
      far.setAttribute(name,name==="position"?points:attr);
    let size=0;
    for(const part of full.groups.length?full.groups:[{start:0,count:idx.count}]){
      const offset=size;
      for(let j=part.start;j<part.start+part.count;j+=3){
        const a=idx.array[j],b=idx.array[j+1],d=idx.array[j+2];
        if(rep[a]===rep[b]||rep[b]===rep[d]||rep[d]===rep[a])continue;
        ids[size++]=a;ids[size++]=b;ids[size++]=d;
      }
      if(full.groups.length)far.addGroup(offset,size-offset,part.materialIndex);
    }
    if(size&&size<idx.count){
      far.setIndex(new t.BufferAttribute(ids.slice(0,size),1));
      far.boundingBox=full.boundingBox;far.boundingSphere=full.boundingSphere;
      pairs.push({mesh,full,far});
    }
  });
  let low=false;
  return eye=>{
    origin.setFromMatrixPosition(model.matrixWorld);
    const next=origin.distanceToSquared(eye)>(low?1850:2130)**2;
    if(next===low)return;
    low=next;
    for(const entry of pairs)entry.mesh.geometry=next?entry.far:entry.full;
  };
}

function loadFirstTempleModel() {
  if (firstTempleModelTemplate) return Promise.resolve(firstTempleModelTemplate);
  if (firstTempleModelPromise) return firstTempleModelPromise;
  firstTempleModelPromise = new Promise((resolve, reject) => {
    new GLTFLoader().load(
      modelAssetPath("./assets/models/first_temple_game.glb"),
      (gltf) => {
        const scene = gltf.scene;
        scene.traverse((obj) => {
          if (!obj.isMesh) return;
          // The optimized temple is six material primitives in one mesh.
          // The building fills most of the view at the eastern approach.
          // Avoid submitting the full sanctuary to both depth passes.
          // The courtyard and stone facade can still receive sunlight and shade.
          obj.castShadow = false;
          obj.receiveShadow = !IS_MOBILE_DEVICE;
          obj.frustumCulled = true;
          obj.userData.neverOcclude = true;
          const materials = Array.isArray(obj.material)
            ? obj.material
            : [obj.material];
          materials.forEach((material) => {
            if (!material) return;
            material.side = t.FrontSide;
            material.transparent = false;
            material.depthWrite = true;
            material.roughness = Math.max(0.5, material.roughness ?? 0.72);
            if (material.normalMap) {
              material.normalMap.dispose?.();
              material.normalMap = null;
            }
            if (material.roughnessMap) {
              material.roughnessMap.dispose?.();
              material.roughnessMap = null;
            }
            if (material.map) material.map.anisotropy = 1;
            material.needsUpdate = true;
            // Metal fittings on the eight wheeled stands.
            if (material.name === "TempleGold") {
              material.color.setHex(0xb87333);
              // The optimized primitive still carries the source vertex colours.
              // Disable their multiplication here so the authored laver cannot
              // remain ivory even after the material colour is changed.
              material.vertexColors = false;
              polishCopper(material);
              material.needsUpdate = true;
            }
          });
        });
        firstTempleModelTemplate = scene;
        applyPendingFirstTempleModel();
        resolve(scene);
      },
      undefined,
      (error) => {
        console.warn("최적화된 1차 성전 모델을 불러오지 못했습니다.", error);
        firstTempleModelPromise = null;
        reject(error);
      },
    );
  });
  return firstTempleModelPromise;
}
function addPurchasedFirstTemple(
  parent,
  courtY,
  worldCenterX,
  worldCenterZ,
  removableChildren = null,
) {
  if (!firstTempleModelTemplate) return false;
  const model = firstTempleModelTemplate.clone(true);
  // Face the sanctuary entrance toward geographic east (+X in this world).
  // This is the opposite of the earlier placement, whose rear faced the
  // eastern approach.
  model.rotation.y = Math.PI / 2;
  model.updateMatrixWorld(true);
  const sourceBounds = new t.Box3().setFromObject(model);
  const sourceSize = sourceBounds.getSize(new t.Vector3());
  const sourceCenter = sourceBounds.getCenter(new t.Vector3());
  // Retain the original central scale. The perimeter is refit independently.
  const modelScale = Math.min(
    1180 / Math.max(sourceSize.x, 1),
    930 / Math.max(sourceSize.z, 1),
  );
  // Preserve the optimized footprint while making the sanctuary visible from
  // the Mount of Olives. Only the vertical axis is enlarged.
  const verticalScale = modelScale * 1.28;
  model.scale.set(modelScale, verticalScale, modelScale);
  // The authored court is about 9.15% of the model height above the lowest
  // decorative/column point. Align that actual walkable surface—not the lowest
  // vertex—to the terrain. This removes the thigh-high floating platform.
  const authoredCourtOffset = sourceSize.y * 0.0915;
  model.position.set(
    -sourceCenter.x * modelScale,
    courtY + 4 - (sourceBounds.min.y + authoredCourtOffset) * verticalScale,
    -sourceCenter.z * modelScale,
  );
  model.name = "PurchasedFirstTempleOptimized";
  // The shared template is reused on new game. Never distort its source bounds.
  model.traverse(o=>{
    if(!o.isMesh)return;
    const source=o.geometry,instance=new t.BufferGeometry();
    // Share the immutable UVs, normals and indices. Only positions and
    // split draw ranges need to be unique to this placement.
    for(const [name,attr] of Object.entries(source.attributes))instance.setAttribute(name,attr);
    instance.setIndex(source.index);
    for(const group of source.groups)instance.addGroup(group.start,group.count,group.materialIndex);
    o.geometry=instance;
  });
  town.fitCourt(model,courtY);
  separateBasin(model,courtY);
  // Permanently remove the obsolete procedural temple, wall and basin meshes.
  // Removing them (instead of toggling visibility) prevents the old enclosure
  // from returning after entering/leaving the Temple Mount.
  const obsoleteChildren = removableChildren || [...parent.children].filter((child) => !child.isLight);
  for (const child of obsoleteChildren) {
    if (child.parent === parent && !child.isLight) parent.remove(child);
  }
  parent.add(model);
  // registerCourt shares the footprint of both quality levels.
  mt.purchasedFirstTemple = model;
  if(!IS_MOBILE_DEVICE)attachCourtRange(i,model);
  else model.userData.mobileRange=makeTouchCourtRange(model);
  mt.importedTemple = model;
  return true;
}
function applyPendingFirstTempleModel() {
  const pending = pendingFirstTemplePlacement;
  if (!pending || !firstTempleModelTemplate || !pending.parent?.parent) return false;
  const applied = addPurchasedFirstTemple(
    pending.parent,
    pending.courtY,
    pending.worldCenterX,
    pending.worldCenterZ,
    pending.removableChildren,
  );
  if (applied) pendingFirstTemplePlacement = null;
  return applied;
}
function createDatePalmClone() {
  if (!datePalmModelTemplate) return null;
  const palm = datePalmModelTemplate.clone(true);
  palm.name = "CampDatePalm";
  palm.traverse((obj) => {
    if (!obj.isMesh) return;
    obj.castShadow = false;
    obj.receiveShadow = true;
    obj.frustumCulled = true;
  });
  return palm;
}
function getBakedInstancingSource(template) {
  if (!template) return null;
  if (template.userData?.bakedInstancingSource)
    return template.userData.bakedInstancingSource;
  template.updateMatrixWorld(true);
  let sourceMesh = null;
  template.traverse((object) => {
    if (!sourceMesh && object.isMesh) sourceMesh = object;
  });
  if (!sourceMesh?.geometry) return null;
  // Mobile GLBs keep quantization scale and translation on their mesh node.
  // InstancedMesh only receives geometry, so those transforms must be baked or
  // the trees become thousands of times too large and vanish through culling.
  const geometry = sourceMesh.geometry.clone();
  const convertAttributeToFloat = (name) => {
    const attribute = geometry.getAttribute(name);
    if (!attribute) return;
    if (!attribute.isInterleavedBufferAttribute && attribute.array instanceof Float32Array)
      return;
    const values = new Float32Array(attribute.count * attribute.itemSize);
    const getters = ["getX", "getY", "getZ", "getW"];
    for (let index = 0; index < attribute.count; index++) {
      for (let component = 0; component < attribute.itemSize; component++) {
        const getter = attribute[getters[component]];
        values[index * attribute.itemSize + component] =
          typeof getter === "function" ? getter.call(attribute, index) : 0;
      }
    }
    geometry.setAttribute(
      name,
      new t.BufferAttribute(values, attribute.itemSize, false),
    );
  };
  // Applying decimal node transforms directly to quantized Uint16/Int8
  // attributes truncates them to zero. Convert only transform-sensitive data
  // to floats first; UVs, colours and indices remain compact.
  convertAttributeToFloat("position");
  convertAttributeToFloat("normal");
  convertAttributeToFloat("tangent");
  geometry.applyMatrix4(sourceMesh.matrixWorld);
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();
  const source = { geometry, material: sourceMesh.material };
  template.userData.bakedInstancingSource = source;
  return source;
}
function rebuildDatePalmInstances() {
  if (!i || !datePalmModelTemplate || !datePalmPlacements.length) return;
  const source = getBakedInstancingSource(datePalmModelTemplate);
  if (!source) return;
  if (mt.datePalmGrove) {
    i.remove(mt.datePalmGrove);
    mt.datePalmGrove.traverse((obj) => {
      if (obj.isInstancedMesh) obj.dispose();
    });
  }
  const grove = new t.Group();
  grove.name = "AllFormerAcaciasAsDatePalms";
  const dummy = new t.Object3D();
  const instances = new t.InstancedMesh(
    source.geometry,
    source.material,
    datePalmPlacements.length,
  );
  instances.castShadow = false;
  instances.receiveShadow = true;
  instances.frustumCulled = true;
  datePalmPlacements.forEach((palm, index) => {
    dummy.position.set(palm.x, palm.y, palm.z);
    dummy.rotation.set(0, palm.rotation, 0);
    // The source geometry already has a lengthened trunk. Uniform instance
    // scaling preserves the crown's natural proportions in one draw call.
    dummy.scale.setScalar(palm.scale);
    dummy.updateMatrix();
    instances.setMatrixAt(index, dummy.matrix);
  });
  instances.instanceMatrix.needsUpdate = true;
  instances.computeBoundingSphere();
  instances.userData.datePalmBatch = true;
  grove.add(instances);
  i.add(grove);
  mt.datePalmGrove = grove;
  trimPalms(i,instances);
}
// Both regions instance the original olive GLB. The mobile file is its
// quantized counterpart and carries the same three authored texture maps.
function loadOliveTreeModel(){
  if(oliveTreeModelPromise)return oliveTreeModelPromise;
  const path=modelAssetPath("./assets/models/olive_tree_game.glb");
  const depthMap=new t.TextureLoader().loadAsync("./assets/models/olive-depth.webp").catch(()=>null);
  oliveTreeModelPromise=new Promise((resolve,reject)=>{
    new GLTFLoader().load(path,resolve,undefined,reject);
  }).then(async ({scene})=>{
    const source=getBakedInstancingSource(scene);
    const mat=source.material;
    mat.side=t.FrontSide;
    mat.roughness=Math.max(.72,mat.roughness);
    mat.map.colorSpace=t.SRGBColorSpace;
    mat.map.anisotropy=Math.min(n?1:4,c?.capabilities?.getMaxAnisotropy?.()||1);
    const depth=await settleWithin(depthMap,2500,"Olive depth slices");
    if(depth){
      depth.flipY=false;
      depth.colorSpace=t.SRGBColorSpace;
      depth.needsUpdate=true;
    }
    const levels=oliveLevels(source,IS_MOBILE_DEVICE,depth);
    for(const material of new Set(levels.map(level=>level[1])))breeze(material,"olive");
    return levels;
  }).catch(error=>{oliveTreeModelPromise=null;throw error});
  return oliveTreeModelPromise;
}
function createMountOfOlivesGrove(){
  const world=i;
  loadOliveTreeModel().then(levels=>{
    if(world===i)plantOliveGrove(levels);
  }).catch(error=>console.warn("올리브나무 원본 로딩 오류",error));
}
function plantOliveGrove(levels){
  if(!i || mt.oliveGrove)return;
  const random=ee(118611);
  const columns = n ? 3 : 5;
  const zones = Array.from({ length: 8*columns }, () => []);
  let attempts = 0;
  const treeTarget = n ? 132 : 176;
  while (zones.reduce((sum, zone) => sum + zone.length, 0) < treeTarget && attempts++ < 1800) {
    // Bias the distribution toward the western and central slopes rather
    // than stacking rows on the far-eastern summit.
    const westBiased = random() < 0.42;
    const x = westBiased
      ? 1460 + 780 * Math.pow(random(), 0.82)
      : 2180 + 1150 * random();
    const z = -2920 + 5050 * random();
    const kidronCenter = geo.kidron(z);
    // Keep the Kidron floor completely treeless. A few trees begin only on
    // the rising route and western foot of the Mount of Olives.
    if (x < kidronCenter + 300 || geo.nearCave(x,z,95) || (Math.abs(z+2097)<80&&x<2940)) continue;
    if (he(x, z, 34) > 0.57 || Kt(x, z, 70) || zt(x, z, 80)) continue;
    const zone = Math.min(7, Math.max(0, Math.floor((z + 2920) / 635)));
    const column = Math.min(columns-1,Math.max(0,Math.floor((x-1460)*columns/1900)));
    zones[zone*columns+column].push({
      x,
      z,
      scale: 112 + 42 * random(),
      rotation: random() * Math.PI * 2,
    });
  }
  mt.olivePositions=zones.flat();
  const grove = new t.Group();
  grove.name = "MountOfOlivesGrove";
  prepareOlives(i,levels,IS_MOBILE_DEVICE);
  mt.northOlives=levels;
  for(const zone of zones)if(zone.length)grove.add(oliveBatch(zone,levels,te));
  i.add(grove);
  mt.oliveGrove = grove;
  performanceState.nextAdaptiveQualityAt=0;

}
function createDistantMountainHorizon() {
  if (!i || mt.distantMountains) return;
  mt.distantMountains = geo.buildVista(mt.terrain,IS_MOBILE_DEVICE);
  i.add(mt.distantMountains);
  mt.updateWaystones=geo.addMarkers(i, Ot, window.ShepherdI18n,mt.terrain.material);
  performanceState.wildernessCells=scree(mt.wilderness,Yt,IS_MOBILE_DEVICE);
  mt.hollows=buildCaves(i,Ot,IS_MOBILE_DEVICE);
  mt.updateAcacias=mt.flora?groves(i,geo.ground,Ot,IS_MOBILE_DEVICE,windTime,mt.flora,rootShade,mt):desert(i,te,Ot,IS_MOBILE_DEVICE);
  mt.eastAltar=eastAltar(i,te,Ot,IS_MOBILE_DEVICE);


  mt.grainFields=buildGrain(i,IS_MOBILE_DEVICE,ee(7829));
}
function applyBanditModel(enemy) {
  if (enemy.userData.banditModelAttachStarted) return;
  enemy.userData.banditModelAttachStarted = true;
  const fallback = enemy.userData.banditFallback;
  loadBanditModel()
    .then((template) => {
      if (!enemy.parent || enemy.userData.type !== "bandit") return;
      if (enemy.userData.importedModel) return;
      const model = cloneSkinnedModel(template);
      if(IS_MOBILE_DEVICE)paintMobileRaider(model);
      model.name = "BanditRiggedGameModel";
      model.traverse((part) => {
        if (!part.isMesh) return;
        // The scanned model's complex shadow read as a second flattened body.
        // Terrain lighting still grounds the character without that duplicate.
        part.castShadow = false;
        part.receiveShadow = true;
      });
      model.rotation.set(0, 0, 0);
      model.updateMatrixWorld(true);
      let box = new t.Box3().setFromObject(model);
      const size = box.getSize(new t.Vector3());
      const scale = town.human.bandit / (enemy.scale.y * Math.max(size.y, .001));
      model.scale.setScalar(scale);
      model.updateMatrixWorld(true);
      box = new t.Box3().setFromObject(model);
      const center = box.getCenter(new t.Vector3());
      model.position.x -= center.x;
      model.position.z -= center.z;
      model.position.y -= box.min.y;
      enemy.add(model);
      if (fallback?.parent === enemy) {
        enemy.remove(fallback);
        fallback.clear();
      }
      enemy.userData.banditFallback = null;
      enemy.userData.importedModel = model;
      enemy.userData.importedModelBaseY = model.position.y;
      enemy.userData.importedModelPhase = Math.random() * Math.PI * 2;
      const rig = {};
      model.traverse((part) => {
        if (!part.isBone) return;
        if (
          ["L_Thigh", "R_Thigh", "L_Calf", "R_Calf", "L_Upperarm",
            "R_Upperarm", "L_Forearm", "R_Forearm", "Spine01", "Spine02",
            "Head"].includes(part.name)
        ) {
          rig[part.name] = {
            bone: part,
            base: part.rotation.clone(),
          };
        }
      });
      enemy.userData.banditRig = rig;
    })
    .catch(() => {
      enemy.userData.banditModelAttachStarted = false;
      if (fallback && fallback.parent !== enemy) enemy.add(fallback);
      if (fallback) fallback.visible = true;
    });
}
function projectileTouchesActor(from,p,actor){
  const kind=actor.userData.type,base=actor.position;
  const watch=actor.userData.isSouthGateGuard||actor.userData.isEastGateGuard;
  const h=watch?actor.userData.bodyHeight:kind==="bandit"?town.human.bandit:town.shoulders[kind];
  const r=watch?actor.userData.hitRadius-4:kind==="bandit"?15:h*.56;
  // A stone can cross a small model in a single frame. Test the full
  // flight segment against the vertical axis of the scaled body capsule.
  const dx=p.x-from.x,dy=p.y-from.y,dz=p.z-from.z;
  const x=base.x-from.x,z=base.z-from.z;
  const low=base.y+r-from.y,high=base.y+h-r*.55-from.y;
  const flat=dx*dx+dz*dz,dot=x*dx+z*dz;
  const at=t.MathUtils.clamp(dot/(flat||1),0,1);
  const y=t.MathUtils.clamp(at*dy,low,high);
  const u=t.MathUtils.clamp((dot+dy*y)/(flat+dy*dy||1),0,1);
  return Math.hypot(x-dx*u,z-dz*u,y-dy*u)<r+4;
}
function Pe(o = "lion") {
  const n = new t.Group(),
    lionFallback = new t.Group(),
    banditFallback = new t.Group(),
    s = {
      lion: {
        hp: mt.journey?210:480,
        speed: 60,
        body: 11631160,
        head: 10117677,
        scale: predatorScale.lion,
        label: "사자",
      },
      wolf: {
        hp: mt.journey?52:225,
        speed: 78,
        body: 7368553,
        head: 5132364,
        scale: predatorScale.wolf,
        label: "늑대",
      },
      fox: {
        hp: mt.journey?34:160,
        speed: 88,
        body: 12150322,
        head: 9257765,
        scale: predatorScale.fox,
        label: "여우",
      },
      bandit: {
        hp: 340,
        speed: 126,
        body: 7031863,
        head: 10118985,
        scale: 0.78,
        label: "강도",
      },
    },
    a = s[o] || s.lion;
  const prepared=readyAnimal(o);
  if(prepared){
    attachPredator(n,prepared,o);
  }else if ("bandit" === o) {
    n.add(banditFallback);
    n.userData.banditFallback = banditFallback;
    ze(banditFallback, 9, 14, 52, [0, 40, 0], a.body, 7),
      ze(banditFallback, 9, 9, 16, [0, 76, 0], a.head, 8),
      ve(banditFallback, [8, 48, 8], [-18, 38, 0], a.body),
      ve(banditFallback, [8, 48, 8], [18, 38, 0], a.body),
      ve(banditFallback, [7, 46, 7], [-8, 4, 0], 5060908),
      ve(banditFallback, [7, 46, 7], [8, 4, 0], 5060908),
      ve(banditFallback, [7, 8, 22], [-18, 18, 10], a.body);
    const sword=curvedSword();
    sword.position.set(-18,20,21);banditFallback.add(sword);
  }
  else if ("lion" === o) {
    n.add(lionFallback);
    (ve(lionFallback, [72, 33, 31], [0, 27, 0], a.body).scale.x = 1.22),
      ve(lionFallback, [31, 31, 30], [47, 34, 0], a.head);
    const e = new t.Mesh(new t.IcosahedronGeometry(24, 1), ge(7030056));
    e.scale.set(0.78, 1.05, 0.92),
      e.position.set(39, 36, 0),
      lionFallback.add(e),
      ve(lionFallback, [27, 28, 27], [49, 35, 0], a.head);
    for (const t of [-11, 11])
      ve(lionFallback, [8, 38, 8], [-24, 9, t], a.body),
        ve(lionFallback, [8, 38, 8], [29, 9, t], a.body);
    ze(lionFallback, 3, 4, 58, [-48, 34, 0], a.body, 7).rotation.z = -1.1;
    const o = new t.Mesh(new t.IcosahedronGeometry(8, 1), ge(7030056));
    o.position.set(-72, 53, 0), lionFallback.add(o);
  } else if ("wolf" === o) {
    ve(n, [72, 25, 25], [0, 28, 0], a.body).scale.x = 1.2;
    const e = new t.Mesh(new t.IcosahedronGeometry(18, 1), ge(9079169));
    e.scale.set(0.8, 1.15, 0.72),
      e.position.set(27, 34, 0),
      n.add(e),
      ve(n, [26, 25, 24], [47, 37, 0], a.head);
    const o = new t.Mesh(new t.ConeGeometry(8, 25, 7), ge(a.head));
    (o.rotation.z = -Math.PI / 2), o.position.set(66, 34, 0), n.add(o);
    for (const e of [-9, 9]) {
      const o = new t.Mesh(new t.ConeGeometry(7, 18, 6), ge(a.head));
      o.position.set(46, 57, e), n.add(o);
    }
    for (const t of [-9, 9])
      ve(n, [7, 34, 7], [-24, 9, t], a.body),
        ve(n, [7, 34, 7], [27, 9, t], a.body);
    const s = new t.Mesh(new t.ConeGeometry(10, 48, 7), ge(5987158));
    (s.rotation.z = 1.2), s.position.set(-49, 35, 0), n.add(s);
  } else {
    (ve(n, [62, 23, 22], [0, 27, 0], a.body).scale.x = 1.25),
      ve(n, [23, 23, 22], [42, 34, 0], a.head);
    const e = new t.Mesh(new t.ConeGeometry(11, 28, 7), ge(15063231));
    e.position.set(30, 30, 0), n.add(e);
    const o = new t.Mesh(new t.ConeGeometry(6, 22, 7), ge(a.head));
    (o.rotation.z = -Math.PI / 2), o.position.set(59, 31, 0), n.add(o);
    for (const e of [-8, 8]) {
      const o = new t.Mesh(new t.ConeGeometry(6, 17, 6), ge(a.head));
      o.position.set(42, 53, e), n.add(o);
    }
    for (const t of [-8, 8])
      ve(n, [6, 30, 6], [-21, 8, t], a.body),
        ve(n, [6, 30, 6], [23, 8, t], a.body);
    const s = new t.Mesh(new t.ConeGeometry(13, 58, 8), ge(a.body));
    (s.rotation.z = 1.12), s.position.set(-46, 38, 0), n.add(s);
    const i = new t.Mesh(new t.ConeGeometry(9, 18, 8), ge(15655886));
    (i.rotation.z = 1.12), i.position.set(-70, 55, 0), n.add(i);
  }
  return (
    Object.assign(n.userData,{
      hp: a.hp,
      maxHp: a.hp,
      speed: a.speed,baseSize:a.scale,
      state: "hunt",
      type: o,
      label: a.label,
      banditFallback: "bandit" === o ? banditFallback : null,
    }),
    n.scale.setScalar(a.scale),
    i.add(n),
    !prepared&&animalSlots[o]&&loadAnimalFallback(n,o),
    "bandit" === o && applyBanditModel(n),
    mt.enemies.push(n),
    (function (t) {
      const o = document.createElement("div");
      o.className = "enemy-health";
      const n = document.createElement("i"),
        s = document.createElement("b");
      (s.textContent = t.userData.label || "적"),
        o.append(n, s),
        e("#enemyHealthLayer").appendChild(o),
        (t.userData.healthUI = { wrap: o, fill: n, label: s });
    })(n),
    n
  );
}
function isInsideTempleCourt(x, z, margin = 0) {
  return !!dt &&
    x >= dt.courtXMin - margin &&
    x <= dt.courtXMax + margin &&
    z >= dt.courtZMin - margin &&
    z <= dt.courtZMax + margin;
}
// North of the open square, the hall, palace and Temple form one safe district.
function protectedQuarter(x,z){
  return z<=65 || isInsideTempleCourt(x,z,12);
}
function isBanditStreetPointClear(x, z, clearance = 20) {
  if (!Yt(x, z, -74) || protectedQuarter(x,z)) return false;
  if (jt({ x, z, y:te(x,z)+pt }, clearance)) return false;
  const ground = te(x, z);
  // Reject rooftops, walls and abrupt ledges even when their visual mesh does
  // not have a sufficiently broad collision box at the sampled point.
  const sample = 12;
  return Math.max(
    Math.abs(te(x + sample, z) - ground),
    Math.abs(te(x - sample, z) - ground),
    Math.abs(te(x, z + sample) - ground),
    Math.abs(te(x, z - sample) - ground),
  ) < 18;
}
// Keep the resident graph inside the walls. These short extensions connect
// its walkable streets to the actual gate throats and civic stair landings.
function pursuitFloor(x,z){
  if(z<=-30&&z>=-567&&Math.abs(x-40)<210)
    return samplePlayerSurface(x,z,mt.guardHallTop+pt+.01);
  if(z<=-746&&z>=-1298&&Math.abs(x+45)<212)
    return samplePlayerSurface(x,z,mt.palaceDeck+pt+.01);
  return te(x,z);
}
function approachPortal(p){
  if(p.step!=null)return;
  if(p.z>=2850)return {id:1,in:{x:0,z:2850},out:{x:0,z:3120}};
  if(p.z<=-30&&p.z>=-567&&Math.abs(p.x-40)<210)
    return {id:2,in:{x:40,z:12},out:{x:40,z:-180}};
  if(p.z<=-746&&p.z>=-1298&&Math.abs(p.x+45)<212)
    return {id:3,in:{x:-45,z:-700},out:{x:-45,z:-839}};
  if(Math.abs(p.x)>784&&((Math.abs(p.z+120)<120)||!insideCityPerimeter(p.x,p.z))){
    const side=Math.sign(p.x);
    return {id:4*side,in:{x:side*784,z:-120},out:{x:side*1130,z:-120}};
  }
}
function routePursuit(f,goal){
  if(f.path?.length&&f.goal&&f.goal.step===goal.step&&raider.distance(f.goal,goal)<27)return f.path;
  const from=approachPortal(f),to=approachPortal(goal);
  const link=(a,b)=>raider.localRoute(a,b,(x,z)=>{
    const y=pursuitFloor(x,z);
    return jt({x,z,y:y+pt+.02},14)?NaN:y;
  });
  if(from&&from.id===to?.id)return link(f,goal);
  const start=from?.in||f,end=to?.in||goal;
  const before=from?link(f,start):[];
  if(from&&(!before.length||raider.distance(before.at(-1),start)>1))return before;
  const path=moveBanditAlongStreets(start,end);
  if(path.length>1)f.refresh=.72;
  if(!to||!path.length||raider.distance(path.at(-1),end)>1)return before.concat(path);
  return before.concat(path,link(end,goal));
}

function moveBanditAlongStreets(f,goal){
  if(citizenSegmentClear(f,goal))return [goal];
  const grid=getCitizenGrid(),start=citizenGridStart(grid,f),end=citizenGridStart(grid,goal);
  if(!start||!end)return [];
  const path=citizenPath(grid,{position:f,userData:{}},start,end);
  if(path.length&&(goal.step===0||citizenSegmentClear(end,goal)))path.push(goal);
  return path;
}
function banditSight(a,b){
  const count=Math.ceil(raider.distance(a,b)/8);
  for(let j=1;j<count;j++){
    const u=j/count;
    if(jt({x:a.x+(b.x-a.x)*u,z:a.z+(b.z-a.z)*u,y:a.y+(b.y-a.y)*u+pt+21},3))return false;
  }
  return true;
}
function banditNav(){
  return mt.banditNav??={net:raider.network(mt,te),path:routePursuit,
    get roofs(){
      return this.access??=raider.roofs(z,te,p=>!jt({x:p.x,y:p.y+pt+.03,z:p.z},12),(x,w)=>citizenGroundClear(x,w)&&!!citizenGridStart(getCitizenGrid(),{x,z:w}));
    },
    ground:te,clear:citizenSegmentClear,sight:banditSight};
}
function heroFeet(){
  const {x,y,z}=mt.player.position;
  return {x,y:y-pt,z};
}
function wallBandit(){
  const {net}=banditNav(),foot=net.gate(net.nearest(heroFeet()))[0];
  const grid=getCitizenGrid(),end=citizenGridStart(grid,foot);
  if(!end)return;
  const options=grid.points.filter(p=>p?.district!=null&&raider.distance(p,foot)>190&&raider.distance(p,foot)<425);
  if(!options.length)return;
  const p=options[Math.floor(Math.random()*options.length)];
  Pe("bandit").position.set(p.x,te(p.x,p.z)+1,p.z);
}
function fighter(body){
  const p=body.position;
  return body.userData.fighter??={...raider.start(p,te(p.x,p.z)),hp:body.userData.hp,field:true};
}
function settleBandit(f){
  const message=raider.reward(f,ut,mt.sheep.length);
  if(!message)return;
  if(y&&f.mode==="fallen")raider.grunt(m,M);
  eo(message);
}
function hurtBandit(body,damage,club=false){
  const f=fighter(body);
  raider.hurt(f,damage,club);
  body.userData.hp=f.hp;
  if(f.mode==="fallen")raider.fallDirection(f,(x,z)=>{
    const y=samplePlayerSurface(x,z,f.y+pt+11);
    return Math.abs(y-f.y)+(jt({x,z,y:y+pt+5},7)?120:0);
  });
  if(!f.hp)Ue(body);
}
function cityDuel(body,dt,safe,inside,onWall){
  const f=fighter(body);
  const p=mt.player.position;
  // The open east approach cuts through the otherwise protected square.
  const approach=(p.x>=450&&p.x<=1460&&p.z>=-222&&p.z<=136)||
    (p.x>=-30&&p.x<450&&p.z>=12&&p.z<=66);
  const spring=p.x>=1000&&p.x<=1460&&p.z>136&&p.z<=ft.z+80;
  if((safe||!inside)&&!approach&&!spring&&!onWall){
    f.mode="escape";f.timer=1.15;body.userData.hp=f.hp=0;
    (mt.departures??=[]).push(body);
    return;
  }
  const hero=heroFeet(),swing=mt.duel?.attack&&!mt.duel.attack.done ? .36 : mt.player.userData.staffSwing;
  const aimed=(f.x-hero.x)*Math.sin(B)+(f.z-hero.z)*Math.cos(B)>.72*raider.distance(hero,f);
  const event=raider.pursue(f,hero,dt,banditNav(),onWall,
    aimed&&(swing>.17?"club":G&&P&&T>.55?"stone":null));
  if(event==="wind")Ut(84,.26,.034,"triangle",81);
  if(event==="miss")Ut(136,.17,.043,"triangle",-85);
  if(event==="damage"&&!ut.invincible){
    ut.hp=Math.max(0,ut.hp-12);
    triggerCombatFeedback("damage");Ut(95,.22,.18,"triangle",-50);
  }
  if(body.visible)poseBandit(body,f,f.y);
  else body.position.set(f.x,f.y,f.z);
}
function finishBandits(dt){
  if(!mt.departures?.length)return;
  const hero=heroFeet();
  mt.departures=mt.departures.filter(body=>{
    const f=fighter(body);
    if(raider.depart(f,hero,dt,banditNav())){
      resetFade(body);i.remove(body);return false;
    }
    poseBandit(body,f,f.y);return true;
  });
}
function isKohenPatrolPointClear(x, z) {
  if (!isInsideTempleCourt(x, z, -73)) return false;
  // The sanctuary entrance faces east (positive X). Its western side is the
  // rear: keep the priest on the two flanks and the open eastern forecourt.
  if (x < dt.templeStageXMin + 5) return false;
  if (
    x >= dt.templeStageXMin - 42 &&
    x <= dt.templeStageXMax + 42 &&
    z >= dt.templeStageZMin - 42 &&
    z <= dt.templeStageZMax + 42
  ) return false;
  return !(Math.abs(x-dt.altarX)<54 && z<dt.altarRampZMax+26 && z>dt.altarZ) && Math.hypot(x - dt.altarX, z - dt.altarZ) > 105 &&
    !npcPositionBlocked(x, z, te(x, z), 24, [4, 30, 58]);
}
let kohenPatrolGraph = null;
function isKohenSegmentClear(kohen, a, b) {
  const distance = Math.hypot(b.x - a.x, b.z - a.z);
  const steps = Math.max(1, Math.ceil(distance / 2.5));
  let previous = a;
  for (let index = 1; index <= steps; index++) {
    const fraction = index / steps;
    const next = { x: a.x + (b.x - a.x) * fraction,
      z: a.z + (b.z - a.z) * fraction };
    if (!canNpcMoveBetween(kohen, previous, next)) return false;
    previous = next;
  }
  return true;
}
function buildKohenPatrolGraph(kohen) {
  if (kohenPatrolGraph?.court === dt &&
      kohenPatrolGraph.revision === collisionRevision) return kohenPatrolGraph;
  const nodes = [];
  const cells = new Map();
  const spacing = 76;
  const columns = Math.floor((dt.courtXMax - dt.courtXMin - 220) / spacing);
  const rows = Math.floor((dt.courtZMax - dt.courtZMin - 220) / spacing);
  for (let row = 0; row <= rows; row++)
    for (let column = 0; column <= columns; column++) {
      const x = dt.courtXMin + 110 + column * spacing;
      const z = dt.courtZMin + 110 + row * spacing;
      if (!isKohenPatrolPointClear(x, z)) continue;
      cells.set(`${column},${row}`, nodes.length);
      nodes.push({ x, z, edges: [] });
    }
  for (const [cell, index] of cells) {
    const [column, row] = cell.split(",").map(Number);
    for (const neighbor of [`${column + 1},${row}`, `${column},${row + 1}`]) {
      const other = cells.get(neighbor);
      if (other === undefined || !isKohenSegmentClear(kohen, nodes[index], nodes[other]))
        continue;
      nodes[index].edges.push(other);
      nodes[other].edges.push(index);
    }
  }
  kohenPatrolGraph = { court: dt, revision: collisionRevision, nodes };
  return kohenPatrolGraph;
}
function chooseKohenWaypoint(kohen) {
  const graph = buildKohenPatrolGraph(kohen);
  const { nodes } = graph;
  const anchors = nodes.map((node, index) => ({ node, index,
    distance: Math.hypot(node.x - kohen.position.x, node.z - kohen.position.z) }))
    .sort((a, b) => a.distance - b.distance);
  const anchor = anchors.find(({ node }) =>
    kohenZone(node)===kohen.userData.zone && isKohenSegmentClear(kohen, kohen.position, node));
  if (!anchor) { kohen.userData.route = []; return; }
  const previous = new Array(nodes.length).fill(-1);
  const distance = new Array(nodes.length).fill(Infinity);
  const queue = [anchor.index];
  distance[anchor.index] = 0;
  for (let head = 0; head < queue.length; head++) {
    const index = queue[head];
    for (const next of nodes[index].edges) {
      if (distance[next] !== Infinity || kohenZone(nodes[next])!==kohen.userData.zone) continue;
      previous[next] = index;
      distance[next] = distance[index] + 1;
      queue.push(next);
    }
  }
  const recent = kohen.userData.recentDestinations || [];
  let choices = queue.filter((index) =>
    distance[index] >= 3 && !recent.includes(index));
  if (!choices.length) choices = queue.filter((index) => distance[index] >= 2);
  if (!choices.length) { kohen.userData.route = []; return; }
  const destination = choices[Math.floor(Math.random() * choices.length)];
  const indices = [];
  for (let at = destination; at !== -1; at = previous[at]) indices.push(at);
  indices.reverse();
  kohen.userData.route = indices.map((index) => nodes[index]);
  kohen.userData.routeIndex = 0;
  kohen.userData.recentDestinations = [...recent.slice(-3), destination];
  kohen.userData.waitFor = 0.4 + Math.random() * 0.9;
  kohen.userData.gesture = Math.floor(Math.random() * 3);
}
function captureKohenWalkRig(model) {
  const wanted = new Set([
    "L_Thigh", "R_Thigh", "L_Calf", "R_Calf",
    "L_Upperarm", "R_Upperarm", "Spine01",
  ]);
  const rig = {};
  model.traverse((part) => {
    if (part.isBone && wanted.has(part.name)) {
      rig[part.name] = {
        bone: part,
        base: part.quaternion.clone(),
      };
    }
  });
  return rig;
}
function updateProceduralKohenWalk(kohen, moving, delta, visible) {
  const rig = kohen.userData.walkRig;
  if (!rig || !visible) return;
  kohen.userData.animationAccumulator += delta;
  if (kohen.userData.animationAccumulator < 1 / 30) return;
  const elapsed = kohen.userData.animationAccumulator;
  kohen.userData.animationAccumulator = 0;
  if (moving) kohen.userData.walkPhase += elapsed * 7.2;
  const phase = kohen.userData.walkPhase;
  const stride = moving ? Math.sin(phase) : 0;
  const bendL = moving ? Math.max(0, -stride) * 0.34 : 0;
  const bendR = moving ? Math.max(0, stride) * 0.34 : 0;
  const setX = (name, angle) => {
    const entry = rig[name];
    if (!entry) return;
    entry.bone.quaternion.copy(entry.base).multiply(
      new t.Quaternion().setFromAxisAngle(new t.Vector3(1, 0, 0), angle),
    );
  };
  setX("L_Thigh", stride * 0.42);
  setX("R_Thigh", -stride * 0.42);
  setX("L_Calf", bendL);
  setX("R_Calf", bendR);
  setX("L_Upperarm", -stride * 0.25);
  setX("R_Upperarm", stride * 0.25);
  setX("Spine01", moving ? Math.sin(phase * 0.5) * 0.025 : 0);
}
function ensureKohen() {
  if (!i || !dt || mt.kohanim?.[0]?.parent) return;
  mt.kohanim=[];
  for (let zone=0;zone<3;zone++) createKohen(zone);
  mt.kohen=mt.kohanim[0];
}
function kohenZone(point) {
  return point.z < -2300 ? 1 : point.z > -1960 ? 2 : 0;
}
function createKohen(zone) {
  const kohen = new t.Group();
  kohen.name = "TempleCourtKohen";
  kohen.userData.zone=zone;
  const startX = [530,30,-70][zone];
  const startZ = [-2060,-2460,-1760][zone];
  kohen.position.set(startX, te(startX, startZ), startZ);
  kohen.userData = {
    isKohen: true, zone,
    bodyHeight: town.human.kohen,
    collisionRadius: 15,
    maxStepUp: 10,
    maxDrop: 12,
    maxSlope: 0.62,
    lastSafePosition: new t.Vector3(startX, te(startX, startZ), startZ),
    target: new t.Vector3(),
    phase: Math.random() * Math.PI * 2,
    waitFor: 1,
    gesture: 0,
    importedModel: null,
    importedModelBaseY: 0,
    walkRig: null,
    walkPhase: Math.random() * Math.PI * 2,
    route: [],
    routeIndex: 0,
    recentDestinations: [],
    animationAccumulator: 0,
  };
  i.add(kohen);
  mt.kohanim.push(kohen);
  if (!isKohenPatrolPointClear(startX, startZ)) {
    const nearest = buildKohenPatrolGraph(kohen).nodes.filter(p=>kohenZone(p)===zone).sort((a, b) =>
      Math.hypot(a.x - startX, a.z - startZ) - Math.hypot(b.x - startX, b.z - startZ))[0];
    if (nearest) {
      kohen.position.set(nearest.x, te(nearest.x, nearest.z), nearest.z);
      kohen.userData.lastSafePosition.copy(kohen.position);
    }
  }
  chooseKohenWaypoint(kohen);
  loadKohenModel().then((template) => {
    if (!kohen.parent || mt.kohanim?.[zone] !== kohen) return;
    const model = cloneSkinnedModel(template);
    model.name = "KohenOptimizedModel";
    model.updateMatrixWorld(true);
    let box = new t.Box3().setFromObject(model);
    const size = box.getSize(new t.Vector3());
    // Match the intended human scale: only a little taller than David.
    model.scale.setScalar(town.human.kohen / Math.max(size.y, 0.001));
    model.updateMatrixWorld(true);
    box = new t.Box3().setFromObject(model);
    const center = box.getCenter(new t.Vector3());
    model.position.set(-center.x, -box.min.y, -center.z);
    kohen.add(model);
    kohen.userData.importedModel = model;
    kohen.userData.importedModelBaseY = model.position.y;
    // The supplied clip contains a short repeating body translation that
    // visibly snaps backwards. Keep the rig but drive a stable in-place gait
    // ourselves while the parent group performs continuous world movement.
    kohen.userData.walkRig = captureKohenWalkRig(model);
  }).catch(() => {});
}
function updateKohen(delta) {
  ensureKohen();
  for (const priest of mt.kohanim || []) updatePriest(priest,delta);
}
function updatePriest(kohen,delta) {
  if (!kohen?.parent || !dt) return;
  kohen.userData.phase += delta;
  let target = kohen.userData.route?.[kohen.userData.routeIndex];
  if (!target && kohen.userData.waitFor <= 0) {
    chooseKohenWaypoint(kohen);
    target = kohen.userData.route?.[kohen.userData.routeIndex];
  }
  if (!target) { kohen.userData.waitFor -= delta; return; }
  const dx = target.x - kohen.position.x;
  const dz = target.z - kohen.position.z;
  const distance = Math.hypot(dx, dz);
  const model = kohen.userData.importedModel;
  const playerDistance = mt.player
    ? Math.hypot(
      mt.player.position.x - kohen.position.x,
      mt.player.position.z - kohen.position.z,
    )
    : 0;
  const renderKohen = playerDistance < 1250;
  if (model) model.visible = renderKohen;
  if (distance > 7) {
    updateProceduralKohenWalk(kohen, true, delta, renderKohen);
    const step = Math.min(distance, (35 + kohen.userData.zone*2) * delta);
    const beforeX = kohen.position.x;
    const beforeZ = kohen.position.z;
    if (moveNpcWithSweptCollision(kohen, Math.atan2(dx, dz), step) &&
        Math.hypot(kohen.position.x - beforeX, kohen.position.z - beforeZ) >= step * 0.8) {
      kohen.rotation.y = Math.atan2(dx, dz);
    } else {
      const graph = buildKohenPatrolGraph(kohen);
      const current = graph.nodes.findIndex((node) => node === target);
      const previous = kohen.userData.route[kohen.userData.routeIndex - 1];
      const from = graph.nodes.findIndex((node) => node === previous);
      if (from >= 0 && current >= 0) {
        graph.nodes[from].edges = graph.nodes[from].edges.filter((index) => index !== current);
        graph.nodes[current].edges = graph.nodes[current].edges.filter((index) => index !== from);
      }
      chooseKohenWaypoint(kohen);
    }
    if (model) {
      model.position.y = kohen.userData.importedModelBaseY;
      model.rotation.z = 0;
      model.rotation.x = 0;
    }
  } else {
    updateProceduralKohenWalk(kohen, false, delta, renderKohen);
    if (kohen.userData.routeIndex < kohen.userData.route.length - 1) {
      kohen.userData.routeIndex++;
      kohen.userData.waitFor = 0;
    } else kohen.userData.waitFor -= delta;
    if (model) {
      const gesture = kohen.userData.gesture;
      model.position.y = kohen.userData.importedModelBaseY;
      model.rotation.z = gesture === 2
        ? Math.sin(kohen.userData.phase * 1.7) * 0.045
        : 0;
      model.rotation.x = gesture === 1
        ? 0.035 + Math.sin(kohen.userData.phase * 1.4) * 0.025
        : 0;
    }
    if (kohen.userData.waitFor <= 0 &&
        kohen.userData.routeIndex >= kohen.userData.route.length - 1)
      chooseKohenWaypoint(kohen);
  }
  kohen.position.y = te(kohen.position.x, kohen.position.z);
}
function prepareCityCitizenTemplate(scene) {
  scene.traverse((part) => {
    if (!part.isMesh) return;
    part.castShadow = false;
    part.receiveShadow = true;
    // These are animated skinned meshes. Their exported rest-pose bounds do
    // not follow every bone, which caused the four citizens to flicker and
    // made Boy 2 / Girl 2 appear to alternate near the camera edge.
    part.frustumCulled = false;
    const materials = Array.isArray(part.material) ? part.material : [part.material];
    for (const material of materials) {
      if (!material) continue;
      material.side = t.FrontSide;
      material.depthWrite = true;
      material.roughness = Math.max(0.78, material.roughness ?? 0.78);
      material.metalness = 0;
      material.normalMap = null;
      material.roughnessMap = null;
      material.metalnessMap = null;
      if (material.map) {
        material.map.colorSpace = t.SRGBColorSpace;
        material.map.anisotropy = 1;
      }
      material.needsUpdate = true;
    }
  });
  return finishHuman(scene,n);
}
function loadCityBoyModel() {
  if (cityBoyModelTemplate) return Promise.resolve(cityBoyModelTemplate);
  if (cityBoyModelPromise) return cityBoyModelPromise;
  cityBoyModelPromise = new Promise((resolve, reject) => {
    new GLTFLoader().load(
      modelAssetPath("./assets/models/city_boy_rigged_game.glb")+"?v=3.12.0",
      (gltf) => {
        cityBoyModelTemplate = prepareCityCitizenTemplate(gltf.scene);
        resolve(cityBoyModelTemplate);
      },
      undefined,
      (error) => {
        cityBoyModelPromise = null;
        reject(error);
      },
    );
  });
  return cityBoyModelPromise;
}
function loadCityBoy1Model() {
  if (cityBoy1ModelTemplate) return Promise.resolve(cityBoy1ModelTemplate);
  if (cityBoy1ModelPromise) return cityBoy1ModelPromise;
  cityBoy1ModelPromise = new Promise((resolve, reject) => {
    new GLTFLoader().load(
      modelAssetPath("./assets/models/city_boy1_walk_game.glb")+"?v=3.12.0",
      (gltf) => {
        cityBoy1ModelTemplate = prepareCityCitizenTemplate(gltf.scene);
        cityBoy1ModelTemplate.animations = gltf.animations || [];
        resolve(cityBoy1ModelTemplate);
      },
      undefined,
      (error) => {
        cityBoy1ModelPromise = null;
        reject(error);
      },
    );
  });
  return cityBoy1ModelPromise;
}
function loadCityGirlModel() {
  if (cityGirlModelTemplate) return Promise.resolve(cityGirlModelTemplate);
  if (cityGirlModelPromise) return cityGirlModelPromise;
  cityGirlModelPromise = new Promise((resolve, reject) => {
    new GLTFLoader().load(
      modelAssetPath("./assets/models/city_girl2_walk_game.glb")+"?v=3.12.0",
      (gltf) => {
        cityGirlModelTemplate = prepareCityCitizenTemplate(gltf.scene);
        cityGirlModelTemplate.animations = gltf.animations || [];
        resolve(cityGirlModelTemplate);
      },
      undefined,
      (error) => {
        cityGirlModelPromise = null;
        reject(error);
      },
    );
  });
  return cityGirlModelPromise;
}
function loadCityGirl1Model() {
  if (cityGirl1ModelTemplate) return Promise.resolve(cityGirl1ModelTemplate);
  if (cityGirl1ModelPromise) return cityGirl1ModelPromise;
  cityGirl1ModelPromise = new Promise((resolve, reject) => {
    new GLTFLoader().load(
      modelAssetPath("./assets/models/city_girl1_rigged_game.glb")+"?v=3.12.0",
      (gltf) => {
        cityGirl1ModelTemplate = prepareCityCitizenTemplate(gltf.scene);
        resolve(cityGirl1ModelTemplate);
      },
      undefined,
      (error) => {
        cityGirl1ModelPromise = null;
        reject(error);
      },
    );
  });
  return cityGirl1ModelPromise;
}
// Residents walk on the connected ground inside the actual 132-sided wall.
// Gate openings are traversable by David, but still bound the roaming area.
const CITIZEN_CELL = 16;
const CITIZEN_CLEARANCE = 24;
let citizenGrid = null;
function insideCityPerimeter(x, z) {
  const ring = southernJerusalemUpgrade.perimeter;
  let inside = false;
  for (let j = ring.length - 1, k = 0; k < ring.length; j = k++) {
    const a = ring[j], b = ring[k];
    if ((a.z > z) !== (b.z > z) &&
        x < a.x + (z - a.z) * (b.x - a.x) / (b.z - a.z)) inside = !inside;
  }
  return inside;
}
function citizenGroundClear(x, z, margin = 0) {
  if (isInsideTempleCourt(x, z, 54 + margin) || !insideCityPerimeter(x, z))
    return false;
  if (indexedCollisionRevision !== collisionRevision) rebuildCollisionIndex();
  // Ground structures always block, even on a slope where the ground could
  // lie below a model's foundation. Leave clear headroom below suspended stone.
  const r = CITIZEN_CLEARANCE + margin, head = te(x,z)+town.human.man+4;
  for (let cx = Math.floor((x-r)/COLLISION_CELL_SIZE); cx <= Math.floor((x+r)/COLLISION_CELL_SIZE); cx++)
    for (let cz = Math.floor((z-r)/COLLISION_CELL_SIZE); cz <= Math.floor((z+r)/COLLISION_CELL_SIZE); cz++) {
      const bucket = collisionGrid.get(collisionCellKey(cx, cz));
      if (!bucket) continue;
      for (const solid of bucket)
        if (solid.type !== "lintel" && solid.type !== "rampart" &&
            solid.yMin<head &&
            colliderBlocksHorizontal(solid,x,z,r)) return false;
    }
  return true;
}
function citizenSegmentClear(from, to) {
  const dx = to.x - from.x, dz = to.z - from.z;
  const distance = Math.hypot(dx, dz);
  const count = Math.max(1, Math.ceil(distance / 5));
  let y = te(from.x, from.z);
  for (let j = 1; j <= count; j++) {
    const x = from.x + dx * j / count, z = from.z + dz * j / count;
    const next = te(x, z);
    // Small seams at joins in the curved temple approach are walkable even
    // when a short animation tick straddles the seam.
    const onStairs=x>=319 && x<=391 && z>=1355 && z<=1565;
    if (!citizenGroundClear(x, z) ||
        Math.abs(y - next) > Math.max(onStairs?5.2:3, 0.7 * distance / count)) return false;
    y = next;
  }
  return true;
}
function getCitizenGrid() {
  if (citizenGrid?.revision === collisionRevision) return citizenGrid;
  if (indexedCollisionRevision !== collisionRevision) rebuildCollisionIndex();
  const ring = southernJerusalemUpgrade.perimeter;
  const unit = CITIZEN_CELL;
  const x0 = Math.floor(Math.min(...ring.map(v => v.x)) / unit) * unit - unit;
  const z0 = Math.floor(Math.min(...ring.map(v => v.z)) / unit) * unit - unit;
  const cols = Math.ceil((Math.max(...ring.map(v => v.x)) - x0) / unit) + 2;
  const rows = Math.ceil((Math.max(...ring.map(v => v.z)) - z0) / unit) + 2;
  const size = cols * rows;
  const points = new Array(size);
  const directions = [1, cols, -1, -cols];
  const links = new Uint8Array(size);
  const queue = new Int32Array(size), parent = new Int32Array(size);
  for (let row = 1; row < rows - 1; row++) {
    const z = z0 + row * unit;
    for (let col = 1; col < cols - 1; col++) {
      const x = x0 + col * unit;
      if (!citizenGroundClear(x, z, 4)) continue;
      const index = row * cols + col;
      const point = points[index] = {x, z, y: te(x, z), index};
      // Test the midpoint as well as both ends. With a 16-unit grid the
      // four-unit spare margin covers the entire edge, including corners.
      for (let dir = 0; dir < 2; dir++) {
        const prev = points[index - directions[dir]];
        if (!prev || Math.abs(prev.y - point.y) > unit * 0.65) continue;
        const mx = (prev.x + x)/2, mz = (prev.z + z)/2;
        if (!citizenGroundClear(mx, mz, 4)) continue;
        const my = te(mx, mz);
        if (Math.max(Math.abs(my-point.y), Math.abs(my-prev.y)) > unit * 0.325) continue;
        links[prev.index] |= 1 << dir;
        links[index] |= 1 << (dir + 2);
      }
    }
  }
  // Discard isolated pockets (e.g. the gap between two joined houses).
  const visited = new Uint8Array(size);
  let largest = [];
  for (const p of points) {
    if (!p || visited[p.index]) continue;
    queue[0] = p.index;
    visited[p.index] = 1;
    let end = 1;
    for (let head = 0; head < end; head++) {
      const id = queue[head];
      for (let dir = 0; dir < 4; dir++) {
        const next = id + directions[dir];
        if (!(links[id] & (1 << dir)) || visited[next]) continue;
        visited[next] = 1;
        queue[end++] = next;
      }
    }
    if (end > largest.length) largest = queue.slice(0, end);
  }
  const districts = new Map();
  for (const index of largest) {
    const p = points[index];
    p.district = Math.floor((p.z + 3200) / 800) * 3 + (p.x < -290 ? 0 : p.x > 290 ? 2 : 1);
    if (!districts.has(p.district)) districts.set(p.district, []);
    districts.get(p.district).push(p);
  }
  return citizenGrid = {revision: collisionRevision, points, districts, largest,
    directions, queue, parent, links, cols, x0, z0};
}
function citizenGridStart(grid, position) {
  const col = Math.round((position.x - grid.x0) / CITIZEN_CELL);
  const row = Math.round((position.z - grid.z0) / CITIZEN_CELL);
  let best = null, distance = Infinity;
  for (let radius = 0; radius <= 4 && !best; radius++)
    for (let x = -radius; x <= radius; x++)
      for (let z = -radius; z <= radius; z++) {
        const p = grid.points[(row+z)*grid.cols + col+x];
        if (p?.district == null) continue;
        const d = Math.hypot(p.x-position.x, p.z-position.z);
        if (d < distance && citizenSegmentClear(position, p)) {
          best = p;
          distance = d;
        }
      }
  return best;
}
function citizenPath(grid, citizen, start, goal) {
  const {parent, queue, points, directions, links} = grid;
  parent.fill(-1);
  parent[start.index] = start.index;
  queue[0] = start.index;
  let end = 1;
  const avoid = citizen.userData.blockedPoint;
  for (let head = 0; head < end && parent[goal.index] < 0; head++) {
    const id = queue[head], first = Math.floor(Math.random() * 4);
    for (let k = 0; k < 4; k++) {
      const dir = (first+k) % 4, next = id + directions[dir];
      if (!(links[id] & (1 << dir)) || parent[next] >= 0) continue;
      const p = points[next];
      if (avoid && Math.hypot(p.x-avoid.x, p.z-avoid.z) < 30) continue;
      parent[next] = id;
      queue[end++] = next;
    }
  }
  if (parent[goal.index] < 0) return [];
  return traceCitizenRoute(grid,citizen,start,goal);
}
function traceCitizenRoute({parent,points},citizen,start,goal) {
  const reversed = [goal];
  while (reversed.at(-1) !== start) reversed.push(points[parent[reversed.at(-1).index]]);
  // Shorten the staircase only along tested, walkable sight lines.
  const path = [];
  let from = citizen.position;
  for (let j = reversed.length - 1; j >= 0;) {
    let k = j;
    while (k > 0 && j-k < 9 && citizenSegmentClear(from, reversed[k-1])) k--;
    from = reversed[k];
    path.push(from);
    j = k - 1;
  }
  return path;
}
function rememberCitizenBlockedPath(citizen) {
  const p = citizen.userData.path[citizen.userData.pathIndex];
  if (!p) return;
  const scale = 45 / Math.max(0.001, Math.hypot(p.x-citizen.position.x, p.z-citizen.position.z));
  citizen.userData.blockedPoint = {
    x: citizen.position.x + (p.x-citizen.position.x)*scale,
    z: citizen.position.z + (p.z-citizen.position.z)*scale,
  };
}
function citizenRetreat(citizen, blocked) {
  const from = citizen.position;
  const away = Math.atan2(from.x-blocked.x, from.z-blocked.z);
  for (const offset of [0, 0.55, -0.55, 1.1, -1.1]) {
    const x = from.x + Math.sin(away+offset)*60;
    const z = from.z + Math.cos(away+offset)*60;
    const p = citizenGridStart(getCitizenGrid(), {x,z});
    if (p && !isCityCitizenCrowdedAt(citizen, p.x, p.z) && citizenSegmentClear(from,p))
      return p;
  }
}
// Search a small connected neighbourhood for an escape, preferring routes
// that increase separation. Use the same pre-checked links as daily walking.
function citizenEscapeRoute(grid,citizen,start,bandits) {
  const {parent,points,queue,links,directions}=grid;
  const initial=citizenThreatDistance(start.x,start.z,bandits);
  let best=start,score=initial,end=1;
  parent.fill(-1);
  queue[0]=parent[start.index]=start.index;
  for(let head=0;head<end && head<700;head++) {
    const id=queue[head];
    for(let k=0;k<4;k++) {
      const next=id+directions[k];
      if(!(links[id] & (1<<k)) || parent[next]!==-1) continue;
      const p=points[next],distance=citizenThreatDistance(p.x,p.z,bandits);
      if(distance<initial-55 || (distance<45 && distance<initial)) continue;
      parent[next]=id;
      queue[end++]=next;
      if(distance>score && !isCityCitizenCrowdedAt(citizen,p.x,p.z)) {
        score=distance;
        best=p;
      }
    }
  }
  return best===start ? [] : traceCitizenRoute(grid,citizen,start,best);
}
function chooseCitizenDestination(citizen, fleeing) {
  const grid = getCitizenGrid(), data = citizen.userData;
  const start = citizenGridStart(grid, citizen.position);
  if (!start) return;
  if (data.blockedPoint) {
    const retreat = citizenRetreat(citizen, data.blockedPoint);
    if (retreat) {
      data.path = [retreat];
      data.blockedPoint = null;
      return;
    }
  }
  const bandits = fleeing ? getActiveCityBandits() : [];
  if(bandits.length) {
    data.path=citizenEscapeRoute(grid,citizen,start,bandits);
    if(data.path.length) return;
  }
  const choices = [];
  for (const [district, lots] of grid.districts) {
    for (let pick = 0; pick < 3; pick++) {
      const p = lots[Math.floor(Math.random() * lots.length)];
      const distance = Math.hypot(start.x-p.x, start.z-p.z);
      if (distance < 260) continue;
      const recent = data.recentDistricts.includes(district);
      const occupied = mt.cityCitizens.some(other => other !== citizen &&
        other.userData.entryActive && other.userData.path.at(-1)?.district === district);
      // Mix nearby errands with cross-city trips. Count visits on arrival,
      // never just because a route was requested.
      let score = Math.random() * 3 - (recent ? 4 : 0) - (occupied ? 2 : 0)
        - (district === start.district ? 3 : 0) - distance / 2400;
      if (bandits.length)
        score += (citizenThreatDistance(p.x, p.z, bandits) - distance * 0.65) / 180;
      choices.push({p, score});
    }
  }
  choices.sort((a,b) => b.score-a.score);
  for (const {p} of choices.slice(0, 4)) {
    data.path = citizenPath(grid, citizen, start, p);
    if (data.path.length) break;
  }
  data.blockedPoint = null;
}
function citizenThreatDistance(x, z, bandits) {
  if (!bandits.length) return Infinity;
  let distance = Infinity;
  for (const bandit of bandits)
    distance = Math.min(
      distance,
      Math.hypot(x - bandit.position.x, z - bandit.position.z),
    );
  return distance;
}
function getActiveCityBandits() {
  return mt.enemies.filter(
    (enemy) =>
      enemy?.parent &&
      enemy.userData.type === "bandit" &&
      enemy.userData.hp > 0,
  );
}
// A robber drives residents to cover, without clearing a witnessed assault.
function captureCitizenWalkRig(model) {
  const rig = {};
  const aliases = [
    "L_Thigh", "R_Thigh", "L_Calf", "R_Calf",
    "L_Upperarm", "R_Upperarm", "L_Forearm", "R_Forearm", "Spine01",
  ];
  model.traverse((part) => {
    if (!part.isBone || !aliases.includes(part.name)) return;
    rig[part.name] = {bone:part,pose:part.quaternion.clone()};
  });
  return Object.keys(rig).length ? rig : null;
}
function animateCityCitizen(citizen, moving, fleeing, delta, visible) {
  if (!visible) return;
  citizen.userData.animationAccumulator += delta;
  if (citizen.userData.animationAccumulator < 1 / 20) return;
  const elapsed = citizen.userData.animationAccumulator;
  citizen.userData.animationAccumulator = 0;
  const data=citizen.userData,rig=data.walkRig;
  const running=moving && fleeing;
  if(moving) data.walkPhase+=elapsed*(fleeing?11.5:6.4);
  const stride=moving?Math.sin(data.walkPhase):0;
  // Restore the unmodified pose on every tick, including a paused mixer.
  for(const entry of data.poseEntries) entry.bone.quaternion.copy(entry.pose);
  if(data.walkMixer && data.walkAction) {
    data.walkAction.paused=!moving;
    data.walkAction.timeScale=(fleeing?data.fleeSpeed:data.walkSpeed)/(data.citizenKind==="boy1"?60:67);
    if(moving) data.walkMixer.update(Math.min(elapsed,.1));
    for(const entry of data.poseEntries) entry.pose.copy(entry.bone.quaternion);
  }
  const shock=Math.sin(Math.PI*Math.min(1,(data.startleFor||0)/.38));
  if(rig) {
    const bend=(name,amount)=>rig[name]?.bone.rotateX(amount);
    if(data.hello>0){
      const u=1-data.hello/1.85;
      const lift=Math.sin(Math.PI*u)**2;
      bend("Spine01",-.17*lift);
      bend("R_Upperarm",1.09*lift);
      bend("R_Forearm",1.3*lift);
      rig.R_Forearm?.bone.rotateZ(.26*lift*Math.sin(u*Math.PI*5));
    }
    if(!data.walkMixer) {
      bend("L_Thigh",stride*(running ? .55:.36));
      bend("R_Thigh",-stride*(running ? .55:.36));
      bend("L_Calf",Math.max(0,-stride)*.35);
      bend("R_Calf",Math.max(0,stride)*.35);
      bend("L_Upperarm",-stride*(running ? .4:.24));
      bend("R_Upperarm",stride*(running ? .4:.24));
    }
    if(fleeing) {
      // Brief recoil and raised forearms, followed by a forward running pose.
      bend("Spine01",.14*shock-(running ? .11:0));
      bend("L_Forearm",.37+.48*shock);
      bend("R_Forearm",.37+.48*shock);
      bend("L_Upperarm",.28*shock);
      bend("R_Upperarm",.28*shock);
    }
  } else if(data.importedModel) {
    data.importedModel.rotation.z=stride*.018;
    data.importedModel.rotation.x=running ? .09:0;
  }
}
const cityCitizenProfiles = {
  boy1: { name: "JerusalemBiblicalBoy1", height: town.human.man, radius: 14, walkSpeed: 32, fleeSpeed: 108 },
  boy2: { name: "JerusalemBiblicalBoy2", height: town.human.osher, radius: 12, walkSpeed: 34, fleeSpeed: 112 },
  // Brown dress (Hila) and blue dress share the same adult height.
  girl1: { name: "JerusalemBiblicalGirl1", height: town.human.woman, radius: 14, walkSpeed: 31, fleeSpeed: 106 },
  girl2: { name: "JerusalemBiblicalGirl2", height: town.human.woman, radius: 14, walkSpeed: 33, fleeSpeed: 110 },
};
// Guard waypoints only. Residents use the connected ground grid.
const CITY_CITIZEN_MAIN_LOOP = [
  { x: 610, z: 900, zone: "gihon" },
  { x: 430, z: 360, zone: "east-road" },
  { x: 350, z: -260, zone: "east-road" },
  { x: 0, z: -340, zone: "palace" },
  { x: -390, z: -260, zone: "palace" },
  { x: -350, z: 620, zone: "central" },
  { x: 0, z: 980, zone: "central" },
  { x: 0, z: 1260, zone: "south-square" },
  { x: 420, z: 1180, zone: "south-square" },
  { x: 500, z: 680, zone: "east-road" },
];
const CITY_CITIZEN_SOUTH_SPUR = [
  { x: 0, z: 1510, zone: "south-road" },
  { x: 0, z: 1900, zone: "south-gate" },
  { x: 0, z: 2220, zone: "south-gate" },
  { x: 0, z: 2350, zone: "outside-south" },
];
function inPlaceCitizenWalk(clip, model) {
  // Both walk exports translate Hip along local Y (world forward) by
  // 140–160 world units each cycle. Only the navigation code owns travel.
  const walk = clip.clone();
  const hip = model.getObjectByName("Hip");
  const track = walk.tracks.find(track => track.name === "Hip.position");
  if (hip && track && track.getValueSize() === 3)
    for (let k = 1; k < track.values.length; k += 3) track.values[k] = hip.position.y;
  // Both adult clips tip the neck about 18 degrees towards the ground.
  // Correct only the cloned local rotation keys, retaining head turns and nods.
  const neck=walk.tracks.find(k=>k.name==="NeckTwist01.quaternion");
  if(neck && neck.getValueSize()===4) {
    const lift=new t.Quaternion().setFromAxisAngle(new t.Vector3(1,0,0),.265);
    const q=new t.Quaternion();
    for(let j=0;j<neck.values.length;j+=4)
      q.fromArray(neck.values,j).multiply(lift).normalize().toArray(neck.values,j);
  }
  return walk;
}
function addCityCitizen(kind, index, template) {
  if (!i || !dt) return;
  const profile = cityCitizenProfiles[kind];
  const road = Xt[(index * 11 + 7) % Xt.length];
  const amount = 0.2 + 0.6 * ((index * 0.37 + 0.21) % 1);
  const x = t.MathUtils.lerp(road[0][0], road[1][0], amount);
  const z = t.MathUtils.lerp(road[0][1], road[1][1], amount);
  const citizen = new t.Group();
  citizen.name = profile.name;
  citizen.position.set(x, te(x, z), z);
  citizen.userData = {
    isCityCitizen: true,
    citizenKind: kind,
    hitRadius: profile.radius + 5,
    bodyHeight: profile.height,
    collisionRadius: profile.radius,
    walkSpeed: profile.walkSpeed,
    fleeSpeed: profile.fleeSpeed,
    path: [],
    pathIndex: 0,
    repathFor: Math.random() * 0.4,
    walkPhase: Math.random() * Math.PI * 2,
    animationAccumulator: 0,
    importedModel: null,
    walkRig: null,
    walkMixer: null,
    walkAction: null,
    lastSafePosition: new t.Vector3(x, te(x, z), z),
    attackedFleeFor: 0,
    fleeing: false,
    recentDistricts: [],
    blockedPoint: null,
    stuckFor: 0,
    progressPosition: new t.Vector3(x, te(x, z), z),
    progressCheckFor: 1.2,
    blockedWaypointFor: 0,
    startleFor: 0,
    dangerRepathFor: 0,
    updateOffset: index * 0.025,
    entryActive: false,
    entryRole: "hidden",
  };
  const model = (kind === "boy1" || kind === "boy2" || kind === "girl1" || kind === "girl2")
    ? cloneSkinnedModel(template)
    : template.clone(true);
  model.visible = true;
  model.traverse((part) => {
    part.visible = true;
    if (part.isMesh || part.isSkinnedMesh) part.frustumCulled = false;
  });
  model.updateMatrixWorld(true);
  let box = new t.Box3().setFromObject(model);
  const targetHeight = profile.height;
  model.scale.setScalar(targetHeight / Math.max(box.getSize(new t.Vector3()).y, 0.001));
  model.updateMatrixWorld(true);
  box = new t.Box3().setFromObject(model);
  const center = box.getCenter(new t.Vector3());
  model.position.set(-center.x, -box.min.y, -center.z);
  citizen.add(model);
  citizen.userData.importedModel = model;
  const clip = (template.animations || [])[0];
  if ((kind === "boy1" || kind === "girl2") && clip) {
    const mixer = new t.AnimationMixer(model);
    const action = mixer.clipAction(inPlaceCitizenWalk(clip, model));
    action.setLoop(t.LoopRepeat, Infinity);
    action.clampWhenFinished = false;
    action.play();
    citizen.userData.walkMixer = mixer;
    citizen.userData.walkAction = action;
  }
  citizen.userData.walkRig=captureCitizenWalkRig(model);
  citizen.userData.poseEntries=Object.values(citizen.userData.walkRig || {});
  i.add(citizen);
  mt.cityCitizens.push(citizen);
  citizen.visible = false;
}
function removeDuplicateDavidCharacters() {
  if (!i || !mt.player) return;
  const stale = [];
  i.traverse((object) => {
    if (
      object !== mt.player &&
      object.name === "DavidFinalPlayableModel" &&
      !mt.player.getObjectById(object.id)
    ) stale.push(object);
  });
  stale.forEach((object) => object.parent?.remove(object));
}
let cityCitizenSchedulePhase = null;
function updateCityCitizenSchedule() {
  const phase = Ze(ut.worldTime).name === "밤" ? "night" : "day";
  if (phase === cityCitizenSchedulePhase) return;
  cityCitizenSchedulePhase = phase;
  const citizens = [...mt.cityCitizens];
  if (phase === "night") {
    for (let index = citizens.length - 1; index > 0; index--) {
      const pick = Math.floor(Math.random() * (index + 1));
      [citizens[index], citizens[pick]] = [citizens[pick], citizens[index]];
    }
  }
  const roaming = new Set(citizens.slice(0, phase === "night" ? 2 : 4));
  for (const citizen of mt.cityCitizens) {
    const active = roaming.has(citizen) && citizen.userData.entryRole !== "hidden";
    if (active && !citizen.userData.entryActive) {
      citizen.userData.progressPosition.copy(citizen.position);
      citizen.userData.progressCheckFor = 1.5;
      citizen.userData.stuckFor = 0;
      planCityCitizenRoute(citizen, false);
    }
    citizen.userData.entryActive = active;
    if (!active) citizen.visible = false;
  }
}
function placeCitizenOnGrid(citizen) {
  const {points, largest} = getCitizenGrid();
  if (!largest.length) return false;
  let spawn, best = -1;
  // Spread everyone out, including residents who will wake in the morning.
  for (let k = 0; k < 48; k++) {
    const point = points[largest[Math.floor(Math.random()*largest.length)]];
    let gap = 900;
    for (const other of mt.cityCitizens) {
      if (other === citizen || other.userData.entryRole === "hidden") continue;
      gap = Math.min(gap, Math.hypot(point.x-other.position.x, point.z-other.position.z));
    }
    if (gap > best) { best = gap; spawn = point; }
    if (gap >= 900) break;
  }
  citizen.position.set(spawn.x, spawn.y, spawn.z);
  const data = citizen.userData;
  data.listening=data.audienceGoal=null;
  data.entryRole = "roaming";
  data.lastSafePosition.copy(citizen.position);
  data.progressPosition.copy(citizen.position);
  data.recentDistricts = [spawn.district];
  data.blockedPoint = null;
  data.path = [];
  data.pathIndex = data.blockedWaypointFor = data.stuckFor = data.repathFor = 0;
  data.startleFor = data.dangerRepathFor = data.attackedFleeFor = 0;
  data.fleeing = false;
  return true;
}
function resetCityCitizensForEntry() {
  if (!mt.cityCitizens.length) return;
  // Crossing a gate again should not teleport visible residents.
  for (const citizen of mt.cityCitizens)
    if (citizen.userData.entryRole === "hidden" && placeCitizenOnGrid(citizen))cityCitizenSchedulePhase=null;
  updateCityCitizenSchedule();
}
async function loadCityCitizenWithRetry(loader, attempts = 3) {
  let lastError = null;
  for (let attempt = 0; attempt < attempts; attempt++) {
    try {
      return await loader();
    } catch (error) {
      lastError = error;
      if (attempt + 1 < attempts)
        await new Promise((resolve) => setTimeout(resolve, 120 * (attempt + 1)));
    }
  }
  throw lastError;
}
async function ensureCityCitizens() {
  if (!i || !dt || mt.cityCitizens.length >= 4 || mt.cityCitizensLoading) return;
  // Reserve creation once, but let every asset succeed independently. One bad
  // model must never cancel the other three citizens.
  mt.cityCitizensLoading = true;
  const requests = [["boy1",0,loadCityBoy1Model],["boy2",1,loadCityBoyModel],
    ["girl1",2,loadCityGirl1Model],["girl2",3,loadCityGirlModel]];
  const scene=i;
  try{
    const results=[];
    if(IS_MOBILE_DEVICE){
      // Stagger mobile decoding and yield for input between actors.
      for(const [, ,loader] of requests){
        if(i!==scene)return;
        results.push((await Promise.allSettled([loadCityCitizenWithRetry(loader)]))[0]);
        await paintFrame();
      }
    }else results.push(...await Promise.allSettled(requests.map(a=>loadCityCitizenWithRetry(a[2]))));
    if(i!==scene)return;
    if (!i) {
      mt.cityCitizensLoading = false;
      return;
    }
    removeDuplicateDavidCharacters();
    const hadCitizens = mt.cityCitizens.length > 0;
    const newlyAdded = [];
    for(const [index,result] of results.entries()){
      if(IS_MOBILE_DEVICE&&index)await paintFrame();
      if(i!==scene)return;
      const [kind, citizenIndex] = requests[index];
      if (
        result.status === "fulfilled" &&
        !mt.cityCitizens.some((citizen) => citizen.userData.citizenKind === kind)
      ) {
        addCityCitizen(kind, citizenIndex, result.value);
        const added = mt.cityCitizens.find((citizen) =>
          citizen.userData.citizenKind === kind);
        if (added) newlyAdded.push(added);
      } else if (result.status === "rejected")
        console.warn(`성 안 시민 ${kind} 모델을 불러오지 못했습니다.`, result.reason);
    }
    // Do not relocate already-visible citizens when one independently retried
    // asset finishes loading. That late whole-group reset was perceived as a
    // blink/alternation. Only the first complete creation receives start slots.
    if (!hadCitizens) {
      const playerInside = !!mt.player && playerInCity(-55);
      if (playerInside) resetCityCitizensForEntry();
      else mt.cityCitizens.forEach((citizen) => {
        citizen.userData.entryActive = false;
        citizen.userData.entryRole = "hidden";
        citizen.visible = false;
      });
    } else if (cityCitizenSchedulePhase) {
      for (const citizen of newlyAdded) {
        if (!placeCitizenOnGrid(citizen)) continue;
        const active = cityCitizenSchedulePhase !== "night" ||
          mt.cityCitizens.filter((other) => other.userData.entryActive).length < 2;
        citizen.userData.entryActive = active;
        citizen.visible = active;
        if (active) planCityCitizenRoute(citizen, false);
      }
    }
  }catch(error){
    console.warn('City actors deferred',error);
  }finally{
    if(i===scene)mt.cityCitizensLoading=false;
  }
}
function planCityCitizenRoute(citizen, fleeing) {
  citizen.userData.path = [];
  citizen.userData.pathIndex = 0;
  chooseCitizenDestination(citizen, fleeing);
  citizen.userData.repathFor = 0.5;
}
function isCityCitizenCrowdedAt(citizen, x, z) {
  for (const other of mt.cityCitizens) {
    if (other === citizen || !other?.parent || !other.userData.entryActive) continue;
    const minimum = citizen.userData.collisionRadius + other.userData.collisionRadius +
      (citizen.userData.fleeing ? 3 : 8);
    const gap = Math.hypot(other.position.x - x, other.position.z - z);
    if (gap < minimum && gap <= Math.hypot(other.position.x - citizen.position.x,
        other.position.z - citizen.position.z)) return true;
  }
  return false;
}
function tryMoveCityCitizen(citizen, desiredAngle, distance) {
  const ahead = distance + 12;
  const crowded = isCityCitizenCrowdedAt(citizen,
    citizen.position.x + Math.sin(desiredAngle) * ahead,
    citizen.position.z + Math.cos(desiredAngle) * ahead);
  // Pass on the same relative side when approaching head-on. At a dead end
  // the blocked-path handler can also choose a short retreat.
  const offsets = crowded
    ? [0.8, 1.25, 1.65, -0.8, -1.25, -1.65, 0]
    : [0, 0.18, -0.18, 0.38, -0.38, 0.62, -0.62];
  for (const offset of offsets) {
    const angle = desiredAngle + offset;
    const nextX = citizen.position.x + Math.sin(angle) * distance;
    const nextZ = citizen.position.z + Math.cos(angle) * distance;
    if (isCityCitizenCrowdedAt(citizen, nextX, nextZ)) continue;
    // Even a panic sidestep must leave a return path to the connected grid.
    if (offset && !citizenGridStart(getCitizenGrid(), {x: nextX, z: nextZ})) continue;
    if (!moveNpcWithSweptCollision(citizen, angle, distance)) continue;
    citizen.rotation.y = angle;
    return true;
  }
  return false;
}
function beginCityBanditEmergency() {
  const bandits = getActiveCityBandits();
  if (!bandits.length) return;
  cityBanditEmergencyActive = true;
}
function endCityBanditEmergency() {
  cityBanditEmergencyActive = false;
}
// Each listener reserves one clear point on the existing street grid.
// Keep the usual movement and crowd checks, including escape priority.
function listenAtBench(citizen,dt){
  const data=citizen.userData,seat=mt.seat,grid=getCitizenGrid();
  if(data.listening!==seat){data.audienceTries=0;data.missedSpot=null;data.blockedPoint=null;}
  if(data.listening!==seat||data.retryAudience){
    data.retryAudience=false;
    data.listening=seat;data.audienceGoal=null;data.audienceBlocked=0;
    const start=citizenGridStart(grid,citizen.position);
    if(!start)return false;
    const taken=mt.cityCitizens.filter(n=>n!==citizen&&n.userData.entryActive&&
      n.userData.listening===seat&&n.userData.audienceGoal).map(n=>n.userData.audienceGoal);
    const {x,z}=seat.seat;
    const aim=seat.yaw;
    let choice=null,score=Infinity;
    for(const dist of [79,108,141]){
      for(const angle of [0,-.65,.65,-1.17,1.17,-1.65,1.65]){
        const dx=Math.sin(aim+angle),dz=Math.cos(aim+angle);
        const spot=citizenGridStart(grid,{x:x+dist*dx,z:z+dist*dz});
        if(!spot||spot===data.missedSpot||taken.some(a=>Math.hypot(a.x-spot.x,a.z-spot.z)<49))continue;
        const d=Math.hypot(spot.x-x,spot.z-z);
        if(d<58||d>161||!citizenSegmentClear(spot,{x:x+(spot.x-x)*48/d,z:z+(spot.z-z)*48/d}))continue;
        const cost=Math.hypot(spot.x-citizen.position.x,spot.z-citizen.position.z)+Math.abs(89-d)+42*Math.abs(angle);
        if(cost<score){score=cost;choice=spot;}
      }
    }
    if(!choice)return false;
    const route=citizenPath(grid,citizen,start,choice);
    if(!route.length)return false;
    data.path=route;data.pathIndex=0;data.audienceGoal=choice;
  }
  if(!data.audienceGoal)return false;
  let moving=false;
  const p=citizen.position;
  let next=data.path[data.pathIndex];
  while(next&&Math.hypot(next.x-p.x,next.z-p.z)<2)next=data.path[++data.pathIndex];
  if(next){
    const dx=next.x-p.x,dz=next.z-p.z;
    moving=tryMoveCityCitizen(citizen,Math.atan2(dx,dz),Math.min(Math.hypot(dx,dz),dt*data.walkSpeed));
    data.audienceBlocked=moving?0:data.audienceBlocked+dt;
    if(data.audienceBlocked>1.3){
      // Listen here when the approach is crowded but the performer is in view.
      const dx=seat.seat.x-p.x,dz=seat.seat.z-p.z,d=Math.hypot(dx,dz);
      if(d>=48&&d<147&&citizenSegmentClear(p,{x:p.x+dx*(1-48/d),z:p.z+dz*(1-48/d)})){
        data.audienceGoal={x:p.x,z:p.z};data.pathIndex=data.path.length;
      }else{
        data.missedSpot=data.audienceGoal;
        data.retryAudience=++data.audienceTries<=2;
        data.audienceGoal=null;planCityCitizenRoute(citizen,false);return false;
      }
    }
  }else{
    const facing=Math.atan2(seat.seat.x-p.x,seat.seat.z-p.z)-citizen.rotation.y;
    citizen.rotation.y+=Math.atan2(Math.sin(facing),Math.cos(facing))*Math.min(1,dt*7);
  }
  p.y=te(p.x,p.z);
  animateCityCitizen(citizen,moving,false,dt,true);
  return true;
}
// Keep the greeting separate from alerts and interaction prompts. Only a
// nearby, unobstructed pedestrian may stop, and emergencies take precedence.
function welcomeDavid(citizen,distance,dt,unsafe){
  const d=citizen.userData,p=mt.player.position,q=citizen.position;
  d.helloWait=Math.max(0,(d.helloWait||0)-dt);
  if(!(ut.respect>80)||unsafe||mt.seat||(mt.southGateGuard?.userData.alerted||mt.eastGateGuard?.userData.alerted)||
    Math.abs(p.y-pt-q.y)>31||distance>182){
    d.hello=0;return false;
  }
  if(!d.hello){
    if(distance>129||distance<32||d.helloWait||mt.helloWait||mt.greeter)return false;
    if(!citizenSegmentClear(q,p))return false;
    d.hello=1.85;d.helloWait=38;mt.helloWait=6;
    d.progressCheckFor=2.8;
  }
  d.hello=Math.max(0,d.hello-dt);
  if(!d.hello)return false;
  mt.greeter=citizen;
  const turn=Math.atan2(p.x-q.x,p.z-q.z)-citizen.rotation.y;
  citizen.rotation.y+=Math.atan2(Math.sin(turn),Math.cos(turn))*Math.min(1,dt*8);
  animateCityCitizen(citizen,false,false,dt,true);
  return true;
}
function updateCityCitizens(delta) {
  const playerInside = !!mt.player &&
    playerInCity(-55);
  const playerNearCity = !!mt.player &&
    playerInCity(320);
  if ((playerNearCity || (mt.player && Math.abs(mt.player.position.z+33270)<1500&&Math.abs(mt.player.position.x-7850)<1650) || IS_MOBILE_DEVICE&&mt.player&&playerInCity(725)) && mt.cityCitizens.length < 4 && !mt.cityCitizensLoading)
    ensureCityCitizens();
  if (playerInside && !citizensPlayerWasInsideJerusalem) {
    removeDuplicateDavidCharacters();
    resetCityCitizensForEntry();
  }
  citizensPlayerWasInsideJerusalem = playerInside;
  if (cityCitizenSchedulePhase && playerNearCity) updateCityCitizenSchedule();
  if (!playerNearCity) {
    mt.greeter=null;
    mt.cityCitizens.forEach((citizen) => {
      citizen.visible = false;citizen.userData.hello=0;
    });
    performanceState.cityCitizenAccumulator = 0;
    return;
  }
  const activeBandits = getActiveCityBandits();
  const banditActive = activeBandits.length > 0;
  if (banditActive && !cityBanditEmergencyActive)
    beginCityBanditEmergency();
  else if (!banditActive && cityBanditEmergencyActive)
    endCityBanditEmergency();
  // Advance active residents at up to 24 Hz on mobile, 30 Hz on desktop.
  performanceState.cityCitizenAccumulator += delta;
  const citizenInterval = playerInside
    ? IS_MOBILE_DEVICE
      ? 1 / 24
      : 1 / 30
    : 1 / 10;
  if (performanceState.cityCitizenAccumulator < citizenInterval) return;
  mt.greeter=null;
  const stepDelta = Math.min(0.13, performanceState.cityCitizenAccumulator);
  mt.helloWait=Math.max(0,(mt.helloWait||0)-stepDelta);
  performanceState.cityCitizenAccumulator = 0;
  for (const citizen of mt.cityCitizens) {
    if (!citizen.parent || !citizen.userData.entryActive) {
      citizen.visible = false;
      continue;
    }
    const playerDistance = mt.player
      ? Math.hypot(
        mt.player.position.x - citizen.position.x,
        mt.player.position.z - citizen.position.z,
      )
      : Infinity;
    const visible = playerInside || playerDistance < 1100;
    citizen.visible = visible;
    citizen.userData.repathFor -= stepDelta;
    citizen.userData.dangerRepathFor = Math.max(
      0,
      (citizen.userData.dangerRepathFor || 0) - stepDelta,
    );
    citizen.userData.attackedFleeFor = Math.max(
      0,
      (citizen.userData.attackedFleeFor || 0) - stepDelta,
    );
    const data=citizen.userData;
    const danger=citizenThreatDistance(citizen.position.x,citizen.position.z,activeBandits);
    // Separate trigger and release radii prevent rapid toggling at the boundary.
    const threatened=danger<(data.fleeing?820:600);
    const fleeing=threatened || data.attackedFleeFor>0;
    if(welcomeDavid(citizen,playerDistance,stepDelta,!playerInside||banditActive||fleeing||data.fleeing))continue;
    if(!fleeing&&!data.fleeing&&mt.seat&&mt.player.userData.musicTime>0&&playerDistance<(data.listening?580:480)){
      if(listenAtBench(citizen,stepDelta))continue;
    }else if(data.listening){
      data.listening=null;data.audienceGoal=null;
      if(!fleeing)planCityCitizenRoute(citizen,false);
    }
    if(data.fleeing!==fleeing) {
      data.fleeing=fleeing;
      data.startleFor=fleeing ? .38:0;
      data.blockedPoint=null;
      data.blockedWaypointFor=0;
      data.dangerRepathFor=.8;
      planCityCitizenRoute(citizen,fleeing);
    } else if(!data.path.length && data.repathFor<=0) {
      planCityCitizenRoute(citizen,fleeing);
    }
    if(threatened && data.dangerRepathFor<=0) {
      const next=data.path[data.pathIndex];
      if(!next || citizenThreatDistance(next.x,next.z,activeBandits)<danger-18)
        planCityCitizenRoute(citizen,true);
      data.dangerRepathFor=.8;
    }
    data.startleFor=Math.max(0,(data.startleFor||0)-stepDelta);
    let waypoint=data.path[data.pathIndex];
    let moving=false;
    for (let advance = 0; waypoint && advance < 3; advance++) {
      const distance = Math.hypot(
        waypoint.x - citizen.position.x,
        waypoint.z - citizen.position.z,
      );
      if (distance >= 0.01) break;
      citizen.userData.pathIndex++;
      if (citizen.userData.pathIndex >= citizen.userData.path.length) {
        const recent = citizen.userData.recentDistricts;
        recent.push(waypoint.district);
        if (recent.length > 12) recent.shift();
        planCityCitizenRoute(citizen, fleeing);
      }
      waypoint = citizen.userData.path[citizen.userData.pathIndex];
    }
    if (waypoint && !moving) {
      const dx = waypoint.x - citizen.position.x;
      const dz = waypoint.z - citizen.position.z;
      const distance = Math.hypot(dx, dz);
      if (distance >= 0.01) {
        const angle = Math.atan2(dx, dz);
        const speed = fleeing
          ? citizen.userData.fleeSpeed
          : citizen.userData.walkSpeed;
        const step = Math.min(distance, speed * stepDelta);
        if (tryMoveCityCitizen(citizen, angle, step)) {
          moving = true;
          citizen.userData.blockedWaypointFor = 0;
        } else {
          citizen.userData.blockedWaypointFor += stepDelta;
          if (citizen.userData.blockedWaypointFor > (fleeing ? 0.34 : 0.58)) {
            rememberCitizenBlockedPath(citizen);
            citizen.userData.blockedWaypointFor = 0;
            planCityCitizenRoute(citizen, fleeing);
          }
        }
      }
    }
    citizen.userData.progressCheckFor -= stepDelta;
    if (citizen.userData.progressCheckFor <= 0) {
      const progress = Math.hypot(
        citizen.position.x - citizen.userData.progressPosition.x,
        citizen.position.z - citizen.userData.progressPosition.z,
      );
      if (progress < 4 && citizen.userData.path.length) {
        citizen.userData.stuckFor++;
        if (citizen.userData.stuckFor >= 2) {
          // Remember the failed exit/edge. Replanning without this memory chose
          // the identical shortest path and created an endless two-point loop.
          rememberCitizenBlockedPath(citizen);
          planCityCitizenRoute(citizen, fleeing);
          citizen.userData.stuckFor = 0;
        }
      } else {
        citizen.userData.stuckFor = 0;
      }
      citizen.userData.progressPosition.copy(citizen.position);
      citizen.userData.progressCheckFor = 1.5;
    }
    citizen.position.y = te(citizen.position.x, citizen.position.z);
    animateCityCitizen(citizen, moving, fleeing, stepDelta, visible);
  }
}
function hitCityCitizen(citizen) {
  if (!citizen?.parent || !citizen.userData.entryActive || !citizen.visible)
    return false;
  const p=mt.player.position,wall=aboveCityWall(p);
  const primary=p.z>=1480?mt.southGateGuard:mt.eastGateGuard;
  const other=primary===mt.southGateGuard?mt.eastGateGuard:mt.southGateGuard;
  const guard=primary?.parent && watchZone(primary.userData,p,wall)?primary:other;
  hitSouthGateGuard(guard,false);
  citizen.userData.fleeing = true;
  citizen.userData.attackedFleeFor = 6;
  citizen.userData.path = [];
  citizen.userData.repathFor = 0;
  eo("성 안의 사람을 공격해 경비병이 추격합니다.");
  return true;
}
function Te() {
  bag=readBag();forkOwned=forkPurchased=false;mt.wardrobe=closet();stopIdle();
  nightWatch.perfect=false;
  nightWatch.warned=false;
  nightWatch.nextBleat=0;
  mt.greeter=null;mt.helloWait=0;resetPassage();mt.tunnel=null;mt.lastJar=-1;document.body.classList.remove("underground","shaftFight","onRope");
  if(mt.buck)finishBuck(mt.player);
  if(mt.seat)leaveBench();
  mt.dog?.reset();mt.miniView?.end();mt.checkCampIn=0;
  resetVoyage(true);endSwim();mt.freshBank=null;endFloat();mt.saltWarning=false;mt.sipTime=null;mt.boarded=false;mt.northernPen=null;
  mt.tirza=null;warClock=warSchedule();warStamp=null;resetLongAbsence();mt.outposts?.restore();mt.sky?.reset();mt.airHold=null;
  stableCamel(false);mt.camelOwned=false;
  mount=rest=null;
  if(mt.wellGroup){worldAtlas.keepTitle();mt.wellSeed=Math.floor(Math.random()*4294967296);mt.pin=null;}
  specialSlingAttack.active && finishSpecialSlingAttack();
  mt.duel?.cancel();fieldMusic.stop();mt.impacts?.reset();
  for(const enemy of mt.enemies){Ge(enemy);releaseAnimal(enemy)}
  [mt.player, mt.sheepShop, mt.southGateGuard, mt.eastGateGuard, ...(mt.kohanim || []), ...mt.cityCitizens, ...mt.sheep, ...mt.rocks, ...mt.enemies, ...mt.projectiles]
    .filter(Boolean)
    .forEach((t) => i.remove(t)),
    (mt.sheep = []),
    (mt.sheepShop = null),
    (mt.rocks = []),
    (mt.enemies = []),
    (mt.projectiles = []),
    (mt.raceStats=null),(mt.lakeRaceStats=null),
    (mt.southGateGuard = mt.eastGateGuard = null),
    (mt.kohen = null),
    (mt.kohanim = []),
    (mt.cityCitizens = []),
    (cityCitizenSchedulePhase = null),
    (kohenPatrolGraph = null),
    (mt.cityCitizensLoading = false),
    (performanceState.cityCitizenAccumulator = 0),
    ae(),
    (at = {
      active: !1,
      shotsLeft: 0,
      hit: !1,
      target: null,
      previousCameraMode: 0,
    }),
    (et = 0),
    (ot = 0),
    (nt = !1),
    (st = []),
    (citySheepWaitingForPickup = !1),
    (playerWasInsideJerusalem = !1),
    (citizensPlayerWasInsideJerusalem = !1),
    (cityBanditEmergencyActive = !1),
    (nightWatch.active = !1),
    nightWatch.camp.set(0, 0, 0),
    (nightWatch.startedAt = 0),
    (nightWatch.lastPhase = ""),
    (nightWatch.sheepLocked = !1),
    (routeChoice.id = ""),
    (routeChoice.name = ""),
    (routeChoice.spawnMultiplier = 1),
    (routeChoice.rewardRespect = 0),
    Object.assign(ut, {
      hp: 100,
      stones: 15,
      quality: "좋은 돌",
      money: 0,
      respect: 0,
      invincible: !1,
      skill: 0,
      slingCharge: 0,clubCharge:0,
      missionDone: !1,
      cheatUsed: !1,
      thirst: 100,
      thirstFailed: !1,
      worldTime: 0.29,
    }),
    Z.set(-1150, 0, 1050),
    ($ = 1),
    ce(),
    (A = IS_MOBILE_DEVICE ? 3 : 0),
    IS_MOBILE_DEVICE && (I = -Math.PI / 4),
    (L = "sling"),
    (C = !1),
    Re(),
    ne(5200),
    (O = Oe(!0)),
    (j = 0),
    (H = !1),
    je("");
  const o = De(),
    n = (function () {
      for (let e = 0; e < 500; e++) {
        const e = Math.random() * Math.PI * 2,
          o = 2350 + 1050 * Math.random(),
          n = Math.sin(e) * o,
          s = Math.cos(e) * o;
        if (
          !(
            geo.reserved(n,s,155) || Kt(n, s, 220) ||
            zt(n, s, 260) ||
            he(n, s) > 0.48 ||
            jt(new t.Vector3(n, te(n, s) + 4, s), 34)
          )
        )
          return { x: n, z: s };
      }
      return _t(qt.x, qt.z);
    })();
  Jt(n.x, n.z), (o.rotation.y = Math.atan2(-o.position.x, -o.position.z));
  if (IS_MOBILE_DEVICE) {
    B = o.rotation.y;
    I = -Math.PI / 4;
    mobileInput.movementYaw = B;
    mobileInput.desiredWorldHeading = B;
  }
  for (let t = 0; t < (lessonMode==='about'?6:lessonMode?3:10); t++) {
    const e = Se(t),
      o = mt.player.position.x - 80 + (t % 4) * 55,
      n = mt.player.position.z - 130 + 62 * Math.floor(t / 4);
    const spot = _t(o, n, true);
    e.position.set(spot.x, te(spot.x, spot.z) + 1, spot.z);
  }
  chooseRiders();
  const s = ["거친 돌", "둥근 돌", "좋은 돌", "큰 돌"];
  let a = 0,
    r = 0;
  for (; a < 90 && r++ < 700; ) {
    const e = 5400 * Math.random() - 2700,
      o = 5400 * Math.random() - 2700;
    geo.reserved(e,o,20) || Kt(e, o, 40) ||
      he(e, o) > 0.48 ||
      jt(new t.Vector3(e, te(e, o) + 5, o), 14) ||
      (be(s[a % 4], e, o) && a++);
  }
  // At most two loose stones in the entire district, even after respawns.
  for(let j=0,placed=0,goal=Math.random()<.7?1:2;j<72 && placed<goal;j++){
    const x=Math.random()*1580-790,w=30-Math.random()*1480;
    if(!scarceStones(x,w)||geo.reserved(x,w,24)||he(x,w)>.38||jt(new t.Vector3(x,te(x,w)+4,w),28))continue;
    if(be(s[j%4],x,w))placed++;
  }
  [
    [-900, 470],
    [-860, 540],
    [-790, 455],
    [-720, 600],
    [-620, 420],
    [1750, -900],
    [1820, -1040],
  ].forEach((t, e) => be(s[e % 4], t[0], t[1])),
    watering.install(mt,i,z,mt.wellSeed,IS_MOBILE_DEVICE),collisionRevision++,
    createSheepShop(),
    createSouthGateGuard(),
    $e(),
    e("#thirstHud").classList.add("show"),
    (e("#thirstBar").style.width = ut.thirst + "%"),
    (e("#thirstValue").textContent = Math.round(ut.thirst));
}
function Le() {
  const w=innerWidth,h=innerHeight;
  if(!w||!h)return;
  r.aspect=w/h;r.updateProjectionMatrix();
  const ratio=performanceState.currentPixelRatio||targetPixelRatio();
  if(c.domElement.width!==Math.floor(w*ratio)||c.domElement.height!==Math.floor(h*ratio))
    c.setSize(w,h);
}
function Ce(t) {
  return [
    ...t.querySelectorAll('button:not([disabled]),input[type="range"],a[href]'),
  ].filter((t) => null !== t.offsetParent);
}
function ke(t, e = 0) {
  const o = Ce(t);
  if (!o.length) return;
  (rt = (e + o.length) % o.length),
    o.forEach((t) => t.classList.remove("menu-focus"));
  const n = o[rt];
  n.classList.add("menu-focus"), n.focus({ preventScroll: !0 });
}
function Be(t) {
  const o = e("#cameraModeNotice");
  o &&
    ((o.textContent = t),
    o.classList.add("show"),
    clearTimeout(Be.timer),
    (Be.timer = setTimeout(() => o.classList.remove("show"), 1500)));
}
function Ie() {
  if(mt.sky?.flying){mt.sky.look(false);for(const code in K)K[code]=false}
  if(lessonMode)return;
  mt.duel?.cancel();mobileInput.cancelAll?.();
  resetMobileMovement();
  mobileInput.running = false;
  const pauseSound = e("#pauseSoundEnabled");
  const pauseVolume = e("#pauseVolumeRange");
  const pauseVolumeValue = e("#pauseVolumeValue");
  if (pauseSound) pauseSound.checked = y;
  if (pauseVolume) pauseVolume.value = String(Math.round(v * 100));
  if (pauseVolumeValue) pauseVolumeValue.textContent = String(Math.round(v * 100));
  (b = !0),
    pauseAllGameAudio(),
    e("#pause").classList.remove("hidden"),
    document.exitPointerLock?.(),
    setTimeout(() => ke(e("#pause"), 0), 0);
}
function Ee() {
  const t = e("#cheatConsole");
  t.classList.toggle("hidden"),
    t.classList.contains("hidden")
      ? ((b = !1), n || c.domElement.requestPointerLock?.())
      : ((b = !0), document.exitPointerLock?.(), e("#cheatInput").focus());
}
const wares = [
  {id:"water", name:"물주머니", price:5, effect:"양 떼 수분 +40"},
  {id:"care", name:"양 치료용품", price:15, effect:"가까운 양 한 마리 체력 +50"},
  {id:"food", name:"비상 식량", price:10, effect:"다비드 체력 +30"},
];
function salePrice(base){
  return ut.respect>90?base*9/10:base;
}
const stock=[...wares,{id:"fork",name:"Y자형 나무 돌팔매",price:30,effect:"기존 돌팔매 교체 · 예상 궤적 표시"}];
// One equipped sling. Purchasing the fork unlocks both directions permanently.
let forkOwned=false,forkPurchased=false;
const belt = ["sling","staff",...wares.map(item=>item.id)];
function readBag(source) {
  return Object.fromEntries(wares.map(({id})=>[id,
    Number.isSafeInteger(source?.[id]) ? Math.max(0,Math.min(999,source[id])) : 0]));
}
let bag = readBag(), marketOpen = false, selectedWare = 0;
function trade(item) {
  if(item.id==="fork" && forkPurchased){
    forkOwned=!forkOwned;selectBelt("sling");
    return forkOwned?"Y자형 나무 돌팔매로 교체했습니다.":"회전식 돌팔매로 교체했습니다.";
  }
  const cost=salePrice(item.price);
  if (ut.money < cost) return "셰켈이 부족합니다.";
  if (bag[item.id]>=999) return "가방이 가득 찼습니다.";
  ut.money -= cost;
  if(item.id==="fork"){
    forkPurchased=forkOwned=true;
    selectBelt("sling");
    return "Y자형 나무 돌팔매로 교체했습니다.";
  }
  bag[item.id]++;
  return "구매했습니다.";
}
function applySupply(id) {
  if (!bag[id]) return "보유한 수량이 없습니다.";
  if (id==="care") {
    let target, closest=220;
    for (const sheep of mt.sheep) {
      const distance = sheep.position.distanceTo(mt.player.position);
      if (distance<closest && sheep.userData.hp>0 && sheep.userData.hp<100) {
        target=sheep;
        closest=distance;
      }
    }
    if (!target) return "다친 양에게 더 가까이 가세요.";
    target.userData.hp = Math.min(100,target.userData.hp+50);
    target.userData.lowHpWarned = false;
  } else {
    const stat = id==="food" ? "hp" : "thirst";
    if (ut[stat]>=100) return "이미 가득 차 있습니다.";
    ut[stat]=Math.min(100,ut[stat]+(id==="food"?30:40));
    if (stat==="thirst") ut.lowThirstWarned=false;
  }
  bag[id]--;
  return "사용했습니다.";
}
const marketText = key => window.ShepherdI18n?.tr?.(key) || key;
function selectBelt(id) {
  if(id!=="staff")mt.duel?.cancel();
  L=id;
  G=P=false;
  T=0;
  e("#crosshair").style.display=e("#charge").style.display="none";
  Re();
}
function nearMarket() {
  const p=mt.player?.position;
  const m=mt.market,f=mt.marketForward;
  if(!p || !m || !f || Math.abs(p.y-m.y-pt)>35) return false;
  const dx=p.x-m.x,dz=p.z-m.z;
  const depth=dx*f.x+dz*f.z,side=dz*f.x-dx*f.z;
  return depth>=48 && depth<=95 && Math.abs(side)<=70;
}
function showMarket(index,message="") {
  selectedWare=(index+stock.length)%stock.length;
  e("#marketDiscount").hidden=!(ut.respect>90);
  e("#marketMoney").textContent=ut.money+" "+marketText("셰켈");
  e("#marketMessage").textContent=marketText(message);
  const switching=stock[selectedWare].id==="fork"&&forkPurchased;
  e("#confirmPurchase").textContent=marketText(switching?"무료 교체":"구매");
  e("#marketPanel").querySelector(".marketKeys").textContent=marketText(switching?"↑ ↓ 선택 · Enter 무료 교체 · Esc 닫기":"↑ ↓ 선택 · Enter 구매 · Esc 닫기");
  stock.forEach(({id,name,price,effect},j)=>{
    const row=e("#buy-"+id);
    if(id==="fork"){
      if(forkOwned)name="회전식 돌팔매";
      if(forkPurchased)effect="구매한 두 방식 간 무료 교체";
      row.querySelector("img").src="assets/ui/weapon-"+(forkOwned?"sling":"fork")+".svg";
    }
    row.setAttribute("aria-pressed",String(j===selectedWare));
    row.querySelector("strong").textContent=marketText(name)+(id==="fork"?"":" ×"+bag[id]);
    row.querySelector("small").textContent=marketText(effect);
    row.querySelector("b").textContent=id==="fork"&&forkPurchased?marketText("무료 교체"):salePrice(price)+" "+marketText("셰켈");
    if (j===selectedWare) row.focus({preventScroll:true});
  });
}
function openMarket() {
  if (!S||b||!nearMarket()||specialSlingAttack.active||at.active) return;
  mobileInput.cancelAll?.();
  marketOpen=b=true;
  resetMobileMovement();
  mobileInput.running=ct=N=false;
  for(const key of Object.keys(K)) K[key]=false;
  selectBelt(L);
  document.exitPointerLock?.();
  e("#marketPrompt").classList.add("hidden");
  e("#marketPanel").classList.remove("hidden");
  e("#marketPanel").scrollTop=0;
  showMarket(0);
}
function closeMarket() {
  if (!marketOpen) return;
  e("#marketPanel").classList.add("hidden");
  marketOpen=b=false;
  if (!IS_MOBILE_DEVICE) c.domElement.requestPointerLock?.()?.catch?.(()=>{});
}
function buySelected() {
  if (!marketOpen||!nearMarket()) return;
  const wasFork=forkOwned;
  showMarket(selectedWare,trade(stock[selectedWare]));
  Re();
  $e();
  if(wasFork!==forkOwned)oo(true);
}
function useSelected() {
  if (!S||b||specialSlingAttack.active||!wares.some(w=>w.id===L)) return;
  eo(applySupply(L));
  Re();
  $e();
}
function beltKey(event) {
  const key=event.code;
  if (marketOpen) {
    event.preventDefault();
    if (event.repeat) return true;
    if (key==="Escape"||key==="KeyF") closeMarket();
    else if (key==="ArrowUp") showMarket(selectedWare-1);
    else if (key==="ArrowDown") showMarket(selectedWare+1);
    else if (key==="Tab") {
      const buttons=[...e("#marketPanel").querySelectorAll("button")];
      buttons[(buttons.indexOf(document.activeElement)+(event.shiftKey?-1:1)+buttons.length)%buttons.length].focus();
    } else if (key==="Enter"||key==="Space") {
      const button=document.activeElement;
      if (button===e("#marketBack")) closeMarket();
      else if (button?.id?.startsWith("buy-") && button!==e("#buy-"+stock[selectedWare].id)) button.click();
      else buySelected();
    }
    return true;
  }
  if (key==="KeyJ") {
    if(S&&!b&&L==="staff"&&!event.altKey&&!event.metaKey&&!event.repeat&&fieldReady()&&threat()){
      event.preventDefault();K.KeyJ=true;return true;
    }
    if (S && !b && !event.repeat && !event.metaKey && !event.altKey &&
        !at.active && wares.some(item=>item.id===L)) {
      event.preventDefault();
      useSelected();
    }
    return true;
  }
  if (!S||b||specialSlingAttack.active||event.ctrlKey||event.metaKey||event.altKey||
      !["KeyR","KeyQ","KeyE","KeyF"].includes(key)) return false;
  event.preventDefault();
  if (!event.repeat) {
    if (key==="KeyF") interact();
    else if (key==="KeyR") ct=true;
    else {
      selectBelt(belt[(belt.indexOf(L)+belt.length+(key==="KeyQ"?-1:1))%belt.length]);
      const preview=e("#beltPreview");
      [...preview.children].forEach((node,index)=>node.classList.toggle("current",belt[index]===L));
      preview.classList.remove("hidden");
      clearTimeout(beltKey.timer);
      beltKey.timer=setTimeout(()=>preview.classList.add("hidden"),1400);
    }
  }
  return true;
}
function setupMarket() {
  e("#marketPrompt").onclick=openMarket;
  e("#sheepPrompt").onclick=interact;
  e("#marketBack").onclick=closeMarket;
  e("#confirmPurchase").onclick=buySelected;
  e("#buy-fork").onclick=()=>showMarket(stock.length-1);
  for(const [j,item] of wares.entries()) {
    e("#buy-"+item.id).onclick=()=>showMarket(j);
    e("#pack-"+item.id).onclick=()=>{
      if (!S||b||specialSlingAttack.active) return;
      selectBelt(item.id);
      useSelected();
    };
  }
  e("#mobileJump").onclick=()=>{if (S&&!b&&!mt.race?.stopped&&!specialSlingAttack.active) N=true;};
}
setupMarket();
function Re() {
  const mounted=!!mt.camel&&mt.camel===mount;
  const fists=!!mt.swim?.deep;
  const signature=[fists,fists&&window.ShepherdI18n?.getLanguage?.(),L,forkOwned,mounted,bag.water,bag.care,bag.food].join("/");
  if (signature===Re.last) return;
  Re.last=signature;
  showWeaponCharge();
  const item=wares.find(w=>w.id===L);
  const label=marketText(fists?"주먹":item?.name || (L==="sling"?(forkOwned?"Y자형 나무 돌팔매":"회전식 돌팔매"):mounted?"지팡이":"몽둥이"));
  e("#beltName").textContent=label+(!fists&&item?" ×"+bag[L]:"");
  for(const {id,name} of wares) {
    const pack=e("#pack-"+id);
    pack.querySelector("small").textContent=bag[id];
    pack.setAttribute("aria-label",marketText(name)+" ×"+bag[id]);
    pack.disabled=!bag[id];
  }
  e("#slingPreview").src=forkOwned?"assets/ui/weapon-fork.svg":"assets/ui/weapon-sling.svg";
  e("#meleePreview").src=mounted?"assets/ui/weapon-staff.svg":"assets/ui/weapon-rod.svg";
  const t = e("#weaponIcon");
  document.body.classList.toggle("underwaterMelee",fists);
  e("#weaponHud small").textContent=fists?"J":"Q · E";
  if (t) t.style.backgroundImage=!fists&&item?'url("./assets/ui/market-'+L+'-v25.svg")':"";
  t &&
    (t.classList.toggle("fork",forkOwned && L==="sling"),t.classList.toggle("sling", "sling" === L),
    t.classList.toggle("staff", "staff" === L),t.classList.toggle("mounted",mounted),
    t.setAttribute("aria-label",label));
  const mobileAttack = e("#mobileAttackBtn");
  const mobileWeaponButton = e("#mobileWeaponBtn");
  const mobileWeaponIcon = e("#mobileWeaponIcon");
  if (mobileAttack) {
    mobileAttack.classList.toggle("fork",forkOwned);
    mobileAttack.classList.add("sling");
    mobileAttack.classList.remove("staff");
    mobileAttack.setAttribute("aria-label",marketText(forkOwned?"Y자형 나무 돌팔매":"돌팔매 던지기"));
  }
  if (mobileWeaponIcon) {
    mobileWeaponIcon.classList.remove("sling");
    mobileWeaponIcon.classList.add("staff");
    mobileWeaponIcon.classList.toggle("mounted",mounted);
    mobileWeaponButton?.setAttribute("aria-label",marketText(fists?"주먹":mt.tunnel?"횃불 휘두르기":mounted?"지팡이 사용":"몽둥이 사용"));
  }
}
function triggerCombatFeedback(kind) {
  const now = performance.now();
  if (kind === "damage" && now - combatFeedback.lastDamagePulseAt < 420) return;
  const hurt=kind==="damage";
  const duration=hurt?315:178;
  if(!hurt&&now-combatFeedback.lastDamagePulseAt<195)return;
  combatFeedback.shakeUntil = now + duration;
  combatFeedback.shakeDuration = duration;
  combatFeedback.shakeStrength = (hurt?6.8:3.9)*(IS_MOBILE_DEVICE?.76:1);
  if (kind === "damage") {
    combatFeedback.lastDamagePulseAt = now;
    const overlay = e("#damageEdge");
    if (overlay) {
      overlay.animate([
        {opacity:.12,transform:"translate(0)"},
        {opacity:.95,transform:"translate(4px,-3px)",offset:.12},
        {opacity:.68,transform:"translate(-5px,3px)",offset:.31},
        {opacity:.47,transform:"translate(3px,1px)",offset:.51},
        {opacity:0,transform:"translate(0)"}
      ],{duration:360,easing:"ease-out"});
    }
  }
}
function Ve(t,reward,title="미션 성공!") {
  kt("mission"),
    Ut(440, 0.2, 0.085, "sine", 180),
    setTimeout(() => Ut(660, 0.22, 0.04, "sine", 210), 180);
  const o = e("#missionResult");
  (o.querySelector("strong").textContent = title),
    (o.querySelector("span").textContent = warText((t?"존중 +" + t + " 상승 · ":"")+"셰켈 +"+reward,(t?"Respect +"+t+" · ":"")+"Shekels +"+reward,(t?"כבוד ‎+"+t+" · ":"")+"שקלים ‎+"+reward)),
    o.classList.remove("show"),
    o.offsetWidth,
    o.classList.add("show"),
    clearTimeout(Ve.timer),
    (Ve.timer = setTimeout(() => o.classList.remove("show"), 4200));
}
function Ue(t) {
  if(mt.journey&&t?.userData.hp<=0){Ge(t);mt.journey.won(t);return}
  if (t && !(t.userData.hp > 0)) {
    if(t.userData.type==="bandit"){
      const f=fighter(t);
      if(f.paid)return;
      settleBandit(f);
      (mt.departures??=[]).push(t);
      j=300;O=Oe(false);H=false;je("");
      return;
    }
    t.visible = !1;
    const rewardAllowed = mt.sheep.length >= 5;
    if (rewardAllowed) ut.money = Math.min(1e7, ut.money + 15);
    const rewardText = rewardAllowed
      ? "+15 셰켈"
      : "남은 양이 5마리 미만이어서 셰켈 보상 없음";
    if ("wolf" === t.userData.type) {
      if (
        mt.enemies.some(
          (e) =>
            e !== t &&
            "wolf" === e.userData.type &&
            e.userData.packId === t.userData.packId &&
            e.userData.hp > 0,
        )
      ) {
        eo("늑대 한 마리를 물리쳤습니다. " + rewardText);
        return;
      }
      const gain=Math.min(100-ut.respect,10);ut.respect+=gain;
      eo("늑대 떼를 모두 물리쳤습니다."+(gain?" 존중 +"+gain:"")+" · " + rewardText);
    } else {
      const gain=Math.min(100-ut.respect,5);ut.respect+=gain;
      eo(t.userData.label + "을 물리쳤습니다."+(gain?" 존중 +"+gain:"")+" · " + rewardText);
    }
    j = 300;
    (function (t = !1) {
      (O = Oe(t)), (H = !1), je("");
    })(!1);
  }
}


const JERUSALEM_SHEEP_PICKUP = { x: -80, z: 3225, radius: 285 };
// Reuse open positions in the south pen for purchases and city visits.
// Respect the same 64-unit minimum spacing as the moving flock.
function findJerusalemSheepHoldSlot(index,purchase=false) {
  const cols=7,rows=8;
  for(let k=0;k<cols*rows;k++) {
    const slot=(index+k)%(cols*rows);
    const x=35-(slot%cols)*66,z=3200+Math.floor(slot/cols)*66;
    if(isSheepBlockedAt({x,z},30)) continue;
    if(mt.sheep.some((sheep,j)=>{
      if(j===index) return false;
      const p=purchase?sheep.position:sheep.userData.jerusalemHoldSlot;
      return p && (p.x-x)**2+(p.z-z)**2<64**2;
    })) continue;
    return {x,z};
  }
  return null;
}
function parkSheepAtJerusalemHold(sheep, index) {
  let slot = sheep.userData.jerusalemHoldSlot;
  if (!slot || isSheepBlockedAt(slot, 28)) {
    slot = findJerusalemSheepHoldSlot(index);
    if(!slot) return;
    sheep.userData.jerusalemHoldSlot = slot;
  }
  sheep.userData.safeHold = !0;
  sheep.userData.cityGateHold = !0;
  sheep.userData.target.set(slot.x, 0, slot.z);
  sheep.userData.cityPath = null;
  sheep.userData.cityPathIndex = 0;
  sheep.userData.cityPathGoal = null;
  sheep.userData.stuckTime = 0;
  sheep.userData.lostSince = 0;
  sheep.position.set(slot.x, te(slot.x, slot.z) + 1, slot.z);
  sheep.userData.lastPos.copy(sheep.position);
}
function releaseForCall() {
  if(mt.boarded)return;
  if (!citySheepWaitingForPickup || playerInCity(0) || nightWatch.active) return;
  citySheepWaitingForPickup=false;
  for(const sheep of mt.sheep){
    const d=sheep.userData;
    d.safeHold=d.cityGateHold=false;
    d.jerusalemHoldSlot=d.hop=null;
    d.replan=0;
  }
}
function updateJerusalemSheepHold() {
  if(mt.airHold)return;
  if(mt.boarded)return;
  const player = mt.player;
  if (!player) return;
  const insideJerusalem = playerInCity(-55);
  // The night camp lock takes priority over Jerusalem's usual gate hold.
  if (nightWatch.active) {
    playerWasInsideJerusalem = insideJerusalem;
    return;
  }
  if (insideJerusalem && !playerWasInsideJerusalem) {
    citySheepWaitingForPickup = !0;
    mt.sheep.forEach((sheep) => {
      sheep.userData.jerusalemHoldSlot = null;
    });
    eo("양들은 남문 밖 가축 상점 곁의 안전한 대기장에서 기다립니다.");
  }
  playerWasInsideJerusalem = insideJerusalem;

  const reachedPickup =
    citySheepWaitingForPickup &&
    !insideJerusalem &&
    Math.hypot(
      player.position.x - JERUSALEM_SHEEP_PICKUP.x,
      player.position.z - JERUSALEM_SHEEP_PICKUP.z,
    ) <= JERUSALEM_SHEEP_PICKUP.radius;
  if (reachedPickup) {
    citySheepWaitingForPickup = !1;
    mt.sheep.forEach((sheep) => {
      sheep.userData.safeHold = !1;
      sheep.userData.cityGateHold = !1;
      sheep.userData.jerusalemHoldSlot = null;
      sheep.userData.target.set(0, 0, 0);
      sheep.userData.recallUntil = performance.now() + 12000;
    });
    kt("sheep");
    eo("남문 밖 대기장에서 양 떼와 다시 합류했습니다.");
  }

  mt.sheep.forEach((sheep, index) => {
    if (citySheepWaitingForPickup) parkSheepAtJerusalemHold(sheep, index);
  });
}
function moveNightFlockToSouthGate() {
  citySheepWaitingForPickup = !0;
  mt.sheep.forEach((sheep, index) => {
    sheep.userData.nightCampPosition = null;
    sheep.userData.jerusalemHoldSlot = null;
    parkSheepAtJerusalemHold(sheep, index);
  });
}
function releaseNightFlockAtCamp() {
  // Dawn ends only the night-watch lock. The flock must remain at the camp
  // where the player guarded it; teleporting it to Jerusalem made every sheep
  // appear to vanish at once.
  citySheepWaitingForPickup = !1;
  mt.sheep.forEach((sheep) => {
    sheep.userData.nightCampPosition = null;
    sheep.userData.safeHold = !1;
    sheep.userData.cityGateHold = !1;
    sheep.userData.jerusalemHoldSlot = null;
    sheep.userData.target?.set?.(0, 0, 0);
    sheep.userData.recallUntil = performance.now() + 15000;
    sheep.userData.urgeUntil = 0;
    sheep.userData.lastPos?.copy?.(sheep.position);
  });
}
function damageSheep(sheep, attacker) {
  if (!sheep || !mt.sheep.includes(sheep) || sheep.userData.safeHold || nightWatch.active) return false;
  const type = attacker?.userData?.type || "fox";
  const damage = { fox: 8, wolf: 11, lion: 15 }[type] || 8;
  sheep.userData.hp = Math.max(0, (sheep.userData.hp ?? 100) - damage);
  kt("sheep");
  if (sheep.userData.hp <= 0) return removeSheepFromFlock(sheep, attacker);
  if (sheep.userData.hp <= 35 && !sheep.userData.lowHpWarned) {
    sheep.userData.lowHpWarned = true;
    eo("양 한 마리가 위험합니다. 맹수를 빨리 막으십시오.");
  }
  return false;
}
function createSheepShop() {
  if (mt.sheepShop) return mt.sheepShop;
  const shop = new t.Group();
  shop.position.copy(mt.penSite);
  shop.rotation.y=Math.PI; // The open side and sign face the wilderness (+Z).
  dressPen(shop,marketText("가축 상점"),IS_MOBILE_DEVICE);
  // Replace the temporary white marker with two small copies of the supplied
  // sheep graphic. Geometry and materials are shared with the flock model.
  loadSheepModel().then((template) => {
    if (!shop.parent) return;
    for (const [index, localX] of [-34, 34].entries()) {
      const sheepDisplay = cloneSkinnedModel(template);
      sheepDisplay.name = `SouthGateSheepShopDisplay${index + 1}`;
      sheepDisplay.rotation.y = -Math.PI / 2 + (index ? -0.24 : 0.24);
      sheepDisplay.updateMatrixWorld(true);
      let bounds = new t.Box3().setFromObject(sheepDisplay);
      const size = bounds.getSize(new t.Vector3());
      const displayHeight = town.sheepHeight(.74);
      const scale = displayHeight / Math.max(size.y, 0.001);
      sheepDisplay.scale.setScalar(scale);
      sheepDisplay.updateMatrixWorld(true);
      bounds = new t.Box3().setFromObject(sheepDisplay);
      const center = bounds.getCenter(new t.Vector3());
      sheepDisplay.position.set(
        localX - center.x,
        5 - bounds.min.y,
        14-center.z,
      );
      sheepDisplay.traverse((obj) => {
        if (!obj.isMesh) return;
        obj.castShadow = false;
        obj.receiveShadow = true;
        obj.frustumCulled = true;
      });
      shop.add(sheepDisplay);
    }
  }).catch(() => null);
  shop.userData = { sheepShop:true, price:100 };
  i.add(shop); mt.sheepShop=shop; return shop;
}
// The room has its own walkable coordinates. Keep David and the flock at
// the outer doorstep so saving, leaving and reloading agree on the return.
function loomNearby(){
  const p=mt.player;
  if(!p||mt.tunnel||mount||mt.seat||!p.userData.grounded||p.userData.climb||G||at.active)return false;
  const h=mt.loomHouse;if(!h)return false;
  const dx=p.position.x-h.doorX,dz=p.position.z-h.doorZ;
  return dx>0&&dx<56&&Math.abs(dz)<36&&Math.abs(p.position.y-pt-h.sill)<20;
}
function streetArrow(){
  const h=mt.loomHouse,p=mt.player?.position;
  if(!h||!p)return;
  const near=p.x>h.doorX-3&&Math.abs(p.x-h.doorX)<198&&Math.abs(p.z-h.doorZ)<190&&Math.abs(p.y-pt-h.sill)<80;
  if(!near){if(mt.shopMark)mt.shopMark.visible=false;return;}
  if(!mt.shopMark){
    mt.shopMark=doorArrow();i.add(mt.shopMark);
    mt.shopMark.rotation.y=h.doorDirection;
  }
  mt.shopMark.visible=true;
  mt.shopMark.position.set(h.doorX+12,h.sill+101+3*Math.sin(performance.now()*.0026),h.doorZ);
}
function resetLoom(){
  mt.fitting?.close();
  mt.insideLoom=null;
  if(mt.shopMark)mt.shopMark.visible=false;
  document.body.classList.remove("insideLoom","dressing");
}
function enterLoom(){
  // Start fetching on interaction. Build static geometry under the opaque
  // part of the fade and retain only one room across repeated visits.
  const seller=mt.loomRoom?.ready?null:loadCityBoy1Model().catch(()=>loadCityBoyModel()).catch(()=>loadCityGirl1Model()).catch(()=>null);
  crossPassage(()=>{
    const room=mt.loomRoom??=workshop(IS_MOBILE_DEVICE);
    seller?.then(template=>{if(template)room.place(template);});
    mt.insideLoom={yaw:B,pitch:I,stride:0};
    B=Math.PI;I=-.09;
    mt.loomRoom.camera.position.set(0,55,76);
    document.body.classList.add("insideLoom");
    if(mt.shopMark)mt.shopMark.visible=false;
    tunnelControls();
  });
}
function loomAction(){
  const p=mt.loomRoom.camera.position;
  if(Math.hypot(p.x-loomExit.x,p.z-loomExit.z)<31)return "exit";
  if(Math.hypot(p.x-counter.x,p.z-counter.z)<54)return "talk";
  return "";
}
function useLoom(){
  const action=loomAction();
  if(action==="exit"){
    crossPassage(()=>{
      B=mt.insideLoom.yaw;I=mt.insideLoom.pitch;
      resetLoom();tunnelControls();$e();
    });
  }else if(action==="talk"){
    if(!mt.player.userData.importedAvatar||!mt.loomRoom.ready)return;
    tunnelControls();
    if(!mt.fitting){
      mt.fitting=boutique({screen:e("#fittingCanvas"),mobile:IS_MOBILE_DEVICE,wallet:ut,
        price:salePrice,save:result=>{if(result==='bought')track('clothing_purchase');$e();oo(true);},sound:()=>y&&v>0?[m,M]:[],
        leave:()=>{
          document.body.classList.remove("dressing");
          tunnelControls();$e();
          if(!IS_MOBILE_DEVICE)c.domElement.requestPointerLock?.()?.catch?.(()=>{});
        }});
    }
    document.exitPointerLock?.();
    document.body.classList.add("dressing");
    e("#fittingCanvas").setAttribute("aria-label",loomText("title"));
    mt.fitting.scene.environment=i.environment;
    mt.fitting.scene.environmentIntensity=.065;
    mt.fitting.open(mt.player,mt.wardrobe??=closet(),i);
  }
}
function loomFrame(dt,now){
  const room=mt.loomRoom,cam=room.camera,p=cam.position;
  if(mt.fitting?.active){
    mt.fitting.frame(dt,innerWidth,innerHeight,now);return;
  }
  const f=(K.KeyW||K.ArrowUp?1:0)-(K.KeyS||K.ArrowDown?1:0)+mobileInput.forward;
  const side=(K.KeyD||K.ArrowRight?1:0)-(K.KeyA||K.ArrowLeft?1:0)+mobileInput.strafe;
  const speed=dt*75/Math.max(1,Math.hypot(f,side));
  const oldX=p.x,oldZ=p.z;
  walkRoom(p,(Math.sin(B)*f-Math.cos(B)*side)*speed,(Math.cos(B)*f+Math.sin(B)*side)*speed);
  const step=mt.insideLoom;
  step.stride+=Math.hypot(p.x-oldX,p.z-oldZ);
  if(step.stride>26){step.stride%=26;if(y&&v>0)footstep(m,M,"stone",false);}
  if(cam.aspect!==r.aspect){cam.aspect=r.aspect;cam.updateProjectionMatrix();}
  cam.rotation.set(t.MathUtils.clamp(I,-1.1,.98),B-Math.PI,0,"YXZ");
  room.scene.environment=i.environment;
  room.animate(now,ut.worldTime);
  room.arrow.visible=p.z>0&&Math.abs(p.x)<83;
  const action=loomAction(),prompt=e("#sheepPrompt");
  prompt.classList.toggle("hidden",!action||!!mt.crossing);
  if(action)hudValue("#sheepPrompt span",loomText(action==="talk"&&(!mt.player.userData.importedAvatar||!room.ready)?"wait":action));
}

function clearShaftKeys(){
  if(mt.tunnel)for(const key of ["KeyW","KeyS","KeyA","KeyD","ShiftLeft","ShiftRight","Space"])K[key]=false;
}
window.addEventListener("blur",clearShaftKeys);
function tunnelDoor(){
  const hero=mt.player;
  if(!hero?.userData.grounded||hero.userData.climb||mount||mt.buck||mt.seat||G||at.active||specialSlingAttack.active)return -1;
  const {x,y,z}=hero.position;
  if(Math.abs(y-te(x,z)-pt)>15)return -1;
  if(Math.hypot(x-ft.x+73,z-ft.z)<80)return 0;
  if(Math.hypot(x-town.cityMouth.x,z-town.cityMouth.z)<68)return 1;
  return -1;
}
function tunnelControls(){
  mobileInput.cancelAll?.();
  for(const code of Object.keys(K))K[code]=false;
  N=ct=G=P=false;T=0;stopIdle();
  for(const id of ["#charge","#crosshair"])e(id).style.display="none";
  e("#beltPreview").classList.add("hidden");
  e("#sheepPrompt").classList.add("hidden");
  e("#marketPrompt").classList.add("hidden");
  document.body.classList.remove("shaftFight");
  document.body.classList.toggle("underground",!!mt.tunnel);
  e("#mobileWeaponBtn").setAttribute("aria-label",marketText(mt.tunnel?"횃불 휘두르기":"몽둥이 사용"));
  document.body.classList.toggle("onRope",mt.tunnel?.rope!=null);
  mt.duelActive=false;
  clearTimeout(to);e("#notice").innerText="";
  performanceState.nextMinimapAt=0;
  mt.mapNext=0;
}
function resetPassage(){
  resetLoom();
  mt.crossing=null;
  resetFade(mt.tunnelWorld?.enemy);
  e("#passageFade").style.opacity="0";
  for(const body of mt.departures||[]){resetFade(body);i.remove(body);}
  mt.departures=[];mt.banditNav=mt.guardNav=null;
}
function crossPassage(swap){
  if(mt.crossing)return;
  tunnelControls();
  mt.player.userData.strike=null;mt.player.userData.staffSwing=0;
  mt.crossing={elapsed:0,swap};
}
function passageFade(dt){
  const state=mt.crossing;
  state.elapsed+=dt;
  const a=state.elapsed;
  e("#passageFade").style.opacity=String(a<.22?t.MathUtils.smoothstep(a,0,.22):1-t.MathUtils.smoothstep(a,.36,.71));
  if(a>=.28&&state.swap){
    const swap=state.swap;state.swap=null;swap();
  }
  if(a>=.71)mt.crossing=null;
  return a<.28;
}
function enterTunnel(source,saved=null){
  mt.tunnelWorld??=passage.create(IS_MOBILE_DEVICE,null,mt.dirtNormal);
  mt.tunnel=passage.begin(source,saved,Math.random,mt.lastJar);
  mt.lastJar=mt.tunnel.jar;
  if(mt.tunnel.foe&&!mt.tunnel.foe.kind)applyBanditModel(mt.tunnelWorld.enemy);
  // The surface clock pauses here, including when restoring a night save.
  const sun=Math.sin(Math.PI*t.MathUtils.clamp(((ut.worldTime??.29)-.03)/.76,0,1));
  mt.tunnelWorld.daylight=Math.min(1,sun/.34);
  mt.tunnelWorld.scene.environment=i.environment;
  mt.tunnelWorld.scene.environmentIntensity=.012+.018*mt.tunnelWorld.daylight;
  tunnelControls();
  if(!saved){B=source?0:Math.PI;I=-.08;}
  mt.player.userData.gearPose?.({dt:0,disabled:true,ctx:m,idle:0,swing:0,phase:0});
  for(const sound of [Lt.wind,Lt.birds,Lt.night,...Lt.sheep])sound.pause();
  currentSheepBleatAudio?.pause();
  mt.drip=null;
  mt.caveStride=0;
  if(!saved)track("gihon_enter");
  if(!saved)eo("찌노르 · 예루샬라임의 비밀 통로");
}
function useTunnel(){
  const p=mt.tunnel;
  const result=passage.use(p);
  if(result==="rope"){
    tunnelControls();I=p.rope===0 ? .87:-.87;
    B=Math.PI;
  }else if(result==="found"){
    mt.mapNext=0;
    const gain=Math.min(p.amount,1e7-ut.money);
    ut.money+=gain;
    if(gain){
      eo("+"+gain+" 셰켈");
      Ut(784,.26,.07,"sine",400);
    }else{
      eo(p.amount?"셰켈을 더 소지할 수 없습니다.":"토기가 비어 있습니다.");
      Ut(178,.16,.042,"triangle",-60);
    }
  }else if(result===0||result===1){
    crossPassage(()=>{
      resetFade(mt.tunnelWorld.enemy);
      mt.tunnel=null;tunnelControls();
      const x=result?town.cityMouth.x-20:ft.x,z=result?town.cityMouth.z:ft.z-12;
      const hero=mt.player;
      hero.position.set(x,te(x,z)+pt,z);
      hero.userData.lastSafePosition?.copy(hero.position);
      Object.assign(hero.userData,{grounded:true,departure:null,climb:null,takeoff:null,verticalVelocity:0,
        clearFooting:hero.position.clone(),cameraFloor:null});
      hero.rotation.y=B=result? -Math.PI/2:Math.PI;I=-.16;
      r.position.copy(hero.position);
      r.position.y+=22;
      updateJerusalemSheepHold();
      if(!result&&citySheepWaitingForPickup)eo("양들은 남문 밖 가축 상점 곁의 안전한 대기장에서 기다립니다.");
      else if(result===p.source||!result)eo(result?"성 안쪽 출구":"기혼 샘 입구");
      Bt();
    });
  }
}
function tunnelStrike(){
  if(S&&!b&&!mt.crossing&&mt.tunnel&&passage.strike(mt.tunnel))Ut(152,.18,.045,"triangle",-90);
}
function shaftWarning(){
  const species=mt.tunnel.foe?.kind;
  eo(passage.warning(mt.tunnel,B));
  if(!y||!m||!M||m.state!=="running"||!m.createBuffer)return;
  // Two gravel scuffs, then a softer echo. Generated only on an encounter.
  const sound=m.createBuffer(1,Math.floor(m.sampleRate*.38),m.sampleRate);
  const a=sound.getChannelData(0);
  let last=0;
  for(let i=0;i<a.length;i++){
    const u=i/a.length;
    const noise=Math.random()*2-1;
    if(species==="snake"){a[i]=noise*.25*Math.sin(u*Math.PI);continue;}
    if(species==="scorpion"){a[i]=noise*.47*Math.exp(-8*(u*4%1))*(1-u);continue;}
    last=.88*last+.12*noise;
    a[i]=last*Math.min(1,u*36)*Math.exp(-u*5)*(.87+.21*Math.cos(i*.008));
  }
  for(const delay of [0,.48,.76]){
    const source=m.createBufferSource(),gain=m.createGain();
    source.buffer=sound;source.playbackRate.value=.79+delay*.43;
    gain.gain.value=delay>.6?.18:.57;
    source.connect(gain).connect(M);source.start(m.currentTime+delay);
  }
}
function shaftDuel(p,delta){
  const event=passage.combat(p,delta,B);
  if(event==="warning"){shaftWarning();mt.mapNext=0;}
  if(event==="wind")Ut(84,.26,.034,"triangle",81);
  if(event==="miss")Ut(136,.17,.043,"triangle",-85);
  if(event==="hit"){Ut(134,.16,.14,"triangle",-96);triggerCombatFeedback("hit");}
  if(event==="damage"&&!ut.invincible){
    const damage=p.foe.kind==="snake"?10:p.foe.kind==="scorpion"?7:14;
    ut.hp=Math.max(0,ut.hp-damage);
    triggerCombatFeedback("damage");Ut(95,.22,.18,"triangle",-50);
    if(!ut.hp){
      b=true;mobileInput.cancelAll?.();
      trackDefeat("cave");
      e("#gameOver").classList.remove("mission-fail");
      hudValue("#gameOverTitle","쓰러졌습니다");
      hudValue("#gameOverText","마지막 저장 지점에서 다시 시작하시겠습니까?");
      e("#gameOver").classList.remove("hidden");
      document.exitPointerLock?.();
      setTimeout(()=>ke(e("#gameOver"),0),0);
    }
  }
  if(event==="hit"&&!p.foe?.kind&&p.foe?.hp===0)settleBandit(p.foe);
  const fighting=passage.active(p)&&ut.hp>0;
  if(mt.duelActive!==fighting){
    document.body.classList.toggle("shaftFight",fighting);
    mt.duelActive=fighting;mt.mapNext=0;
    if(fighting){clearTimeout(to);e("#notice").innerText="";}
  }
  if(fighting){
    hudValue("#shaftEnemyName",passage.enemyName(p.foe));
    const hp=Math.ceil(ut.hp),foe=Math.ceil(100*p.foe.hp/passage.maxLife(p.foe));
    const panel=e("#shaftVitals"),key=hp+"/"+foe;
    if(panel.dataset.hp!==key){
      panel.dataset.hp=key;
      e("#shaftLife").style.width=hp+"%";
      e("#shaftEnemy").style.width=foe+"%";
    }
  }
}
function tunnelFrame(delta,now){
  const state=mt.tunnel;
  const forward=(K.KeyW?1:0)-(K.KeyS?1:0)+mobileInput.forward;
  const right=(K.KeyD?1:0)-(K.KeyA?1:0)+mobileInput.strafe;
  const fast=K.Space||mobileInput.running;
  const x=state.x,z=state.z;
  const end=passage.advance(state,delta,forward,right,B,fast);
  const moved=Math.hypot(state.x-x,state.z-z);
  if(end||state.rope!==null||moved<.001)mt.caveStride=0;
  else if((mt.caveStride+=moved/(fast?32:29))>=1){
    mt.caveStride%=1;
    if(y&&v>0)footstep(m,M,mt.tunnelWorld.inWater(state)?"rill":"shaft",fast);
  }
  if(end){B=end==="top"?Math.PI:0;I=-.09;tunnelControls();}
  shaftDuel(state,delta);
  if(b)return;
  mt.tunnelWorld.pose(state,B,I,r.aspect,now/1000,mt.tunnelWorld.daylight,mt.player.userData.currentAttire());
  if(now>=mt.mapNext){
    mt.mapNext=now+95;
    passage.drawMap(s,state,B,now/1000);
    const label=passage.action(state);
    const prompt=e("#sheepPrompt");
    e("#rideWarning").hidden=true;
    prompt.classList.toggle("hidden",!label);
    if(label)hudValue("#sheepPrompt span",label);
    const climb=state.rope!==null;
    document.body.classList.toggle("onRope",climb);
    hudValue("#shaftTitle",marketText(passage.section(state))+(climb?" · "+(state.rope/40).toFixed(1)+" / 13 m":""));
    hudValue("#shaftHelp",climb?(IS_MOBILE_DEVICE?"조이스틱 위로 오르기 · 아래로 내려가기":"W 오르기 · S 내려가기"):
      (IS_MOBILE_DEVICE?"달리기 길게 누르기 · 횃불 버튼으로 공격":"Space 달리기 · 좌클릭 횃불 휘두르기"));
  }
  if(mt.drip==null)mt.drip=now+3500+Math.random()*4700;
  if(now>=mt.drip){
    mt.drip=now+6000+Math.random()*8500;
    if(y&&v>0&&!mt.duelActive&&state.foe?.mode!=="warning")drip(m,M);
  }
  if(now>=performanceState.nextAutoSaveAt){
    performanceState.nextAutoSaveAt=now+45000;oo(true);
  }
}
function chooseRiders(){
  // Stable per animal, including after a sale, loss or load. Only fill vacancies.
  const eligible=mt.sheep.filter(s=>!s.userData.rideable);
  const count=Math.max(1,Math.floor(mt.sheep.length/5));
  for(let j=mt.sheep.length-eligible.length;j<count&&eligible.length;j++){
    const [sheep]=eligible.splice(Math.floor(Math.random()*eligible.length),1);
    sheep.userData.rideable=true;
  }
}
function nearbyMount(){
  const hero=mt.player;
  if(!hero?.userData.grounded || hero.userData.climb || rest || nightWatch.active ||
    citySheepWaitingForPickup || playerInCity(0))return null;
  const p=hero.position;
  let best=null,range=66;
  for(const sheep of mt.sheep){
    const q=sheep.position,d=Math.hypot(q.x-p.x,q.z-p.z);
    if(!sheep.userData.rideable || sheep.userData.rideRest>0 || d>=range || sheep.userData.safeHold || sheep.userData.hp<=0 ||
       Math.abs(q.y-p.y+pt)>20 || !mt.guide?.clear(p,q,18))continue;
    best=sheep;range=d;
  }
  return best;
}
// The mount stops before the toss. Keep the normal ground controller and
// store only the two verified footings, never a mid-air save position.
function buckSound(land){
  if(!y||!m||!M||v<=0)return;
  const now=m.currentTime;
  function note(t,len,a,b,vol,type="sine"){
    const osc=m.createOscillator(),g=m.createGain();
    osc.type=type;osc.frequency.setValueAtTime(a,now+t);
    osc.frequency.exponentialRampToValueAtTime(b,now+t+len);
    g.gain.setValueAtTime(.0001,now+t);
    g.gain.linearRampToValueAtTime(vol,now+t+.012);
    g.gain.exponentialRampToValueAtTime(.0001,now+t+len);
    osc.connect(g).connect(M);osc.start(now+t);osc.stop(now+t+len+.01);
  }
  if(land){
    note(0,.17,162,44,.36,"triangle");note(.035,.095,88,39,.24);
    for(const k of [1,2.01]){
      const osc=m.createOscillator(),g=m.createGain();
      for(let j=0;j<=56;j++){
        const t=j/64;
        osc.frequency.linearRampToValueAtTime(k*(435+Math.sin(38*t-1.5)*265*Math.exp(-4.5*t)+95*t),now+.08+t);
      }
      g.gain.setValueAtTime(.0001,now);g.gain.setValueAtTime(.0001,now+.08);
      g.gain.linearRampToValueAtTime(.24/k,now+.10);
      g.gain.exponentialRampToValueAtTime(.0001,now+.92);
      osc.connect(g).connect(M);osc.start(now+.08);osc.stop(now+.96);
    }
    return;
  }
  // A short voiced exclamation, formed by a pitched glottal source and
  // changing vowel resonances. No network, speech permission or TTS queue.
  const src=m.createOscillator();src.type="sawtooth";
  for(const [t,hz] of [[0,170],[.13,311],[.22,338],[.31,279],[.37,246],[.53,148]])
    src.frequency.linearRampToValueAtTime(hz,now+t);
  for(const [row,strength] of [[[610,360,315],.45],[[1100,2290,835],.3],[[2580,3030,2440],.18]]){
    const filter=m.createBiquadFilter(),g=m.createGain();
    filter.type="bandpass";filter.Q.value=4.5;
    for(const [t,i] of [[0,0],[.12,0],[.17,1],[.29,1],[.355,2],[.54,2]])
      filter.frequency.linearRampToValueAtTime(row[i],now+t);
    for(const [t,k] of [[0,0],[.032,1],[.13,.89],[.20,1],[.285,0],[.34,0],[.38,.94],[.53,0]])
      g.gain.linearRampToValueAtTime(k*strength,now+t);
    src.connect(filter).connect(g).connect(M);
  }
  note(.31,.061,2900,960,.085,"triangle");
  src.start(now);src.stop(now+.54);
}
function tumbleFrame(hero,dt){
  const a=mt.buck;if(!a)return;
  const h=hero.userData.bodyRoot,b=a.animal;
  const smooth=t.MathUtils.smoothstep;
  a.time+=dt;
  const u=a.time-.34;
  if(!h||b.userData.hp<=0||!mt.sheep.includes(b)){if(mount===b)leaveMount(true);finishBuck(hero);return;}
  if(u>=0&&!a.thrown){
    a.thrown=true;
    dismount(true);
    a.end=hero.position.clone();
    a.side=Math.sign((a.end.x-a.start.x)*Math.cos(a.yaw)-(a.end.z-a.start.z)*Math.sin(a.yaw))||1;
    eo("어이쿠!");buckSound(false);
  }
  const side=a.side||1;
  const brace=smooth(a.time,0,.2),flick=smooth(a.time,.2,.38),relax=smooth(a.time,.38,.7);
  const kick=(brace-2.6*flick+1.6*relax);
  if(a.time<.76){
    b.rotation.x=side*kick*.31;b.rotation.z=-kick*.19;
    b.position.y=a.base-3*brace+10*flick-7*relax;
  }
  if(!a.thrown){
    h.rotation.z=side*kick*.24;
    h.position.y=hero.userData.bodyBaseY+(a.seat-pt-3*brace+10*flick)/hero.scale.y;
    hero.userData.poseJump?.(0,1,0,true);return;
  }
  const flight=t.MathUtils.clamp(u/.53,0,1),up=smooth(u,1.04,1.62);
  const bounce=Math.sin(Math.PI*t.MathUtils.clamp((u-.53)/.24,0,1));
  const roll=smooth(u,0,.53)*(1-up);
  hero.position.lerpVectors(a.start,a.end,flight);
  hero.position.y=te(hero.position.x,hero.position.z)+pt;
  h.position.y=hero.userData.bodyBaseY+((a.seat-pt+7)*(1-flight)+170*flight*(1-flight)+6*bounce-4.3*roll)/hero.scale.y;
  h.rotation.z=-side*roll*(1.48-.22*bounce);
  h.rotation.x=-.32*Math.sin(roll*Math.PI);
  if(u<.53)hero.userData.poseFall?.(u+.09);
  else if(!a.landed){
    a.landed=true;buckSound(true);
    combatFeedback.shakeDuration=155;combatFeedback.shakeUntil=performance.now()+155;combatFeedback.shakeStrength=1.9;
  }
  if(u>=1.62)finishBuck(hero);
}
function finishBuck(hero){
  if(!mt.buck)return;
  const {animal,base,end}=mt.buck;
  animal.rotation.x=animal.rotation.z=0;
  animal.position.y=base;
  if(end)hero.position.copy(end);
  const h=hero.userData.bodyRoot;
  if(h){h.rotation.x=h.rotation.z=0;h.position.y=hero.userData.bodyBaseY;}
  mt.buck=null;
}
// The shop pickup timeout only applies before the first mount.
function isCamel(){return !!mount&&mount===mt.camel}
function nearbyCamel(){
 const a=mt.camel,p=mt.player;
 if(!a||mount||!p?.userData.grounded||p.userData.climb||G||at.active||mt.buck||mt.seat)return false;
 return Math.hypot(a.position.x-p.position.x,a.position.z-p.position.z)<82&&
   Math.abs(a.position.y+pt-p.position.y)<27&&(!a.follow||(!mt.float&&!canFloat()&&camelLine(a.position,p)));
}
function stableCamel(notify=true){
 const a=mt.camel;
 if(!a)return;
 if(mount===a)unseatCamel();
 a.removeFromParent();a.dispose();mt.camel=null;
 if(notify)eo("낙타를 남문 가축 상점에 맡겼습니다. 무료로 다시 찾을 수 있습니다.");
}
function camelAt(x,z,yaw){
 const a=new CamelRig({mobile:IS_MOBILE_DEVICE});
 a.scale.setScalar(town.metre);a.position.set(x,te(x,z),z);a.rotation.y=yaw;
 a.onFootfall=(id,x,y,z,run)=>{
   if(run>.48&&!rift.depth(x,z)&&!geo.waterAt(x,z))mt.kickDust?.(x,y,z);
 };
 a.updateProceduralGait(0,0,0,te);
 i.add(a);mt.camel=a;return a;
}
function bringCamel(){
 if(mt.northernPen?.camel){e("#penInfo").textContent=marketText("맡긴 보호소에서 동물을 찾아주세요.");return;}
 if(!b||!S||mount||mt.camel||!nearSheepPen()||e("#penMenu").classList.contains("hidden"))return;
 const cost=mt.camelOwned?0:salePrice(500);
 if(ut.money<cost){e("#penInfo").textContent=marketText("낙타를 살 셰켈이 부족합니다.");return;}
 const p=mt.player.position,shop=mt.penSite;
 // Select a level, open spot within one interaction's reach.
 let best=null;
 for(const radius of [58,72,100,130])for(let j=0;j<16;j++){
   const angle=j*Math.PI/8,x=p.x+Math.sin(angle)*radius,z=p.z+Math.cos(angle)*radius;
   const y=te(x,z),dz=z-shop.z;
   if(dz<78||Math.abs(y+pt-p.y)>19||rift.depth(x,z)>0||jt({x,z,y:y+pt},30))continue;
   if([-43,0,54].some(dx=>Math.abs(te(x+dx,z)-y)>13||jt({x:x+dx,y:y+pt,z},19)))continue;
   if(Math.abs(x-p.x)<52&&Math.abs(z-p.z)<35)continue;
   const cost=radius+Math.abs(x-p.x)*.66+Math.abs(y+pt-p.y)*2+Math.max(0,154-dz)*.7;
   if(!best||cost<best.cost)best={x,z,cost};
 }
 if(!best){e("#penInfo").textContent=marketText("상점 앞의 넓은 곳으로 이동해 주세요.");return;}
 camelAt(best.x,best.z,0);
 ut.money-=cost;mt.camelOwned=true;
 if(cost)track('camel_purchase');
 closePen();$e();kt("sheep");
 if(cost)oo(true);
 eo(cost?"낙타를 구입했습니다. 낙타 곁에서 타세요.":"낙타를 찾았습니다. 타지 않으면 자동으로 맡겨집니다.");
}
function boardCamel(){
 const a=mt.camel,p=mt.player;
 if(!nearbyCamel())return;
 stopIdle();mount=a;a.follow=null;a.resetContacts();N=false;
 const yaw=a.rotation.y+Math.PI/2;
 p.rotation.y=yaw;p.position.copy(a.position);p.position.y+=pt;
 p.userData.lastSafePosition.copy(p.position);p.userData.cameraFloor=undefined;
 a.lastYaw=yaw;
 p.userData.staffSwing=0;p.userData.strike=null;Re();
 eo("성 근처에서 내리면 낙타를 가축 상점에 맡깁니다. 성에서 멀리 내리면 낙타가 따라옵니다.");
}
// The stable zone ends at the inner lip of the Tyropoeon and the
// eastern bank of the Kidron. Use the same valley widths as geo.district.
function camelStableZone(x,z){
 const pen=mt.penSite;
 // The south gate shop itself sits over the southern valley label.
 if(pen&&Math.hypot(x-pen.x,z-pen.z)<200)return true;
 if(x<=geo.central(z)+235||x>1710||Math.abs(z)>3440)return false;
 if(geo.district(x,z)==="티로포이온 골짜기")return false;
 return Yt(x,z,735);
}
function unseatCamel(){
 mount=null;
 const d=mt.player.userData;
 d.bodyRoot.position.set(0,d.bodyBaseY,0);d.bodyRoot.rotation.set(0,0,0);
 d.restoreFallPose?.();d.cameraFloor=undefined;d.wasFollowing=false;
 d.strike=null;d.staffSwing=0;
 selectBelt(L);
}
function startCamelFollow(a){
 a.sight.value=0;a.resetContacts();
 a.follow={trail:[],path:[],timer:0,stuck:0,speed:0};
}
function stepOffCamel(hero){
 const a=mt.camel,p=hero.position;
 if(camelStableZone(p.x,p.z)){stableCamel();return true;}
 // Try the flanks first. Never put David inside the animal or over a ledge.
 for(const r of [61,46])for(const offset of [0,Math.PI,.42,-.42,Math.PI+.42,Math.PI-.42,.77,-.77,Math.PI+.77,Math.PI-.77]){
   const angle=a.rotation.y+Math.PI/2+offset;
   const x=p.x+r*Math.cos(angle),z=p.z-r*Math.sin(angle);
   const q=new t.Vector3(x,te(x,z)+pt,z);
   if(Math.abs(q.y-p.y)>19||rift.depth(x,z)>10||Yt(x,z,10)||jt(q,playerRadius))continue;
   let ok=true;
   for(let j=1;j<5;j++){
    const u=p.x+(x-p.x)*j/5,v=p.z+(z-p.z)*j/5,y=te(u,v)+pt;
    if(Math.abs(y-p.y-(q.y-p.y)*j/5)>9||jt({x:u,y,z:v},playerRadius)){ok=false;break}
   }
   if(!ok)continue;
   unseatCamel();startCamelFollow(a);
   p.copy(q);hero.userData.lastSafePosition.copy(q);
   eo("낙타가 따라옵니다. 곁에서 다시 탈 수 있습니다.");
   return true;
 }
 eo("내릴 자리가 없습니다. 조금 더 이동하세요.");
 return false;
}
const camelGap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
function camelFree(x,z,r=23){
 return !rift.outside(x,z,r)&&!Yt(x,z,58)&&rift.depth(x,z)<=10&&
   !geo.passage(x,z)&&!jt({x,y:te(x,z)+pt,z},r);
}
function camelFits(x,z,yaw){
 const c=Math.cos(yaw),s=Math.sin(yaw);
 return camelFree(x,z)&&camelFree(x-24*c,z+24*s,16)&&camelFree(x+32*c,z-32*s,16);
}
function camelLine(a,b){
 const n=Math.ceil(camelGap(a,b)/18);
 let last=te(a.x,a.z);
 for(let j=1;j<=n;j++){
  const x=a.x+(b.x-a.x)*j/n,z=a.z+(b.z-a.z)*j/n;
  if(!camelFree(x,z))return false;
  const y=te(x,z);
  if(Math.abs(y-last)>17)return false;
  last=y;
 }
 return true;
}
function camelRally(p,yaw){
 for(const r of [142,207,294,410])for(let j=0;j<12;j++){
  const angle=yaw+Math.PI+j*Math.PI/6;
  const x=p.x+r*Math.sin(angle),z=p.z+r*Math.cos(angle);
  const facing=Math.atan2(z-p.z,p.x-x);
  if(camelFits(x,z,facing)&&he(x,z)<.58)return {x,z,yaw:facing};
 }
}
function restoreFollower(record,waiting=false){
 const hero=mt.player;
 if(!record||!mt.camelOwned||mt.camel||!waiting&&playerInCity(0))return;
 const {x,z,yaw}=record;
 const loc=[x,z,yaw].every(Number.isFinite)&&camelFree(x,z)?record:camelRally(hero.position,hero.rotation.y);
 if(loc)startCamelFollow(camelAt(loc.x,loc.z,loc.yaw));
}
// Breadcrumbs also work beyond the Jerusalem navigation grid. Avoid
// rebuilding paths every frame, especially while waiting at the shore.
function followCamel(a,hero,dt){
 const f=a.follow,p=hero.position,q=a.position,dist=camelGap(p,q);
 if(playerInCity(0)||nearSheepPen()){stableCamel();return;}
 // Only the free camel takes fright. Use the very predator that scattered the sheep.
 const wild=f.threat;
 if(wild&&wild.userData.hp>0&&camelGap(q,wild.position)<455&&dist<800&&!mt.boarded){
  const heading=Math.atan2(wild.position.z-q.z,q.x-wild.position.x);
  for(const turn of [0,.65,-.65,1.18,-1.18,1.53,-1.53]){
   const target=heading+turn;
   if(!camelFits(q.x+36*Math.cos(target),q.z-36*Math.sin(target),target))continue;
   const delta=target-a.rotation.y;
   const change=t.MathUtils.clamp(Math.atan2(Math.sin(delta),Math.cos(delta)),-dt*6,dt*6);
   a.rotation.y+=change;
   const len=Math.min(12,dt*235)*Math.max(0,Math.cos(delta-change));
   const x=q.x+len*Math.cos(a.rotation.y),z=q.z-len*Math.sin(a.rotation.y);
   if(!camelFits(x,z,a.rotation.y))continue;
   q.set(x,te(x,z),z);a.visible=true;f.path.length=f.trail.length=0;f.timer=f.speed=0;
   a.updateProceduralGait(len/Math.max(.001,dt)/town.metre,change/Math.max(.001,dt),dt,te);
   return;
  }
 }
 f.threat=null;
 const stop=dist<=108||mt.float||rift.depth(p.x,p.z)>10||hero.userData.climb;
 if(dist>950&&!stop){
  const loc=camelRally(p,hero.rotation.y);
  if(loc){
   q.set(loc.x,te(loc.x,loc.z),loc.z);a.rotation.y=loc.yaw;
   startCamelFollow(a);a.visible=true;a.updateProceduralGait(0,0,0,te);return;
  }
 }
 a.visible=dist<1200;
 if(!a.visible)return;
 if(stop){
  f.path.length=f.trail.length=0;f.timer=f.stuck=f.speed=0;
 }else if((f.timer-=dt)<=0){
  f.timer=.22;
  if((!f.trail.length||camelGap(p,f.trail.at(-1))>32)&&camelFree(p.x,p.z)){
   f.trail.push({x:p.x,z:p.z});
   if(f.trail.length>26)f.trail.shift();
  }
  const step=Math.min(260,dist-99)/dist;
  const goal={x:q.x+(p.x-q.x)*step,z:q.z+(p.z-q.z)*step};
  // Prefer one shoulder of the trail, keeping the chase camera clear.
  // Lock the side on departure instead of weaving at every change of heading.
  const fx=Math.sin(hero.rotation.y),fz=Math.cos(hero.rotation.y);
  const dx=q.x-p.x,dz=q.z-p.z;
  f.side??=dx*fz-dz*fx<0?-1:1;
  const flank={x:p.x-63*fx+74*f.side*fz,z:p.z-63*fz-74*f.side*fx};
  if(f.stuck<.42&&dist<360&&dx*fx+dz*fz<-46&&camelLine(q,flank))f.path=[flank];
  else if(f.stuck<.42&&camelLine(q,goal))f.path=[goal];
  else if(!f.path.length||f.stuck>.42){
   f.path=[];
   for(let j=f.trail.length-1;j>=0;j--){
    const point=f.trail[j],d=camelGap(q,point);
    if(d>20&&d<380&&camelLine(q,point)){
     f.path=[point];f.trail.splice(0,j);break;
    }
   }
   if((!f.path.length||f.stuck>.42)&&Math.max(Math.abs(q.x),Math.abs(q.z),Math.abs(p.x),Math.abs(p.z))<3640){
    const path=mt.guide.route(q,p);
    if(path?.length>1)f.path=path;
   }
   if(!f.path.length||f.stuck>.8){
    const yaw=Math.atan2(q.z-p.z,p.x-q.x);
    for(const off of [.6,-.6,1,-1,1.48,-1.48,2,-2]){
     const h=yaw+off,via={x:q.x+76*Math.cos(h),z:q.z-76*Math.sin(h)};
     if(camelLine(q,via)&&camelFits(via.x,via.z,h)){f.path=[via];break}
    }
   }
  }
 }
 while(f.path.length&&camelGap(f.path[0],q)<8)f.path.shift();
 let turn=0,speed=0;
 const goal=f.path[0];
 if(goal&&dt>0&&!stop){
  const angle=Math.atan2(q.z-goal.z,goal.x-q.x)-a.rotation.y;
  turn=t.MathUtils.clamp(Math.atan2(Math.sin(angle),Math.cos(angle)),-3.5*dt,3.5*dt);
  const yaw=a.rotation.y+turn;
  const pace=Math.min(358,55+(dist-108)*1.46)*Math.max(0,Math.cos(angle-turn));
  f.speed=t.MathUtils.lerp(f.speed,pace,Math.min(1,dt*7));
  const len=Math.min(f.speed*dt,dist-106,camelGap(q,goal),14);
  const x=q.x+len*Math.cos(yaw),z=q.z-len*Math.sin(yaw);
  a.rotation.y=yaw;
  if(len>.001&&camelFits(x,z,yaw)&&Math.abs(te(x,z)-q.y)<16){
   q.set(x,te(x,z),z);speed=len/dt;
  }else if(len>.001)f.path.length=0;
 }
 if(!stop)f.stuck=speed>1?0:f.stuck+dt;
 a.setHeadLookAt(.12*Math.sin(a.clock*.82),.04*Math.cos(a.clock*.7));
 a.updateProceduralGait(speed/town.metre,turn/Math.max(dt,.001),dt,te);
}
function camelFrame(hero,x,z,dt){
 if(mt.airHold&&!isCamel())return;
 const a=mt.camel,p=hero.position;
 if(!isCamel()){
   if(a.follow){followCamel(a,hero,dt);return;}
   if(Math.hypot(p.x-a.position.x,p.z-a.position.z)>255||mount||mt.insideLoom||mt.tunnel){
     stableCamel();return;
   }
   a.setHeadLookAt(.19*Math.sin(a.clock*.82),.06*Math.cos(a.clock*.7));
   a.updateProceduralGait(0,0,dt,te);return;
 }
 const diff=hero.rotation.y-a.lastYaw;
 const turn=Math.atan2(Math.sin(diff),Math.cos(diff))/Math.max(.001,dt);
 a.lastYaw=hero.rotation.y;
 a.position.set(p.x,p.y-pt,p.z);a.rotation.y=hero.rotation.y-Math.PI/2;
 a.sight.value=G?1:0;
 a.setHeadLookAt(G?.33:.05*Math.sin(a.clock*.7),G?-.09:0);
 a.updateProceduralGait(Math.hypot(p.x-x,p.z-z)/(town.metre*Math.max(dt,.001)),turn,dt,te);
 const d=hero.userData,body=d.bodyRoot;
 const seat=hero.worldToLocal(a.saddleSocket.getWorldPosition(a.seatAt??=new t.Vector3()));
 body.position.copy(seat);body.position.y+=2;
 body.rotation.set(-a.body.rotation.z*.66+.1*a.gallop,a.chest.rotation.y,a.body.rotation.x*.75);
 if(!G&&!d.specialSlingPlaying)d.poseJump?.(0,1,0,true);
}

function dismount(tired=false){
  const hero=mt.player;
  if(!mount)return true;
  if(isCamel())return stepOffCamel(hero);
  const p=hero.position;
  for(let i=0;i<(tired?24:12);i++){
    const angle=hero.rotation.y+Math.PI*(.5+(tired?([0,6,1,-1,5,7,2,-2,4,8,3,9][i%12]/6):i*7/6));
    const radius=i<12?(tired?63:45):28;
    const x=p.x+radius*Math.sin(angle),z=p.z+radius*Math.cos(angle);
    const q=new t.Vector3(x,te(x,z)+pt,z);
    if(Math.abs(q.y-p.y)>16 || !mt.guide.clear(p,q,playerRadius) || jt(q,playerRadius))continue;
    if(tired&&[.2,.4,.6,.8].some(k=>{
      const at=p.clone().lerp(q,k),h=te(at.x,at.z)+pt;
      return Math.abs(h-at.y)>10||jt(at.setY(h),playerRadius);
    }))continue;
    hero.position.copy(q);hero.userData.lastSafePosition?.copy(q);
    return leaveMount(tired);
  }
  // A narrow pocket may have no safe offset. Keep the valid ridden footing
  // and let the sheep move off under its normal flock steering.
  if(tired)return leaveMount(true);
  eo("내릴 자리가 없습니다. 조금 더 이동하세요.");
  return false;
}
function leaveMount(tired){
  const animal=mount;
  mount=null;
  animal.userData.target.set(0,0,0);
  animal.userData.lastPos.copy(animal.position);
  if(tired){
    animal.userData.rideTime=0;
    animal.userData.rideRest=60;
    animal.userData.warned=false;
  }
  return true;
}
function nearestBench(){
  const hero=mt.player,d=hero?.userData;
  if(!d?.grounded||d.climb||d.staffSwing||mount||mt.tunnel||P||G)return null;
  const p=hero.position;
  let nearest=null,best=playerRadius+10;
  for(const seat of southernJerusalemUpgrade.benches||[]){
    const dx=p.x-seat.x,dz=p.z-seat.z;
    if(Math.abs(dx)>seat.w/2+best||Math.abs(dz)>seat.d/2+best||
       Math.abs(p.y-pt-seat.top+19)>11)continue;
    const gap=Math.hypot(Math.max(0,Math.abs(dx)-seat.w/2),Math.max(0,Math.abs(dz)-seat.d/2));
    if(gap<=best){best=gap;nearest=seat;}
  }
  return nearest;
}
function sitOnBench(seat){
  const hero=mt.player,p=hero.position,d=hero.userData;
  if(jt(p,playerRadius))return;
  const across=seat.w>seat.d;
  const yaw=across?(p.z>=seat.z?0:Math.PI):(p.x>=seat.x?1:-1)*Math.PI/2;
  mt.seat={seat,yaw,stand:p.clone()};
  stopIdle();mobileInput.cancelAll?.();
  for(const code of ["KeyW","KeyS","KeyA","KeyD"])K[code]=false;
  d.landTime=0;d.airTime=0;d.verticalVelocity=0;d.departure=null;
  hero.rotation.y=yaw;
  p.set(seat.x,seat.top+pt,seat.z);
  N=false;
}
function leaveBench(){
  if(!mt.seat)return;
  const h=mt.player,d=h.userData;
  h.position.copy(mt.seat.stand);d.clearFooting=h.position.clone();
  d.lastSafePosition?.copy(h.position);d.bodyRoot.position.y=d.bodyBaseY;
  d.musicTime=0;stopIdle();mt.seat=null;
}
function canFloat(){
  const h=mt.player,p=h?.position;
  return !!p&&!G&&!mount&&!mt.buck&&!mt.tunnel&&!mt.insideLoom&&!mt.seat&&
    p.z>580&&h.userData.grounded&&!h.userData.climb&&rift.depth(p.x,p.z)>=21;
}
function endFloat(){
  if(!mt.float)return;
  const h=mt.player,d=h.userData;
  d.restoreFallPose?.();
  d.bodyRoot.position.y=d.bodyBaseY;d.bodyRoot.rotation.set(0,0,0);
  mt.float=null;d.wasFollowing=false;
}
function regionalPen(){
 if(mt.player.position.z>=-3800||mt.tunnel||mt.insideLoom||(mount&&!isCamel()))return null;
 const p=mt.player.position;
 return north.pens.find(q=>Math.hypot(p.x-q.x,p.z-q.z-57*q.scale)<(54+50*q.scale)&&Math.abs(p.y-pt-te(q.x,q.z))<52);
}
function keepNorth(record){
 dropHold();
 mt.boarded=true;mt.northernPen=record;rest=null;ut.thirst=100;
 citySheepWaitingForPickup=false;
 if(mt.camel)stableCamel(false);
 mt.dog?.reset();
 const site=north.penById.get(record.id);
 for(const s of mt.sheep){
  Object.assign(s.userData,{safeHold:true,cityGateHold:false,feeding:null,hop:null,fear:0,recallUntil:0});
  s.position.set(site.x,te(site.x,site.z)+1,site.z);s.visible=false;
 }
}
function northDeal(pen){
 if(nightWatch.active){eo("야간 경비를 마친 뒤 맡길 수 있습니다.");return;}
 if(mt.northernPen){
  if(mt.northernPen.id!==pen.id){eo("맡긴 보호소에서 동물을 찾아주세요.");return;}
  const camel=mt.northernPen.camel&&mt.camelOwned;
  const site=pen.site;
  const loc=camel&&camelRally(mt.player.position,mt.player.rotation.y);
  if(camel&&!loc){eo("상점 앞의 넓은 곳으로 이동해 주세요.");return;}
  mt.northernPen=null;mt.boarded=false;
  const used=[];
  for(const s of mt.sheep){
   const d=s.userData;
   for(let j=0;j<430;j++){
    const a=j*2.39996,r=14*Math.sqrt(j),x=site.x+Math.cos(a)*r,z=site.z+Math.sin(a)*r;
    if((loc&&Math.hypot(x-loc.x,z-loc.z)<57)||used.some(q=>Math.hypot(q.x-x,q.z-z)<36)||mt.guide.closed(x,z,20)||Math.hypot(x-mt.player.position.x,z-mt.player.position.z)<32)continue;
    s.position.set(x,te(x,z)+1,z);used.push({x,z});break;
   }
   d.safeHold=d.cityGateHold=false;d.terrain=null;d.lastPos.copy(s.position);d.target.set(0,0,0);d.replan=0;s.visible=true;
  }
  if(loc)startCamelFollow(camelAt(loc.x,loc.z,loc.yaw));
  eo("보호소에서 동물을 찾았습니다.");
 }else{
  if(mt.boarded){eo("남문 가축 상점에서 양 떼를 돌보고 있습니다.");return;}
  if(ut.money<50){eo("셰켈이 부족합니다.");return;}
  ut.money-=50;keepNorth({id:pen.id,camel:!!mt.camel});
  eo("동물을 맡겼습니다. 이 보호소에서 무료로 찾을 수 있습니다.");
 }
 kt("sheep");$e();oo(true);
}
// Race physics use the same collider index as regular traversal. The three
// opponents have independent movement states and never enter the combat list.
let raceBanditAsset;
async function raceBandit(){
  if(raceBanditAsset)return raceBanditAsset;
  const actor=new t.Group(),model=cloneSkinnedModel(await loadBanditModel());
  if(IS_MOBILE_DEVICE)paintMobileRaider(model);
  model.rotation.set(0,0,0);
  model.updateMatrixWorld(true);
  const box=new t.Box3().setFromObject(model);
  model.scale.setScalar(town.human.bandit/Math.max(.001,box.max.y-box.min.y));
  model.updateMatrixWorld(true);box.setFromObject(model);
  const center=box.getCenter(new t.Vector3());
  model.position.sub(new t.Vector3(center.x,box.min.y,center.z));
  actor.add(model);actor.userData.importedModel=model;raceBanditAsset=actor;return actor;
}
function canRaceLake(){
 const h=mt.player;
 return !mt.race&&!mount&&!mt.voyage&&!mt.swim&&!G&&!P&&!mt.buck&&!mt.journey&&!mt.tunnel&&!mt.insideLoom&&
   h?.userData.grounded&&!h.userData.climb&&invitation(h.position,ut.worldTime);
}
// Use separate cached animals, even when every sheep is boarded.
function derbyMounts(warm=false){
 const pool=mt.lakeMounts??=[];
 function create(){
   const sheep=new t.Group(),d=sheep.userData,model=cloneSkinnedModel(sheepModelTemplate);
   d.modelScale=.86;
   coatShade(sheep,model,IS_MOBILE_DEVICE);
   model.rotation.set(0,IMPORTED_ANIMAL_FACING_Y.sheep,0);
   model.updateMatrixWorld(true);
   const bounds=new t.Box3().setFromObject(model);
   model.scale.setScalar(40/Math.max(.001,bounds.max.y-bounds.min.y));
   model.updateMatrixWorld(true);bounds.setFromObject(model);
   const center=bounds.getCenter(new t.Vector3());
   model.position.set(-center.x,-bounds.min.y,-center.z);
   sheep.add(model);d.importedSheepModel=model;
   d.animalRig=createRiggedAnimalAnimation(model,"sheep");
   d.fleece=fitFleece(sheep,model,sheepLevels,IS_MOBILE_DEVICE);
   return sheep;
 }
 // Reuse mounts. Stage only one skeleton per offer frame.
 if(warm){if(pool.length<4)pool.push(create());return pool;}
 while(pool.length<4)pool.push(create());
 for(const animal of mt.lakeMounts){
   const rig=animal.userData.animalRig;
   if(rig)rig.nextUpdateAt=rig.lastUpdateAt=0;
 }
 return mt.lakeMounts;
}
// Compile against the actual light setup and the lens render target. Keep
// only references: do not clone, attach, move or reveal the source meshes.
function prepareLakePrograms(kit,animals,runners){
 if(kit.warmed===c)return null;
 const pending=[],seen=new Set(),batch=new t.Group();
 batch.traverse=visit=>batch.children.forEach(visit);
 batch.traverseVisible=()=>{};
 function consider(o){
   if(!o?.isMesh||!o.geometry||!o.material?.isMaterial)return;
   const key=o.material.id*8+(o.isSkinnedMesh?1:0)+(o.isInstancedMesh?2:0)+(o.instanceColor?4:0);
   if(seen.has(key))return;
   seen.add(key);pending.push(o);
 }
 const models=[kit.root,...animals,...runners,...mt.north.raceModels(),...mt.landTiles,mt.north.cities.at(-1)];
 for(const model of models)model?.traverse(consider);
 for(const b of mt.north.cells.values())b.detail?.traverse(consider);
 for(const o of i.children){
   if(o.name.startsWith('Galilee wild mustard')||o.name.startsWith('Reed bed ')||o.name==='Wadi sling stones')consider(o);
   if(o.name==='Kinneret basalt crossing'||o.name==='Upper Jordan footbridge')o.traverse(consider);
 }
 for(const o of mt.distantMountains.children)if(o.name==='Northern ridge continuation'){consider(o);break}
 const parallel=c.extensions.has('KHR_parallel_shader_compile');
 // Poll for completion without stalling a resize behind a queue of GPU
 // commands. Fall back to the normal draw if the context cannot report it.
 let pos=0,compiling=0,deadline=0;
 function settled(){compiling--}
 return ()=>{
   if(pos>=pending.length){
     if(compiling>0&&performance.now()<deadline)return false;
     kit.warmed=c;
     return true;
   }
   batch.children.length=0;
   const end=Math.min(pos+(parallel?10:4),pending.length);
   while(pos<end)batch.children.push(pending[pos++]);
   const compile=()=>{
     if(!parallel||!c.compileAsync)return c.compile(batch,r,i);
     compiling++;
     c.compileAsync(batch,r,i).then(settled,settled);
   };
   try{if(lens&&!directTouchView(i))lens.warm(compile);else compile()}
   catch(err){console.warn('Race shader warmup unavailable',err);return true}
   if(pos===pending.length)deadline=performance.now()+1200;
   return false;
 };
}
// One streaming player for both courses. Create it inside a start gesture,
// never during ordinary exploration. Master gain follows the sound settings.
let racePlayer=null;
function raceMusic(event,lake){
  if(event==="start"){
    if(!y||!v)return;
    try{
      Rt();
      if(!m||!M)return;
      if(!racePlayer){
        const media=new Audio(),bus=m.createGain();
        media.loop=true;
        bus.gain.value=0;
        m.createMediaElementSource(media).connect(bus).connect(M);
        racePlayer={media,bus};
      }
      const p=racePlayer;
      clearTimeout(p.release);
      p.media.pause();
      p.media.src=new URL(lake?"./assets/audio/race-lake-v1.mp3":"./assets/audio/race-roofs-v1.mp3",import.meta.url).href;
      p.active=true;p.paused=false;p.level=.115;
      p.bus.gain.cancelScheduledValues(m.currentTime);
      p.bus.gain.value=0;
    }catch{ return; }
  }
  const p=racePlayer;
  if(!p?.active)return;
  const {media,bus}=p;
  if(event==="end"||event==="exit"){
    p.active=false;
    const release=()=>{media.pause();media.removeAttribute("src");media.load()};
    if(event==="exit"||media.paused){release();return}
    bus.gain.setTargetAtTime(0,m.currentTime,.13);
    p.release=setTimeout(release,750);
    return;
  }
  if(event==="pause")p.paused=true;
  if(event==="resume")p.paused=false;
  if(event==="go")p.level=.32;
  if(p.paused||b||document.hidden||!y||!v||event==="suspend"){
    media.pause();return;
  }
  bus.gain.setTargetAtTime(p.level,m.currentTime,.14);
  if(media.paused){
    if(m.state==="suspended")m.resume().catch(()=>{});
    media.play().catch(()=>{});
  }
}
document.addEventListener("visibilitychange",()=>raceMusic("sync"));

function challengeRoof(lake=false){
  if(mt.race||!(lake?canRaceLake():raceHost(mt))||mount||G||P)return;
  const actor=mt.player;
  const stats=mt.raceStats??={done:0,won:0,best:[]};
  const before=buildSaveRecord();
  (lake?openDerby:openRace)({
    score:event=>raceMusic(event,lake),
    lakeStats:mt.lakeRaceStats??={done:0,won:0},restart:()=>challengeRoof(true),
    prepareLakePrograms,ready:()=>!!sheepModelTemplate,mounts:derbyMounts,animate:updateRiggedAnimalAnimation,
    ride:rideFrame,heading:()=>B,pitch:()=>I,
    track,fullDetail:()=>mt.runnerDetail?.reset(mt),
    raceBudget(){
      // Allocate once behind the start curtain. No upward reallocations
      // while racing. Keep the normal thermal protection on slower devices.
      const size=c.getSize(new t.Vector2());
      const cap=Math.sqrt((IS_MOBILE_DEVICE?400000:1382400)/Math.max(1,size.x*size.y));
      const ratio=Math.min(performanceState.currentPixelRatio,IS_MOBILE_DEVICE?1.08:.86,cap);
      if(ratio<performanceState.currentPixelRatio-.015){
        c.setPixelRatio(ratio);
        performanceState.currentPixelRatio=ratio;
        performanceState.pendingDPR=null;
        performanceState.lastDPR=performance.now();
      }
      performanceState.nextAdaptiveQualityAt=performanceState.nextTreesAt=0;
    },
    host:e('#gameScreen'),hero:actor,scene:i,camera:r,world:mt,stats,pt,bandit:raceBandit,
    ground:te,surface:samplePlayerSurface,colliders:z,solid:jt,sweep:movePlayerWithSweptCollision,
    vertical:updatePlayerHeight,temple:isInsideTempleCourt,wall:aboveCityWall,shorten:shortenCameraBoom,
    inside:p=>insideCityPerimeter(p.x,p.z)||!!actor.userData.wallDeparture||!!actor.userData.climb,
    phase:()=>Ze(ut.worldTime).name,notice:eo,
    allowed:()=>!mount&&!G&&!P&&!at.active&&!mt.buck&&!actor.userData.staffSwing&&!specialSlingAttack.active&&
      ![mt.southGateGuard,mt.eastGateGuard].some(g=>g?.userData.alerted||g?.userData.chaseActivated)&&
      !mt.enemies.some(f=>f.visible&&f.userData.hp>0&&actor.position.distanceToSquared(f.position)<420**2),
    audio:()=>y&&v>0?[m,M]:[],respect:()=>ut.respect,
    mobile:IS_MOBILE_DEVICE,
    clear(){
      stopIdle();N=ct=false;
      for(const k in K)K[k]=false;
      mobileInput.cancelAll?.();resetMobileMovement();mobileInput.running=false;
    },
    lock(on){
      if(!on)document.exitPointerLock?.();
      else if(!IS_MOBILE_DEVICE)c.domElement.requestPointerLock?.()?.catch?.(()=>{});
    },
    view(value){
      if(value){[A,B,I]=value;mobileInput.desiredWorldHeading=mobileInput.movementYaw=B}
      return [A,B,I];
    },
    place(p,angle){
      const d=actor.userData;
      d.restoreFallPose?.();actor.position.copy(p);
      // The actor root carries heading only. Body lean lives on bodyRoot.
      actor.rotation.set(0,angle,0);
      d.trackingPivot=null;
      Object.assign(d,{climb:null,grounded:true,takeoff:null,departure:null,clearFooting:null,
        verticalVelocity:0,airTime:0,landTime:0,cameraFloor:undefined,wallDeparture:false,fallTime:0});
      d.lastSafePosition?.copy(p);
    },
    pay(coins,gain){
      ut.money=Math.min(1e7,ut.money+coins);ut.respect+=gain;
      before.state.worldTime=ut.worldTime;before.state.money=ut.money;before.state.respect=ut.respect;before.raceStats=stats;before.lakeRaceStats=mt.lakeRaceStats;before.flock.away=absenceRecord();
      oo(true,before);
    },
    save(){performanceState.nextHudAt=0;$e();oo(true)}
  });
}

// World-space hulls are independent of the port's distance LOD. Measure
// reach from the nearest gunwale, not the mast or a stale mooring point.
function gunwale(ship,x,z){
 const a=ship.rotation.y,dx=x-ship.position.x,dz=z-ship.position.z,L=ship.userData.size;
 return Math.hypot(Math.max(0,Math.abs(dx*Math.cos(a)-dz*Math.sin(a))-L*.36),
                   dx*Math.sin(a)+dz*Math.cos(a))-L*.15;
}
function nearbyShip(){
 const p=mt.player?.position;
 if(!p||p.z> -31000||mt.voyage||mount||G||P||mt.swim?.deep||mt.swim?.drop>12||
    mt.buck||mt.seat||mt.player.userData.climb||!mt.player.userData.grounded||specialSlingAttack.active)return;
 let best,range=mt.swim?47:Lake.onPier(p.x,p.z)?65:88;
 for(const ship of mt.north.fleet){
  const reach=gunwale(ship,p.x,p.z);
  if(reach<range){range=reach;best=ship}
 }
 return best;
}
function resetVoyage(resetFleet=false){
 const v=mt.voyage;
 if(v&&mt.player){
  const d=mt.player.userData;
  d.bodyRoot.position.y=d.bodyBaseY;d.bodyRoot.rotation.set(0,0,0);
  d.cameraFloor=undefined;d.wasFollowing=false;
 }
 if(v||resetFleet)for(const ship of mt.north?.fleet||[]){
  const data=ship.userData;
  if(resetFleet){ship.position.copy(data.berth);ship.rotation.y=data.yaw;}
  for(const [i,oar] of data.oars.entries())oar.rotation.set((i?1:-1)*.34,0,0);
 }
 mt.voyage=null;document.body.classList.remove("rowing","underSail");
}
function boardShip(ship){
 const entry=(mt.swim?.entry??mt.player.position).clone();
 stopIdle();endSwim();N=false;
 const {sail,size}=ship.userData;
 mt.voyage={ship,sail,size,entry,heading:ship.rotation.y+Math.PI/2,speed:0,pull:0,cycle:0};
 B=mt.voyage.heading;
 mobileInput.movementYaw=B;
 document.body.classList.add(sail?"underSail":"rowing");
 eo(sail?(IS_MOBILE_DEVICE?"화면과 조이스틱으로 방향 조절":"마우스와 WASD로 방향 조절"):
    (IS_MOBILE_DEVICE?"달리기 버튼으로 노 젓기":"스페이스로 노 젓기 · 마우스와 WASD로 방향 조절"));
}
function leaveShip(){
 const v=mt.voyage,{ship,entry,size,heading}=v,p=mt.player.position;
 let land,wet;
 for(const dir of [Math.PI/2,-Math.PI/2,Math.PI*.32,-Math.PI*.32,Math.PI*.68,-Math.PI*.68,0,Math.PI]){
  const reach=Math.hypot(Math.cos(dir)*size*.51,Math.sin(dir)*size*.18);
  for(let dist=reach+21;dist<=reach+79;dist+=8){
   const x=ship.position.x+Math.sin(heading+dir)*dist,z=ship.position.z+Math.cos(heading+dir)*dist;
   if(mt.north.fleet.some(q=>gunwale(q,x,z)<15))continue;
   const pier=Lake.onPier(x,z),afloat=!pier&&rift.depth(x,z)>29;
   const spot=new t.Vector3(x,afloat?Lake.surface:samplePlayerSurface(x,z,Lake.surface+pt+21)+pt,z);
   if(jt(spot,playerRadius)||spot.y>Lake.surface+pt+23)continue;
   if(afloat){wet??=spot;break}
   if(!land||pier)land=spot;
   break;
  }
  if(land)break;
 }
 const exit=land||wet;
 if(!exit)return;
 resetVoyage();p.copy(exit);N=false;
 if(!land){
  mt.swim={entry,phase:0,drop:.5,blend:1,deep:false};
  mt.east.splash(exit.x,exit.z,true);
 }
 mt.player.userData.lastSafePosition?.copy(p);Re();
}
function sailClear(ship,x,z,yaw){
 const size=ship.userData.size,C=Math.cos(yaw),S=Math.sin(yaw);
 for(let k=-2;k<=2;k++){
  const a=size*.216*k;
  for(let j=-1;j<=1;j+=2){
   const b=size*(.146-.027*k*k)*j,u=x+C*a+S*b,w=z-S*a+C*b;
   if(w> -31160||w< -36440||Lake.onPier(u,w)||rift.outside(u,w)||rift.depth(u,w)<6)return false;
   for(const q of mt.north.fleet)if(q!==ship&&gunwale(q,u,w)<3)return false;
  }
 }
 return true;
}
function helm(hero,dt,row,forward,strafe,angle){
 const v=mt.voyage,{ship,sail,size}=v,p=ship.position;
 const aim=Math.hypot(forward,strafe)>.09?angle-Math.atan2(strafe,forward):B;
 const diff=Math.atan2(Math.sin(aim-v.heading),Math.cos(aim-v.heading));
 const next=v.heading+t.MathUtils.clamp(diff,-2.14*dt,2.14*dt);
 if(!sail){
  if((row||v.queued)&&!v.cycle){v.cycle=.92;v.queued=false;}
  if(v.cycle>0){
   v.cycle=Math.max(0,v.cycle-dt);
   const phase=Math.PI*2*(1-v.cycle/.92);
   v.pull=Math.sin(phase);
   v.speed+=dt*560*Math.max(0,v.pull);
   for(const [j,oar] of ship.userData.oars.entries()){
    const s=j?1:-1;
    oar.rotation.set(s*(.34+.16*v.pull),-s*.64*v.pull,0,'YXZ');
   }
  }
  v.speed*=Math.exp(-dt*1.48);
 }else v.speed+=(168-v.speed)*(1-Math.exp(-dt*.91));
 const turn=next-Math.PI/2;
 if(sailClear(ship,p.x,p.z,turn)){
  v.heading=next;ship.rotation.y=turn;
 }
 const dx=Math.sin(v.heading),dz=Math.cos(v.heading);
 const step=v.speed*dt;
 if(step>.005){
  const x=p.x+step*dx,z=p.z+step*dz;
  if(sailClear(ship,x,z,ship.rotation.y)){
   p.x=x;p.z=z;
   v.wake=(v.wake||0)+step;
   if(v.wake>34){v.wake=0;mt.east.splash(x-dx*size*.44,z-dz*size*.44,false)}
  }else{
   // Free the bow when a head-on landing would lock the turn.
   if(Math.abs(diff)>.07){
    const back=dt*42;
    if(sailClear(ship,p.x-back*dx,p.z-back*dz,ship.rotation.y)){
      p.x-=back*dx;p.z-=back*dz;
    }
   }
   v.speed=0;
  }
 }
 const seat=sail?-size*.16:0;
 hero.position.set(p.x+seat*dx,p.y+pt+size*(sail?.046:.082),p.z+seat*dz);
 hero.rotation.y=v.heading;
 const d=hero.userData;d.grounded=true;d.verticalVelocity=d.airTime=d.landTime=0;
}

function canSwim(){
  const hero=mt.player,p=hero?.position;
  return p&&!mt.voyage&&!mt.swim&&!mount&&!mt.buck&&!G&&!P&&!mt.seat&&!mt.float&&!mt.tunnel&&
    hero.userData.grounded&&!hero.userData.climb&&!specialSlingAttack.active&&
    Lake.zone(p.x,p.z)&&!Lake.onPier(p.x,p.z)&&rift.depth(p.x,p.z)>=23;
}
// Use the existing encounter clock and cooldown, never a dice roll per frame.
// Swimming on the surface is an escape. A short dive cannot reroll the clock.
function stopDiveFight(w){
 if(!w)return;
 const fish=mt.lakeHunter;
 if(fish?.fish.visible){fish.stop();O=Oe(false);j=300;}
 if(w.warned||e("#dangerNotice").textContent===marketText("공격의 기척이 느껴집니다")){je("");w.warned=false;}
 if(w.punch?.aura)w.punch.aura.visible=false;
 w.punch=null;w.twist=0;
}
function beginPunch(){
 const w=mt.swim;
 if(!w?.deep||w.punch||b||!S||mt.crossing||ut.hp<=0)return;
 const power=ut.clubCharge===fullCharge;
 w.side=w.side===1?-1:1;
 const aura=power?mt.player.userData.powerAura:null;
 if(aura){
  aura.visible=true;aura.position.y=0;
  aura.scale.setScalar(1/mt.player.scale.y);
  aura.material.uniforms.power.value=0;
 }
 w.punch={power,side:w.side,age:0,time:power?1.12:.17,end:power?1.65:.43,aura};
}
function diveFight(hero,dt,w){
 const hunter=mt.lakeHunter,p=hero.position;
 if(!w.deep)return;
 const a=w.punch;
 if(a){
  const prev=a.age;
  a.age+=dt;
  const u=a.age-a.time;
  a.extend=Lake.ease(u,-.125,0)*(1-Lake.ease(u,.035,.24));
  a.weight=Lake.ease(a.age,0,.062)*(1-Lake.ease(a.age,a.end-.16,a.end));
  w.twist=a.side*a.weight*(a.extend*.36-.16)*(a.power?1.7:1);
  // A short assisted turn puts the striking shoulder toward the fish.
  let aim=B;
  if(hunter.fish.visible){
   const dx=hunter.fish.position.x-p.x,dz=hunter.fish.position.z-p.z;
   if(Math.hypot(dx,dz)<95)aim=Math.atan2(dx,dz);
  }
  const yaw=aim-hero.rotation.y;
  hero.rotation.y+=Math.atan2(Math.sin(yaw),Math.cos(yaw))*Math.min(1,dt*21);
  if(a.aura){
   const uniforms=a.aura.material.uniforms;
   uniforms.age.value=a.age;uniforms.power.value=Lake.ease(a.age,0,.72)*(1-Lake.ease(u,.02,.5));
  }
  if(prev<a.time&&u>=0){
   const hit=hunter.strike(p,hero.rotation.y,a.power);
   if(a.power)ut.clubCharge=0;
   else if(hit)earnCharge("clubCharge");
   showWeaponCharge();
   Ut(hit?153:92,.115,hit?.11:.028,"triangle",-76);
   if(hit||a.power){triggerCombatFeedback("hit");Ut(a.power?118:88,.19,.085,"sine",-52)}
  }
  if(a.age>=a.end){if(a.aura)a.aura.visible=false;w.punch=null;w.twist=0;}
 }
 if(w.alertTime>0){
  w.alertTime=Math.max(0,w.alertTime-dt);
  if(!w.alertTime&&e("#dangerNotice").classList.contains("diveAlert"))je("");
 }
 if(w.drop<40){
  w.shallow=(w.shallow||0)+dt;
  if(w.shallow>2.5&&(hunter.fish.visible||w.warned))stopDiveFight(w);
  if(!hunter.fish.visible)return;
 }else w.shallow=0;
 if(hunter.fish.visible){
  if(hunter.frame(dt,p)&&!ut.invincible){
   ut.hp=Math.max(0,ut.hp-8.5);triggerCombatFeedback("damage");Ut(129,.22,.09,"triangle",-77);
  }
  if(!hunter.fish.visible){O=Oe(false);j=300;}
  return;
 }
 if(mt.enemies.length||mt.journey)return;
 if(!Number.isFinite(O))O=Oe(true);
 O-=dt;
 if(j>4.5||O>4.5)return;
 if(!w.warned){
  w.warned=true;O=Math.max(O,3);
  w.alertTime=5.2;
  dangerCue();je("공격의 기척이 느껴집니다",0);
 }
 if(j<=0&&O<=0){
  if(hunter.spawn(p,B)){w.warned=false;O=Infinity;}
  else O=1.25;
 }
}
function endSwim(){
  if(!mt.swim)return;
  const h=mt.player?.userData;
  if(h){
    h.bodyRoot.rotation.set(0,0,0);h.bodyRoot.position.y=h.bodyBaseY;
    h.cameraFloor=undefined;h.wasFollowing=false;
  }
  stopDiveFight(mt.swim);mt.swim=null;Re();
}
function strokeFrame(hero,dt,moving){
  const p=hero.position,d=hero.userData,w=mt.swim,depth=rift.depth(p.x,p.z);
  if(depth<17||Lake.onPier(p.x,p.z)||!Lake.zone(p.x,p.z)){
    endSwim();p.y=samplePlayerSurface(p.x,p.z,p.y)+pt;return;
  }
  w.phase+=dt*(moving?4.3:2.1);w.blend=Math.min(1,w.blend+dt*3.1);
  const sub=w.deep?Math.min(151,depth-15):.5;
  // Stay above the bed even when coming up a submerged slope.
  w.drop=Math.min(depth-14,w.drop+t.MathUtils.clamp(sub-w.drop,-dt*57,dt*48));
  p.y=Lake.surface-w.drop+.94*Math.sin(w.phase-.7);
  d.grounded=true;d.verticalVelocity=0;d.landTime=d.airTime=0;
  diveFight(hero,dt,w);
  const fish=mt.lakeHunter.fish;
  if(fish.visible&&!w.shoulderSide){
    const dx=fish.position.x-p.x,dz=fish.position.z-p.z;
    w.shoulderSide=dx*Math.cos(B)-dz*Math.sin(B)>0?-1:1;
  }
  if(!fish.visible)w.shoulderSide=0;
  w.shoulder=t.MathUtils.damp(w.shoulder||0,fish.visible?68*w.shoulderSide:0,4,dt);
}
function waterCamera(eye,focus,p,w){
  const under=Lake.ease(w.drop,6,28);
  const range=126-24*under;
  focus.set(p.x,p.y+4,p.z);
  eye.set(p.x-range*Math.sin(B),p.y+68-39*under,p.z-range*Math.cos(B));
  const shoulder=w.shoulder??0;
  // Frame the strike beside David, keeping the camera under player control.
  focus.x+=Math.abs(shoulder)*.32*Math.sin(B);
  focus.z+=Math.abs(shoulder)*.32*Math.cos(B);
  eye.x+=shoulder*Math.cos(B);eye.z-=shoulder*Math.sin(B);
  eye.y=Math.max(eye.y,te(eye.x,eye.z)+7);
  shortenCameraBoom(focus,eye);
}
// PC battle only. Stream a single stereo cue and automate gain on the audio
// clock. No per-frame audio work, and no decoded soundtrack in the game heap.
let desertPlayer=null;
function desertScore(event){
  const release=p=>{
    clearTimeout(p.timer);
    p.media.pause();p.media.removeAttribute("src");p.media.load();
    p.source.disconnect();p.bus.disconnect();
    if(desertPlayer===p)desertPlayer=null;
  };
  if(event==="prepare"){
    if(desertPlayer)release(desertPlayer);
    if(!y||!v)return;
    try{
      Rt();
      if(!m||!M)return;
      const media=new Audio(),bus=m.createGain(),source=m.createMediaElementSource(media);
      source.connect(bus).connect(M);bus.gain.value=0;
      desertPlayer={media,bus,source,paused:false,ending:false,level:0,timer:0};
      media.loop=true;media.preload="auto";
      media.src=new URL("./assets/audio/desert-battle-v1.mp3",import.meta.url).href;
      media.load();
    }catch{if(desertPlayer)release(desertPlayer)}
    return;
  }
  const p=desertPlayer;
  if(!p)return;
  const {media,bus}=p;
  if(p.ending){
    if(document.hidden||event==="suspend"||!y||!v)release(p);
    return;
  }
  if(event==="end"||event==="exit"){
    if(media.paused||!p.level||document.hidden||m.state!=="running"){release(p);return}
    p.ending=true;
    const now=m.currentTime,duration=event==="end"?1.55:.35;
    const gain=bus.gain,start=gain.value;
    gain.cancelScheduledValues(now);
    gain.setValueAtTime(start,now);
    gain.linearRampToValueAtTime(start*.32,now+duration*.56);
    gain.linearRampToValueAtTime(0,now+duration);
    p.timer=setTimeout(()=>release(p),duration*1000+80);
    return;
  }
  if(event==="intro")p.level=.15;
  if(event==="fight")p.level=.34;
  if(event==="pause")p.paused=true;
  if(event==="resume")p.paused=false;
  if(!p.level)return;
  if(p.paused||b||document.hidden||!y||!v||event==="suspend"){
    media.pause();bus.gain.cancelScheduledValues(m.currentTime);
    bus.gain.setValueAtTime(0,m.currentTime);return;
  }
  if(media.paused||event==="fight"){
    bus.gain.setTargetAtTime(p.level,m.currentTime,event==="fight"?.24:.15);
    if(m.state==="suspended")m.resume().catch(()=>{});
    if(media.paused)media.play().catch(()=>{});
  }
}
document.addEventListener("visibilitychange",()=>desertScore("sync"));


let station=null,joinNow=false,offerAvailable=false;
const warAudio=()=>y&&v>0?[m,M]:[];

let warClock=warSchedule(),warStamp=null,warPrepared=null,warKitSite=-1;
function prepareWar(){
 if(warPrepared)return warPrepared;
 const mobile=IS_MOBILE_DEVICE;
 warPrepared=Promise.all([import('./campaign.js?v=3.50.8'),mobile?loadBanditModel().then(m=>[m,m]):desertBandits(),
   mobile?loadSouthGateGuardModel():new GLTFLoader().loadAsync('./assets/models/mobile/south_gate_guard.glb').then(v=>v.scene).catch(loadSouthGateGuardModel),
   Promise.all(['city_boy1_walk_game','city_boy_rigged_game','city_girl1_rigged_game','city_girl2_walk_game','kohen_rigged_game'].map((name,j)=>
    new GLTFLoader().loadAsync('./assets/models/mobile/'+name+'.glb').then(v=>prepareCityCitizenTemplate(v.scene))
     .catch([loadCityBoy1Model,loadCityBoyModel,loadCityGirl1Model,loadCityGirlModel,loadKohenModel][j])))]).catch(e=>{warPrepared=null;throw e});
 return warPrepared;
}
// Waiting at the lake gate can lead straight to a manual battle, even
// with the surprise timer disabled. Reuse the same model and kit promises.
// Only do speculative work while stationary, with idle time to spare.
let lakeIdle=false;
function primeLakeWatch(p){
 if(lakeIdle||warKitSite===3||!window.requestIdleCallback)return;
 lakeIdle=true;
 const x=p.x,z=p.z;
 window.requestIdleCallback(deadline=>{
  lakeIdle=false;
  if(!S||b||battle||warClock.active||warKitSite===3||deadline.timeRemaining()<5||
     !station?.sentry.visible||document.hidden||!mt.player)return;
  const q=mt.player.position;
  if(Math.abs(q.x-x)+Math.abs(q.z-z)>1||warRegion(q.x,q.z,false)!==3)return;
  warKitSite=3;
  prepareWar().then(([mod])=>mod.preload(3)).catch(()=>{if(warKitSite===3)warKitSite=-1});
 })
}
function nearThrone(){
 const p=mt.player?.position;
 return !IS_MOBILE_DEVICE&&!!p&&S&&!b&&!lessonMode&&!mount&&!mt.sky?.flying&&!mt.tunnel&&!mt.journey&&!mt.race&&!mt.seat&&
  !mt.insideLoom&&!mt.duel?.active&&!ut.flockLost&&!warClock.active&&Math.abs(p.x+45)<157&&p.z< -756&&p.z> -1058&&
  Math.abs(p.y-mt.palaceDeck-pt)<110
}
function royalWar(){
 const before=buildSaveRecord(),history=mt.tirza??={},ratio=c.getPixelRatio();
 const scroll=letter(history),control=new AbortController(),token={mode:'letter',valley:true,frame(){},record:()=>before};
 if(y&&v>0)Et();
 const soundtrack=valleySound(warAudio,history.active?.audio);
 let settled=false,session;
 function reset(){
  for(const key in K)K[key]=false;
  G=P=N=ct=false;mt.duel?.cancel();k=0;mt.player.userData.staffSwing=0;mt.player.userData.strike=null;
 }
 reset();stopIdle();station?.reset();fieldMusic.stop();warStamp=null;battle=token;
 document.exitPointerLock?.();It();currentSheepBleatAudio?.pause();
 if(m&&w)w.gain.setTargetAtTime(0,m.currentTime,.1);
 function save(){
  const record=token.record();mt.tirza=record.tirza;
  return oo(true,record)
 }
 function finish(result){
  if(settled)return;
  settled=true;
  if(result){
   if(result.won)ut.money+=600;
   ut.respect=Math.max(0,Math.min(100,ut.respect+(result.won?30:-30)));
   before.state.money=ut.money;before.state.respect=ut.respect;
   before.tirza=mt.tirza={wins:(history.wins||0)+Number(result.won),last:result,best:Math.max(history.best||0,result.kills),active:null};
   before.savedAt=Date.now();oo(true,before)
  }else if(session)save()
 }
 function exit(main=false){
  soundtrack.stop();control.abort();scroll.close();reset();battle=null;restoreBattleRatio=ratio;warStamp=null;It();
  performanceState.lastDisplayAt=performanceState.nextDisplayAt=null;performanceState.nextHudAt=0;
  e('#notice').innerText='';$e();if(main)exitToMenu()
 }
 async function enlistTirza(){
  token.mode='prepare';soundtrack.enlist();scroll.load();
  try{
   const [[campaignMod,models,guard,civilian],mod]=await Promise.all([prepareWar(),import('./tirzaWar.js?v=3.50.8')]);
   session=await mod.launch({world:mt,battleOlives:loadOliveTreeModel,renderer:c,hero:mt.player,models,guard,civilian,campaignMod,soundtrack,save,finish,exit,active:history.active});
   token.record=()=>settled&&before.tirza?.last&&!before.tirza.active?before:{...before,savedAt:Date.now(),tirza:{...history,active:session.snapshot()}};
   token.mode='fight';token.frame=session.frame;control.abort();
   const cover=scroll.cover;
   const hide=()=>{cover.style.display='none'};
   if(matchMedia('(prefers-reduced-motion: reduce)').matches)hide();
   else cover.animate([{opacity:1},{opacity:0}],{duration:520,easing:'ease-in-out',fill:'forwards'})
    .finished.then(hide,hide);
   save()
  }catch(err){
   console.error('Tirza',err);exit();eo(warText('전투를 불러오지 못했습니다.','Could not load the battle.','טעינת הקרב נכשלה.'))
  }
 }
 function input(ev){
  if(ev.code==='F11')return;
  ev.stopImmediatePropagation();if(ev.cancelable)ev.preventDefault();
  if(token.mode!=='letter'||ev.type!=='keydown'||ev.repeat)return;
  if(ev.code==='KeyF')enlistTirza();
  if(ev.code==='Escape')exit()
 }
 for(const kind of ['keydown','keyup','mousedown','mouseup','wheel','contextmenu'])
  window.addEventListener(kind,input,{capture:true,signal:control.signal,passive:false})
}

function checkWar(stamp){
 if(!IS_MOBILE_DEVICE){
  const near=nearThrone();royalInvitation(near,mt.tirza);
  if((mt.tirzaStone||mt.tirza?.wins)&&mt.tirzaStone?.userData.history!==mt.tirza){
   memorial(t,mt,i);if(mt.tirzaStone)mt.tirzaStone.userData.history=mt.tirza
  }
 }
 const p=mt.player?.position;
 if(!p||!S||b||lessonMode||mt.journey||ut.flockLost||mt.sky?.flying||mt.insideLoom||mt.fitting?.active||absencePaused(p)){
  warStamp=null;return false;
 }
 const dt=warStamp==null?0:Math.max(0,Math.min(.5,(stamp-warStamp)/1000));warStamp=stamp;
 const site=warRegion(p.x,p.z,IS_MOBILE_DEVICE);
 station??=watch(i,te,loadSouthGateGuardModel,warAudio,IS_MOBILE_DEVICE);
 const d=mt.player.userData;
 const safe=!mt.swim&&!mt.float&&!mt.voyage&&!mt.seat&&!mt.buck&&!mt.duel?.active&&!specialSlingAttack.active&&!G&&!P&&!d.climb&&!d.inTent&&
  (mount||d.grounded)&&!threat()&&![mt.southGateGuard,mt.eastGateGuard].some(g=>g?.userData.alerted||g?.userData.chaseActivated);
 station.update(dt,p,site,safe);
 if(site===3&&safe&&!IS_MOBILE_DEVICE&&station.sentry.visible&&!joinNow&&
    !K.KeyW&&!K.KeyA&&!K.KeyS&&!K.KeyD&&!warClock.active)primeLakeWatch(p);
 const entry=enlist(warClock,station.choice,safe&&joinNow&&station.onDuty&&offerAvailable);
 joinNow=false;
 if(!entry)return false;
 startCampaign(entry);return true
}
async function startCampaign(entry){
 royalInvitation(false);
 station?.reset();joinNow=false;
 const tone=entry.state?null:horn(warAudio);
 const screen=document.createElement("canvas"),src=c.domElement;
 screen.width=src.width;screen.height=src.height;
 screen.style.cssText="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1850";
 const still=screen.getContext('2d');
 const capture=()=>{renderPlay(0);still.drawImage(src,0,0,screen.width,screen.height)};
 capture();e("#rendererHost").append(screen);
 const underlay=()=>{
  const pos=mt.player.position.clone();
  const a=performanceState,stats={};
  let anchor=null,revision=0,northernReach=0;
  const layer=backdrop(c),farCorner=new t.Vector3();
  stats.layer=layer.stats;
  function stream(p,across){
   anchor=p.clone();revision++;
   const old=mt.player.position.clone();
   mt.player.position.copy(p);
   try{
    mt.crossingView?.(p);mt.north?.frame(p,.016,null,true,true);
    mt.wadi?.update(p,.016);mt.east?.frame(mt.player,.016,0,false);
    mt.scree?.update(p.x,p.z);mt.jericho?.update(p,true);
    updateJerusalemBuildingLOD();
    mt.updateAcacias?.(p,true);mt.updateWaystones?.(p,n);
    updateSurfaceRange(p,1300);
    a.nextTreesAt=a.nextAdaptiveQualityAt=0;
   }finally{mt.player.position.copy(old)}
  }
  return {scene:i,ground(x,z){
    const ground=te(x,z);
    return z< -31135&&Lake.onPier(x,z)?Math.max(ground,Lake.surface+14):ground
   },inlet:Lake.inlet,water:Lake.surface,stream,
   walkable(x,z,y){
    if(rift.outside(x,z,12))return false;
    if(!Lake.onBridge(x,z)&&!Lake.onPier(x,z)&&((z< -29600&&Lake.distance(x,z)<2)||rift.depth(x,z)>6))return false;
    return !jt({x,z,y:(Lake.onPier(x,z)?Math.max(te(x,z),Lake.surface+14):te(x,z))+pt+y},12)
   },
   hide:[station?.pole,station?.sentry,mt.goalSite,mt.southGateGuard,mt.eastGateGuard,mt.camel,...mt.enemies,...mt.cityCitizens,...mt.projectiles],
   restoreTerrain(){layer.close();stream(pos)},
   advanceTerrain(){
    if(anchor?.z< -3800&&northernReach&&mt.north)
     mt.north.frame(anchor,.016,anchor,true,true,null,northernReach)
   },
   renderTerrain(camera){
    // Dedicated landscape camera. Keep the PC battle index buffers static
    // while the player turns, shakes the camera, or jumps.
    camera.userData.sweepTerrain=!IS_MOBILE_DEVICE;
    if(anchor.z<-3800){
     // warLand copies the real projection, not the source camera FOV.
     const m=camera.projectionMatrix.elements;
     const corner=camera.far*Math.hypot(1,1/m[0],1/m[5]);
     northernReach=corner+camera.position.distanceTo(anchor);
     mt.north?.frame(anchor,.016,camera.position,true,true,null,corner)
    }
    // Replace the leisure fleet at its berths only while the evacuation
    // vessels are docked. The harbour updates berth visibility every frame.
    if(entry.site===3&&Math.abs(anchor.z+33075)<1900){for(const ship of mt.north?.fleet||[])ship.visible=false}
    else if(anchor.z>=-3800&&anchor.x>3000)mt.east?.frame({position:anchor},.016,0,false);
    const shadows=c.shadowMap.autoUpdate,info=c.info,haze=i.fog?.density;
    if(haze!=null)i.fog.density=Math.max(haze,IS_MOBILE_DEVICE?.00094:.00067);
    c.shadowMap.autoUpdate=false;
    const auto=i.matrixWorldAutoUpdate;
    try{
     // Keep streaming even with a stationary camera. A replaced tile,
     // attached orchard or newly added object invalidates its backdrop.
     let signature=revision+'|'+haze+'|';
     if(!IS_MOBILE_DEVICE&&anchor.z< -3800&&mt.north&&!camera.userData.travel){
      signature+=lakeStamp(camera,mt.north.cells,i.children.length,30*north.unit,farCorner);
     }else{
      signature+=i.children.length;
      if(anchor.z< -3800&&mt.north)for(const tile of mt.north.cells.values())
       signature+=':'+tile.obj.geometry.id+(tile.detail?.visible?'v':'');
     }
     stats.calls=stats.tris=0;
     layer.pass(camera,signature,()=>{
      // A cache hit needs neither the landscape nor its matrix walk.
      // Propagate the latest transforms before each real terrain pass.
      if(auto){updateBranch(i);i.matrixWorldAutoUpdate=false}
      c.render(i,camera);stats.calls=info.render.calls;stats.tris=info.render.triangles
     });
    }finally{i.matrixWorldAutoUpdate=auto;c.shadowMap.autoUpdate=shadows;if(haze!=null)i.fog.density=haze}
   },stats
  }
 };

 const before=buildSaveRecord(),h=mt.player,d=h.userData;
 const reset=()=>{
  for(const k in K)K[k]=false;
  mobileInput.cancelAll?.();mobileInput.running=false;resetMobileMovement();
  G=P=N=ct=false;mt.duel?.cancel();k=0;d.staffSwing=0;d.strike=null;
 };
 stopIdle();reset();fieldMusic.stop();warStamp=null;
 battle={mode:'prepare',frame(){},record:()=>before};const savedMount=mount;
 if(!entry.state)oo(true,before);
 mount=null;
 function record(progress=battle?.snapshot?.()||warClock.active){
  return {...before,savedAt:Date.now(),campaign:{...warClock,active:progress}}
 }
 let settled=false;
 function settle(result){
  if(settled||result==null)return;
  settled=true;warClock.active=null;
  const gain=settleWar(ut,result);
  before.state.money=ut.money;before.state.respect=ut.respect;
  before.campaign={...warClock};oo(true,before);
  return gain
 }
 function exit(ratio,result,menu,cancel,retreat){
  if(retreat){
   warClock.suspended[entry.site]=retreat;warClock.active=null
  }else if(cancel){
   warClock.active=null;before.campaign={...warClock};oo(true,before)
  }else settle(result);
  mount=savedMount;restoreBattleRatio=ratio;warStamp=null;battle=null;reset();
  performanceState.lastDisplayAt=performanceState.nextDisplayAt=null;performanceState.nextHudAt=0;
  e('#notice').innerText='';
  if(retreat){
   if(mt.camel)stableCamel(false);
   if(mount)leaveMount(false);
   Jt(-45,-930,mt.palaceDeck);
   h.userData.lastSafePosition?.copy(h.position);h.userData.trackingPivot=null;
   h.rotation.y=B=Math.PI;I=IS_MOBILE_DEVICE?-Math.PI/4:-.16;
   mobileInput.movementYaw=mobileInput.desiredWorldHeading=B;
   updateJerusalemSheepHold();updateJerusalemBuildingLOD();Re();
   performanceState.nextTreesAt=performanceState.nextAdaptiveQualityAt=performanceState.nextOcclusionAt=0;
   oo(true)
  }
  $e();if(menu)exitToMenu();
 }
 try{
  const [{campaign},models,guard,civilian]=await prepareWar();
  const onset=tone?await tone:null;
  battle=campaign({onset,...underlay(),warned:true,cover:screen,entry,models,guard,civilian,renderer:c,world:mt,site:h.position.clone(),mobile:IS_MOBILE_DEVICE,
   audio:()=>y&&v>0?[m,M]:[],pauseAudio:()=>b||document.hidden||!y||!v,
   chime:()=>Ut(880,.19,.033,"sine",980),animate:updateRiggedAnimalAnimation,save:progress=>oo(true,record(progress)),record,settle,exit});
 }catch(err){
  screen.remove();console.error(err);exit(null,null);warClock.remaining=60;
  warClock.active=null;eo(warText('전투를 불러오지 못했습니다.','Could not load the battle.','טעינת הקרב נכשלה.'))
 }
}

let battle=null,restoreBattleRatio=null,battleCurtain=null;
function atOutpost(){
 return !!mt.outposts?.near&&!mt.race&&!mt.journey&&!mt.swim&&!mt.voyage&&!mt.float&&!mt.seat&&!mt.tunnel&&!mt.insideLoom&&!G&&!P&&!mount?.userData.warned;
}
let reducedBandit;
async function desertBandits(){
  if(reducedBandit)return [await loadBanditModel(),reducedBandit];
  // Neither rig depends on the other. Keep both requests local to PC participation.
  const [full,lod]=await Promise.all([loadBanditModel(),(async()=>{
    try{
      const glb=await new GLTFLoader().loadAsync('./assets/models/mobile/bandit_rigged_game.glb');
      const lod=finishHuman(prepareImportedAnimalModel(glb.scene),true);
      fitSword(lod);return lod;
    }catch(e){console.warn('Bandit LOD unavailable',e);return null}
  })()]);
  if(lod)reducedBandit=lod;
  return [full,lod||full];
}
async function challengeDesert(nestSite=null){
 let success=false;
 if(IS_MOBILE_DEVICE)return eo(warText('해당 게임은 PC에서만 할 수 있습니다','This game is available on PC only.','אפשר לשחק במשחק הזה במחשב בלבד.'));
 if(battle)return;
 const before=buildSaveRecord();
 const clear=()=>{
   stopIdle();N=ct=false;
   for(const key in K)K[key]=false;
   // A pending overworld hit must not fire on the first frame back.
   mt.duel?.cancel();fieldMusic.stop();k=0;mt.player.userData.staffSwing=0;mt.player.userData.strike=null;
 };
 clear();
 const entry=nestSite?null:mt.outposts.near;
 // Commit the next site with the reward. Reopening a save during the
 // result screen must never restore the cleared camp under the player.
 function retireCamp(){
   if(!entry||!mt.outposts.retire(entry))return false;
   before.outposts=mt.outposts.record();before.flock.away=absenceRecord();
   return true;
 }
 const reset=(ratio,curtain)=>{
   desertScore("exit");
   battleCurtain=curtain??null;
   restoreBattleRatio=ratio??null;
   battle=null;clear();performanceState.lastDisplayAt=null;performanceState.nextHudAt=0;
   e('#notice').innerText='';$e();if(success)mt.sky.won();
 };
 battle={frame(){}};
 desertScore("prepare");
 e('#notice').innerText=nestSite?warText("둥지 방어 준비 중…","Preparing nest defense…","מכינים את הגנת הקן…"):warText('광야의 용사 준비 중…','Preparing the encounter…','הקרב בהכנה…');
 try{
  const [{encounter},models]=await Promise.all([import('./warrior.js?v=3.48.3'),desertBandits()]);
  battle=encounter({score:desertScore,bandits:()=>models,renderer:c,world:mt,worldScene:i,site:nestSite||entry.group.position,nest:!!nestSite,animate:updateRiggedAnimalAnimation,
   audio:()=>y&&v>0?[m,M]:[],state:ut,exit:reset,
   complete(win,coins,respect){
    if(nestSite){success=win;return}
    if(!retireCamp())return;
    if(!win){oo(true,before);return}
    ut.money=Math.min(1e7,ut.money+coins);ut.respect=Math.min(100,ut.respect+respect);
    before.state.money=ut.money;before.state.respect=ut.respect;oo(true,before);
   }});
 }catch(error){console.error(error);reset();eo(warText('전투를 불러오지 못했습니다. 다시 시도하세요.','Could not load battle. Try again.','טעינת הקרב נכשלה. נסו שוב.'))}
}
function interact(){
  if(mt.race)return;
  if(mt.crossing||mt.buck)return;
  if(!S || b || specialSlingAttack.active || at.active || !mt.player)return;
  if(mt.sky?.flying){mt.sky.key("KeyF");return}
  if(nearThrone()){royalWar();return}
  if(joinNow)return;
  if(station?.prompt&&offerAvailable){joinNow=true;return}
  if(mt.sky?.use())return;
  if(mt.insideLoom){if(!mt.fitting?.active)useLoom();return;}
  if(mt.tunnel){useTunnel();return;}
  if(mt.loomHouse&&loomNearby()){enterLoom();return;}
  const localPen=regionalPen();if(localPen){northDeal(localPen);return;}
  if(atOutpost())return challengeDesert();
  if(mount){dismount();return;}
  if(mt.voyage){leaveShip();return}
  if(canRaceLake())return challengeRoof(true);
  const vessel=nearbyShip();
  if(vessel){boardShip(vessel);return}
  if(mt.swim){
    const w=mt.swim;w.deep=!w.deep;
    if(!w.deep)stopDiveFight(w);
    else if(!w.briefed){
      w.briefed=true;
      eo(IS_MOBILE_DEVICE?"주먹 버튼으로 반격 · 5칸 충전 후 필살기":"좌클릭 또는 J로 반격 · 5칸 충전 후 필살기");
    }
    Re();return;
  }
  if(canSwim()){
    stopIdle();
    const entry=mt.player.position.clone();
    mt.swim={entry,phase:0,drop:Lake.surface-entry.y,blend:0,deep:false};
    mt.east.splash(entry.x,entry.z,true);return;
  }
  if(mt.float){mt.float.leave=true;return;}
  if(mt.camel&&nearbyCamel()){boardCamel();return;}
  if(canFloat()){
    stopIdle();
    mt.float={progress:0,time:0,yaw:mt.player.rotation.y,heading:B};
    return;
  }
  if(mt.seat){leaveBench();return;}
  if(mt.cityCitizens?.length&&!G&&!P&&raceHost(mt))return challengeRoof();
  if(mt.player.userData?.grounded){
    const seat=nearestBench();
    if(seat){sitOnBench(seat);return;}
  }
  if(mt.gihon){
    const door=tunnelDoor();
    if(door>=0){crossPassage(()=>enterTunnel(door));return;}
  }
  if(mt.sheepShop && nearSheepPen()){penOptions();return;}
  if(nearMarket()){openMarket();return;}
  const sheep=nearbyMount();
  if(!sheep)return;
  mount=sheep;
  mount.userData.hop=null;
  mount.userData.bob=0;
  const p=mt.player.position,q=mount.position;
  p.set(q.x,te(q.x,q.z)+pt,q.z);
  mt.player.userData.lastSafePosition?.copy(p);
}
function updateInteractionPrompt(){
  streetArrow();
  const active=!mt.buck&&!at.active&&!specialSlingAttack.active&&!b&&!G;
  const pen=active&&!mount&&nearSheepPen();
  const market=active&&!mount&&!pen&&nearMarket();
  const door=active?tunnelDoor():-1;
  const localPen=active&&!market&&regionalPen();
  const otherPen=localPen&&mt.northernPen&&localPen.id!==mt.northernPen.id;
  const vessel=active&&nearbyShip();
  const localLabel=(active&&mt.sky?.prompt())||(active&&atOutpost()?warName()+warText(" 참여"," · Join"," · הצטרפות"):active&&canRaceLake()?lakeRaceTitle():active&&mt.voyage?"배에서 내리기":vessel?(vessel.userData.sail?"돛배 타기":"나룻배 타기"):active&&mt.swim?(mt.swim.deep?"수면으로":"잠수하기"):active&&canSwim()?"수영하기":active&&!mount&&!G&&!P&&raceHost(mt)?raceText("ask"):active&&!market && (localPen?(otherPen||mt.boarded&&!mt.northernPen?"가축 보호소":mt.northernPen?"동물 찾기 · 무료":"동물 맡기기 · 50셰켈"):isCamel()?"낙타에서 내리기":nearbyCamel()?"낙타 타기":mt.float?"유영 끝내기":canFloat()?"유영하기":loomNearby()?loomText("enter"):mt.seat?"일어나기":nearestBench()?"벤치에 앉기":door>=0?"찌노르 들어가기":mount?"양에서 내리기":pen?"가축 상점":nearbyMount()?"양 타기":""));
  // At Tiberias the race occupies the centre of the arch. The flanking
  // sentry takes precedence only on his side, never over a shop or boat.
  const atWatch=station?.onDuty&&canRaceLake()&&localLabel===lakeRaceTitle()&&
    (Math.abs(mt.player.position.x-7850)<100?Math.abs(mt.player.position.x-7850):Math.abs(mt.player.position.z+33270))>32;
  offerAvailable=!!(active&&!market&&!mount&&!mt.tunnel&&!mt.insideLoom&&station?.prompt&&(!localLabel||atWatch));
  const label=offerAvailable?station.prompt:localLabel;
  e("#marketPrompt").classList.toggle("hidden",!market||!!label);
  if(market)hudValue("#marketPrompt span",ut.respect>90?"남문 상점 · 존중 할인 10%":"남문 상점");
  const prompt=e("#sheepPrompt");
  const tired=e("#rideWarning");
  const warningOn=!!(mount?.userData.warned&&mount.userData.rideTime>=88.5&&!mt.buck);
  if(tired.hidden===warningOn)tired.hidden=!warningOn;
  prompt.classList.toggle("hidden",!label);
  prompt.classList.toggle("seated",!!vessel||!!mt.voyage||!!localPen||!!mt.seat||!!mt.swim||canSwim());
  if(label){
    const span=prompt.querySelector("span"),value=marketText(label);
    if(span.textContent!==value){span.dataset.rawValue="";span.textContent=value;}
  }
}
function followTouchHeading(e,insideCitySteering){
          const cameraTurn =
            t.MathUtils.euclideanModulo(
              mobileInput.desiredWorldHeading - B + Math.PI,
              2 * Math.PI,
            ) -
            Math.PI;
          if(Math.abs(cameraTurn)<.006)return;
          const maximumCameraTurn=(insideCitySteering ? .78 : .98)*e*mobileInput.magnitude;
          const weightedCameraTurn=cameraTurn*(1-Math.exp(-2.6*e));
          B += t.MathUtils.clamp(
            weightedCameraTurn,
            -maximumCameraTurn,
            maximumCameraTurn,
          );
          B = t.MathUtils.euclideanModulo(B + Math.PI, Math.PI * 2) - Math.PI;
}
function rideFrame(hero,x,z,dt,running,animal=mount,raceClock){
  const p=hero.position,travel=Math.hypot(p.x-x,p.z-z),data=animal.userData;
  data.runPhase+=travel*.067;
  data.bob=Math.abs(Math.sin(data.runPhase))*Math.min(2,travel/Math.max(dt,1e-4)*.008);
  animal.position.set(p.x,p.y-pt+1+data.bob,p.z);
  animal.rotation.set(0,hero.rotation.y-Math.PI/2,0);
  data.lastPos?.copy(animal.position);
  updateRiggedAnimalAnimation(animal,travel>.04,running?1:.48,false,raceClock);
  if(raceClock!==undefined){
    hero.userData.poseJump?.(0,1,0,true);
    const h=hero.userData.bodyRoot;
    const seat=town.sheepHeight(data.modelScale)*.78-pt+data.bob;
    h.position.y=t.MathUtils.lerp(h.position.y,hero.userData.bodyBaseY+seat/hero.scale.y,Math.min(1,12*dt));
    return;
  }
  data.rideTime=(data.rideTime||0)+dt;
  if(data.rideTime>=88.5&&!data.warned){data.warned=true;eo("양이 지쳤습니다");}
  if(data.rideTime>=90-1e-6&&!mt.buck&&!specialSlingAttack.active){
    G=P=N=false;
    e("#crosshair").style.display=e("#charge").style.display="none";
    mt.buck={animal,time:0,start:p.clone(),base:p.y-pt+1,yaw:hero.rotation.y,seat:town.sheepHeight(data.modelScale)*.78};
  }
  if(!mt.buck&&!hero.userData.specialSlingPlaying)hero.userData.poseJump?.(0,1,0,true);
  if(!data.importedSheepModel)data.legs?.forEach((leg,k)=>{
    leg.rotation.z=travel>.04?Math.sin(data.runPhase+(k===1||k===2?Math.PI:0))*.55:0;
  });
}

function penOptions(){
 if(!nearSheepPen()||mount||b||!S)return;
 mobileInput.cancelAll?.();resetMobileMovement();
 for(const key of Object.keys(K))K[key]=false;
 ct=N=mobileInput.running=false;
 b=true;
 document.exitPointerLock?.();
 e("#sheepPrompt").classList.add("hidden");
 e("#penMenu").classList.remove("hidden");
 showPen();
 e(mt.boarded?"#boardFlock":"#buyOne").focus();
}
function showPen(){
 const buy=e("#buyOne"),board=e("#boardFlock");
 const camel=e("#buyCamel");
 camel.hidden=!!mt.camel;
 camel.textContent=marketText(mt.camelOwned?"낙타 찾기 · 무료":ut.respect>90?"낙타 구매 · 450셰켈 · 존중 할인 10%":"낙타 구매 · 500셰켈");
 buy.hidden=!!mt.boarded;
 buy.textContent=marketText(ut.respect>90?"양 구매 · 90셰켈 · 존중 할인 10%":"양 구매 · 100셰켈");
 board.textContent=marketText(mt.northernPen?"맡긴 보호소에서 동물을 찾아주세요.":mt.boarded?"양 떼 찾기 · 무료":"양 떼 모두 맡기기 · 150셰켈");
 e("#penMoney").textContent=ut.money+" "+marketText("셰켈")+"   ·   "+marketText("양 떼")+" "+mt.sheep.length;
 e("#penInfo").textContent=marketText(mt.northernPen?"맡긴 보호소에서 동물을 찾아주세요.":mt.boarded?"남문 가축 상점에서 양 떼를 돌보고 있습니다.":"맡긴 양은 물을 마시며 안전하게 기다립니다.");
}
function closePen(){
 e("#penMenu").classList.add("hidden");b=false;
 if(!IS_MOBILE_DEVICE)c.domElement.requestPointerLock?.()?.catch?.(()=>{});
}
function shelter(){
 dropHold();
 mt.boarded=citySheepWaitingForPickup=true;rest=null;ut.thirst=100;
 for(const s of mt.sheep){
  Object.assign(s.userData,{jerusalemHoldSlot:null,feeding:null,safeHold:true,cityGateHold:true,hop:null,fear:0,recallUntil:0});
 }
 mt.sheep.forEach(parkSheepAtJerusalemHold);
}
function penDeal(board){
 if(mt.northernPen){e("#penInfo").textContent=marketText("맡긴 보호소에서 동물을 찾아주세요.");return;}
 if(e("#penMenu").classList.contains("hidden")||!nearSheepPen()||!b)return;
 if(board){
  if(mt.boarded){
   mt.boarded=false;releaseForCall();kt("sheep");eo("양 떼를 찾았습니다.");
  }else{
   if(nightWatch.active){e("#penInfo").textContent=marketText("야간 경비를 마친 뒤 맡길 수 있습니다.");return;}
   if(ut.money<150){e("#penInfo").textContent=marketText("셰켈이 부족합니다.");return;}
   ut.money-=150;shelter();eo("남문 가축 상점에서 양 떼를 돌보고 있습니다.");
  }
  $e();closePen();oo(true);
 }else if(!mt.boarded){tryBuySheep();closePen();}
}
e("#buyOne").onclick=()=>penDeal(false);
e("#buyCamel").onclick=bringCamel;
e("#boardFlock").onclick=()=>penDeal(true);
e("#penExit").onclick=closePen;

function tryBuySheep() {
  if(mt.boarded)return false;
  if(!nearSheepPen() || at.active || specialSlingAttack.active)return false;
  if (mt.sheep.length>=30) {
    eo("양은 최대 30마리까지 살 수 있습니다.");
    return true;
  }
  const cost=salePrice(100);
  if (ut.money < cost) { eo("양 한 마리는 "+cost+"셰켈입니다. 셰켈이 부족합니다."); return true; }
  const slot=findJerusalemSheepHoldSlot(mt.sheep.length,true);
  if(!slot) {eo("양 대기장에 빈자리가 없습니다.");return true;}
  const sheep=Se(mt.sheep.length);
  sheep.position.set(slot.x,te(slot.x,slot.z)+1,slot.z);
  sheep.userData.lastPos.copy(sheep.position);
  ut.money-=cost;
  sheep.userData.recallUntil = performance.now()+15000;
  eo("양 한 마리를 "+cost+"셰켈에 샀습니다. 현재 " + mt.sheep.length + "마리");
  $e();
  return true;
}
function nearSheepPen(){
  const shop=mt.sheepShop?.position,p=mt.player?.position;
  if(!shop || !p)return false;
  const dx=p.x-shop.x,dz=p.z-shop.z;
  return Math.abs(dx)<=85 && dz>=20 && dz<=156 && Math.abs(p.y-pt-shop.y)<28;
}
function updateRockRespawns(now) {
  if (!mt.player || now < (ut.nextRockSpawnAt || 0)) return;
  ut.nextRockSpawnAt = now + 10000 + Math.random()*9000;
  const total = mt.rocks.length;
  if (total >= 99) return;
  const qualities=["거친 돌","둥근 돌","좋은 돌","큰 돌"];
  let made=0;
  for (let tries=0; tries<100 && made<4 && total+made<99; tries++) {
    const angle=Math.random()*Math.PI*2, dist=850+Math.random()*1800;
    const x=mt.player.position.x+Math.sin(angle)*dist, zc=mt.player.position.z+Math.cos(angle)*dist;
    if (isInsideTempleCourt(x,zc,28) || Math.abs(x)>3300 || Math.abs(zc)>3300 || jt(new t.Vector3(x,te(x,zc)+4,zc),16) || he(x,zc)>0.5) continue;
    if(scarceStones(x,zc)&&Math.random()>.12)continue;
    if(be(qualities[Math.floor(Math.random()*qualities.length)],x,zc))made++;
  }
}

function removeSheepFromFlock(sheep, attacker) {
  if (!sheep || !mt.sheep.includes(sheep) || sheep.userData.safeHold || nightWatch.active) return !1;
  const index = mt.sheep.indexOf(sheep);
  if (index < 0) return !1;
  if (nightWatch.active) nightWatch.perfect=false;
  if(mount===mt.sheep[index])mount=null;
  mt.sheep.splice(index, 1);
  if(sheep.userData.rideable)chooseRiders();
  i.remove(sheep);
  kt("sheep");
  Ae(sheep.position, "enemy");
  if (attacker?.userData) {
    attacker.userData.targetEntity = null;
    attacker.userData.nextTargetAt = 0;
    attacker.userData.nextSheepAttackAt = performance.now() + 1300;
  }
  const remaining = mt.sheep.length;
  if (remaining > 0) {
    eo("맹수가 양 한 마리를 공격했습니다. 남은 양 " + remaining + "마리");
  }
  return !0;
}

function triggerFlockGameOver() {
  if (ut.flockLost) return;
  ut.flockLost = !0;
  ut.money = 0;
  ut.respect = 0;
  ut.skill = 0;
  ut.stones = 0;
  ut.missionDone = !1;
  ut.cheatUsed = !1;
  clearStoredGameSave();
  $e();
  b = !0;
  e("#gameOver").classList.remove("mission-fail");
  trackDefeat("flock");
  e("#gameOverTitle").textContent = "모든 양을 잃었습니다";
  e("#gameOverText").textContent =
    "양 떼를 모두 잃어 셰켈과 존중을 포함한 모든 진행 상황이 초기화되었습니다. 처음부터 다시 시작하십시오.";
  e("#gameOver").classList.remove("hidden");
  document.exitPointerLock?.();
  setTimeout(() => ke(e("#gameOver"), 0), 0);
}
function Ae(e, o = "ground") {
  mt.impacts.burst(e,o);
  kt("target" === o ? "pickup" : "staff");
}
function canTriggerSpecialSlingAttack() {
  const player = mt.player;
  return !!(
    player &&
    !at.active &&
    (player.userData.specialSlingReady || forkOwned) &&
    (!playerInCity(0)||mt.enemies.some(a=>a.userData.type==="bandit"&&a.userData.hp>0))
  );
}
function findSpecialSlingAnimalTarget() {
  if (!canTriggerSpecialSlingAttack()) return null;
  const cameraDirection = new t.Vector3();
  r.getWorldDirection(cameraDirection).normalize();
  let best = null;
  let bestScore = -Infinity;
  for (const enemy of mt.enemies) {
    if(enemy.userData.hp<=0)continue;
    const aimPoint = enemy.position.clone().add(new t.Vector3(0, 28, 0));
    const offset = aimPoint.sub(r.position);
    const distance = offset.length();
    if (distance < 70 || distance > 1200) continue;
    const alignment = offset.normalize().dot(cameraDirection);
    if (alignment < 0.48) continue;
    const score = alignment * 2.2 - distance / 1500;
    if (score > bestScore && banditSight(enemy.position,heroFeet())) {
      bestScore = score;
      best = enemy;
    }
  }
  return best;
}
function playSpecialSlingChargeAudio() {
  if (!y) return;
  Rt();
  if (!m || !M) return;
  const now = m.currentTime;
  const voiceGain = m.createGain();
  const voiceFilter = m.createBiquadFilter();
  voiceFilter.type = "lowpass";
  voiceFilter.frequency.setValueAtTime(1250, now);
  voiceGain.gain.setValueAtTime(0.0001, now);
  voiceGain.gain.exponentialRampToValueAtTime(0.12 * v, now + 0.18);
  voiceGain.gain.setValueAtTime(0.105 * v, now + 2.18);
  voiceGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.82);
  voiceGain.connect(voiceFilter).connect(M);
  for (const [frequency, volume] of [
    [118, 0.8],
    [236, 0.31],
    [354, 0.12],
  ]) {
    const oscillator = m.createOscillator();
    const gain = m.createGain();
    oscillator.type = frequency === 118 ? "sawtooth" : "triangle";
    oscillator.frequency.setValueAtTime(frequency, now);
    oscillator.frequency.linearRampToValueAtTime(frequency * 1.22, now + 2.72);
    gain.gain.value = volume;
    oscillator.connect(gain).connect(voiceGain);
    oscillator.start(now);
    oscillator.stop(now + 2.86);
  }
  const energyOscillator = m.createOscillator();
  const energyGain = m.createGain();
  const energyFilter = m.createBiquadFilter();
  energyOscillator.type = "sine";
  energyOscillator.frequency.setValueAtTime(72, now);
  energyOscillator.frequency.exponentialRampToValueAtTime(690, now + 2.8);
  energyFilter.type = "bandpass";
  energyFilter.frequency.setValueAtTime(620, now);
  energyFilter.frequency.exponentialRampToValueAtTime(2100, now + 2.8);
  energyFilter.Q.value = 5;
  energyGain.gain.setValueAtTime(0.0001, now);
  energyGain.gain.exponentialRampToValueAtTime(0.105 * v, now + 0.22);
  energyGain.gain.setValueAtTime(0.09 * v, now + 2.18);
  energyGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.86);
  energyOscillator.connect(energyFilter).connect(energyGain).connect(M);
  energyOscillator.start(now);
  energyOscillator.stop(now + 2.9);
}
function showSpecialAttackAnnouncement() {
  const announcement = e("#specialAttackAnnouncement");
  if (!announcement) return;
  announcement.textContent =
    window.ShepherdI18n?.tr?.("필살기가 발동되었습니다!") ||
    "필살기가 발동되었습니다!";
  // finishSpecialSlingAttack removes this class before the next cast.
  announcement.classList.add("show");
}
function createSpecialSlingEnergy() {
  const player = mt.player;
  if (!player) return;
  let group=player.userData.powerAura;
  if(!group){
    // One cached draw. Each ribbon fades to transparent at both ends and edges.
    const plane=new t.PlaneGeometry(1,1,144,3);
    const material=new t.ShaderMaterial({
      transparent:true,depthWrite:false,side:t.DoubleSide,blending:t.AdditiveBlending,
      uniforms:{age:{value:0},power:{value:0}},
      vertexShader:`
        uniform float age;
        varying vec2 trail;
        void main(){
          float u=uv.x,across=uv.y*2.-1.;
          float strand=float(gl_InstanceID);
          float a=u*(10.+strand*1.6)+strand*2.0944-age*(4.7+strand*.67);
          float lat=(u-.5)*2.64+across*.15+.035*sin(age+a);
          float radius=40.4*cos(lat);
          vec3 p=vec3(cos(a)*radius,40.4*sin(lat),sin(a)*radius);
          trail=vec2(u,across);
          gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
        }`,
      fragmentShader:`
        varying vec2 trail;
        uniform float age,power;
        void main(){
          float u=trail.x,d=trail.y;
          float taper=smoothstep(0.,.16,u)*(1.-smoothstep(.82,1.,u));
          float wave=.68+.32*cos(11.*u-age*7.);
          float halo=exp(-5.*d*d),line=exp(-146.*d*d);
          vec3 light=vec3(.045,.48,1.)*halo*.63+vec3(.74,.95,1.)*line;
          gl_FragColor=vec4(light,taper*wave*power*(1.-.7*smoothstep(.67,.82,u)));
        }`
    });
    material.forceSinglePass=true;
    group=new t.InstancedMesh(plane,material,3);
    group.name="Spiralling light";group.frustumCulled=false;
    const shell=new t.Mesh(new t.SphereGeometry(40,IS_MOBILE_DEVICE?24:44,IS_MOBILE_DEVICE?16:28),
      new t.ShaderMaterial({uniforms:material.uniforms,transparent:true,depthWrite:false,blending:t.AdditiveBlending,
        vertexShader:`varying float edge;
          void main(){vec4 p=modelViewMatrix*vec4(position,1.);
            edge=1.-max(0.,dot(normalize(normalMatrix*normal),normalize(-p.xyz)));
            gl_Position=projectionMatrix*p;}`,
        fragmentShader:`varying float edge;uniform float power,age;
          void main(){float f=pow(edge,2.4);
            gl_FragColor=vec4(mix(vec3(.012,.31,1.),vec3(.1,.65,1.6),f),
              (.105+.58*f)*power*(.94+.06*sin(age*6.)));}`}));
    shell.name="Blue charge veil";group.add(shell);
    (i.userData.prewarm??=[]).push(group,shell);
    player.add(group);player.userData.powerAura=group;
  }
  group.scale.setScalar(1/player.scale.y);group.visible=true;
  group.position.y=isCamel()?player.userData.bodyRoot.position.y:0;
  group.material.uniforms.age.value=group.material.uniforms.power.value=0;
  specialSlingAttack.energyGroup = group;

  const rightHand = player.userData.importedAvatar?.getObjectByName("R_Hand");
  if (rightHand && !forkOwned && !specialSlingAttack.club) {
    const heldStone = player.userData.powerStone??=stoneMesh(.034,IS_MOBILE_DEVICE);
    heldStone.name = "SpecialSlingHeldStone";
    heldStone.position.set(0.012, 0.065, 0.018);
    heldStone.scale.set(1.1, 0.86, 0.94);
    if(!heldStone.parent)rightHand.add(heldStone);
    heldStone.visible=true;
    specialSlingAttack.heldStone = heldStone;
  }
}
function hideSpecialSlingVisuals(){
  const a=specialSlingAttack;
  if(a.energyGroup)a.energyGroup.visible=false;
  if(a.heldStone)a.heldStone.visible=false;
  a.energyGroup=a.heldStone=null;
}
function launchSpecialSlingStone() {
  const target = specialSlingAttack.target;
  const player = mt.player;
  if (!player) return;
  const hasTarget = !!(
    specialSlingAttack.targetLocked &&
    target?.userData.hp > 0 &&
    mt.enemies.includes(target)
  );
  player.userData.releaseSpecialSlingAnimation?.();
  const origin = new t.Vector3();
  if(forkOwned && player.userData.bodyRoot?.userData.forkTip)player.userData.bodyRoot.userData.forkTip.getWorldPosition(origin);
  else if (specialSlingAttack.heldStone)
    specialSlingAttack.heldStone.getWorldPosition(origin);
  else origin.copy(player.position).add(new t.Vector3(0, 78, 0));
  const direction = hasTarget
    ? target.position
        .clone()
        .add(new t.Vector3(0, 28, 0))
        .sub(origin)
        .normalize()
    : specialSlingAttack.aimDirection.clone().normalize();
  if (direction.lengthSq() < 0.001)
    direction.set(Math.sin(player.rotation.y), 0, Math.cos(player.rotation.y));
  const stone = stoneMesh(ut.quality==="큰 돌"?7:5.5,IS_MOBILE_DEVICE,ut.quality,true);
  stone.position.copy(origin);
  stone.castShadow = true;
  stone.userData = {
    velocity: direction.multiplyScalar(1580),
    life: hasTarget ? 2.6 : 4,
    damage: hasTarget
      ? Math.max(180, (target.userData.maxHp || target.userData.hp) * 2)
      : 180,
    previous: origin.clone(),
    special: true,
    specialTarget: hasTarget ? target : null,
  };
  const trail = mt.impacts.trail(origin,true);
  stone.userData.trail = trail;
  i.add(trail, stone);
  mt.projectiles.push(stone);
  specialSlingAttack.projectile = stone;
  specialSlingAttack.released = true;
  if (specialSlingAttack.heldStone)
    specialSlingAttack.heldStone.visible = false;
  const overlay = e("#specialAttackOverlay");
  overlay?.classList.add("release");
  Ut(92, 0.24, 0.12, "sawtooth", -45);
  setTimeout(() => Ut(310, 0.22, 0.08, "sine", 720), 45);
}
function applySpecialSlingImpact(stone, target) {
  if (
    !stone?.userData.special ||
    stone.userData.specialImpactApplied ||
    !target ||
    target.userData.hp <= 0
  )
    return false;
  stone.userData.specialImpactApplied = true;
  stone.userData.life = 0;
  const bandit=target.userData.type==="bandit";
  if(bandit)hurtBandit(target,stone.userData.damage);else target.userData.hp-=stone.userData.damage;
  ut.skill = Math.min(50, ut.skill + 2);
  Ae(stone.position, "enemy");
  triggerCombatFeedback("hit");
  const now = performance.now();
  combatFeedback.shakeUntil = now + 390;
  combatFeedback.shakeDuration = 390;
  combatFeedback.shakeStrength = 7.2;
  eo(target.userData.label + "에게 필살기 명중!");
  Ut(58, 0.32, 0.13, "triangle", -24);
  if(!bandit&&target.userData.hp<=0)Ue(target);
  return true;
}
function finishSpecialSlingAttack() {
  if (!specialSlingAttack.active) return;
  specialSlingAttack.active = false;
  specialSlingAttack.club=false;
  specialSlingAttack.target = null;
  specialSlingAttack.targetLocked = false;
  specialSlingAttack.released = false;
  specialSlingAttack.projectile = null;
  mt.player?.userData.stopSpecialSlingAnimation?.();
  hideSpecialSlingVisuals();
  const overlay = e("#specialAttackOverlay");
  overlay?.classList.remove("active", "release");
  e("#specialAttackAnnouncement")?.classList.remove("show");
  if (r) {
    r.fov = specialSlingAttack.previousFov || F[A].fov;
    r.updateProjectionMatrix();
  }
}

const fieldMusic=score();
let musicCheck=0;
function threat(){
  if(mt.race||mt.journey||mt.tunnel||mt.insideLoom||at.active||mt.swim||mt.voyage||mt.float||battle)return null;
  const p=mt.player?.position;
  if(p)for(const enemy of mt.enemies)
    if(enemy.userData.hp>0&&p.distanceToSquared(enemy.position)<1550**2)return enemy;
  return null;
}
function updateScore(dt){
  if(!y||!v||document.hidden||b||!S||battle){
    if(fieldMusic.playing)fieldMusic.pause();musicCheck=0;return;
  }
  if((musicCheck-=dt)>0)return;
  musicCheck=.16;
  const a=threat();
  if(!a){fieldMusic.stop();return}
  if(!m)Rt();
  fieldMusic.sync(a.userData.type==="bandit"?"alley":"wild",m,M);
}
window.addEventListener("blur",()=>{K.KeyJ=false;mt.duel?.cancel()});
document.addEventListener("visibilitychange",()=>{if(document.hidden){K.KeyJ=false;mt.duel?.cancel();fieldMusic.pause()}musicCheck=0});
function earnCharge(key){
  if(mt.journey||at.active||mt.race||battle||ut[key]>=fullCharge)return;
  ut[key]=(ut[key]||0)+1;showWeaponCharge();
  if(ut[key]===fullCharge)eo("필살기 준비 완료");
}
function fieldReady(){
  return L==="staff"&&!mount&&!G&&!P&&!specialSlingAttack.active&&!mt.journey&&!mt.race&&!battle&&
    !mt.insideLoom&&!mt.crossing&&!mt.buck&&!!mt.duel&&clubEligible();
}
function beginField(input){
  const hero=mt.player;
  if(k>0||mt.duel.held!==null)return;
  if(ut.clubCharge===fullCharge){
    if(!mt.duel.active&&startSpecialSlingAttack(null,1,new t.Vector3(Math.sin(hero.rotation.y),0,Math.cos(hero.rotation.y)),true)){
      ut.clubCharge=0;showWeaponCharge();
    }
    return;
  }
  mt.duel.press(input);
}
function repel(enemy,x,z,travel,heavy){
  if(mt.journey)return;
  const p=enemy.position,d=enemy.userData;
  const goal={x:p.x+x*travel,z:p.z+z*travel};
  if(mt.huntGuide.clear(p,goal,17)){p.x=goal.x;p.z=goal.z}
  endJump(enemy,te,heavy?.75:.35);
  d.recoil=d.recoilMax=heavy?.49:.21;d.huntPath=null;d.huntRefresh=0;
}
function landClub(a){
  const hero=heroFeet(),heading=mt.player.rotation.y,ux=Math.sin(heading),uz=Math.cos(heading);
  const heavy=a.mode==="charge"||a.step===5||a.mode==="slam";
  let hits=0;
  for(const enemy of mt.enemies){
    const data=enemy.userData;
    if(data.hp<=0)continue;
    const bandit=data.type==="bandit",q=bandit?fighter(enemy):enemy.position;
    const x=q.x-hero.x,z=q.z-hero.z,r=Math.hypot(x,z);
    if(r>a.range||Math.abs(q.y-hero.y)>52||(r>1&&(ux*x+uz*z)<a.arc*r)||!banditSight(hero,q))continue;
    if(bandit){
      hurtBandit(enemy,a.power,true);
      if(heavy&&data.hp>0)q.stun=.36;
    }else{
      data.hp=Math.max(0,data.hp-a.power);
      if(data.hp)repel(enemy,r?x/r:ux,r?z/r:uz,heavy?36:7,heavy);
      else Ue(enemy);
    }
    if(++hits<=(IS_MOBILE_DEVICE?1:3)){
      const contact=Math.min(r,bandit?11:town.shoulders[data.type]*.85)/(r||1);
      mt.impacts.burst(new t.Vector3(hero.x+x*(1-contact),q.y+(bandit?34:town.shoulders[data.type]*.76),hero.z+z*(1-contact)),"club");
    }
  }
  if(a.mode==="slam"){
    mt.impacts.burst(new t.Vector3(hero.x,hero.y+3,hero.z),"crush");
    Ut(112,.24,.11,"triangle",-73);
  }
  if(!hits)return false;
  earnCharge("clubCharge");kt("staff");triggerCombatFeedback("hit");
  if(heavy)combatFeedback.shakeStrength=Math.max(combatFeedback.shakeStrength,IS_MOBILE_DEVICE?4.3:6.2);
  return true;
}
function clubEligible(){
  const d=mt.player?.userData;
  return !!d?.grounded&&(!mount||isCamel())&&!mt.seat&&!mt.float&&!mt.voyage&&!mt.swim&&!d.climb&&!at.active&&!mt.tunnel&&
    (!playerInCity(0)||mt.enemies.some(b=>b.userData.type==="bandit"&&b.userData.hp>0));
}
function clubImpact(player,forward){
  specialSlingAttack.released=true;
  const hero=heroFeet();
  let hit=null;
  for(const enemy of mt.enemies){
    const data=enemy.userData;
    if(data.hp<=0)continue;
    const offset=enemy.position.clone().sub(player.position);
    if(Math.abs(offset.y+pt)>50)continue;
    offset.y=0;
    if(offset.lengthSq()>183**2||offset.normalize().dot(forward)<-.15)continue;
    const bandit=data.type==="bandit",foot=bandit?fighter(enemy):enemy.position;
    if(!banditSight(foot,hero))continue;
    hit=data.label;
    Ae(enemy.position.clone().add(new t.Vector3(0,25,0)),"enemy");
    if(bandit)hurtBandit(enemy,180,true);
    else {
      data.hp-=180;
      if(data.hp<=0)Ue(enemy);
    }
  }
  if(!hit&&!threat())for(const guard of [mt.southGateGuard,mt.eastGateGuard]){
    if(!guard||Math.abs(guard.position.y-hero.y)>50)continue;
    const v=guard.position.clone().sub(player.position);v.y=0;
    if(v.lengthSq()<=183**2&&v.normalize().dot(forward)>-.15&&banditSight(guard.position,hero)){
      hitSouthGateGuard(guard);triggerCombatFeedback("hit");
    }
  }
  Ut(190,.18,.08,"triangle",-145);
  if(hit){
    kt("staff");triggerCombatFeedback("hit");
    Object.assign(combatFeedback,{shakeUntil:performance.now()+330,shakeDuration:330,shakeStrength:6});
    eo(hit+"에게 필살기 명중!");
  }
}
function startSpecialSlingAttack(target, charge, aimDirection,club=false) {
  const player = mt.player;
  if (!player || !(club?clubEligible():canTriggerSpecialSlingAttack())) return false;
  specialSlingAttack.club=club;
  const validTarget = !!(
    target?.userData.hp > 0 &&
    mt.enemies.includes(target)
  );
  const shotDirection = validTarget
    ? target.position
        .clone()
        .add(new t.Vector3(0, 28, 0))
        .sub(player.position)
        .normalize()
    : aimDirection?.clone?.().normalize() || new t.Vector3(0, 0, 1);
  if (shotDirection.lengthSq() < 0.001)
    shotDirection.set(
      Math.sin(player.rotation.y),
      0,
      Math.cos(player.rotation.y),
    );
  specialSlingAttack.active = true;
  specialSlingAttack.target = validTarget ? target : null;
  specialSlingAttack.targetLocked = validTarget;
  specialSlingAttack.aimDirection.copy(shotDirection).normalize();
  specialSlingAttack.elapsed=0;
  specialSlingAttack.charge = charge;
  specialSlingAttack.released = false;
  specialSlingAttack.projectile = null;
  specialSlingAttack.cameraStart.copy(r.position);
  specialSlingAttack.previousFov = r.fov;
  G = false;
  P = false;
  N = false;
  for (const code of ["KeyW", "KeyA", "KeyS", "KeyD", "Space"])
    K[code] = false;
  mobileInput.active = false;
  mobileInput.forward = 0;
  mobileInput.strafe = 0;
  mobileInput.magnitude = 0;
  mobileInput.running = false;
  e("#crosshair").style.display = "none";
  e("#charge").style.display = "none";
  const direction = validTarget
    ? target.position.clone().sub(player.position)
    : specialSlingAttack.aimDirection.clone();
  direction.y = 0;
  if (direction.lengthSq() > 0.001)
    player.rotation.y = Math.atan2(direction.x, direction.z);
  if(!club&&!forkOwned)player.userData.playSpecialSlingAnimation?.();
  createSpecialSlingEnergy();
  e("#specialAttackOverlay")?.classList.add("active");
  showSpecialAttackAnnouncement();
  playSpecialSlingChargeAudio();
  return true;
}
// The animation mixer, both hand poses, camera and damage run on displayed
// simulation steps. Never catch up a paused tab or a long GPU stall at once.
function actionStep(a,dt){
  if(!a.active)return dt;
  const gap=(a.releaseAt-a.elapsed)/1000;
  const seconds=Math.min(dt,Math.abs(gap)<.32?1/30:.05);
  a.elapsed+=seconds*1000;
  if(gap>0&&a.elapsed>=a.releaseAt){
    a.elapsed=a.releaseAt;
    return gap;
  }
  return seconds;
}
function updateSpecialSlingAttack(delta) {
  if (!specialSlingAttack.active) return;
  const player = mt.player;
  let target = specialSlingAttack.target;
  if (!player) return finishSpecialSlingAttack();
  if (
    specialSlingAttack.targetLocked &&
    (!target || target.userData.hp <= 0 || !mt.enemies.includes(target))
  ) {
    target = findSpecialSlingAnimalTarget();
    specialSlingAttack.target = target;
    specialSlingAttack.targetLocked = !!target;
  }
  const elapsed = specialSlingAttack.elapsed;
  const targetPoint = target
    ? target.position.clone().add(new t.Vector3(0, 30, 0))
    : player.position
        .clone()
        .add(new t.Vector3(0, 78, 0))
        .addScaledVector(specialSlingAttack.aimDirection, 900);
  const forward = target
    ? target.position.clone().sub(player.position)
    : specialSlingAttack.aimDirection.clone();
  forward.y = 0;
  if (forward.lengthSq() < 0.001) forward.set(0, 0, 1);
  forward.normalize();
  const right = new t.Vector3(forward.z, 0, -forward.x);
  player.rotation.y = Math.atan2(forward.x, forward.z);
  player.visible = true;
  if (mt.aimRig) mt.aimRig.visible = false;

  const mounted=isCamel();
  const seatHeight=mounted?player.userData.bodyRoot.position.y*player.scale.y:0;
  const energy = specialSlingAttack.energyGroup;
  if(energy){
    energy.material.uniforms.age.value=elapsed*.001;
    energy.material.uniforms.power.value=t.MathUtils.smoothstep(elapsed,0,260)*
      (1-t.MathUtils.smoothstep(elapsed,specialSlingAttack.endAt-520,specialSlingAttack.endAt));
    energy.position.y=seatHeight/player.scale.y;
  }
  if(specialSlingAttack.club){
    const draw=t.MathUtils.smoothstep(elapsed,0,2000),cut=t.MathUtils.smoothstep(elapsed,2360,3370);
    const angle=mounted?-.82+.29*draw-.64*cut:1.16-.44*draw+.57*cut;
    const focus=player.position.clone().add(new t.Vector3(0,mounted?seatHeight+11:3,0));
    const boom=mounted?204-45*draw+28*cut:128-38*draw+22*cut;
    const eye=focus.clone().addScaledVector(forward,boom*Math.cos(angle)).addScaledVector(right,boom*Math.sin(angle));
    eye.y+=mounted?18+23*cut:7+6*cut;
    shortenCameraBoom(focus,eye);
    r.position.lerpVectors(specialSlingAttack.cameraStart,eye,t.MathUtils.smoothstep(elapsed,0,440));
    r.lookAt(focus);r.fov=48;r.updateProjectionMatrix();r.updateMatrixWorld();
    if(!specialSlingAttack.released&&elapsed>=specialSlingAttack.releaseAt)clubImpact(player,forward);
    if(elapsed>=specialSlingAttack.endAt)finishSpecialSlingAttack();
    return;
  }
  const frontWideCamera = player.position
    .clone()
    .addScaledVector(forward, 222)
    .addScaledVector(right, -16)
    .add(new t.Vector3(0, 105, 0));
  const frontCloseCamera = player.position
    .clone()
    .addScaledVector(forward, 118)
    .addScaledVector(right, -8)
    .add(new t.Vector3(0, 92, 0));
  const backCamera = player.position
    .clone()
    .addScaledVector(forward, -196)
    .addScaledVector(right, 24)
    .add(new t.Vector3(0, 116, 0));
  if(mounted){
    // Stay on the side of the saddle. A straight front shot looks
    // through the camel's poll during the close-up.
    frontWideCamera.addScaledVector(right,-119).y+=seatHeight;
    frontCloseCamera.addScaledVector(right,-102).y+=seatHeight;
    backCamera.addScaledVector(right,-86).y+=seatHeight;
  }
  const chargeZoom = t.MathUtils.smoothstep(
    elapsed,
    340,
    specialSlingAttack.cameraSwitchAt,
  );
  const chargingCamera = frontWideCamera
    .clone()
    .lerp(frontCloseCamera, chargeZoom);
  if (elapsed < specialSlingAttack.cameraSwitchAt) {
    const fadeIn = t.MathUtils.smoothstep(elapsed, 0, 430);
    r.position.lerpVectors(
      specialSlingAttack.cameraStart,
      chargingCamera,
      fadeIn,
    );
    r.lookAt(player.position.clone().add(new t.Vector3(0, mounted?seatHeight+14:23, 0)));
    const chargingFov = t.MathUtils.lerp(49, 36, chargeZoom);
    r.fov = t.MathUtils.lerp(
      specialSlingAttack.previousFov,
      chargingFov,
      fadeIn,
    );
  } else {
    const switchAmount = t.MathUtils.smoothstep(
      elapsed,
      specialSlingAttack.cameraSwitchAt,
      specialSlingAttack.releaseAt,
    );
    r.position.lerpVectors(frontCloseCamera, backCamera, switchAmount);
    if(mounted)r.position.addScaledVector(right,-73*Math.sin(Math.PI*switchAmount));
    const lookPoint = player.position
      .clone()
      .add(new t.Vector3(0, mounted?seatHeight+14:73, 0))
      .lerp(targetPoint, switchAmount);
    r.lookAt(lookPoint);
    r.fov = t.MathUtils.lerp(36, 53, switchAmount);
  }
  r.updateProjectionMatrix();
  r.updateMatrixWorld();
  if (!specialSlingAttack.released && elapsed >= specialSlingAttack.releaseAt)
    launchSpecialSlingStone();
  if (elapsed >= specialSlingAttack.endAt) finishSpecialSlingAttack();
}
function unlockSound(){
  Et();
  playOpeningHarp();
}
document.addEventListener("pointerdown",unlockSound,{passive:true,capture:true});
// Touch browsers may grant audio only on pointerup. Click covers keyboard activation.
for(const type of ["pointerup","click"])
  document.addEventListener(type,()=>{if(!S&&(!endOpeningHarp||m?.state!=="running"))unlockSound();},{capture:true});

  window.addEventListener(
    "keydown",
    (t) => {
      S &&
        !b && !battle &&
        t.ctrlKey &&
        "KeyW" === t.code &&
        (t.preventDefault(),
        t.stopImmediatePropagation(),
        (K.KeyW = !0));
    },
    { capture: !0 },
  ),
  document.addEventListener("keydown", (t) => {
    if(mt.race){
      if(mt.race.key(t)){t.preventDefault();return}
      if(mt.race.overlay)return;
    }
    if(lessonMode){
      if(t.code==="Escape"){if(!t.repeat)exitToMenu();return}
      if(!mt.journey||mt.journey.locked&&!["KeyA","KeyW","KeyS","KeyD","Space"].includes(t.code))return;
      if(t.code==="KeyE"&&mt.journey.step==="club"){if(!G)selectBelt("staff");return}
      if(!["KeyA","KeyW","KeyS","KeyD","ShiftLeft","ShiftRight","Space","KeyZ","KeyR"].includes(t.code))return;
    }
    if(mt.crossing)return;
    if (t.code === "Escape" && e("#characterScreen").classList.contains("active")) {
      t.preventDefault();
      if (!t.repeat) returnToTitle();
      return;
    }
    if(!e("#worldPanel").classList.contains("hidden")){
      t.preventDefault();if(!t.repeat&&["Escape","Enter","Space"].includes(t.code))e("#closeWorld").onclick();return;
    }
    if(!e("#penMenu").classList.contains("hidden")){
      t.preventDefault();if(t.repeat)return;
      const items=["#buyOne","#buyCamel","#boardFlock","#penExit"].map(id=>e(id)).filter(v=>!v.hidden);
      const idx=Math.max(0,items.indexOf(document.activeElement));
      if(t.code==="Escape"||t.code==="KeyF")closePen();
      else if(t.code==="Enter"||t.code==="Space")items[idx].onclick();
      else if(t.code==="Tab"||t.code.startsWith("Arrow"))items[(idx+items.length+(t.shiftKey||["ArrowUp","ArrowLeft"].includes(t.code)?-1:1))%items.length].focus();
      return;
    }
    if (distributionAdPauseActive || e("#quitSaveBtn").disabled) {
      t.preventDefault();
      return;
    }
    if (t.code==="Escape" && !e("#keyGuidePanel").classList.contains("hidden")) {
      t.preventDefault();
      if(!t.repeat) closeKeyGuide();
      return;
    }
    if(!IS_MOBILE_DEVICE&&S&&!b&&!battle&&!mt.tunnel&&!mt.insideLoom&&!mt.journey&&!mt.race&&t.code!=="Escape"&&!t.altKey&&!t.metaKey&&(mt.sky?.flying||!t.ctrlKey&&["KeyH","KeyG"].includes(t.code))){
      if(t.repeat||mt.sky?.key(t.code)){t.preventDefault();return}
    }
    if(t.code==="KeyM"&&S&&!b&&!mt.tunnel){K.KeyM=true;t.preventDefault();return;}
    if(mt.voyage&&!mt.voyage.sail&&S&&!b&&t.code==="Space"&&!t.repeat)mt.voyage.queued=true;
    if(mt.swim?.deep&&S&&!b&&t.code==="KeyJ"){
      t.preventDefault();if(!t.repeat&&!t.metaKey&&!t.altKey)beginPunch();return;
    }
    if((mt.float||mt.voyage||mt.swim)&&S&&!b&&/^(Control|Key[QER]|Digit)/.test(t.code)){t.preventDefault();return;}
    if(mt.insideLoom&&S&&!b){
      t.preventDefault();
      if(mt.fitting?.active){
        if(!t.repeat)mt.fitting.keypress(t.code);
      }else if(t.code==="KeyF"){if(!t.repeat)interact();}
      else if(t.code==="Escape"){if(!t.repeat)Ie();}
      else if(/^(Key[WASD]|Arrow(Left|Up|Down|Right))$/.test(t.code))K[t.code]=true;
      return;
    }
    if(mt.tunnel&&S&&!b){
      if(t.code==="Space"){
        K[t.code]=true;t.preventDefault();return;
      }
      if(["ShiftLeft","ShiftRight","ControlLeft","ControlRight"].includes(t.code)){
        t.preventDefault();return;
      }
      if(["KeyQ","KeyE","KeyR","KeyZ","KeyV"].includes(t.code)){
        t.preventDefault();return;
      }
      if(t.ctrlKey&&["KeyW","KeyA","KeyS","KeyD"].includes(t.code))t.preventDefault();
    }
    if (beltKey(t)) return;
    if (
      (Et(),
      !(function (t) {
        const e = (function () {
          for (const t of [
            "quitConfirm",
            "practicePrompt",
            "keyGuidePanel",
            "settingsPanel",
            "pause",
            "gameOver",
          ]) {
            const e = document.getElementById(t);
            if (e && !e.classList.contains("hidden")) return e;
          }
          return null;
        })();
        if (!b || !e) return !1;
        const o = Ce(e);
        if (!o.length) return !1;
        const n = Math.max(0, o.indexOf(document.activeElement));
        if ("Tab" === t.key || "ArrowDown" === t.key || "ArrowRight" === t.key)
          return (
            t.preventDefault(),
            "range" === document.activeElement?.type && "ArrowRight" === t.key
              ? (document.activeElement.stepUp(),
                document.activeElement.dispatchEvent(
                  new Event("input", { bubbles: !0 }),
                ))
              : ke(e, n + (t.shiftKey ? -1 : 1)),
            !0
          );
        if ("ArrowUp" === t.key || "ArrowLeft" === t.key)
          return (
            t.preventDefault(),
            "range" === document.activeElement?.type && "ArrowLeft" === t.key
              ? (document.activeElement.stepDown(),
                document.activeElement.dispatchEvent(
                  new Event("input", { bubbles: !0 }),
                ))
              : ke(e, n - 1),
            !0
          );
        if ("Enter" === t.key) {
          t.preventDefault();
          const e = document.activeElement;
          return "range" === e?.type || e?.click(), !0;
        }
        return !1;
      })(t))
    ) {
      if (
        ((K[t.code] = !specialSlingAttack.active),
        S &&
          !b &&
          !n &&
          document.pointerLockElement !== c?.domElement &&
          ["KeyW", "KeyA", "KeyS", "KeyD", "Space"].includes(t.code) &&
          c?.domElement.requestPointerLock?.().catch?.(() => {}),
        "KeyV" !== t.code ||
          !S ||
          b ||
          n ||
          specialSlingAttack.active ||
          t.repeat ||
          ((A = (A + 1) % F.length), Be(F[A].name)),
        ("ShiftLeft" !== t.code && "ShiftRight" !== t.code) ||
          !S || b || t.repeat ||
          (N = !0),
        "KeyZ" === t.code && S && !b && !t.repeat)
      ) {
        if(mt.boarded){eo(mt.northernPen?"맡긴 보호소에서 동물을 찾아주세요.":"남문 가축 상점에서 양 떼를 돌보고 있습니다.");return;}
        mt.journey?.call();
        if(mt.airHold)return eo(warText("양 떼는 이륙 지점에 있습니다. 가까이 돌아가세요.","Return to your flock near takeoff.","חזרו לעדר ליד נקודת ההמראה."));
        releaseForCall();
        const t = performance.now();
        mt.sheep.forEach((e, o) => {
          if(e.userData.safeHold)return;
          const slot = gather(o,mt.sheep.length);
          e.userData.target.set(
            mt.player.position.x + slot.x,
            0,
            mt.player.position.z + slot.z,
          ),
            (e.userData.recallUntil = t + 18e3);
        }),
          kt("sheep"),
          eo("양 떼 전체를 불러 모았습니다.");
      }
      if (t.code==="Enter" && S) {Ee(); t.preventDefault();}
      "Escape" === t.code &&
        S &&
        !e("#quitConfirm").classList.contains("hidden")
          ? cancelQuitConfirm()
          : "Escape" === t.code &&
            S &&
            !e("#settingsPanel").classList.contains("hidden")
          ? Tt()
          : "Escape" === t.code &&
            S &&
            (b
              ? ((b = !1),
                Bt(),
                e("#pause").classList.add("hidden"),
                (n || c.domElement.requestPointerLock?.()))
              : Ie());
    }
  }),
  document.addEventListener("keyup", (t) => {mt.duel?.release(t.code);K[t.code]=false;if(t.code==="KeyM")mt.miniView?.end()}),
  window.addEventListener("blur",()=>{K.KeyM=false;mt.sky?.look(false);if(mt.sky?.flying)for(const code in K)K[code]=false;mt.miniView?.end()}),
  document.addEventListener("wheel",e=>{
    if(!b&&S&&!mt.tunnel&&document.pointerLockElement===c?.domElement)mt.miniView?.zoom(e);
  },{passive:false}),
  document.addEventListener("mousemove", (e) => {
    if(mt.sky?.flying){if(S&&!b&&document.pointerLockElement)mt.sky.mouse(e.movementX,e.movementY);return}
    // Some desktop browsers recenter the pointer on the very first
    // capture. Ignore only that one synthetic delta, never a general turn.
    if(!document.pointerLockElement){
      performanceState.pointerX=e.clientX;performanceState.pointerY=e.clientY;
    }else if(performanceState.firstLookUntil&&(e.movementX||e.movementY)){
      const {pointerX:x,pointerY:y,firstLookUntil:until}=performanceState;
      performanceState.firstLookUntil=0;
      if(performance.now()<until&&Math.hypot(e.movementX,e.movementY)>72){
        const u=x+e.movementX,v=y+e.movementY;
        if(Math.hypot(u,v)<3||Math.hypot(u-innerWidth/2,v-innerHeight/2)<3)return;
      }
    }
    if(mt.miniView&&K.KeyM&&S&&!b&&!mt.tunnel&&document.pointerLockElement===c?.domElement){
      mt.miniView?.move(e.movementX,e.movementY);performanceState.nextMinimapAt=0;return;
    }
    if (mt.race?.stopped||musicView||mt.fitting?.active||mt.journey?.locked) return;
    // Some browsers dispatch a diagonal cursor warp on capture/button changes.
    if(mt.journey&&Math.abs(e.movementX)>155&&Math.abs(e.movementY)>125)return;
    document.pointerLockElement !== c?.domElement ||
      b ||
      specialSlingAttack.active ||
      ((B -= e.movementX * E),
      (I -= e.movementY * E * 0.68),
      (I = t.MathUtils.clamp(I, -1.3, 1.1)));
  }),
  a.addEventListener("click", () => {
    if(mt.journey?.locked||mt.race?.overlay)return;
    !n &&
      S &&
      !b &&
      document.pointerLockElement !== c?.domElement &&
      c?.domElement.requestPointerLock?.();
  }),
  document.addEventListener("pointerlockchange", () => {
    const t = document.pointerLockElement === c?.domElement;
    mt.journey?.pointerLock(t);
    e("#reconnectHint")?.classList.toggle("show", S && !b && !t);
    // Losing pointer lock must never pause or stop the simulation. Browsers can
    // release pointer lock when a notification/overlay is updated, which used
    // to call Ie() and freeze David and the camera exactly as the night-watch
    // mission began. WASD now keeps working; clicking the game restores mouse
    // look. Explicit Escape still opens the real pause menu.
  }),
  window.addEventListener("focus", () => {
    !n && S && !b && !mt.race?.overlay && !mt.journey && !mt.fitting?.active && c?.domElement.requestPointerLock?.().catch?.(() => {});
  }),
  a.addEventListener("mouseenter", () => {
    !n && S && !b && !mt.race?.overlay && !mt.journey && !mt.fitting?.active && c?.domElement.requestPointerLock?.().catch?.(() => {});
  }),
  document.addEventListener("contextmenu", (t) => t.preventDefault()),
  document.addEventListener("mousedown", (o) => {
    if(mt.sky?.flying&&S&&!b){if(!document.pointerLockElement)c.domElement.requestPointerLock?.()?.catch?.(()=>{});if(o.button===2)mt.sky.look(true);return}
    if(mt.race){
      if(!mt.race.overlay&&!IS_MOBILE_DEVICE&&!document.pointerLockElement&&o.target===c.domElement)
        c.domElement.requestPointerLock?.()?.catch?.(()=>{});
      return;
    }
    if(mt.journey&&!mt.journey.weapons)return;
    if(mt.swim?.deep&&o.button===0&&!o.target?.closest?.("button, #marketPanel")){
      beginPunch();return;
    }
    if(mt.insideLoom||mt.crossing||mt.buck||mt.seat||mt.float||mt.voyage||mt.swim||o.target?.closest?.("button, #marketPanel"))return;
    if(mt.tunnel){
      if(o.button===0&&!IS_MOBILE_DEVICE)tunnelStrike();
      return;
    }
    if (o.button===0 && wares.some(w=>w.id===L)) {
      if (document.pointerLockElement===c?.domElement) useSelected();
      return;
    }
    S &&
      !b &&
      !specialSlingAttack.active && !mt.player?.userData.climb &&
      (2 === o.button &&
        "sling" === L &&
        ((mobileInput.waitingForSight=true), (G = !0), (e("#crosshair").style.display = "block")),
      0 === o.button && "staff" === L
        ? (function () {
            const o = mt.player;
            if (!o || k > 0) return;
            if(fieldReady()&&(threat()||mt.duel.active)){beginField("mouse");return}
            if(ut.clubCharge===fullCharge&&clubEligible()&&threat()&&
               startSpecialSlingAttack(null,1,new t.Vector3(Math.sin(o.rotation.y),0,Math.cos(o.rotation.y)),true)){
              ut.clubCharge=0;showWeaponCharge();return;
            }
            (k = 0.55), (o.userData.staffSwing = 0.36);
            const n = e("#weaponIcon");
            n?.classList.remove("swing"), n?.classList.add("swing");
            o.userData.strike=()=>{
              let s = !1,enemyHit=false;
              const a = new t.Vector3(
                Math.sin(o.rotation.y),
                0,
                Math.cos(o.rotation.y),
              );
              for (const t of mt.enemies) {
                if (t.userData.hp <= 0) continue;
                const e = t.position.clone().sub(o.position);
                e.y = 0;
                const n = e.length();
                if(t.userData.type==="bandit"){
                  const f=fighter(t),hero=heroFeet();
                  if(n<99&&n>0&&e.normalize().dot(a)>.04&&Math.abs(f.y-hero.y)<42&&banditSight(f,hero)){
                    hurtBandit(t,38,true);s=enemyHit=true;triggerCombatFeedback("hit");
                  }
                  continue;
                }
                n < 155 &&
                  n > 0 &&
                  e.normalize().dot(a) > -0.18 &&
                  ((t.userData.hp -= 38),enemyHit=true,
                  repel(t,a.x,a.z,32,false),
                  (s = !0),
                  triggerCombatFeedback("hit"),
                  t.userData.hp <= 0 && Ue(t));
              }
              for(const guard of [mt.southGateGuard,mt.eastGateGuard])if(guard&&Math.abs(guard.position.y+pt-o.position.y)<53) {
                const offset = guard.position.clone().sub(o.position);
                offset.y = 0;
                const guardDistance = offset.length();
                guardDistance < 155 &&
                  guardDistance > 0 && banditSight(guard.position,heroFeet()) &&
                  offset.normalize().dot(a) > -0.18 &&
                  (hitSouthGateGuard(guard), (s = !0), triggerCombatFeedback("hit"));
              }
              for (const citizen of mt.cityCitizens) {
                if (!citizen.userData.entryActive || !citizen.visible) continue;
                const offset = citizen.position.clone().sub(o.position);
                offset.y = 0;
                const citizenDistance = offset.length();
                if (
                  citizenDistance < 145 &&
                  citizenDistance > 0 &&
                  offset.normalize().dot(a) > -0.05
                ) {
                  hitCityCitizen(citizen);
                  s = true;
                  triggerCombatFeedback("hit");
                  break;
                }
              }
              const hitEnemy = s;
              o.userData.urgedSheep = !1;
              // The rod has two deliberately separate contexts: close defence
              // when an enemy is in reach, otherwise quiet flock guidance.
              for (const e of hitEnemy ? [] : mt.sheep) {
                const n = e.position.clone().sub(o.position);
                n.y = 0;
                const i = n.length();
                i < 155 &&
                  i > 0 &&
                  n.normalize().dot(a) > 0.05 &&
                  ((e.userData.urgeUntil = performance.now() + 5500),
                  (e.userData.recallUntil = performance.now() + 5500),
                  e.userData.target.set(
                    o.position.x + 230 * a.x,
                    0,
                    o.position.z + 230 * a.z,
                  ),
                  (e.userData.stuckTime = 0),
                  (o.userData.urgedSheep = !0),
                  (s = !0));
              }
              (function (t) {
                t && kt("staff"),
                  (function (t = 0.12, e = 0.04, o = 900) {
                    if (!y) return;
                    if ((Rt(), !m || !M)) return;
                    const n = Math.max(1, Math.floor(m.sampleRate * t)),
                      s = m.createBuffer(1, n, m.sampleRate),
                      a = s.getChannelData(0);
                    for (let t = 0; t < n; t++)
                      a[t] = (2 * Math.random() - 1) * (1 - t / n);
                    const i = m.createBufferSource(),
                      r = m.createBiquadFilter(),
                      c = m.createGain();
                    (i.buffer = s),
                      (r.type = "lowpass"),
                      (r.frequency.value = o),
                      (c.gain.value = e),
                      i.connect(r).connect(c).connect(M),
                      i.start();
                  })(0.12, t ? 0.07 : 0.035, t ? 700 : 1100);
              })(s),
                o.userData.urgedSheep
                  ? eo(isCamel()?"지팡이로 양들을 재촉했습니다.":"몽둥이로 양들을 재촉했습니다.")
                  : s && eo(isCamel()?"지팡이로 상대를 밀쳐냈습니다.":"몽둥이로 상대를 밀쳐냈습니다.");
              if(enemyHit)earnCharge("clubCharge");
            };
          })()
        : 0 === o.button &&
          G &&
          (ut.stones>0 || (selectBelt("staff"),eo(isCamel()?"돌이 없어 지팡이로 자동 전환했습니다.":"돌이 없어 몽둥이로 자동 전환했습니다."),false)) &&
          ((P = !0), (T = 0), (e("#charge").style.display = "block")));
  }),
  document.addEventListener("mouseup", (o) => {
    if(mt.sky?.flying){if(o.button===2)mt.sky.look(false);return}
    if(o.button===0)mt.duel?.release("mouse");
    if(mt.race){
      if(!mt.race.overlay&&!IS_MOBILE_DEVICE&&!document.pointerLockElement&&o.target===c.domElement)
        c.domElement.requestPointerLock?.()?.catch?.(()=>{});
      return;
    }
    2 === o.button &&
      ((G = !1),
      (P = !1),
      (e("#crosshair").style.display = "none"),
      (e("#charge").style.display = "none")),
      0 === o.button &&
        S && !b && P &&
        ((function () {
          if(ut.stones<=0)return;
          // After the first aiming frame use the actual displayed camera,
          // including any hit reaction. A very quick tap may have no frame.
          if(mobileInput.waitingForSight&&(isCamel()||IS_MOBILE_DEVICE)){
            const forward=new t.Vector3(Math.sin(B)*Math.cos(I),Math.sin(I),Math.cos(B)*Math.cos(I));
            r.position.copy(mt.player.position);
            if(isCamel())ridingSight(r.position,B);else r.position.y+=19;
            r.position.addScaledVector(forward,1.5);
            r.lookAt(r.position.clone().add(forward));
            r.updateMatrixWorld();
          }
          mt.journey?.fire(T);
          ut.stones--,
            at.active && (at.shotsLeft = Math.max(0, at.shotsLeft - 1));
          const e = new t.Vector3();
          r.getWorldPosition(e);
          const o = new t.Vector3();
          r.getWorldDirection(o).normalize();
          const specialTarget = ut.slingCharge>=fullCharge?findSpecialSlingAnimalTarget():null;
          if (
            canTriggerSpecialSlingAttack() &&
            ut.slingCharge>=fullCharge &&
            startSpecialSlingAttack(specialTarget, T, o)
          ) {
            ut.slingCharge=0;
            $e();
            return;
          }
          const n = forkOwned?0:(0.024 + 0.035 * T) * (1 - 0.008 * ut.skill);
          (o.x += (Math.random() - 0.5) * n),
            (o.y += (Math.random() - 0.5) * n),
            (o.z += (Math.random() - 0.5) * n),
            o.normalize();
          const s = stoneMesh(ut.quality==="큰 돌"?5:3.5,IS_MOBILE_DEVICE,ut.quality);
          const launch=forkOwned?forkShot(T):null;
          s.position.copy(launch?.origin||e.clone().addScaledVector(o,20)),
            (s.castShadow = !0),
            (s.userData = {
              velocity: launch?.velocity||o.multiplyScalar(340 + 360 * T),
              fork:forkOwned,
              life: 4,
              damage: ("큰 돌" === ut.quality ? 60 : 48) + Math.round(20*T),
              practice:!!(mt.journey||at.active),
              previous: s.position.clone(),
            });
          const l = mt.impacts.trail(s.position);
          i.add(l),
            (s.userData.trail = l),
            i.add(s),
            mt.projectiles.push(s),
            $e();
        })(),
        (P = !1),
        (e("#charge").style.display = "none"));
  }),
  (e("#resumeBtn").onclick = () => {
    (b = !1),
      Bt(),
      e("#pause").classList.add("hidden"),
      document
        .querySelectorAll(".menu-focus")
        .forEach((t) => t.classList.remove("menu-focus")),
      (n || c.domElement.requestPointerLock?.());
  }),
  (e("#practiceYesBtn").onclick = () =>
    (function () {
      e("#practicePrompt").classList.add("hidden"),
        (b = !1),
        (at = {
          active: !0,
          shotsLeft: 5,
          hit: !1,
          target: null,
          previousCameraMode: A,
        });
      const o = (function () {
        ae();
        const e=strawButt();
        const n = Math.atan2(
            mt.player.position.x - Z.x,
            mt.player.position.z - Z.z,
          ),
          s = mt.player.position.x - 210 * Math.sin(n),
          a = mt.player.position.z - 210 * Math.cos(n);
        return (
          e.position.set(s, te(s, a), a),
          (e.rotation.y = n),
          (e.userData.staticTarget = !0),
          (e.userData.hitRadius = 67),
          i.add(e),
          (mt.practiceTarget = e),
          e
        );
      })();
      (at.target = o), (L = "sling"), Re(), (G = !0), (P = !1);
      const n = o.position.x - mt.player.position.x,
        s = o.position.z - mt.player.position.z;
      (B = Math.atan2(n, s)),
        (I=IS_MOBILE_DEVICE?Math.atan2(o.position.y+108-mt.player.position.y-19,210):-.04),
        (IS_MOBILE_DEVICE || (A = 1)),
        (e("#crosshair").style.display = "block"),
        (IS_MOBILE_DEVICE || c.domElement.requestPointerLock?.()),
        eo("과녁을 향해 돌팔매를 5번 연습하십시오.");
    })()),
  (e("#practiceNoBtn").onclick = () => {
    e("#practicePrompt").classList.add("hidden"),
      (b = !1),
      (n || c?.domElement.requestPointerLock?.()),
      ie();
  }),
  (e("#saveBtn").onclick = () => oo(!1)),
  (e("#quitBtn").onclick = () => {
    e("#pause").classList.add("hidden");
    e("#quitSaveStatus").textContent = "";
    e("#quitConfirm").classList.remove("hidden");
    setTimeout(() => ke(e("#quitConfirm"), 0), 0);
  }),
  (e("#quitCancelBtn").onclick = cancelQuitConfirm),
  (e("#quitNoSaveBtn").onclick = exitToMenu),
  (e("#quitSaveBtn").onclick = async () => {
    const saveButton = e("#quitSaveBtn");
    const noSaveButton = e("#quitNoSaveBtn");
    const cancelButton = e("#quitCancelBtn");
    saveButton.disabled = true;
    noSaveButton.disabled = true;
    cancelButton.disabled = true;
    try {
      if (await oo(!1)) exitToMenu();
      else e("#quitSaveStatus").textContent =
        window.ShepherdI18n?.tr?.("저장 실패 · 종료하지 않았습니다. 다시 시도해 주세요.") ||
        "저장 실패 · 종료하지 않았습니다. 다시 시도해 주세요.";
    } finally {
      saveButton.disabled = false;
      noSaveButton.disabled = false;
      cancelButton.disabled = false;
    }
  }),
  (e("#restartBtn").onclick = () => {
    if (ut.flockLost) {
      clearStoredGameSave();
      Te();
    } else {
      no() || Te();
    }
    ut.thirstFailed = !1;
    ut.flockLost = !1;
    e("#gameOver").classList.add("hidden");
    e("#gameOver").classList.remove("mission-fail");
    b = !1;
    n || c?.domElement.requestPointerLock?.();
  }),
  e("#cheatInput").addEventListener("keydown", (t) => {
    if ("Enter" === t.key) {
      const e = t.target.value.trim().toLowerCase();
      if (((t.target.value = ""), !e)) return Ee(), void t.stopPropagation();
      let o = !1,
        n = !0;
      "gavriel" === e
        ? ((ut.invincible = !ut.invincible), (n = ut.invincible), (o = !0))
        : "parnasa" === e
          ? ((ut.money = Math.min(1e7, ut.money + 1e3)), (o = !0))
          : "rafael" === e && ((ut.hp = 100), (o = !0)),
        o &&
          ((ut.cheatUsed = !0),
          eo(n ? "치트키가 입력되었습니다." : "치트키가 해제되었습니다."),
          $e()),
        Ee(),
        t.stopPropagation();
      }
  });
function updateMobileCharge(value = 0) {
  const button = e("#mobileAttackBtn");
  if (!button) return;
  const charge = t.MathUtils.clamp(Number(value) || 0, 0, 1);
  button.style.setProperty("--charge", String(charge));
  button.classList.toggle("charging", charge > 0 || P);
}
function resetMobileMovement() {
  mobileInput.active = false;
  mobileInput.forward = 0;
  mobileInput.strafe = 0;
  mobileInput.targetForward = 0;
  mobileInput.targetStrafe = 0;
  mobileInput.magnitude = 0;
  mobileInput.targetMagnitude = 0;
  mobileInput.steeringAngle = 0;
  mobileInput.targetSteeringAngle = 0;
  mobileInput.steeringInitialized = false;
  mobileInput.desiredWorldHeading = B;
  mobileInput.joystickPointerId = null;
  const knob = e("#mobileJoystickKnob");
  if (knob) knob.style.transform = "translate(-50%,-50%)";
}
// Speed and heading have independent time constants. Never integrate
// pointer-event counts: phones deliver touch events at very different rates.
function advanceTouch(dt){
  const pad=mobileInput;
  if(!pad.active||!pad.steeringInitialized){
    pad.forward=pad.strafe=pad.magnitude=0;
    return;
  }
  pad.magnitude+=(pad.targetMagnitude-pad.magnitude)*(1-Math.exp(-36*dt));
  const turn=pad.targetSteeringAngle-pad.steeringAngle;
  const error=Math.atan2(Math.sin(turn),Math.cos(turn));
  const limit=(8.3-3.9*pad.precision)*dt;
  const step=error*(1-Math.exp(-(17-7*pad.precision)*dt));
  pad.steeringAngle+=t.MathUtils.clamp(step,-limit,limit);
  pad.forward=Math.cos(pad.steeringAngle)*pad.magnitude;
  pad.strafe=Math.sin(pad.steeringAngle)*pad.magnitude;
}
function setupMobileControls() {
  if (!n) return;
  const guideLabel=marketText("모바일 게임 조작");
  for(const id of ["#titleGuideBtn","#pauseGuideBtn","#keyGuideBtn","#keyGuidePanel h2"])
    e(id).textContent=guideLabel;
  e("#keyGuidePanel").setAttribute("aria-label",guideLabel);
  const joystick = e("#mobileJoystick"),
    knob = e("#mobileJoystickKnob"),
    pauseButton = e("#mobilePauseBtn"),
    weaponButton = e("#mobileWeaponBtn"),
    collectButton = e("#mobileCollectBtn"),
    runButton = e("#mobileRunBtn"),
    callButton = e("#mobileCallBtn"),
    attackButton = e("#mobileAttackBtn");
  if (!joystick || !knob || !attackButton) return;

  // Secondary touch contacts do not synthesize clicks. Run each action
  // once on contact and preserve keyboard/assistive activation.
  function press(button,action=button?.onclick){
    if(!button||!action)return;
    button.onclick=ev=>{if(ev.detail===0&&!ev.pointerType&&!ev.sourceCapabilities?.firesTouchEvents)action(ev);};
    button.addEventListener("pointerdown",ev=>{
      if(ev.button!==0||button.disabled||!S||b)return;
      ev.preventDefault();ev.stopPropagation();
      action(ev);
    });
  }
  for(const id of ["mobileJump","marketPrompt","sheepPrompt",...wares.map(w=>"pack-"+w.id)])
    press(e("#"+id));
  const slider=e("#stickRange");
  function setResponse(raw){
    const value=t.MathUtils.clamp(Number(raw)||45,10,100);
    slider.value=String(value);
    e("#stickValue").textContent=String(value);
    // Preserve the saved setting, but let it govern steering precision too.
    mobileInput.precision=(100-value)/90;
    mobileInput.response=.81+.29*mobileInput.precision;
  }
  setResponse(45);
  try{setResponse(localStorage.getItem("shepherd-stick"));}catch{}
  slider.addEventListener("input",()=>{
    setResponse(slider.value);
    try{localStorage.setItem("shepherd-stick",slider.value);}catch{}
  });
  press(e("#mobileView"),()=>{
    if(!S||b||G||specialSlingAttack.active||at.active)return;
    A=(A+1)%F.length;
    mobileInput.height=A===3?245:F[A].height;
    Be(F[A].name);
  });
  let rect;
  const updateJoystick = (event) => {
    if (mobileInput.joystickPointerId !== event.pointerId) return;
    const radius = Math.max(38,rect.width*.46);
    let dx = event.clientX - (rect.left + rect.width / 2);
    let dy = event.clientY - (rect.top + rect.height / 2);
    const rawLength = Math.hypot(dx, dy);
    if (rawLength > radius) {
      dx = (dx / rawLength) * radius;
      dy = (dy / rawLength) * radius;
    }
    const normalizedX = dx / radius;
    const normalizedY = dy / radius;
    const magnitude = Math.min(1, Math.hypot(normalizedX, normalizedY));
    // A smaller release radius prevents start/stop chatter at the rim.
    const precision=mobileInput.precision;
    mobileInput.active = magnitude > (mobileInput.active ? .12 : .165);
    mobileInput.targetMagnitude = mobileInput.active
      ? Math.pow(Math.min(1,(magnitude-.12)/.76),mobileInput.response) : 0;
    mobileInput.targetForward=mobileInput.targetStrafe=0;
    if (mobileInput.active) {
      // Keep straight travel inside a soft cone. A deliberate horizontal
      // push still gives full sideways motion, including while backing up.
      const angle=Math.atan2(Math.abs(normalizedX),Math.abs(normalizedY));
      const cone=(4+10*precision)*Math.PI/180;
      const span=Math.PI/2-cone;
      const u=Math.max(0,angle-cone)/span;
      const direction=(Math.PI/2)*u*(1-(.25+.35*precision)*(1-u)*(1-u));
      mobileInput.targetForward=Math.sign(-normalizedY)*Math.cos(direction);
      mobileInput.targetStrafe=Math.sign(normalizedX)*Math.sin(direction);
      const nextSteeringAngle=Math.atan2(mobileInput.targetStrafe,mobileInput.targetForward);
      if (!mobileInput.steeringInitialized) {
        mobileInput.movementYaw = B;
        mobileInput.steeringInitialized = true;
        mobileInput.steeringAngle = nextSteeringAngle;
      }
      // Keep the touch-start camera yaw as the basis for this whole gesture.
      // Re-anchoring to B while B itself is following David makes tiny thumb
      // motion move the target again and can create a runaway/overshoot turn.
      mobileInput.targetSteeringAngle = nextSteeringAngle;
    } else {
      mobileInput.steeringInitialized=false;
      mobileInput.magnitude = 0;
      mobileInput.forward = 0;
      mobileInput.strafe = 0;
    }
    knob.style.transform = `translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px))`;
  };
  joystick.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    event.stopPropagation();
    if(!S||b||mobileInput.joystickPointerId!==null)return;
    rect=joystick.getBoundingClientRect();
    mobileInput.joystickPointerId = event.pointerId;
    mobileInput.movementYaw = B;
    mobileInput.desiredWorldHeading = B;
    mobileInput.steeringInitialized = false;
    joystick.setPointerCapture?.(event.pointerId);
    updateJoystick(event);
  });
  joystick.addEventListener("pointermove", updateJoystick);
  const finishJoystick = (event) => {
    if (mobileInput.joystickPointerId !== event.pointerId) return;
    event.preventDefault();
    resetMobileMovement();
  };
  joystick.addEventListener("pointerup", finishJoystick);
  joystick.addEventListener("pointercancel", finishJoystick);
  joystick.addEventListener("lostpointercapture", finishJoystick);

  press(pauseButton, (event) => {
    if(mt.race)return mt.race.cancel();
    event.preventDefault();
    if (S && !b) Ie();
  });
  weaponButton?.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    event.stopPropagation();
    if(mt.swim?.deep){beginPunch();return;}
    if (!S || b || mt.buck || mt.float || mt.voyage || mt.swim || specialSlingAttack.active || attackPointerId !== null) return;
    if(mt.tunnel){tunnelStrike();return;}
    if(mt.journey&&mt.journey.step!=='club')return;
    // One melee slot. Equipment resolves the staff or the belt rod.
    L = "staff";
    Re();
    if(fieldReady()&&(threat()||mt.duel.active)){
      if(mt.duel.held===null){
        weaponButton.setPointerCapture?.(event.pointerId);
        beginField(event.pointerId);
      }
      return;
    }
    document.dispatchEvent(
      new MouseEvent("mousedown", { button: 0, bubbles: true, cancelable: true }),
    );
  });
  weaponButton?.addEventListener("pointerup",ev=>mt.duel?.release(ev.pointerId));
  for(const type of ["pointercancel","lostpointercapture"])weaponButton?.addEventListener(type,ev=>{
    if(mt.duel?.held===ev.pointerId)mt.duel.cancel();
  });
  press(collectButton,()=>{
    if(mt.race)return mt.race.reset();
    if(S&&!b&&!specialSlingAttack.active)ct=true;
  });
  press(callButton,()=>{
    mt.journey?.call();
    if(!S||b||specialSlingAttack.active)return;
    const player = mt.player;
    if (!player) return;
    const now = performance.now();
    releaseForCall();
    if(mt.boarded){eo(mt.northernPen?"맡긴 보호소에서 동물을 찾아주세요.":"남문 가축 상점에서 양 떼를 돌보고 있습니다.");return;}
    const callableSheep = mt.sheep.filter((sheep) => !sheep.userData.safeHold);
    callableSheep.forEach((sheep, index) => {
      const angle = (index / Math.max(1, callableSheep.length)) * Math.PI * 2;
      sheep.userData.mobileRushSlot = index;
      sheep.userData.mobileRushCount = callableSheep.length;
      sheep.userData.mobileRushUntil = now + 20000;
      sheep.userData.recallUntil = now + 20000;
      sheep.userData.urgeUntil = 0;
      sheep.userData.fear = Math.min(sheep.userData.fear || 0, 0.12);
      sheep.userData.target.set(
        player.position.x + 76 * Math.sin(angle),
        0,
        player.position.z + 76 * Math.cos(angle),
      );
    });
    kt("sheep");
    eo("양 떼 전체를 불러 모았습니다.");
  });
  let runId=null;
  const finishRun = (event) => {
    if(event&&event.pointerId!==runId)return;
    runId=null;
    if (event) event.preventDefault();
    mobileInput.running = false;
    runButton?.classList.remove("pressed");
  };
  runButton?.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (!S || b || specialSlingAttack.active) return;
    if(runId!==null)return;
    runId=event.pointerId;
    runButton.setPointerCapture?.(event.pointerId);
    mobileInput.running = true;
    if(mt.voyage&&!mt.voyage.sail)mt.voyage.queued=true;
    runButton.classList.add("pressed");
  });
  runButton?.addEventListener("pointerup", finishRun);
  runButton?.addEventListener("pointercancel", finishRun);
  runButton?.addEventListener("lostpointercapture", finishRun);

  let attackPointerId = null;
  let attackMode = null;
  const finishAttack = (event) => {
    if (attackPointerId === null) return;
    if (event && event.pointerId !== attackPointerId) return;
    event?.preventDefault?.();
    e("#mobileControls").classList.remove("aiming");
    attackButton.onpointermove=null;
    if(event?.type!=="pointerup"||!S||b){
      P=G=false;T=0;
      e("#charge").style.display=e("#crosshair").style.display="none";
    }else if (attackMode === "sling") {
      document.dispatchEvent(
        new MouseEvent("mouseup", { button: 0, bubbles: true, cancelable: true }),
      );
      document.dispatchEvent(
        new MouseEvent("mouseup", { button: 2, bubbles: true, cancelable: true }),
      );
    }
    attackPointerId = null;
    attackMode = null;
    mobileInput.waitingForSight=false;
    attackButton.classList.remove("pressed");
    updateMobileCharge(0);
  };
  attackButton.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    event.stopPropagation();
    if(mt.swim?.deep){beginPunch();return;}
    if (!S || b || mt.buck || mt.float || mt.voyage || mt.swim || specialSlingAttack.active || attackPointerId !== null) return;
    if(mt.journey&&!mt.journey.weapons)return;
    attackPointerId = event.pointerId;
    attackMode = "sling";
    mobileInput.waitingForSight=true;
    if(!G)I=F[A].firstPerson?mobileInput.eyePitch:(mobileInput.lastPitch??-.055);
    let prevX=event.clientX,prevY=event.clientY;
    attackButton.onpointermove=ev=>{
      if(ev.pointerId!==attackPointerId)return;
      B-=(ev.clientX-prevX)*E;I=t.MathUtils.clamp(I-(ev.clientY-prevY)*E*.68,-1.3,1.1);
      mobileInput.lastPitch=I;
      prevX=ev.clientX;prevY=ev.clientY;
    };
    attackButton.setPointerCapture?.(event.pointerId);
    attackButton.classList.add("pressed");
    mt.duel?.cancel();L = "sling";
    Re();
    document.dispatchEvent(
      new MouseEvent("mousedown", { button: 2, bubbles: true, cancelable: true }),
    );
    document.dispatchEvent(
      new MouseEvent("mousedown", { button: 0, bubbles: true, cancelable: true }),
    );
    e("#mobileControls").classList.toggle("aiming",G);
    updateMobileCharge(G ? .001:0);
  });
  attackButton.addEventListener("pointerup", finishAttack);
  attackButton.addEventListener("pointercancel", finishAttack);
  attackButton.addEventListener("lostpointercapture", finishAttack);
  let travel=0;
  a.addEventListener("pointerdown",ev=>{
    if(!S||b||G||mt.race?.lake||specialSlingAttack.active||mt.journey?.locked||mobileInput.lookPointerId!==null)return;
    ev.preventDefault();
    mobileInput.lookPointerId=ev.pointerId;
    mobileInput.lookX=ev.clientX;mobileInput.lookY=ev.clientY;
    travel=0;
    a.setPointerCapture?.(ev.pointerId);
  });
  a.addEventListener("pointermove",ev=>{
    if(ev.pointerId!==mobileInput.lookPointerId||b||G||specialSlingAttack.active)return;
    const dx=ev.clientX-mobileInput.lookX,dy=ev.clientY-mobileInput.lookY;
    mobileInput.lookX=ev.clientX;mobileInput.lookY=ev.clientY;
    travel+=Math.hypot(dx,dy);
    if(musicView){orbitMusic(dx,dy,E);return;}
    idleFor=0;
    B-=dx*E;
    if(mt.tunnel||mt.insideLoom)I=t.MathUtils.clamp(I-dy*E*.68,-1.3,1.1);
    else if(F[A].firstPerson)mobileInput.eyePitch=t.MathUtils.clamp(mobileInput.eyePitch-dy*E*.68,-1.3,1.1);
    else mobileInput.height=t.MathUtils.clamp(mobileInput.height+dy*.94,55,330);
  });
  for(const key of ["pointerup","pointercancel","lostpointercapture"])
    a.addEventListener(key,ev=>{
      if(ev.pointerId!==mobileInput.lookPointerId)return;
      mobileInput.lookPointerId=null;
      if(key==="pointerup"&&travel<6)stopIdle();
    });
  mobileInput.cancelAll=()=>{
    resetMobileMovement();
    finishRun();finishAttack();
    mobileInput.lookPointerId=null;
    N=ct=false;
  };
  addEventListener("blur",mobileInput.cancelAll);
  document.addEventListener("visibilitychange",()=>{if(document.hidden)mobileInput.cancelAll();});
}
setupMobileControls();
let Fe = null,
  We = new t.Vector3();
function qe(e, o) {
  const n = o.x - e.x,
    s = o.z - e.z;
  return Math.abs(n) > Math.abs(s)
    ? new t.Vector3(e.x + Math.sign(n) * ((e.wallRX || e.wallR) + 120), 0, e.z)
    : new t.Vector3(e.x, 0, e.z + Math.sign(s) * ((e.wallRZ || e.wallR) + 120));
}
function Ne() {
  if(mt.airHold||mt.sky?.flying){nt=false;return}
  const e = mt.player?.position;
  if (!e || rest || playerInCity(-55) || citySheepWaitingForPickup) {
    nt = !1;
    return;
  }
  if (
    !mt.sheep.some(
      (t) => Math.hypot(t.position.x - e.x, t.position.z - e.z) > W,
    )
  )
    return;
  const t = performance.now();
  t < ot || ((ot = t + 15e3), (nt = !0), eo("잃어버린 양을 찾아주십시오"));
}
function Oe(t = !1) {
  const e = mt.player?.position,
    o = !!e && playerInCity(-80),
    n = Ze(ut.worldTime).name;
  let s = o ? (t ? 240 : 360) : t ? 190 : 285,
    a = o ? (t ? 480 : 720) : t ? 390 : 560;
  if (!o && "밤" === n) {
    // Night watch is the most dangerous period. Encounters are deliberately
    // much more frequent than during travel in daylight.
    s = nightWatch.active ? 38 : 55;
    a = nightWatch.active ? 68 : 95;
  }
  o || "저녁" !== n || ((s *= 0.62), (a *= 0.66));
  const routeFactor = o ? 1 : routeChoice.spawnMultiplier || 1;
  return (s + Math.random() * (a - s)) / routeFactor;
}
// Start fetching only the upcoming model at the existing 18 second cue.
function pendingEnemy(inside){
  const roll=Math.random();
  return inside?"bandit":roll<.24?"lion":roll<.7?"wolf":"fox";
}
function prepareEnemy(inside){
  const kind=mt.nextEnemy=pendingEnemy(inside);
  if(inside){
    if(IS_MOBILE_DEVICE)loadBanditModel().then(template=>{
      if(S&&c?.compileAsync&&c.extensions.has("KHR_parallel_shader_compile"))return c.compileAsync(template,r,i);
    }).catch(()=>{});
    return;
  }
  // The warning gives us 18 s. Spread independent rigs and initial GPU
  // uploads over idle frames. Never block the spawn on this optional work.
  const slots=animalSlots[kind],world=i;
  if(slots.length>=packLimits[kind])return;
  predatorLoader[kind]().then(template=>{
    const pending=[],maps=new Set();
    function schedule(){
      if(window.requestIdleCallback)window.requestIdleCallback(build,{timeout:450});
      else requestAnimationFrame(()=>setTimeout(build,0));
    }
    function build(){
      if(!S||!c||i!==world||mt.nextEnemy!==kind||mt.enemies.length)return;
      try{
        if(pending.length)pending.pop()();
        else if(slots.length<packLimits[kind]){
          const slot=makeAnimalSlot(template,kind);
          slots.push(slot);
          if(slots.length===1){
            slot.model.traverse(part=>{
              if(!part.isMesh)return;
              for(const m of [part.material].flat())
                for(const map of [m.map,m.normalMap,m.roughnessMap,m.metalnessMap,m.aoMap])
                  if(map?.image)maps.add(map);
            });
            for(const tex of maps)pending.push(()=>c.initTexture(tex));
            if(IS_MOBILE_DEVICE)pending.push(()=>{
              if(c.compileAsync&&c.extensions.has("KHR_parallel_shader_compile"))
                c.compileAsync(slot.model,r,i).catch(()=>{});
              else c.compile(slot.model,r,i);
            });
          }
        }
        if(pending.length||slots.length<packLimits[kind])schedule();
      }catch{} // Immediate attachment or procedural geometry remains available.
    }
    schedule();
  }).catch(()=>{});
}
function dangerCue(){
  kt("danger");
  Ut(118, .42, .055, "sawtooth", -35);
}
function je(t, o = 4200) {
  const n = e("#dangerNotice");
  const localized = window.ShepherdI18n?.tr?.(t) || t;
  n.classList.toggle("diveAlert",t==="공격의 기척이 느껴집니다");
  (n.textContent = localized),
    clearTimeout(je.timer),
    t && o>0 &&
      (je.timer = setTimeout(() => {
        if(n.textContent===localized){n.textContent="";n.classList.remove("diveAlert")}
      }, o));
}
let He = !1;
function Ke(reward=warPay.camp) {
  track('camp_complete');
  const gain=Math.min(100-ut.respect,2+routeChoice.rewardRespect);
  (ut.respect += gain),
    (ut.money = Math.min(1e7, ut.money + reward)),
    (ut.thirst = 100),
    ut.hp < 100 && (ut.hp = Math.min(100, ut.hp + 14)),
    e("#thirstHud").classList.add("show"),
    (e("#mission").style.display = "none"),
    Ve(gain,reward),
    $e();
  const o = !(
    at.active ||
    Math.random() > 0.1 ||
    ((b = !0),
    document.exitPointerLock?.(),
    e("#practicePrompt").classList.remove("hidden"),
    setTimeout(() => ke(e("#practicePrompt"), 0), 0),
    0)
  );
  !(function () {
    const p=mt.player?.position||Z;
    const e=Math.hypot(p.x-Z.x,p.z-Z.z)>850?Z:p,o=Z.clone();
    let n = null,
      s = -1 / 0;
    if(e.z< -3800)n=northernCamp(e,o);
    else if(e.x>=4180||(e.x>1900&&Math.random()<.38))n=desertCamp(e,o);
    if(!n)for (let a = 0; a < 1200; a++) {
      const i = Math.random() * Math.PI * 2,
        r = 1550 + 1650 * Math.random(),
        c = t.MathUtils.clamp(e.x + Math.sin(i) * r, -3200, 3200),
        l = t.MathUtils.clamp(e.z + Math.cos(i) * r, -3200, 3200);
      if (!le(c, l)) continue;
      const h = Math.hypot(c - o.x, l - o.z);
      if (h < 1450) continue;
      if (!st.every((t) => Math.hypot(c - t.x, l - t.z) > 900)) continue;
      const d = r + 0.35 * h + 180 * Math.random();
      if ((d > s && ((s = d), (n = new t.Vector3(c, 0, l))), a > 260 && n))
        break;
    }
    if (!n) {
      const o = [
        [-2500, 1900],
        [-2450, -1900],
        [2100, 1900],
        [2100, -1950],
        [-2500, 250],
      ]
        .filter(([t, e]) => le(t, e))
        .sort(
          (t, o) =>
            Math.hypot(o[0] - e.x, o[1] - e.z) -
            Math.hypot(t[0] - e.x, t[1] - e.z),
        )[0];
      n = new t.Vector3(
        ...(o || [-2200, 1500]).flatMap((t, e) => (0 === e ? [t, 0] : [t])),
      );
    }
    st.push({ x: o.x, z: o.z }),
      st.length > 5 && st.shift(),
      Z.set(n.x, 0, n.z),
      ($ += 1),
      ce();
  })(),
    (routeChoice.id = ""),
    (routeChoice.name = ""),
    (routeChoice.spawnMultiplier = 1),
    (routeChoice.rewardRespect = 0),
    oo(!0),
    o ||
      setTimeout(async () => {
        if (
          n &&
          (window.GameDistributionBridge?.isTestMode?.() ||
            Math.random() < CAMP_SUCCESS_AD_CHANCE)
        )
          await requestMobileInterstitial("camp-success");
        ie();
      }, 4300);
}
const Xe = [
  { name: "새벽", start: 0, end: 0.1, seconds: 132 },
  { name: "아침", start: 0.1, end: 0.28, seconds: 252.6 },
  { name: "점심", start: 0.28, end: 0.43, seconds: 213 },
  { name: "오후", start: 0.43, end: 0.64, seconds: 292.2 },
  { name: "저녁", start: 0.64, end: 0.78, seconds: 184.8 },
  { name: "밤", start: 0.78, end: 1, seconds: 245.4 },
];
// Keep the saved sun position and lighting curves in their original coordinates.
// A full outdoor day is still 22 minutes. Transfer 15s to each bright phase.
for (const phase of Xe) phase.rate = (phase.end - phase.start) / phase.seconds;
const nightPhase = Xe[Xe.length - 1];
function Ze(t) {
  return Xe.find((e) => t >= e.start && t < e.end) || Xe[0];
}
function advanceSun(time, seconds) {
  let phase = Ze(time);
  // Carry leftover frame time across a change of rate, including sunrise.
  while (time + seconds * phase.rate >= phase.end) {
    seconds = Math.max(0, seconds - (phase.end - time) / phase.rate);
    time = phase.end === 1 ? 0 : phase.end;
    phase = Ze(time);
  }
  return time + seconds * phase.rate;
}
function updateRouteChoice(now) {
  const player = mt.player?.position;
  if (!player || playerInCity(-60) || nightWatch.active) return;
  let next = null;
  // The lower Kidron/wadi route is the shortest direct crossing, but exposes
  // the flock to far more predators. The olive ridge is longer and safer.
  if (
    Math.hypot(player.x - ft.x, player.z - ft.z) < ft.r + 360 ||
    Math.hypot(player.x - geo.pool.x, player.z - geo.pool.z) < 520
  )
    next = {
      id: "water",
      name: "물이 있는 샘길",
      spawnMultiplier: 0.9,
      rewardRespect: 0,
      notice: "샘길: 기혼 샘이나 쉴로악흐에서 양 떼의 갈증을 채울 수 있습니다.",
    };
  else if (Math.abs(player.x - geo.kidron(player.z)) < 325)
    next = {
      id: "wadi",
      name: "짧고 위험한 와디 길",
      spawnMultiplier: 1.8,
      rewardRespect: 2,
      notice: "짧은 와디 길: 맹수가 자주 나타나지만 도착 시 존중 보너스를 받습니다.",
    };
  else if (geo.district(player.x,player.z) === "올리브산")
    next = {
      id: "ridge",
      name: "길고 안전한 올리브산 능선길",
      spawnMultiplier: 0.58,
      rewardRespect: 0,
      notice: "올리브산 능선길: 더 멀지만 맹수 출현이 적습니다.",
    };
  if (!next) {
    // End the encounter modifier when leaving the route. Keep earned
    // respect until the next route or camp, as in earlier saves.
    if (routeChoice.id) Object.assign(routeChoice, {id:"",name:"",spawnMultiplier:1,notice:""});
    return;
  }
  if (routeChoice.id === next.id) return;
  Object.assign(routeChoice, next);
  // Route effects remain active, but entering a road no longer interrupts play
  // with a feature-description notice.
}
// Use the same detail selection when a battle moves the camera to a new
// sector between the normal 900 ms walking-world distance updates.
function updateSurfaceRange(player,tileRange){
  // Short grass and pebbles occupy only a few pixels at this range.
  const detailRange = n ? (performanceState.mobileThermalTier>=2 ? 800 : 1350) : 2100;
  for(const cell of mt.landTiles || [])cell.userData.range(player.x,player.z,tileRange);
  for(const patch of mt.tufts || []){
    const {center,radius}=patch.geometry.boundingSphere;
    const d2=(center.x-player.x)**2+(center.z-player.z)**2;
    patch.visible=d2 < (Math.min(detailRange,n?680:1040)+radius)**2;
    if(patch.visible)patch.geometry.setDrawRange(0,patch.geometry.index.count*(d2<(radius+(n?190:375))**2?1:.5));
  }
  for(const cave of mt.hollows || []) cave.userData.selectDetail(player.x,player.z,detailRange);
  for(const field of mt.grainFields || []) {
    const {center,radius}=field.geometry.boundingSphere;
    field.visible=(center.x-player.x)**2+(center.z-player.z)**2 < (detailRange+radius)**2;
  }
  for (const patch of performanceState.wildernessCells || []) {
    const {center,radius}=patch.geometry.boundingSphere;
    patch.visible=(center.x-player.x)**2+(center.z-player.z)**2 < (detailRange+radius)**2;
  }
  // Loose pickup stones are useful only near David. Ninety separate meshes no
  // longer remain in the draw list across the whole map.
  for (const rock of mt.rocks) {
    if (!rock?.parent) continue;
    const dx = player.x - rock.position.x;
    const dz = player.z - rock.position.z;
    const rockRange = n
      ? performanceState.mobileThermalTier >= 2
        ? 950
        : 1250
      : 1650;
    rock.visible = dx * dx + dz * dz < rockRange * rockRange;
  }
}
function updateAdaptiveRendering(now) {
  if (!c || !mt.player) return;
  const player = mt.journey?.skyline?r.position:mt.player.position;
  // Refresh tree distances separately: a sprint can cover 279 units between
  // the slower resolution and fog checks. Only upload changed instance lists.
  const consistentlySlow=mt.sky?.flying||performanceState.slowFrameFor>1.4 || performanceState.mobileThermalTier>0;
  // The Jerusalem grove is already out of range before entering Tiberias.
  // Update once on entry (including a restored game), then again on exit.
  const lakeRun=!!mt.race?.lake;
  if(!lakeRun&&performanceState.lakeTreesOff)performanceState.nextTreesAt=0;
  if(!lakeRun)performanceState.lakeTreesOff=false;
  if(!performanceState.lakeTreesOff&&(mt.updateAcacias || mt.oliveGrove || mt.palacePalms) && (lakeRun||now >= (performanceState.nextTreesAt||0))){
    performanceState.lakeTreesOff=lakeRun;
    performanceState.nextTreesAt=now+(n?(player.x>1150?95:230):155);
    const hot=n && performanceState.mobileThermalTier>=2;
    const near=n?(hot?105:consistentlySlow?130:168):consistentlySlow?182:252;
    const mid=n?(hot?410:consistentlySlow?515:655):consistentlySlow?710:1090;
    const far=n?(hot?2300:consistentlySlow?2700:3150):4600;
    mt.updateAcacias?.(player,consistentlySlow);
    mt.updateWaystones?.(player,n);
    if(mt.eastAltar)mt.eastAltar.visible=mt.eastAltar.position.distanceToSquared(player)<(hot?860:n?1420:2470)**2;
    if(mt.fittings)for(const [mesh,origin] of mt.fittings){
      const distance=origin.distanceToSquared(player);
      const fixed=mesh.name==="Cast bronze lamp brackets"||mesh.name==="Cedar gallery rafters";
      mesh.visible=distance<(fixed?1240:hot?330:n?505:825)**2;
    }
    mt.palacePalms?.userData.updateRange(player,consistentlySlow);
    if(mt.oliveGrove)for(const batch of mt.oliveGrove.children)
      batch.userData.updateTrees(player,near,mid,far,
        mt.player.visible && !G && !F[A].firstPerson ? r.position : null);
  }
  if (now < performanceState.nextAdaptiveQualityAt) return;
  performanceState.nextAdaptiveQualityAt = now + 900;
  if(n){
    // Only the visual roots sleep. The guide, sheep simulation, interactions
    // and collision grid are independent of these objects' visibility.
    for(const obj of [mt.race?null:mt.goalSite,mt.sheepShop,mt.gihon]){
      if(!obj)continue;
      const range=(obj===mt.goalSite?2150:obj===mt.gihon?2840:1900)+(obj.visible?160:0);
      obj.visible=(obj.position.x-player.x)**2+(obj.position.z-player.z)**2<range*range;
    }
  }
  mt.gihon?.userData.detail?.(consistentlySlow,now);
  const onOliveMount = player.z>=-3800 && player.x > 1050 && player.x < 3300;
  const insideCity = playerInCity(-70);
  performanceState.onOliveMount = onOliveMount;
  // Reallocating the phone's drawing buffer on a district boundary (or
  // while pressure crosses a threshold) can stall the whole frame. Let
  // the hysteretic thermal tiers own buffer resizes, independent of location.
  // Area transitions still select foliage, fog and geometry budgets.
  // Resizing the backbuffer also synchronizes queued GPU work. Only act
  // on sustained pressure, with a much longer recovery than attack.
  const target=targetPixelRatio(!n&&performanceState.slowFrameFor>1.4,false,false);
  const ratio=chooseResolution(performanceState,now,mt.race?.active?Math.min(target,performanceState.currentPixelRatio):target,
    n,specialSlingAttack.active||!!mt.crossing);
  if(ratio!==performanceState.currentPixelRatio){
    performanceState.currentPixelRatio=ratio;
    c.setPixelRatio(ratio);
  }
  // More haze is used only when the frame rate remains low. This masks the
  // shorter detail range and softens distant flock/background silhouettes at
  // almost no GPU cost.
  // A cheap photographic-focus effect: David and the nearby road remain
  // crisp, while distant scenery loses contrast before it reaches the culling
  // range. This avoids the large heat cost of a depth-of-field post-process.
  const focusedBaseFog = n
    ? insideCity
      ? 0.00033
      : onOliveMount
        ? 0.00032
        : 0.00048
    : performanceState.distantFogDensity;
  const targetFogDensity = mt.sky?.flying ? .000188 : consistentlySlow
    ? n
      ? onOliveMount
        ? 0.00042
        : insideCity
          ? 0.00040
          : 0.00039
      : onOliveMount
        ? 0.00038
        : insideCity
          ? 0.00037
          : 0.00036
    : focusedBaseFog;
  if (i.fog)
    i.fog.density = t.MathUtils.lerp(i.fog.density, t.MathUtils.lerp(targetFogDensity,.000097,north.ease(-mt.player.position.z,21600,25000)), 0.45);
  // Spatially merged city cells disappear only after they are already deep in
  // the distance haze. Nearby streets keep the exact same geometry/materials.
  // This is real draw-call culling, not a post-processing blur.
  const cityBatchRange = mt.journey?.skyline ? 6550 : n
    ? insideCity
      ? performanceState.mobileThermalTier >= 2
        ? 1600
        : consistentlySlow
          ? 1900
          : 2400
      : performanceState.mobileThermalTier >= 2
        ? 2450
        : consistentlySlow
          ? 2900
          : 3500
    : insideCity
      ? consistentlySlow
        ? 2350
        : 2900
      : consistentlySlow
        ? 3600
        : 4300;
  for (const batch of performanceState.cityStaticBatches) {
    if (!batch?.parent) continue;
    const dx = player.x - batch.userData.batchCenterX;
    const dz = player.z - batch.userData.batchCenterZ;
    const radius = Math.min(n ? 970 : 520, batch.userData.batchRadius || 0);
    const shell=n && batch.userData.perimeter;
    const range=shell?Math.max(3100,cityBatchRange):cityBatchRange;
    const distanceHidden =
      dx * dx + dz * dz > (range + radius + (n&&!batch.userData.distanceHidden?120:0)) ** 2;
    batch.userData.distanceHidden = distanceHidden;
    if (!batch.userData.cameraHidden) batch.visible = !distanceHidden;
  }
  if (mt.goalSite && mt.campStoneFar && mt.campStoneNear) {
    const campDistance = Math.hypot(
      player.x - mt.goalSite.position.x,
      player.z - mt.goalSite.position.z,
    );
    if (!performanceState.campStoneNear && campDistance < 760)
      performanceState.campStoneNear = true;
    else if (performanceState.campStoneNear && campDistance > 920)
      performanceState.campStoneNear = false;
    mt.campStoneNear.visible = performanceState.campStoneNear;
    mt.campStoneFar.visible = !performanceState.campStoneNear;
  }
  if (mt.datePalmGrove) {
    mt.datePalmGrove.children.forEach((batch) => {
      batch.frustumCulled = true;
      if (!batch.boundingSphere) batch.computeBoundingSphere?.();
      const sphere = batch.boundingSphere;
      if (!sphere) return;
      const dx = player.x - sphere.center.x;
      const dz = player.z - sphere.center.z;
      batch.visible =
        dx * dx + dz * dz <
        Math.pow(
          (n
            ? performanceState.mobileThermalTier >= 2
              ? 1150
              : 1450
            : 1750) + Math.min(n ? 380 : 500, sphere.radius || 0),
          2,
        );
    });
  }
  updateSurfaceRange(player,n?650:970);
  // Race setup already hides the roaming flock and enemies. Do not let
  // the ordinary distance pass bring them back onto either course.
  if(mt.race?.active)return;
  // Flock AI remains active at every distance, but sheep too deep in the haze
  // no longer submit their skinned mesh until David approaches again.
  for (const sheep of mt.sheep) {
    const dx = player.x - sheep.position.x;
    const dz = player.z - sheep.position.z;
    const distanceSq = dx * dx + dz * dz;
    if (sheep.userData.importedSheepModel) {
      const sheepDetailRange = n
        ? performanceState.mobileThermalTier >= 2
          ? 1050
          : 1250
        : 1750;
      sheep.userData.importedSheepModel.visible =
        distanceSq < sheepDetailRange * sheepDetailRange;
    }
  }
  // Enemies continue their gameplay logic, but actors deep in the haze do not
  // submit rigged meshes. Spawns already occur inside this range, so danger is
  // always visible before it can reach David or the flock.
  for (const enemy of mt.enemies) {
    if (!enemy?.parent || enemy.userData.hp <= 0) continue;
    const dx = player.x - enemy.position.x;
    const dz = player.z - enemy.position.z;
    const enemyDetailRange =
      n && performanceState.mobileThermalTier >= 2 ? 1450 : 1750;
    enemy.visible = !n || dx * dx + dz * dz < enemyDetailRange * enemyDetailRange;
  }
}
function Ye(e, o, n) {
  return new t.Color(e).lerp(new t.Color(o), n);
}
const sprayTransform=new t.Object3D();
function landingSpray(hero,landed,dt){
  for(const c of mt.troughs||[]){
    const d=c.trough.userData,p=d.spray;
    if(!p)continue;
    if(landed&&colliderBlocksHorizontal(c,hero.position.x,hero.position.z,-5)){
      d.impact=c.trough.worldToLocal(hero.position.clone());d.impact.y=d.footprint.y-2;
      d.since=0;p.visible=true;
    }
    if(!p.visible)continue;
    d.since+=dt;const f=d.since/.58;
    if(f>1){p.visible=false;continue;}
    const obj=sprayTransform;
    p.material.opacity=.9*(1-f*f);
    for(let k=0;k<p.count;k++){
      const a=k*2.4,r=f*(14+k%7*3);
      obj.position.set(Math.cos(a)*r,(46+k%6*8)*f-105*f*f,Math.sin(a)*r).add(d.impact);
      obj.rotation.set(f*7,a+f*6,a);
      obj.scale.setScalar(.7+k%3*.21);
      obj.updateMatrix();p.setMatrixAt(k,obj.matrix);
    }
    p.instanceMatrix.needsUpdate=true;
  }
}
// Move the optical centre and the firing axis together. Screen-right in
// this camera is (-cos(yaw), 0, sin(yaw)), independent of elevation.
function ridingSight(point,yaw){
  const offset=19;
  point.x-=offset*Math.cos(yaw);
  point.z+=offset*Math.sin(yaw);
  point.y=mt.player.position.y+81;
  return point;
}
function forkShot(charge){
  const origin=r.localToWorld(forkMuzzle(r));
  const speed=390+355*charge;
  const aim=r.getWorldDirection(new t.Vector3()).multiplyScalar(245).add(r.position).sub(origin);
  // Zero the sights along the camera ray. Use measured draw speed and
  // compensate for gravity even when aiming above or below the horizon.
  const velocity=aim.clone();
  for(let step=0;step<4;step++){
    const time=velocity.length()/speed;
    velocity.copy(aim);velocity.y+=60*time*time;
  }
  velocity.normalize().multiplyScalar(speed);
  return {origin,velocity};
}
function stoneHitsWall(p){
  if(collisionRevision!==indexedCollisionRevision)rebuildCollisionIndex();
  const cell=collisionGrid.get(collisionCellKey(Math.floor(p.x/COLLISION_CELL_SIZE),Math.floor(p.z/COLLISION_CELL_SIZE)));
  for(let j=0;j<2;j++){
    const objects=j===0?cell:globalCollisionObjects;
    if(objects)for(const c of objects)
      if(southernJerusalemUpgrade.projectileColliders.has(c.type)&&colliderBlocksPoint(c,p,3))return true;
  }
  return false;
}
// Cull targets outside the vertical plane of the shot once per guide,
// then use the same narrow collision checks as the projectile.
const arcPeople=[],arcAnimals=[];
function drawForkGuide(power){
  const shot=forkShot(power),origin=shot.origin,v=shot.velocity;
  const flat=Math.hypot(v.x,v.z);
  const nearPlane=(a,width)=>Math.abs((a.position.x-origin.x)*v.z-(a.position.z-origin.z)*v.x)<=flat*width;
  arcPeople.length=arcAnimals.length=0;
  for(const a of mt.cityCitizens)
    if(a.userData.entryActive&&a.visible&&nearPlane(a,a.userData.hitRadius))arcPeople.push(a);
  for(const a of mt.enemies)
    if(a.userData.hp>0&&nearPlane(a,Math.max(32,(town.shoulders[a.userData.type]||50)*.56+5)))arcAnimals.push(a);
  mt.arc(r,shot,arcBlocked);
}
function hitsArcPoint(p,actor,height){
  const center=actor.position;
  return (p.x-center.x)**2+(p.z-center.z)**2+(p.y-center.y-height)**2<actor.userData.hitRadius**2;
}
function arcBlocked(from,p){
  if(p.y<=te(p.x,p.z)||stoneHitsWall(p))return true;
  if(at.active&&mt.practiceTarget&&hitsArcPoint(p,mt.practiceTarget,108))return true;
  for(const actor of arcAnimals)if(projectileTouchesActor(from,p,actor))return true;
  if(mt.southGateGuard&&projectileTouchesActor(from,p,mt.southGateGuard))return true;
  if(mt.eastGateGuard&&projectileTouchesActor(from,p,mt.eastGateGuard))return true;
  for(const a of arcPeople)if(hitsArcPoint(p,a,a.userData.bodyHeight*.52))return true;
  return false;
}
let idleFor=0, musicView=null;
function orbitMusic(dx,dy,sensitivity){
  musicView.yaw-=dx*sensitivity;
  musicView.pitch=t.MathUtils.clamp(musicView.pitch+dy*sensitivity*.68,-.16,1.22);
}
function stopIdle(){
  mt.player?.userData.bodyRoot?.userData.stopHarp?.();
  idleFor=0;
  musicView=null;
}
document.addEventListener("visibilitychange",()=>{if(document.hidden)stopIdle();});
for(const key of ["keydown","pointerdown","wheel","blur","mousemove"])
  window.addEventListener(key,ev=>{
    if(mt.journey?.playing)return;
    if(key==="mousemove"){
      if(!ev.movementX&&!ev.movementY)return;
      if(musicView){
        if(S&&!b)orbitMusic(ev.movementX,ev.movementY,E);
        return;
      }
    }
    // On touch screens a tap ends the song, a drag orbits the performer.
    if(key==="pointerdown"&&IS_MOBILE_DEVICE&&musicView&&a.contains(ev.target))return;
    stopIdle();
  },{passive:true,capture:true});
function poseEquipment(hero,dt,moving,running){
  const d=hero.userData;
  if(mt.duel?.active&&fieldReady()&&mt.duel.pose(hero,moving)){idleFor=0;return}
  const disabled=!!(mt.race||G||mount||mt.float||mt.voyage||mt.swim||mt.buck||specialSlingAttack.active||!d.grounded||d.climb||d.landTime>0||d.specialSlingPlaying);
  const safe=!!d.gearPose&&!rift.depth(hero.position.x,hero.position.z)&&!disabled&&!moving&&!at.active&&!P&&!d.staffSwing&&
    !mt.enemies.some(a=>a.userData.hp>0&&a.position.distanceToSquared(hero.position)<280**2);
  idleFor=mt.journey?(mt.journey.playing?Math.max(12,idleFor)+dt:0):safe?idleFor+dt:0;
  const stroke=mt.journey?.pet;
  const bend=stroke?t.MathUtils.smoothstep(stroke,0,.72)*(1-t.MathUtils.smoothstep(stroke,2.65,3.4)):0;
  if(stroke&&!d.gearPose)d.bodyRoot.rotation.x=.22*bend;
  d.musicTime=idleFor>12?idleFor-12:0;
  if(d.musicTime)musicView??={yaw:hero.rotation.y+.45,pitch:.215};
  else musicView=null;
  d.gearPose?.({dt,rod:L==="staff",swing:d.staffSwing,phase:d.walkPhase,moving,running,
    idle:idleFor,pet:stroke?{time:stroke,head:mt.journey.contact,bend}:null,ctx:m,out:M,disabled,seated:!!mt.seat,ridingCamel:isCamel(),aiming:G,slingFinish:!forkOwned&&specialSlingAttack.active&&!specialSlingAttack.club,afloat:mt.float?.progress||0,swim:mt.swim,boat:mt.voyage,
    batTime:specialSlingAttack.active&&specialSlingAttack.club?(specialSlingAttack.elapsed-specialSlingAttack.releaseAt)/1000:null,
    finishTime:forkOwned&&specialSlingAttack.active&&!specialSlingAttack.club?(specialSlingAttack.elapsed-specialSlingAttack.releaseAt)/1000:null});
}

const playerStride=new t.Vector3();
function _e(o, n) {
  mt.duel?.unpose();
  if((mt.race||mt.tunnel||mt.insideLoom||mt.journey)&&mt.sky?.mode)mt.sky.suspend();
  if(mt.race?.overlay)return;
  if(mt.race)mt.race.cleanPose();
  if(!mt.airHold&&mt.camel&&!isCamel()&&(mt.insideLoom||mt.tunnel))stableCamel();
  if(mt.crossing&&passageFade(o))return;
  if(IS_MOBILE_DEVICE)advanceTouch(o);
  if(mt.insideLoom){loomFrame(o,n);return;}
  windTime.value=n;
  const frameNow = n * 1000;
  if(!mt.tunnel)o=actionStep(specialSlingAttack,o);
  const frameMs = Math.min(
    80,
    Math.max(4, performanceState.lastObservedFrameMs || o * 1000),
  );
  performanceState.smoothedFrameMs +=
    (frameMs - performanceState.smoothedFrameMs) * 0.035;
  const slowFrameThreshold = window.document.body.classList.contains(
    "mobile-device",
  )
    ? performanceState.mobileFrameInterval * 1.28
    : 24;
  performanceState.slowFrameFor = Math.max(
    0,
    performanceState.slowFrameFor +
      (performanceState.smoothedFrameMs > slowFrameThreshold
        ? o
        : -o * 1.6),
  );
  if(mt.tunnel){
    if(frameNow>=(performanceState.nextShaftQuality||0)){
      performanceState.nextShaftQuality=frameNow+850;
      const slow=performanceState.slowFrameFor>1.4||performanceState.mobileThermalTier>0;
      const ratio=chooseResolution(performanceState,frameNow,targetPixelRatio(!IS_MOBILE_DEVICE&&slow),IS_MOBILE_DEVICE,
        !!mt.crossing||mt.tunnel.swing>0);
      if(ratio!==performanceState.currentPixelRatio){
        performanceState.currentPixelRatio=ratio;c.setPixelRatio(ratio);
      }
    }
    tunnelFrame(o,frameNow);return;
  }
  updateAdaptiveRendering(frameNow);
  updateSceneAudio(o);
  if(mt.journey){
    ut.worldTime=mt.journey.playing ? .706 : lessonMode==="about" ? .36 : .268;
    if(mt.journey.locked)N=false;
  }else if(!mt.race&&!mt.sky?.flying){watchFlock(o);mt.sky?.groundTick(o,n);updateRouteChoice(frameNow);updateInteractionPrompt();}
  if (!mt.race && !specialSlingAttack.active && frameNow >= performanceState.nextAutoSaveAt) {
    performanceState.nextAutoSaveAt = frameNow + 45000;
    oo(!0);
  }
  (function () {
    if(mt.journey&&mt.journey.step!=="pick")ct=false;
    if (!ct || lt) return;
    ct = !1;
    const t = performance.now();
    if (!(t - ht < 350)) {
      (ht = t), (lt = !0);
      try {
        !(function () {
          if (!S || b || !mt.player || !Array.isArray(mt.rocks)) return;

          if ((Number.isFinite(ut.stones) || (ut.stones = 0), ut.stones >= 25))
            return void eo("돌은 최대 25개까지 지닐 수 있습니다.");
          const t = mt.player.position?.x,
            e = mt.player.position?.z;
          if (!Number.isFinite(t) || !Number.isFinite(e)) return;
          let o = null,
            n = 13225;
          for (const s of mt.rocks) {
            if (!s || !s.visible || !s.position) continue;
            const a = s.position.x - t,
              i = s.position.z - e,
              r = a * a + i * i;
            Number.isFinite(r) && r < n && ((n = r), (o = s));
          }
          const local=mt.flints?.collect(mt.player.position,n);
          if(local)o=local;
          if (o) {
            if(!local){i.remove(o);mt.rocks.splice(mt.rocks.indexOf(o),1);}

              (ut.stones = Math.min(25, ut.stones + 1)),
              (ut.quality = o.userData?.quality || "거친 돌");
            try {
              kt("pickup"), Ut(740, 0.1, 0.065, "sine", 250);
            } catch (t) {
              console.warn("돌 줍기 효과음 오류:", t);
            }
            eo(ut.quality + "을 주웠습니다. (" + ut.stones + "/25)");
            try {
              $e();
            } catch (t) {
              console.warn("돌 줍기 HUD 오류:", t);
            }
          } else eo("가까운 곳에 적합한 돌이 없습니다.");
        })();
      } catch (t) {
        console.error("돌 줍기 처리 오류:", t),
          eo("돌을 줍는 중 오류가 발생했습니다. 다시 시도해 주세요.");
      } finally {
        lt = !1;
      }
    }
  })(),
    P &&
      ((T = Math.min(1, T + 0.55 * o)),
      (e("#charge i").style.width = 100 * T + "%"),
      updateMobileCharge(T)),
    (function (o, n) {
      if (!Number.isFinite(ut.worldTime)) ut.worldTime = 0.29;
      {
        const before=ut.worldTime;
        if(!mt.race?.lake)ut.worldTime = advanceSun(before, o);
        if(ut.worldTime<before&&mt.lakeRaceStats)mt.lakeRaceStats.done=mt.lakeRaceStats.won=0;
        if(ut.worldTime<before&&mt.raceStats)mt.raceStats.done=mt.raceStats.won=0;
      }
      const s = ut.worldTime,
        a = Ze(s);
      if (s<0.64) nightWatch.warned=false;
      if (!mt.race&&!mt.boarded&&!mt.airHold&&!mt.sky?.flying&&s>=0.735 && s<0.78 && !nightWatch.warned && !at.active) {
        nightWatch.warned=true;
        eo("해가 지기 전에 양 떼를 모아 야영지로 향하세요.");
      }
      const phaseLabel = e("#timePhaseLabel");
      if(phaseLabel){
        const text=window.ShepherdI18n?.tr?.(a.name)||a.name;
        if(phaseLabel.textContent!==text)phaseLabel.textContent=text;
      }
      const lightingNow = n * 1000;
      if (
        document.body.classList.contains("mobile-device") &&
        lightingNow < performanceState.nextLightingAt
      ) return;
      performanceState.nextLightingAt =
        lightingNow + (document.body.classList.contains("mobile-device") ? 100 : 0);
      const l = Math.max(
          0,
          Math.sin(Math.PI * t.MathUtils.clamp((s - 0.03) / 0.76, 0, 1)),
        ),
        f = Math.max(0, 1 - Math.abs(s - 0.08) / 0.11),
        M = Math.max(0, 1 - Math.abs(s - 0.7) / 0.12),
        v = Math.max(f, M),
        z = t.MathUtils.clamp((0.34 - l) / 0.34, 0, 1);
      mt.darkness = z;mt.dayFraction=s;mt.dusk=v;
      const evening = s<0.25 ? 1-t.MathUtils.smoothstep(s,.063,.10) :
        t.MathUtils.smoothstep(s,.638,.655);
      const torchUpdateDue = n * 1000 >= lightingPerformance.nextTorchUpdateAt;
      if (torchUpdateDue) {
        lightingPerformance.nextTorchUpdateAt = n * 1000 + (window.document.body.classList.contains("mobile-device") ? 180 : 100);
        const playerPosition = mt.player?.position;
        const torchCandidates = [];
        for (const torch of mt.cityTorches || []) {
          if (!torch?.userData) continue;
          if (torch.userData.disabledByRoadValidation) {
            torch.visible = false;
            continue;
          }
          torch.getWorldPosition(wt);
          const distanceSq = playerPosition
            ? (wt.x - playerPosition.x) ** 2 + (wt.z - playerPosition.z) ** 2
            : Infinity;
          torch.userData.distanceSq = distanceSq;
          if (distanceSq <= lightingPerformance.torchLightDistance ** 2)
            torchCandidates.push(torch);
        }
        torchCandidates.sort(
          (left, right) => left.userData.distanceSq - right.userData.distanceSq,
        );
        for (const light of mt.torchPool) light.intensity=0;
        let lightIndex=0;
        for (const torch of torchCandidates) {
          const data=torch.userData;
          const strength=data.campTorch ? Math.max(.62*evening,z) : z;
          if(strength<.01) continue;
          const light=mt.torchPool[lightIndex++];
          (data.campTorch&&mt.hearth?mt.hearth.flame:data.glow).getWorldPosition(light.position);
          if(data.campTorch)light.position.y+=16;
          const beat=n*10+data.phase;
          light.position.x+=Math.sin(beat)*2.3;
          light.position.y+=Math.cos(beat*1.29)*2.6;
          light.position.z+=Math.sin(beat*.83)*1.8;
          light.color.setHex(data.campTorch?0xff963e:0xffab58);
          light.intensity=(data.sconce?246:data.campTorch?700:410)*strength*(.95+.065*Math.sin(beat)+.042*Math.sin(1.6*beat));
          if(lightIndex===mt.torchPool.length) break;
        }
        for (const t of mt.cityTorches || []) {
          if (!t?.userData) continue;
          if (t.userData.disabledByRoadValidation) {
            t.visible = false;
            continue;
          }
        const e =
            0.84 +
            0.16 * Math.sin(13 * n + t.userData.phase) +
            0.07 * Math.sin(27 * n + 2 * t.userData.phase),
          o = t.userData.campTorch ? Math.max(.62*evening,z) : z;
        const showVisual =
          t.userData.campTorch ||
          t.userData.distanceSq <= lightingPerformance.torchVisualDistance ** 2;
          (t.userData.flame.material.opacity = o * (0.78 + 0.18 * e)),
          t.userData.setDetail?.(t.userData.distanceSq < (IS_MOBILE_DEVICE?380:620)**2),
          (t.visible = o > 0.025 && showVisual);
        }
      }
      if (mt.staffNightLight?.userData) {
        const t = mt.staffNightLight,
          e =
            0.88 +
            0.12 * Math.sin(15 * n + t.userData.phase) +
            0.06 * Math.sin(31 * n),
          shelter=caveDepth(mt.player.position),
          o = mt.float||mt.sky?.flying?0:Math.max(0.78*evening,z,shelter)*(1+1.18*shelter);
        mt.handLight.distance=510-170*shelter;
        t.userData.glow.getWorldPosition(mt.handLight.position);
        mt.handLight.position.x+=2.1*Math.sin(12*n);
        mt.handLight.position.z+=1.6*Math.cos(9*n);
        mt.handLight.intensity=480*o*e;
        (t.userData.glow.intensity = 490 * o * e),
          (t.visible = o > 0.02 && t.parent.visible && !G);
      }
      if (mt.templeNightLight) {
        const playerPosition = mt.player?.position;
        const distance=playerPosition ? Math.hypot(playerPosition.x-70,playerPosition.z+2050) : Infinity;
        const fade=1-t.MathUtils.smoothstep(distance,900,1650);
        mt.templeNightLight.intensity = 3500*z*fade;
        mt.courtMarble.emissive.setRGB(.26*z,.235*z,.185*z);
      }
      geo.updateVista(mt.distantMountains, l, v, s, n);
      mt.lighting?.frame(s,n,mt.journey?.skyline?mt.journey.sunTarget:mt.player.position,
        caveDepth(mt.player.position),!!mt.sky?.flying||!!mt.race?.active||performanceState.slowFrameFor>1.4||performanceState.mobileThermalTier>0,
        specialSlingAttack.active);
      if (mt.stars?.material?.uniforms) {
        let starAmount = 0;
        if (s >= 0.64 && s < 0.78)
          starAmount = t.MathUtils.smoothstep(s, 0.64, 0.78);
        else if (s >= 0.78) starAmount = 1;
        else if (s < 0.1)
          starAmount = 1 - t.MathUtils.smoothstep(s, 0.015, 0.1);
        mt.stars.material.uniforms.revealLimit.value = starAmount;
        mt.stars.material.uniforms.starOpacity.value =
          t.MathUtils.smoothstep(starAmount, 0.015, 0.24);
        mt.stars.visible = starAmount > 0.006;
        mt.stars.position.copy(r.position);
      }
      if (mt.eastPanorama?.material) {
        const panoramaLight = 0.16 + 0.84 * l;
        mt.eastPanorama.material.color.setRGB(
          panoramaLight * (1 - 0.08 * v),
          panoramaLight * (1 - 0.12 * v),
          panoramaLight * (1 - 0.18 * v),
        );
        mt.eastPanorama.material.opacity = 0.82 + 0.16 * l;
      }
      m &&
        w &&
        w.gain.linearRampToValueAtTime(
          y&&!mt.sky?.flying ? 0.07 + 0.06 * (1 - l) : 0,
          m.currentTime + 0.2,
        ),
        y && !mt.sky?.flying &&
          m &&
          (l > 0.38 &&
            n > x &&
            (Ut(1250, 0.1, 0.055, "sine", 420),
            setTimeout(() => Ut(1570, 0.07, 0.018, "sine", -260), 90),
            (x = n + 8 + 18 * Math.random())),
          l < 0.14 &&
            n > g &&
            (Ut(3400, 0.045, 0.028, "square", 120),
            setTimeout(() => Ut(3150, 0.03, 0.009, "square", 80), 75),
            (g = n + 0.8 + 2.4 * Math.random())));
    })(o, n),
    frameNow >= performanceState.nextAmbientAudioAt &&
      ((performanceState.nextAmbientAudioAt =
        frameNow + (IS_MOBILE_DEVICE ? 500 : 220)),
      It()),
    (function () {
      const t = mt.player?.position;
      if (!t) return;
      if (mt.race||frameNow < performanceState.nextRegionUiAt) return;
      performanceState.nextRegionUiAt =
        frameNow + (IS_MOBILE_DEVICE ? 295 : 120);
      const o = playerInCity(-70),
        n = e("#jerusalemLandmark");
      n && n.classList.toggle("show", o),
        Qt(regionAt(t,o));
    })();
    if(mt.sky?.flying){mt.sky.move(o,n);return}
    (function () {
      const e = mt.player;
      if (
        !e ||
        !mt.jerusalem ||
        !mt.jerusalem.visible ||
        (A===2 && !performanceState.hiddenCameraMeshes.length) ||
        frameNow < performanceState.nextOcclusionAt
      )
        return;
      const playerInsideCity = playerInCity(-70);
      performanceState.nextOcclusionAt =
        frameNow + (window.document.body.classList.contains("mobile-device")
          ? playerInsideCity
            ? performanceState.slowFrameFor > 1.4
              ? 380
              : 280
            : 220
          : playerInsideCity
            ? performanceState.slowFrameFor > 1.4
              ? 260
              : 180
            : 120);
      for (const mesh of performanceState.hiddenCameraMeshes) {
        mesh.visible = !mesh.userData.distanceHidden;
        mesh.userData.cameraHidden = !1;
      }
      performanceState.hiddenCameraMeshes.length = 0;
      if(A===2||G||!Yt(e.position.x,e.position.z,600))return;
      const o = e.position.clone().sub(r.position),
        n = o.length(),
        raycaster = performanceState.occlusionRaycaster;
      raycaster.set(r.position, o.normalize()),
        (raycaster.near = 0),
        (raycaster.far = Math.max(0, n - 28));
      // Only low, unbatched props can be hidden. Never raycast against
      // the full temple, instanced trees or merged city to discard them later.
      const props=performanceState.occlusionProps ??= [];
      // Batches are immutable between city revisions. Cache potential blockers,
      // but recheck dynamic visibility for every ray.
      if(performanceState.cityRoot!==mt.jerusalem||performanceState.cityRev!==collisionRevision||
        performanceState.propCount!==mt.jerusalem.children.length){
        performanceState.cityRoot=mt.jerusalem;performanceState.cityRev=collisionRevision;
        performanceState.propCount=mt.jerusalem.children.length;
        props.length=0;
        mt.jerusalem.traverse(mesh=>{
        if(mesh.isMesh && !mesh.isInstancedMesh && !mesh.userData.cityStaticBatch && !mesh.userData.neverOcclude &&
           mesh.geometry?.parameters?.height<260)props.push(mesh);
        });
      }
      const hits=performanceState.occlusionHits??=[],candidates=performanceState.occlusionActive??=[];
      candidates.length=hits.length=0;
      for(const m of props)if(!m.userData.distanceHidden)candidates.push(m);
      const s=raycaster.intersectObjects(candidates,false,hits);
      for (const t of s) {
        const e = t.object;
        t.distance > 45 && t.distance < n - 25 &&
          ((e.visible = !1),
          (e.userData.cameraHidden = !0),
          performanceState.hiddenCameraMeshes.push(e));
      }
    })(),
    (function (e) {
      const o = mt.player;
      if (!o) return;
      k=Math.max(0,k-e);
      if(K.KeyJ){
        if(!fieldReady()||!threat()||b||!S)K.KeyJ=false;
        else if(!mt.duel.active&&k<=0){
          beginField('KeyJ');mt.duel.release('KeyJ')
        }
      }
      if(mt.duel?.pending)mt.duel.tick(e,fieldReady(),ut.clubCharge===fullCharge);
      o.userData.staffSwing=Math.max(0,o.userData.staffSwing-e);
      if(o.userData.strike && o.userData.staffSwing<=.15){
        if(L==="staff"&&!specialSlingAttack.active)o.userData.strike();
        o.userData.strike=null;
      }
      const derby=mt.race?.lake?mt.race:null;
      if(derby&&(IS_MOBILE_DEVICE||!derby.running))return;
      const riding=!!mount||!!derby;
      const freeze=mt.race?.stopped||mt.journey?.locked||mt.journey?.drill;
      const forwardInput = freeze?0:t.MathUtils.clamp(
          (K.KeyW ? 1 : 0) - (K.KeyS ? 1 : 0) + mobileInput.forward,
          -1,
          1,
        ),
        strafeInput = freeze?0:t.MathUtils.clamp(
          (K.KeyD ? 1 : 0) - (K.KeyA ? 1 : 0) + mobileInput.strafe,
          -1,
          1,
        ),
        movementYaw = IS_MOBILE_DEVICE && mobileInput.active ? mobileInput.movementYaw : B,
        a = new t.Vector3(Math.sin(movementYaw), 0, Math.cos(movementYaw)).normalize(),
        i = new t.Vector3(-Math.cos(movementYaw), 0, Math.sin(movementYaw)).normalize(),
        startX=o.position.x,startZ=o.position.z,
        c = new t.Vector3();
      const running = !!K.Space || mobileInput.running;
      const movementMagnitude = mobileInput.active
        ? t.MathUtils.clamp(Math.hypot(forwardInput, strafeInput), 0, 1)
        : 1;
      if(mt.seat&&(N||Math.hypot(forwardInput,strafeInput)>.09||
         mt.enemies.some(enemy=>enemy.userData.hp>0&&enemy.position.distanceToSquared(o.position)<170**2)))leaveBench();
      if(mt.float){
        const w=mt.float;w.time+=e;
        if(N||Math.hypot(forwardInput,strafeInput)>.09||G)w.leave=true;
        const before=w.progress;
        w.progress=t.MathUtils.clamp(before+(w.leave?-1.7:1.17)*e,0,1);
        if(before<.57&&w.progress>=.57)mt.east.splash(o.position.x,o.position.z,true);
        if(w.leave&&!w.progress)endFloat();
        N=false;
      }
      o.userData.aimingWall=G||P||!!o.userData.staffSwing;
      const hasMovementInput =
        !mt.voyage && !mt.float && !mt.seat && !mt.buck && !o.userData.climb && !specialSlingAttack.active &&
        c
          .addScaledVector(a, forwardInput)
          .addScaledVector(i, strafeInput)
          .lengthSq() > 0;
      o.userData.restoreFallPose?.();
      o.userData.drape?.(e,hasMovementInput?(running?1:.55):0,o.userData.walkPhase,riding);
      if(IS_MOBILE_DEVICE && !riding && !mt.swim && hasMovementInput){
        // Four contacts per imported clip. At full travel match the same
        // 51 / 65 unit strides as davidStride. Keep small steps legible.
        const action=running?o.userData.runAction:o.userData.walkAction;
        if(action){
          const hz=running?240/65:98/51;
          const pace=Math.max(.52, movementMagnitude*(G ? .55 : 1));
          action.timeScale=action.getClip().duration*hz*.25*pace;
        }
      }
      o.userData.updateLocomotionAnimation?.(
        e,
        hasMovementInput && !riding,
        hasMovementInput && running && !riding,
      );
      if (hasMovementInput) {
        c.normalize();
        const r = Math.atan2(c.x, c.z);
        if (IS_MOBILE_DEVICE) mobileInput.desiredWorldHeading = r;
        const moveSpeed =
            (mt.swim ? (running?130:91) : isCamel() ? (running ? 480 : 164) : riding ? (running ? 285 : 142) : (running ? 240 : 98)) *
            (G ? 0.55 : 1) * (mt.swim||derby?1:1-.58*t.MathUtils.smoothstep(rift.depth(startX,startZ),0,32)) *
            Math.max(0.055, movementMagnitude),
          moveStep = playerStride.copy(c).multiplyScalar(moveSpeed * e);
        mt.journey?.bound(moveStep);
        if(derby)derby.drive(moveStep,running);
        else movePlayerWithSweptCollision(o, moveStep);
        let l =
          t.MathUtils.euclideanModulo(r - o.rotation.y + Math.PI, 2 * Math.PI) -
          Math.PI;
        (o.rotation.y += IS_MOBILE_DEVICE
          ? (() => {
              const maximumPlayerTurn = 4.8 + 0.8 * movementMagnitude;
              return t.MathUtils.clamp(
                l * Math.min(1, 13 * e),
                -maximumPlayerTurn * e,
                maximumPlayerTurn * e,
              );
            })()
          : l * (1-Math.exp(-24*e))),
          (o.userData.walkPhase += e * (running ? 17.2 : 9));
        const h = running,
          d = Math.sin(o.userData.walkPhase) * (h ? 0.8 : 0.38),
          p = o.userData.bodyRoot || o;
        (p.rotation.x = t.MathUtils.lerp(
          p.rotation.x,
          h ? 0.19 : 0,
          Math.min(1, 8 * e),
        )),
          (p.rotation.z = t.MathUtils.lerp(
            p.rotation.z,
            0,
            Math.min(1, 10 * e),
          ));
        const u = o.userData.limbs;
        u &&
          ((u.leftLeg.rotation.x = d),
          (u.rightLeg.rotation.x = -d),
          (u.leftArm.rotation.x = 0.72 * -d),
          (u.rightArm.rotation.x = 0.72 * d));
        o.userData.tzitzit?.forEach((corner, index) => {
          const direction = index % 2 ? -1 : 1;
          corner.rotation.x = 0.08 * Math.sin(o.userData.walkPhase + index);
          corner.rotation.z =
            direction * 0.035 * Math.sin(o.userData.walkPhase * 0.72 + index);
        });
        const importedAvatar = o.userData.importedAvatar;
        if (importedAvatar && !o.userData.animationMixer) {
          const baseY = o.userData.importedAvatarBaseY || 0;
          importedAvatar.position.y =
            baseY + Math.abs(Math.sin(o.userData.walkPhase)) * (h ? 2.4 : 1.35);
          importedAvatar.rotation.z =
            Math.sin(o.userData.walkPhase) * (h ? 0.035 : 0.018);
        }
      } else {
        const n = o.userData.bodyRoot || o;
        (n.rotation.x = t.MathUtils.lerp(n.rotation.x, 0, Math.min(1, 8 * e))),
          (n.rotation.z = t.MathUtils.lerp(
            n.rotation.z,
            0,
            Math.min(1, 10 * e),
          ));
        const s = o.userData.limbs;
        if (s)
          for (const t of Object.values(s))
            t.rotation.x *= Math.max(0, 1 - 10 * e);
        o.userData.tzitzit?.forEach((corner) => {
          corner.rotation.x *= Math.max(0, 1 - 7 * e);
          corner.rotation.z *= Math.max(0, 1 - 7 * e);
        });
        const importedAvatar = o.userData.importedAvatar;
        if (importedAvatar) {
          const baseY = o.userData.importedAvatarBaseY || 0;
          importedAvatar.position.y = t.MathUtils.lerp(
            importedAvatar.position.y,
            baseY,
            Math.min(1, 10 * e),
          );
          importedAvatar.rotation.z = t.MathUtils.lerp(
            importedAvatar.rotation.z,
            0,
            Math.min(1, 10 * e),
          );
        }
      }
      const h = o.userData.bodyRoot || o;
      if(derby){
        if(!hasMovementInput)derby.drive(null,false);
        if(IS_MOBILE_DEVICE&&hasMovementInput&&mobileInput.lookPointerId===null)
          followTouchHeading(e,false);
        return;
      }
      // Entering the actual Temple courtyard restores David's energy once per
      // visit. Leaving the court rearms the blessing for a later damaged visit.
      if (dt) {
        const insideTempleCourt=isInsideTempleCourt(o.position.x,o.position.z) && !aboveCityWall(o.position);
        if (
          insideTempleCourt &&
          templeRecoveryArmed &&
          ut.hp > 0 &&
          ut.hp < 100
        ) {
          ut.hp = 100;
          templeRecoveryArmed = !1;
          eo("성전 뜰에서 에너지가 회복되었습니다.");
          $e();
        } else if (!insideTempleCourt) {
          templeRecoveryArmed = !0;
        }
      }
      rift.confine(o.position,startX,startZ);
      const inAir=!o.userData.grounded;
      if(mt.voyage)helm(o,e,running,forwardInput,strafeInput,movementYaw);
      else if(mt.swim)strokeFrame(o,e,hasMovementInput);
      else if(!mt.buck&&!mt.seat)updatePlayerHeight(o, e, !mount && !specialSlingAttack.active && N);
      mt.riverSteps?.(o,o.position.x-startX,o.position.z-startZ,inAir&&o.userData.grounded,e);
      // Rooftop races stay in Jerusalem. Lake races stream separately.
      if(!mt.race?.running){
        mt.crossingView?.(o.position);
        mt.north?.frame(o.position,e,o.visible&&!G&&!F[A].firstPerson?r.position:null,
          performanceState.slowFrameFor>1.4||performanceState.mobileThermalTier>0);
        mt.scree?.update(o.position.x,o.position.z);
        mt.wadi?.update(o.position,e);
        mt.jericho?.update(o.position,performanceState.slowFrameFor>1.4);
        if(!mt.journey)mt.flints?.update(o.position.x,o.position.z);
        mt.east?.frame(o,e,Math.hypot(o.position.x-startX,o.position.z-startZ),inAir&&o.userData.grounded);
      }
      damp(o,e);
      landingSpray(o,inAir&&o.userData.grounded,e);
      updateDavidEvents(o,e);
      if(!mt.voyage&&!mt.swim)davidStride(o,startX,startZ,hasMovementInput,running,e);
      N = false;
      if(mt.camel&&!mt.race)camelFrame(o,startX,startZ,e);
      if(!isCamel()){
      if(mount&&!mt.buck)rideFrame(o,startX,startZ,e,running);
      h.position.y = t.MathUtils.lerp(h.position.y, o.userData.bodyBaseY + (mount ? (town.sheepHeight(mount.userData.modelScale)*.78-pt+mount.userData.bob)/o.scale.y : o.userData.grounded ? -6*Math.sin(Math.PI*(o.userData.landTime||0)/.18) : 5),
        Math.min(1, (o.userData.grounded ? 12 : 10) * e));
      }
      if (!o.userData.grounded)
        h.rotation.x = t.MathUtils.lerp(h.rotation.x, -0.1, Math.min(1, 8 * e));
      if(mt.seat){
        // Lower the pelvis to the cushion while keeping the foot controller on the slab.
        h.position.y=o.userData.bodyBaseY-21.5/o.scale.y;
        o.rotation.y=mt.seat.yaw;
      }
      tumbleFrame(o,e);
      if(mt.float){
        const w=mt.float,u=t.MathUtils.smoothstep(w.progress,0,1);
        o.rotation.y=w.yaw;
        h.rotation.set(-1.35*u,.016*Math.sin(w.time*1.3)*u,.048*Math.sin(w.time*1.82)*u);
        const rise=rift.level-o.position.y-1.95+.93*Math.sin(2.35*w.time);
        h.position.y=t.MathUtils.lerp(o.userData.bodyBaseY,rise/o.scale.y,u);
      }
      if(mt.voyage){
        h.rotation.set(.12*mt.voyage.pull,0,0);
        h.position.y=o.userData.bodyBaseY-(mt.voyage.sail?0:21.5)/o.scale.y;
      }
      if(mt.swim){
        const w=mt.swim;
        h.rotation.set((1.02+.39*Lake.ease(w.drop,5,32)+.077*Math.cos(w.phase))*w.blend,w.twist||0,.06*Math.sin(w.phase));
        h.position.y=o.userData.bodyBaseY*(1-w.blend);
      }
      if(!mt.race?.running)poseEquipment(o,e,hasMovementInput,running);
      o.userData.lastSafePosition?.copy(o.position);
      if (IS_MOBILE_DEVICE) {
        if(!G)I=F[A].firstPerson?mobileInput.eyePitch:-Math.PI/4;
        if (hasMovementInput&&!G&&mobileInput.lookPointerId===null&&!specialSlingAttack.active) {
          followTouchHeading(e,playerInCity(-55));
        }
      }
      const d = F[A],
        mobileFocusedAim = IS_MOBILE_DEVICE && G,
        p = G && !IS_MOBILE_DEVICE
          ? 92
          : mobileFocusedAim
            ? 154
            : IS_MOBILE_DEVICE
              ? (A===3?245:d.distance)
              : d.distance,
        u = G && !IS_MOBILE_DEVICE
          ? 78
          : mobileFocusedAim
            ? 116
            : IS_MOBILE_DEVICE
              ? mobileInput.height
              : d.height,
        m = G && !IS_MOBILE_DEVICE
          ? 43
          : mobileFocusedAim
            ? 44
            : IS_MOBILE_DEVICE
              ? 59
              : d.fov,
        f = 1 - Math.pow(0.0015, e);
      (R = t.MathUtils.lerp(R, p, f)),
        (V = t.MathUtils.lerp(V, u, f)),
        (U = t.MathUtils.lerp(U, m, f)),
        Math.abs(r.fov - U) > 0.02 && ((r.fov = U), r.updateProjectionMatrix());
      const w = Math.cos(I),
        M = Math.sin(I),
        y = new t.Vector3(Math.sin(B) * w, M, Math.cos(B) * w).normalize(),
        x = new t.Vector3(o.position.x, o.position.y + 20, o.position.z),
        g = new t.Vector3();
      x.add(g);
      const mobileFollowView = IS_MOBILE_DEVICE && !G && !F[A].firstPerson,
        v = !mobileFollowView && !G && F[A].firstPerson,
        z = new t.Vector3(
          o.position.x,
          o.position.y + (isCamel()? (G?81:66):v ? 24 : G ? 19 : 21),
          o.position.z,
        ).add(g);
      // Smooth only small vertical footstep changes in third person.
      if (!v && !G && o.userData.grounded) {
        const last=o.userData.cameraFloor ?? z.y;
        if (Math.abs(last-z.y)<24) z.y=t.MathUtils.lerp(last,z.y,1-Math.exp(-30*e));
      }
      o.userData.cameraFloor=z.y;
      // Dampen travel, never pointer direction or the projectile axis.
      z.copy(followPivot(o.userData,z,e,!mobileFollowView&&!v&&!G&&!specialSlingAttack.active&&
        !o.userData.climb&&!o.userData.inTent&&!mt.seat&&!mt.buck&&!o.userData.musicTime));
      let D;
      if(G&&isCamel())ridingSight(z,B);
      if(G) D=z.clone().addScaledVector(y,1.5);
      else if (mobileFollowView) {
        const flatForward = new t.Vector3(Math.sin(B), 0, Math.cos(B));
        D = new t.Vector3(
          o.position.x - flatForward.x * R,
          z.y - 21 + V,
          o.position.z - flatForward.z * R,
        );
      } else if (v) {
        D = z.clone().addScaledVector(y, 9);
      } else {
        D = z.clone().addScaledVector(y, -R);
        D.y += G ? 8 : 3 === A ? 34 : 24;
      }
      const tent=mt.openTent;
      if(tent?.visible&&tent.parent===mt.goalSite&&mt.goalSite.visible&&!G&&!specialSlingAttack.active&&o.position.distanceToSquared(mt.goalSite.position)<430**2){
        const loc=tent.worldToLocal(o.position.clone());
        if(Math.abs(loc.x)<82&&Math.abs(loc.z)<68&&loc.y<102){
          D.copy(z).addScaledVector(y,6);
          o.userData.inTent=true;
        }else o.userData.inTent=false;
      }else o.userData.inTent=false;
      if (!v && !mobileFollowView && !specialSlingAttack.active) shortenCameraBoom(z,D);
      D.y=Math.max(D.y,te(D.x,D.z)+18),
        [o.position.x, o.position.y, o.position.z, D.x, D.y, D.z].every(
          Number.isFinite,
        ) ||
          (o.position.set(-950, te(-950, 500) + pt, 500),
          (o.userData.verticalVelocity = 0),
          (o.userData.grounded = !0),
          D.set(o.position.x, o.position.y + V, o.position.z + R)),
        // Desktop orbit shares this frame's heading with WASD. Keep the
        // spring for zoom/FOV and mobile follow, never for pointer yaw.
        mobileFollowView && !o.userData.inTent && o.userData.wasFollowing &&
          r.position.distanceToSquared(D)<600**2 ? r.position.lerp(D,mobileInput.active?1-Math.exp(-11*e):f) : r.position.copy(D);
      const follow=mobileFollowView && !o.userData.inTent;
      if(IS_MOBILE_DEVICE){
        // Increase depth precision along the valley. First-person gear
        // and close cinematic cameras still need the original near plane.
        const near=follow && !specialSlingAttack.active && !mt.buck && !mt.seat &&
          !musicView && r.position.distanceToSquared(o.position)>55*55 ? 10 : .75;
        if(r.near!==near){r.near=near;r.updateProjectionMatrix();}
      }
      o.userData.wasFollowing=follow&&!musicView&&!mt.seat&&!mt.buck&&!specialSlingAttack.active;
      if(follow&&!specialSlingAttack.active)shortenCameraBoom(z,r.position);
      const b=follow
        ? frameDavid(r,o,z,B,shortenCameraBoom,mount?(h.position.y-o.userData.bodyBaseY)*o.scale.y:0)
        : z.clone().addScaledVector(y,520);
      // Only change the presentation camera. Mouse yaw, pitch and the
      // selected camera mode are preserved and return on the first input.
      if(mt.buck){
        const a=mt.buck,focus=a.start.clone().lerp(o.position,.55);
        const eye=focus.clone().add(new t.Vector3(133*Math.sin(a.yaw+.38),51,133*Math.cos(a.yaw+.38)));
        eye.y=Math.max(eye.y,te(eye.x,eye.z)+14);
        shortenCameraBoom(focus,eye);
        if(eye.distanceTo(focus)>40){r.position.copy(eye);b.copy(focus);}
      }
      if(isCamel()&&!G&&!specialSlingAttack.active){
        const dist=IS_MOBILE_DEVICE?216:198;
        const pitch=IS_MOBILE_DEVICE?.25:t.MathUtils.clamp(-I+.16,-.06,.98);
        b.set(o.position.x,o.position.y+49,o.position.z);
        r.position.set(b.x-Math.sin(B)*dist*Math.cos(pitch),b.y+Math.sin(pitch)*dist+17,b.z-Math.cos(B)*dist*Math.cos(pitch));
        r.position.y=Math.max(r.position.y,te(r.position.x,r.position.z)+20);
        shortenCameraBoom(b,r.position);
      }
      if(mt.seat&&!musicView){
        const yaw=mt.seat.yaw+.56;
        const focus=o.position.clone().add(new t.Vector3(0,-14,0));
        const eye=focus.clone().add(new t.Vector3(96*Math.sin(yaw),33,96*Math.cos(yaw)));
        shortenCameraBoom(focus,eye);
        r.position.copy(eye);b.copy(focus);
      }
      if(o.userData.musicTime&&musicView&&!o.userData.inTent){
        const {yaw,pitch}=musicView, reach=80*Math.cos(pitch);
        const focus=o.position.clone().add(new t.Vector3(0,mt.seat?-14:3,0));
        const eye=focus.clone().add(new t.Vector3(reach*Math.sin(yaw),80*Math.sin(pitch),reach*Math.cos(yaw)));
        eye.y=Math.max(eye.y,te(eye.x,eye.z)+12);
        shortenCameraBoom(focus,eye);
        if(eye.distanceTo(focus)>45){
          r.position.copy(eye);b.copy(focus);
        }
      }
      if(mt.float){
        const w=mt.float,angle=w.yaw+1.03+B-w.heading;
        const focus=new t.Vector3(o.position.x,rift.level+1,o.position.z);
        const eye=focus.clone().add(new t.Vector3(77*Math.sin(angle),46,77*Math.cos(angle)));
        eye.y=Math.max(eye.y,te(eye.x,eye.z)+18);
        const f=t.MathUtils.smoothstep(w.progress,0,.92);
        const aim=b.sub(r.position).normalize().multiplyScalar(90);
        r.position.lerp(eye,f);b.copy(r.position).add(aim).lerp(focus,f);
      }
      const grip=o.userData.climb;
      if(grip&&!G){
        const focus=o.position.clone(),angle=grip.yaw+.65;
        focus.y+=12;
        const eye=focus.clone().add(new t.Vector3(-143*Math.sin(angle),27,-143*Math.cos(angle)));
        shortenCameraBoom(focus,eye);
        b.lerp(focus,grip.blend);r.position.lerp(eye,grip.blend);
        shortenCameraBoom(focus,r.position);
      }
      if(!G&&!v&&!musicView&&o.position.y< -1300&&Math.abs(o.position.x-Wadi.lip.x)<239&&
        o.position.z>Wadi.lip.z-170&&o.position.z<Wadi.lip.z+Wadi.lip.length+1){
        mt.wadi?.camera(o.position,r.position,b,y,mobileFollowView);
      }
      if(mt.voyage){
        const range=mt.voyage.sail?228:162;
        b.copy(o.position);b.y+=13;
        r.position.set(b.x-range*Math.sin(B),b.y+Math.max(43,range*(.39-I)),b.z-range*Math.cos(B));
        shortenCameraBoom(b,r.position);
      }
      if(mt.swim)waterCamera(r.position,b,o.position,mt.swim);
      if(mt.journey&&!G)mt.journey.frameWolf(r.position,b);
      if (
        (r.lookAt(b),
        (() => {
          const remaining = combatFeedback.shakeUntil - performance.now();
          if (remaining <= 0 || combatFeedback.shakeDuration <= 0) return;
          const fade = remaining / combatFeedback.shakeDuration;
          const strength = combatFeedback.shakeStrength * fade;
          r.position.x += (Math.random() - 0.5) * strength;
          r.position.y += (Math.random() - 0.5) * strength * 0.72;
          r.position.z += (Math.random() - 0.5) * strength;
          r.lookAt(b);
          r.rotateZ(.0026*strength*Math.sin(remaining*.135));
        })(),
        r.updateMatrixWorld(),
        (o.visible = !G && !o.userData.inTent && (isCamel() || !!mt.voyage || !!mt.swim || !!mt.float || !!mt.seat || !!mt.buck || mobileFollowView || !!o.userData.climb || !!o.userData.musicTime || !F[A].firstPerson)),
        mt.aimRig)
      ) {
        const eyeRod= !o.visible&&!G&&L==="staff"&&!specialSlingAttack.active;
        mt.aimRig.visible=G||eyeRod;
        if(G)mobileInput.waitingForSight=false;
        if(mt.aimRig.visible)mt.aimRig.userData.pose(e,r,forkOwned,G&&P,P?T:0,ut.stones>0,eyeRod,o.userData.staffSwing,o.userData.currentAttire(),mt.duel?.attack,mt.duel?.hold);
        if(G&&forkOwned&&ut.stones>0)drawForkGuide(P?T:0);
        else mt.arc(r,null);
      }
      updateSpecialSlingAttack(e);
    })(o);
    if(mt.race){
      mt.race.frame(o);
      if(mt.race?.lake){
        const h=mt.player;
        // Lake racing bypasses free-roam. Keep both bridge LODs tied to
        // the moving rider, not frozen at the distance from Tiberias.
        mt.crossingView?.(h.position);
        mt.north?.frame(h.position,o,r.position,true,true);
        mt.east?.frame(h,o,0,false);
        mt.scree?.update(h.position.x,h.position.z);
      }
      updateJerusalemBuildingLOD();
      mt.updateAtmosphere?.(n,r,mt.darkness||0,performanceState.mobileThermalTier||0);
      return;
    }
    (function (e, o) {
      updateJerusalemBuildingLOD();
      if(!mt.journey)regionalCamp(e);
      updateJerusalemSheepHold(),
        K.KeyZ && releaseForCall(),
        updateSouthGateGuard(e),
        y && !K.KeyZ && Math.random() < 0.012 * e && kt("sheep");
      if (IS_MOBILE_DEVICE) {
        // Even submultiples, using elapsed time including the skipped
        // frame. Do not double the cost of flock AI on fast displays.
        const step=performanceState.mobileTargetFps>30||performanceState.mobileThermalTier===2?2:1;
        performanceState.flockTime=(performanceState.flockTime||0)+e;
        if(++performanceState.sheepUpdatePhase<step)return;
        performanceState.sheepUpdatePhase=0;
        e=performanceState.flockTime;
        performanceState.flockTime=0;
      }
      const n = mt.player;
      const night = Ze(ut.worldTime).name==="밤";
      if(!mt.journey){
        if(mt.guideDirty){
          mt.guide.refresh(mt.goalSite?.position);
          mt.huntGuide?.refresh(mt.goalSite?.position);
          mt.guideDirty=false;
        }
        mt.guide.advance();mt.huntGuide?.advance();
      }
      const waterStop=mt.wellGroup&&!Lake.onBridge(n.position.x,n.position.z,94)&&watering.source(mt,n.position,IS_MOBILE_DEVICE);
      if(mt.boarded||mt.airHold)return;
      if(waterStop&&!waterStop.river)watering.settle(waterStop,mt.sheep);
      else if(mt.lastWell)for(const sheep of mt.sheep)sheep.userData.atWell=null;
      mt.lastWell=waterStop&&!waterStop.river?waterStop:null;
      const spread = night ? 78 : 110;
      const activePredators = mt.enemies.filter(
        (enemy) => enemy.userData.hp > 0 && enemy.userData.type !== "bandit",
      );
      // Include resting sheep, which skip the regular movement loop.
      if (night && !nightWatch.active && activePredators.length && frameNow>=(nightWatch.nextBleat||0)) {
        let nearest=Infinity;
        for(const enemy of activePredators) for (const sheep of mt.sheep)
          if (!sheep.userData.safeHold)
            nearest=Math.min(nearest,enemy.position.distanceToSquared(sheep.position));
        nightWatch.nextBleat=frameNow+400;
        if (nearest<380*380) {
          kt("sheep");
          nightWatch.nextBleat=frameNow+(nearest<155*155 ? 2400 : 6500);
          if (nearest<155*155) je("맹수가 양 떼에 접근합니다!",1900);
        }
      }
      if (
        (mt.sheep.forEach((s, a) => {
          if(s===mount||s===mt.buck?.animal)return;
          if(s.userData.rideRest>0)s.userData.rideRest=Math.max(0,s.userData.rideRest-e);
          if(s.userData.rideTime>0)s.userData.rideTime=Math.max(0,s.userData.rideTime-e);
          if(s.userData.rideTime<88.5)s.userData.warned=false;
          let i = s.userData.target;
          const now = performance.now();
          if(rest){if(!nightWatch.active||s.position.distanceToSquared(n.position)<1600**2||!rest.assigned.get(s)?.arrived)campWalk(s,a,e);return;}
          if(mt.journey){mt.journey.herd(s,a,e);return}
          const data=s.userData;
          if(data.safeHold) {
            data.terrain=null;
            data.hop=null;data.replan=0;
            updateRiggedAnimalAnimation(s,false,0,false);
            return;
          }
          if(!data.terrain || now>=data.sampleTerrainAt) {
            data.terrain=pasture(s.position.x,s.position.z,mt.olivePositions,!night);
            data.sampleTerrainAt=now+390;
          }
          if(K.KeyZ) data.recallUntil=Math.max(data.recallUntil||0,now+5000);
          if((K.KeyZ || data.recallUntil>now) && !(data.urgeUntil>now)){
            const slot=gather(a,mt.sheep.length);
            data.target.set(n.position.x+slot.x,0,n.position.z+slot.z);
          }
          let nearestPredator = null;
          let nearestPredatorDistance = Infinity;
          if (!s.userData.safeHold) {
            for (const enemy of activePredators) {
              const distance = Math.hypot(
                enemy.position.x - s.position.x,
                enemy.position.z - s.position.z,
              );
              if (distance < nearestPredatorDistance) {
                nearestPredatorDistance = distance;
                nearestPredator = enemy;
              }
            }
          }
          const playerDistance = Math.hypot(
            n.position.x - s.position.x,
            n.position.z - s.position.z,
          );
          let mobileFlockRush =
            IS_MOBILE_DEVICE &&
            !s.userData.safeHold &&
            (s.userData.mobileRushUntil || 0) > now;
          if (mobileFlockRush && playerDistance <= 110) {
            s.userData.mobileRushUntil = 0;
            mobileFlockRush = false;
          }
          if (mobileFlockRush) {
            data.recallUntil=now+1500;
          }
          // Only repair pre-existing penetration. A valid sheep must walk
          // around a bank, stall, cave or city wall even on a held recall.
          if (isSheepBlockedAt(s.position,18)) {
            const safe=_t(s.position.x,s.position.z,true);
            s.position.set(safe.x,te(safe.x,safe.z)+1,safe.z);
            data.lastPos.copy(s.position);
            data.hop=null;
          }
          // Resolve flock overlap once per pair. Sheep keep their own physical
          // footprint instead of oscillating into the same point while idle or
          // gathering around David.
          for (let otherIndex = a + 1; otherIndex < mt.sheep.length; otherIndex++) {
            const other = mt.sheep[otherIndex];
            if (!other || other===mount || other.userData.safeHold !== s.userData.safeHold) continue;
            let separationX = other.position.x - s.position.x;
            let separationZ = other.position.z - s.position.z;
            let separationDistance = Math.hypot(separationX, separationZ);
            const minimumSpacing = waterStop||Lake.onBridge(s.position.x,s.position.z,76)?38:64;
            if (separationDistance >= minimumSpacing) continue;
            if (separationDistance < 0.001) {
              const angle = (a * 2.399963 + otherIndex * 0.71) % (Math.PI * 2);
              separationX = Math.cos(angle);
              separationZ = Math.sin(angle);
              separationDistance = 1;
            }
            const correction =
              Math.min(7, (minimumSpacing - separationDistance) * 0.5);
            const normalX = separationX / separationDistance;
            const normalZ = separationZ / separationDistance;
            const sCandidate = Mt.set(
              s.position.x - normalX * correction,
              te(
                s.position.x - normalX * correction,
                s.position.z - normalZ * correction,
              ) + 5,
              s.position.z - normalZ * correction,
            );
            if (!isSheepBlockedAt(sCandidate, 18)) {
              s.position.x = sCandidate.x;
              s.position.z = sCandidate.z;
            }
            const otherCandidate = wt.set(
              other.position.x + normalX * correction,
              te(
                other.position.x + normalX * correction,
                other.position.z + normalZ * correction,
              ) + 5,
              other.position.z + normalZ * correction,
            );
            if (
              !isSheepBlockedAt(
                otherCandidate,
                18,
              )
            ) {
              other.position.x = otherCandidate.x;
              other.position.z = otherCandidate.z;
            }
          }
          if (nearestPredator && nearestPredatorDistance < 430) {
            const proximity = 1 - nearestPredatorDistance / 430;
            s.userData.fear = Math.min(
              1,
              (s.userData.fear || 0) + e * (0.42 + proximity * 1.9),
            );
            const awayX = s.position.x - nearestPredator.position.x;
            const awayZ = s.position.z - nearestPredator.position.z;
            const length = Math.max(1, Math.hypot(awayX, awayZ));
            const angle = Math.atan2(awayZ / length, awayX / length) + s.userData.fearJitter;
            s.userData.fearDirection.set(Math.cos(angle), 0, Math.sin(angle));
          } else {
            const calmingRate = playerDistance < 260 ? 0.56 : 0.18;
            s.userData.fear = Math.max(0, (s.userData.fear || 0) - e * calmingRate);
          }
          if (mobileFlockRush || K.KeyZ) {
            s.userData.fear = Math.max(0, (s.userData.fear || 0) - e * 3.2);
            i = s.userData.target;
          } else if ((s.userData.fear || 0) > 0.18 && !s.userData.safeHold) {
            const f=mt.camel?.follow;
            if(f&&nearestPredator&&nearestPredatorDistance<430&&(!f.threat||camelGap(mt.camel.position,nearestPredator.position)<camelGap(mt.camel.position,f.threat.position)))f.threat=nearestPredator;
            const panicDistance = 150 + 210 * s.userData.fear;
            i = wt.set(
              s.position.x + s.userData.fearDirection.x * panicDistance,
              0,
              s.position.z + s.userData.fearDirection.z * panicDistance,
            );
            s.userData.recallUntil = Math.max(s.userData.recallUntil || 0, now + 900);
          } else if (
            !s.userData.safeHold &&
            !s.userData.target.lengthSq() &&
            mt.sheep.length > 1
          ) {
            let centerX = 0;
            let centerZ = 0;
            let nearbyCount = 0;
            for (const other of mt.sheep) {
              if (other === s || other.userData.safeHold) continue;
              const distance = Math.hypot(
                other.position.x - s.position.x,
                other.position.z - s.position.z,
              );
              if (distance > 520) continue;
              centerX += other.position.x;
              centerZ += other.position.z;
              nearbyCount++;
            }
            if (nearbyCount && playerDistance > (night ? 95 : 125)) {
              centerX /= nearbyCount;
              centerZ /= nearbyCount;
              i = wt.set(
                centerX * 0.46 + (n.position.x - (night ? 70 : 105)) * 0.54,
                0,
                centerZ * 0.46 + (n.position.z - (night ? 70 : 105)) * 0.54,
              );
            }
          }
          if (0 === i.lengthSq()) {
            const t = (a / mt.sheep.length) * Math.PI * 2 + s.userData.phase;
            i = wt.set(
              n.position.x - spread + spread * data.terrain.cohesion * Math.sin(t),
              0,
              n.position.z - spread + spread * data.terrain.cohesion * Math.cos(t),
            );
          }
          const stop=!K.KeyZ&&!mobileFlockRush&&(data.fear||0)<=.18&&!(data.urgeUntil>now)?waterStop:null;
          data.sipSurface=undefined;
          const sip=stop&&watering.forage(stop,s,a,mt.sheep.length,frameNow*.001);
          if(!stop&&data.feeding)data.feeding=null;
          if(sip)i=sip;
          // Use three lanes to gather at the approach before crossing the
          // river. Don't let the flock's normal grazing ring spill over a rail.
          const bridge=Lake.nearestBridge(n.position.z),k=bridge.halfLength/Lake.bridge.halfLength;
          if(!sip&&Math.abs(n.position.z-bridge.z)<520&&Math.abs(s.position.z-bridge.z)<680&&
             Math.abs(n.position.x-bridge.x)<590&&Math.abs(s.position.x-bridge.x)<920&&
             (data.fear<=.18||K.KeyZ||mobileFlockRush)){
            const from=s.position.x-bridge.x,to=n.position.x-bridge.x;
            const entry=from<0?-1:1;
            if(Math.abs(from)<248*k||Math.abs(to)<245*k||from*to<0){
              let tx=n.position.x;
              const entering=Math.abs(from)>238*k&&from*(to-from)<0&&Math.abs(s.position.z-bridge.z)>47*k;
              if(entering)
                tx=bridge.x+entry*292*k;
              else if(Math.abs(to)>245*k)
                tx=bridge.x+Math.sign(to)*298*k;
              i=wt.set(tx,0,bridge.z+(entering?0:((a%3)-1)*38*k));
            }
          }
          if(!sip&&i.z>=-31100&&!north.inHarod(i.x,i.z)&&rift.depth(i.x,i.z)>2){
            const bank=rift.banks(i.z);
            i=wt.set((s.position.x<(bank.left+bank.right)/2?bank.left-62:bank.right+62),0,i.z);
          }
          if(!sip&&(data.fear<=.18 || K.KeyZ || mobileFlockRush)) {
            i=mt.guide.steer(s,i,n.position,now,K.KeyZ || data.recallUntil>now);
          }
          const r = i,
            c = r.x - s.position.x,
            l = r.z - s.position.z,
            h = Math.hypot(c, l),
            d = (s.userData.recallUntil || 0) > performance.now();
          const flockRunning = !!K.KeyZ || mobileFlockRush;
          const walkLimit=sip?(data.feeding==="grass"?10:1.8):18;
          if (h > walkLimit) {
            const o = ((n.position.x>3800||n.position.z< -3800)&&playerDistance>350&&!flockRunning?3.9:1)*data.terrain.pace*slopePace(s.position,c,l,h)*(
              flockRunning
                ? 310
                : (s.userData.fear || 0) > 0.18
                  ? 98 + 52 * s.userData.fear
                  : (s.userData.urgeUntil || 0) > performance.now()
                    ? 112
                  : d
                    ? 82
                    : 58);
            let moveX = s.position.x;
            let moveZ = s.position.z;
            const desiredAngle = Math.atan2(l, c);
            const turnOrder = [0,.42,-.42,.88,-.88,1.4,-1.4];
            const clearance = 18;
            const openMountain = performanceState.onOliveMount && !data.hop && !data.stuckTime;
            const shouldRefreshSteering =
              !openMountain ||
              now >= (s.userData.nextOpenGroundSteerAt || 0);
            let selectedTurn = openMountain
              ? s.userData.cachedOpenGroundTurn || 0
              : 0;
            const turnsToCheck = shouldRefreshSteering
              ? openMountain
                ? turnOrder.slice(0, 5)
                : turnOrder
              : [selectedTurn];
            for (const turn of turnsToCheck) {
              const angle = desiredAngle + turn;
              const stride=sip?Math.min(o*e,h):o*e;
              const fullStepX = Math.cos(angle) * stride;
              const fullStepZ = Math.sin(angle) * stride;
              const sweepSteps = Math.max(
                1,
                Math.min(8, Math.ceil(Math.hypot(fullStepX, fullStepZ) / 4)),
              );
              let sweptX = s.position.x;
              let sweptZ = s.position.z;
              let sweptClear = true;
              for (let sweep = 1; sweep <= sweepSteps; sweep++) {
                const candidateX =
                  s.position.x + (fullStepX * sweep) / sweepSteps;
                const candidateZ =
                  s.position.z + (fullStepZ * sweep) / sweepSteps;
                const candidate = Mt.set(
                  candidateX,
                  te(candidateX, candidateZ) + 5,
                  candidateZ,
                );
                if (isSheepBlockedAt(candidate, clearance)) {
                  sweptClear = false;
                  break;
                }
                sweptX = candidateX;
                sweptZ = candidateZ;
              }
              if (sweptClear) {
                moveX = sweptX;
                moveZ = sweptZ;
                selectedTurn = turn;
                break;
              }
            }
            if (openMountain && shouldRefreshSteering) {
              s.userData.cachedOpenGroundTurn = selectedTurn;
              s.userData.nextOpenGroundSteerAt =
                now + 95 + (a % 4) * 17;
            }
            s.position.x = moveX;
            s.position.z = moveZ;
            const u = Math.atan2(-l, c);
            let m =
              t.MathUtils.euclideanModulo(
                u - s.rotation.y + Math.PI,
                2 * Math.PI,
              ) - Math.PI;
            s.rotation.y += m * Math.min(1, 9 * e);
            const advance=h-Math.hypot(r.x-moveX,r.z-moveZ);
            data.stuckTime=advance<o*e*.14 ? data.stuckTime+e : 0;
            if(data.stuckTime>.55) {
              data.hop=null;data.replan=0;
              data.stuckTime=0;
            }
            data.lastPos.copy(s.position);
          } else {
            data.stuckTime=0;
            if(!data.hop) data.target.set(0,0,0);
            data.hop=null;
            if(data.terrain.grass && !night && !flockRunning && data.fear<.1)
              data.hp=Math.min(100,data.hp+.25*e);
          }
          const p = h > walkLimit;
          let aligned=false;
          if(sip&&!p){
            const diff=data.sipFacing-s.rotation.y;
            const turn=Math.atan2(Math.sin(diff),Math.cos(diff));
            s.rotation.y+=turn*Math.min(1,11*e);
            aligned=Math.abs(turn)<.12;
          }
          if((!aligned&&data.feeding!=="grass")||p)data.feeding=null;
          data.atWater=!!(!p&&aligned&&data.feeding==="water"&&stop&&
            (stop.fresh ? stop.valid(s.position) : stop.river ? rift.shore(s.position.x,s.position.z)<41&&s.position.z<510 :
             Math.hypot(s.position.x-stop.x,s.position.z-stop.z)<77));
          updateRiggedAnimalAnimation(
            s,
            p,
            flockRunning
              ? 1
              : (s.userData.fear || 0) > 0.18
                ? 0.82
                : d
                  ? 0.62
                  : 0.32,
            false,frameNow,
          );
          if(data.atWater&&(!data.animalRig||Math.abs(data.animalRig.sip-watering.drinkAngle(s,data.animalRig.idlePhase))<.07))mt.sipTime=frameNow;
          if (p && s.userData.legs) {
            const panicking = (s.userData.fear || 0) > 0.18;
            s.userData.runPhase +=
              e * (flockRunning ? 17.2 : panicking ? 14 : d ? 12 : 8);
            const o =
              Math.sin(s.userData.runPhase) *
              (flockRunning ? 0.72 : panicking ? 0.62 : d ? 0.55 : 0.34);
            (s.userData.legs[0].rotation.z = o),
              (s.userData.legs[3].rotation.z = o),
              (s.userData.legs[1].rotation.z = -o),
              (s.userData.legs[2].rotation.z = -o),
              (s.rotation.z = t.MathUtils.lerp(
                s.rotation.z,
                flockRunning ? -0.08 : panicking ? -0.07 : d ? -0.055 : 0,
                Math.min(1, 7 * e),
              ));
          } else if (s.userData.legs) {
            for (const t of s.userData.legs)
              t.rotation.z *= Math.max(0, 1 - 8 * e);
            s.rotation.z *= Math.max(0, 1 - 8 * e);
          }
          const u = p
            ? Math.abs(Math.sin(2 * (s.userData.runPhase || 0))) *
              (flockRunning ? 2.45 : d ? 2.1 : 1.15)
            : 0;
          if(!p&&data.feeding==="grass")s.rotation.z=t.MathUtils.lerp(s.rotation.z,-.16,Math.min(1,6*e));
          s.position.y = te(s.position.x, s.position.z) + 1 + u;
        }),
        mt.sheep.some(
          (t) =>
            t.position.distanceTo(n.position) > 680 ||
            (t.userData.lostSince &&
              performance.now() - t.userData.lostSince > 1800),
        ))
      )
        !mt.journey&&Ne();
      else {
        nt = !1;
        for (const t of mt.sheep)
          t.position.distanceTo(n.position) < 420 && (t.userData.lostSince = 0);
      }
    })(o, n),
    updateKohen(o),
    (!mt.journey&&(mt.northernPen?mt.dog.reset():tend(mt.dog,o,mt,mt.airHold||Z,mt.airHold||nightWatch,te))),
    updateCityCitizens(o),
    (function (t) {
      if(mt.journey){mt.journey.hunt(t);return}
      j > 0 && (j -= t);
      if(mt.swim||mt.voyage){if(H){H=false;if(!mt.swim?.alertTime)je("")}return;}
      const inside=playerInCity(-80);
      const coast=rift.saline(mt.player.position.x,mt.player.position.z)||
        (mt.player.position.z< -3800&&north.towns.some(q=>Math.hypot((mt.player.position.x-q.x)/q.rx,(mt.player.position.z-q.z)/q.rz)<1.02));
      for (const t of mt.enemies)
        (inside||coast||rift.saline(t.position.x,t.position.z)||
          (Ze(ut.worldTime).name==="밤"&&t.position.distanceToSquared(mt.player.position)>1650**2)) &&
          "bandit" !== t.userData.type &&
          ((t.userData.hp = 0), Ge(t), i.remove(t));
      finishBandits(t);
      const onWall=inside&&aboveCityWall(mt.player.position);
      const safe=coast||inside && !onWall && protectedQuarter(mt.player.position.x,mt.player.position.z);
      if(safe && H){H=false;je("");}
      // Keep wilderness encounters unchanged. City time accrues 20% slower.
      if(!mt.enemies.length && !Number.isFinite(O))O=Oe(true);
      0 === mt.enemies.length && !safe &&
        ((O -= inside?t*.8:t),
        O <= 18 &&
          O > 0 &&
          !H &&
          j<=18 &&
          ((H = !0),
          prepareEnemy(inside),
          dangerCue(),
          je(
            inside
              ? "성 안에서 강도의 기척이 느껴집니다."
              : "멀리서 맹수의 기척이 느껴집니다.",
            5200,
          )),
        O <= 0 &&
          j <= 0 &&
          ((function () {
            const t = mt.player.position,
              e = playerInCity(-80),
              n = H && mt.nextEnemy && (mt.nextEnemy==="bandit")===e ? mt.nextEnemy : pendingEnemy(e),
              s =
                "밤" === Ze(ut.worldTime).name
                  ? "wolf" === n
                    ? 3
                    : "fox" === n
                      ? 2
                      : 1
                  : "wolf" === n
                    ? 2
                    : 1,
              a = "wolf" === n ? ++it : 0;
            mt.nextEnemy=null;
            for (let o = 0; o < s; o++) {
              if(!e){
                const spawn=wildSpawn(t,o,nightWatch.active?nightWatch.camp:null);
                if(!spawn)continue;
                const animal=Pe(n),{x,z}=spawn.p;
                animal.position.set(x,te(x,z)+1,z);
                Object.assign(animal.userData,{packId:a,huntTarget:mt.player,
                  huntPath:spawn.path,huntIndex:0,huntRefresh:0});
                continue;
              }
              if(onWall){wallBandit();continue;}
              for(let trial=0;trial<80;trial++){
                const angle=Math.random()*Math.PI*2,radius=360+260*Math.random();
                const x=t.x+Math.sin(angle)*radius,z=t.z+Math.cos(angle)*radius;
                if(!Yt(x,z,-90)||!isBanditStreetPointClear(x,z,24)||!citizenGridStart(getCitizenGrid(),{x,z}))continue;
                const robber=Pe(n);
                robber.position.set(x,te(x,z)+1,z);
                break;
              }
            }
            // A city robbery cancels the guard's wanted-star state. Robbers
            // and the guard never share one pursuit state.
            if (!mt.enemies.length)return;
            if (e && getActiveCityBandits().length)
              beginCityBanditEmergency();
            kt("danger"),
              Ut(145, 0.65, 0.1, "sawtooth", -45),
              setTimeout(() => Ut(110, 0.7, 0.045, "sawtooth", -25), 180),
              je(
                e
                  ? "성 안에 강도가 나타났습니다."
                  : "성 밖에 야생 동물이 나타났습니다.",
                5200,
              );
          })(),
          (O = mt.enemies.length ? Infinity : 25),
          (H = false)));
      const huntDavid=Ze(ut.worldTime).name==="밤"||nightWatch.active;
      const availableSheep = huntDavid?[]:mt.sheep.filter(s=>!s.userData.safeHold&&
        s.position.distanceToSquared(mt.player.position)<950*950);
      for (const e of mt.enemies) {
        e.userData.mixer?.update(t);
        if (e.userData.hp <= 0) continue;
        if(e.userData.type==="bandit"){
          cityDuel(e,t,safe,inside,onWall);
          continue;
        }
        if(Yt(e.position.x,e.position.z,-70)){
          e.userData.hp=0;Ge(e);i.remove(e);continue;
        }
        const now = frameNow;
        let o = e.userData.targetEntity;
        const validSheep = availableSheep;
        const targetInvalid =
          !o ||
          (o !== mt.player && !validSheep.includes(o)) ||
          (o !== mt.player && o.userData.safeHold);
        if (targetInvalid || (!e.userData.leap&&now >= (e.userData.nextTargetAt || 0))) {
          if (validSheep.length && Math.random() < 0.58) {
            o = validSheep[Math.floor(Math.random() * validSheep.length)];
          } else {
            o = mt.player;
          }
          e.userData.targetEntity = o;
          e.userData.nextTargetAt = now + 2500 + Math.random() * 3000;
        }
        if (!o) o = mt.player;
        const s = o.position.x - e.position.x,
          a = o.position.z - e.position.z,
          r = Math.hypot(s, a);
        if (e.userData.walkAction)
          e.userData.walkAction.paused = r <= 42;
        const action=pursueWildAnimal(e,o,t,now);
        if(action==="retire"){
          e.userData.hp=0;i.remove(e);continue;
        }
        {
          const moving=action==="move";
          updateRiggedAnimalAnimation(e,moving,moving?Math.min(1,e.userData.speed/88):0,action==="bite"||action==="leap");
          if(moving)e.position.y=te(e.position.x,e.position.z)+1;
          if(action!=="bite")continue;
        }
        if (o === mt.player) {
          // Ground pursuers cannot reach David through an elevated roof.
          const onPlatform = samplePlayerSurface(o.position.x, o.position.z, o.position.y) >
            te(o.position.x, o.position.z) + 0.001;
          if (!ut.invincible && !onPlatform) {
            ut.hp -= e.userData.bite;
            triggerCombatFeedback("damage");
          }
        } else if (now >= (e.userData.nextSheepAttackAt || 0)) {
          damageSheep(o, e);
          e.userData.nextSheepAttackAt = now + 2000;
        }
        e.position.y = te(e.position.x, e.position.z) + 1;
      }
    })(o),
    (function (e) {
      for (const o of mt.projectiles) {
        const previousProjectilePosition = o.position.clone();
        if (
          o.userData.specialTarget &&
          (o.userData.specialTarget.userData.hp <= 0 ||
            !mt.enemies.includes(o.userData.specialTarget))
        )
          o.userData.specialTarget = null;
        if (
          o.userData.special &&
          o.userData.specialTarget?.userData.hp > 0
        ) {
          const targetPoint = o.userData.specialTarget.position
            .clone()
            .add(new t.Vector3(0, 28, 0));
          const homingVelocity = targetPoint
            .sub(o.position)
            .normalize()
            .multiplyScalar(1580);
          o.userData.velocity.lerp(homingVelocity, Math.min(1, 18 * e));
        } else {
          o.userData.velocity.y -= 120 * e;
          if(o.userData.fork)o.position.y+=60*e*e; // exact, frame independent gravity
        }
        if (
          (o.position.addScaledVector(o.userData.velocity, e),
          (o.userData.life -= e),
          o.userData.trail)
        ) {
          const t = o.userData.trail.geometry.attributes.position.array;
          for (let e = 9; e > 0; e--)
            (t[3 * e] = t[3 * (e - 1)]),
              (t[3 * e + 1] = t[3 * (e - 1) + 1]),
              (t[3 * e + 2] = t[3 * (e - 1) + 2]);
          (t[0] = o.position.x),
            (t[1] = o.position.y),
            (t[2] = o.position.z),
            (o.userData.trail.geometry.attributes.position.needsUpdate = !0),
            (o.userData.trail.material.opacity = Math.min(
              0.72,
              0.5 * o.userData.life,
            ));
        }
        let n = !1;
        if (o.userData.special) {
          const specialTarget = o.userData.specialTarget;
          if (specialTarget?.userData.hp > 0) {
            const targetPoint = specialTarget.position
              .clone()
              .add(new t.Vector3(0, 28, 0));
            if (o.position.distanceTo(targetPoint) < 65 || o.userData.life <= 0) {
              o.position.copy(targetPoint);
              n = applySpecialSlingImpact(o, specialTarget);
            }
          }
        }
        if (o.userData.special && !o.userData.specialTarget) {
          const travelled = o.position.clone().sub(previousProjectilePosition);
          const travelledLengthSq = travelled.lengthSq();
          for (const animal of mt.enemies) {
            const animalPoint = animal.position
              .clone()
              .add(new t.Vector3(0, 28, 0));
            const closestAmount = travelledLengthSq
              ? t.MathUtils.clamp(
                  animalPoint
                    .clone()
                    .sub(previousProjectilePosition)
                    .dot(travelled) / travelledLengthSq,
                  0,
                  1,
                )
              : 0;
            const closestPoint = previousProjectilePosition
              .clone()
              .addScaledVector(travelled, closestAmount);
            if (
              animal.userData.hp > 0 &&
              closestPoint.distanceTo(animalPoint) < 48 &&
              banditSight(animal.position,heroFeet())
            ) {
              n = applySpecialSlingImpact(o, animal);
              break;
            }
          }
        }
        if (
          (!o.userData.special &&
            at.active &&
            mt.practiceTarget &&
            o.position.distanceTo(
              mt.practiceTarget.position.clone().add(new t.Vector3(0, 108, 0)),
            ) < mt.practiceTarget.userData.hitRadius &&
            ((o.userData.life = 0),
            (at.hit = !0),
            Ae(o.position, "target"),
            eo("과녁 명중!"),
            (n = !0),
            mt.journey?mt.journey.report():setTimeout(() => re(!0), 240)),
          !n && !o.userData.special)
        )
          for (const t of mt.enemies)
            if (t.userData.hp > 0 && projectileTouchesActor(previousProjectilePosition,o.position,t)) {
              const bandit=t.userData.type==="bandit";
              o.userData.life=0;
              ut.skill=Math.min(50,ut.skill+1);
              Ae(o.position,"enemy");
              triggerCombatFeedback("hit");
              eo(t.userData.label+" 명중!");
              n=true;
              if(!o.userData.practice)earnCharge("slingCharge");
              if(bandit)hurtBandit(t,o.userData.damage);
              else{
                t.userData.hp=mt.journey?Math.max(1,t.userData.hp-o.userData.damage):t.userData.hp-o.userData.damage;
                if(t.userData.hp<=0)Ue(t);
              }
              break;
            }
        if (!n && !o.userData.specialTarget) {
          for(const guard of [mt.southGateGuard,mt.eastGateGuard])if (
            guard && projectileTouchesActor(previousProjectilePosition,o.position,guard)
          ) {
            o.userData.life = 0;
            hitSouthGateGuard(guard);
            Ae(o.position, "enemy");
            triggerCombatFeedback("hit");
            n = true;break;
          }
        }
        if (!n && !o.userData.special) {
          for (const citizen of mt.cityCitizens) {
            if (!citizen.userData.entryActive || !citizen.visible) continue;
            const target = citizen.position.clone().add(
              new t.Vector3(0, citizen.userData.bodyHeight * 0.52, 0),
            );
            if (o.position.distanceTo(target) < citizen.userData.hitRadius) {
              o.userData.life = 0;
              hitCityCitizen(citizen);
              Ae(o.position, "enemy");
              triggerCombatFeedback("hit");
              n = true;
              break;
            }
          }
        }
        if (!n && (!o.userData.special || !o.userData.specialTarget)) {
          // Sample the whole travelled segment so fast stones cannot tunnel
          // through thin house fronts or walls between two frames.
          const segmentDistance = previousProjectilePosition.distanceTo(o.position);
          const samples = Math.max(1, Math.ceil(segmentDistance / 16));
          for (let sample = 1; sample <= samples && !n; sample++) {
            const point = previousProjectilePosition.clone().lerp(o.position, sample / samples);
            if(stoneHitsWall(point)){
              o.position.copy(point);
              o.userData.life=0;
              Ae(o.position,"ground");
              n=true;
            }
          }
        }
        const s = te(o.position.x, o.position.z);
        !n &&
          (!o.userData.special || !o.userData.specialTarget) &&
          o.position.y < s &&
          ((o.position.y = s + 2),
          (o.userData.life = 0),
          Ae(o.position, "ground"));
      }
      mt.projectiles.length && (mt.projectiles = mt.projectiles.filter(
        (t) =>
          !(
            t.userData.life <= 0 &&
            (mt.impacts.release(t.userData.trail), i.remove(t), 1)
          ),
      )),
        mt.enemies.length && (mt.enemies = mt.enemies.filter(
          (t) => !(t.userData.hp <= 0 && (Ge(t), releaseAnimal(t), 1)),
        )),
        at.active &&
          !mt.journey && !at.hit &&
          at.shotsLeft <= 0 &&
          0 === mt.projectiles.length &&
          setTimeout(() => {
            at.active && re(!1);
          }, 180);
    })(o),
    mt.impacts.frame(o),
    (function () {
      if (
        IS_MOBILE_DEVICE &&
        frameNow < performanceState.nextEnemyHealthUiAt
      )
        return;
      performanceState.nextEnemyHealthUiAt =
        frameNow + (IS_MOBILE_DEVICE ? 100 : 0);
      if(!mt.player||!mt.enemies.length)return;
      // CSS pixels from renderer state. No DOM size reads after HUD writes.
      c.getSize(enemySize);
      for(const enemy of mt.enemies){
        const d=enemy.userData,ui=d.healthUI;
        if(!ui)continue;
        const p=enemyScreen.copy(enemy.position);
        let show=d.hp>0&&p.distanceToSquared(mt.player.position)<520*520;
        if(show){p.y+=75;p.project(r);show=p.z>=-1&&p.z<=1}
        if(ui.show!==show){ui.wrap.style.display=show?"block":"none";ui.show=show}
        if(!show)continue;
        const x=(.5*p.x+.5)*enemySize.x,y=(.5-.5*p.y)*enemySize.y;
        ui.wrap.style.transform="translate3d("+x+"px,"+y+"px,0) translate(-50%,-100%)";
        if(ui.hp!==d.hp){
          ui.fill.style.width=Math.max(0,d.hp/d.maxHp*100)+"%";ui.hp=d.hp;
        }
      }
    })(),
    (function (o) {
      if (
        ((function () {
          const t = mt.player?.position;
          if (!t) return;
          const e = q.find((t) => "쉴로악흐" === t.name);
          let o = null;
          Math.hypot(t.x - ft.x, t.z - ft.z) < ft.r + 90
            ? (o = "기혼 샘")
            : e &&
              Math.hypot(t.x - e.x, t.z - e.z) < e.r + 80 &&
              (o = "쉴로악흐"),
            o && vt !== o ? ((vt = o), eo(o)) : o || (vt = null);
        })(),
        Number.isFinite(ut.thirst) || (ut.thirst = 100),
        ut.thirstFailed)
      )
        return;
      const n = mt.player?.position,
        s = n && playerInCity(-40),
        a = mt.sheep.some(
          (t) => Math.hypot(t.position.x - ft.x, t.position.z - ft.z) < ft.r,
        ),
        i = mt.sheep.some((t) =>
          q.some(
            (e) => Math.hypot(t.position.x - e.x, t.position.z - e.z) < e.r,
          ),
        );
      if(mt.boarded||mt.airHold){e("#thirstHud").classList.remove("show");return;}
      const saltCount=mt.sheep.reduce((k,s)=>k+Number(!s.userData?.safeHold&&rift.saline(s.position.x,s.position.z)),0);
      const atSalt=!!saltCount&&!nightWatch.active;
      const nearbySalt=atSalt&&mt.sheep.some(s=>!s.userData?.safeHold&&rift.saline(s.position.x,s.position.z)&&s.position.distanceToSquared(n)<680**2);
      if(nearbySalt&&!mt.saltWarning)eo("사해 근처에서는 양들이 더 빨리 목말라합니다. 물을 먹여 주세요.");
      mt.saltWarning=nearbySalt;
      const drinking=mt.sipTime!=null&&frameNow-mt.sipTime<230&&!atSalt;
      if(drinking)ut.thirst=Math.min(100,ut.thirst+o*10);
      if (nightWatch.active||(!atSalt && (s || i || mt.sheep.some(s=>Math.hypot(s.position.x-Z.x,s.position.z-Z.z)<295))))
        return (
          (ut.thirst = 100),
          (ut.lowThirstWarned = !1),
          showHydration(100),
          void (
            i &&
            !ut.gihonNoticeShown &&
            ((ut.gihonNoticeShown = !0),
            eo(
              a
                ? "양 떼가 기혼 샘의 물을 마셔 갈증을 해소했습니다."
                : "양 떼가 쉴로악흐의 물을 마셔 갈증을 해소했습니다.",
            ))
          )
        );
      i || (ut.gihonNoticeShown = !1),
        (ut.thirst = t.MathUtils.clamp(ut.thirst - (drinking?0:o) * (100 / 720) * (atSalt?1+3.5*saltCount/mt.sheep.length:mt.sheep.length ? mt.sheep.reduce((total,sheep)=>total+(sheep.userData.terrain?.thirst??1),0)/mt.sheep.length : 1), 0, 100));
      if(mt.journey)ut.thirst=mt.journey.water;
      showHydration(ut.thirst);
      ut.thirst < 30 &&
          !ut.lowThirstWarned &&
          ((ut.lowThirstWarned = !0),
          eo("양 떼가 심하게 목말라합니다. 다음 물구유를 서둘러 찾으십시오.")),
        ut.thirst > 45 && (ut.lowThirstWarned = !1),
        ut.thirst <= 0 &&
          (ut.thirstFailed ||
            ((ut.thirstFailed = !0),
            (b = !0),
            trackDefeat("thirst"),
            e("#gameOver").classList.add("mission-fail"),
            (e("#gameOverTitle").textContent = "미션 실패!"),
            (e("#gameOverText").textContent =
              "양 떼가 물을 마시지 못했습니다. 마지막 저장 지점에서 다시 시작하시겠습니까?"),
            e("#gameOver").classList.remove("hidden"),
            document.exitPointerLock?.(),
            setTimeout(() => ke(e("#gameOver"), 0), 0)));
    })(o),
    (function (t, e) {
      if (IS_MOBILE_DEVICE && frameNow < performanceState.nextCosmeticAt) return;
      performanceState.nextCosmeticAt =
        frameNow + (IS_MOBILE_DEVICE ? 66 : 0);
      mt.birds &&
          ((mt.birds.position.x += 10 * t),
          (mt.birds.position.z += 3 * t),
          (mt.birds.position.y = 720 + 28 * Math.sin(0.35 * e)),
          mt.birds.position.x > 1600 && (mt.birds.position.x = -1500));
    })(o, n),
    (function () {
      if (mt.airHold || ut.missionDone || ut.thirstFailed || at.active || (mt.journey&&!mt.journey.camp)) return;
      const phase = Ze(ut.worldTime).name;
      campTick(o);
      if (nightWatch.active) {
        // The camp marker and goal remain fixed throughout the whole night.
        Z.copy(nightWatch.camp);
        if (phase !== "밤" && nightWatch.lastPhase === "밤") {
          nightWatch.active = !1;
          nightWatch.sheepLocked = !1;
          releaseNightFlockAtCamp();
          nightWatch.lastPhase = phase;
          ut.missionDone = !0;
          const bonus = nightWatch.perfect && mt.sheep.length>0;
          nightWatch.perfect = false;
          eo(bonus ? "양을 모두 지켰습니다!" :
            "새벽이 되었습니다. 양 떼가 야영지에서 다시 이동을 시작합니다.");
          Ke();
        } else {
          nightWatch.lastPhase = phase;
        }
        return;
      }
      if(!rest || !rest.assigned.size || !mt.sheep.every(s=>rest.assigned.get(s)?.arrived))return;
      if(phase!=="밤" && rest.elapsed<10)return;
      if(mt.journey){
        ut.missionDone=true;
        Ve(2,warPay.camp);
        // Keep the banner on the cinematic clock, including on slow devices.
        clearTimeout(Ve.timer);
        mt.journey.finish();
        track('tutorial_complete');
        return;
      }
      if(phase==="밤"){
        nightWatch.active = true;
        nightWatch.perfect=ut.worldTime<=nightPhase.start+60*nightPhase.rate;
        nightWatch.camp.copy(Z);
        nightWatch.startedAt=performance.now();
        nightWatch.lastPhase="밤";
        nightWatch.sheepLocked=true;
        O=Math.min(O,Oe(true));
        ne(7000);
        eo("양치기 개가 야영지에서 양 떼를 지키고 있습니다.");
      }else{
        ut.missionDone=true;
        Ke();
      }
    })(),
    mt.updateAtmosphere?.(n,r,mt.darkness||0,performanceState.mobileThermalTier||0),
    mt.landmarks?.frame(mt.player.position,mt.staffNightLight,n),
    y&&v>0&&terrainFootfalls(m,M,mt,o,B),
    mt.lighting?.flock(mt.sheep,mt.player.position,n,performanceState.mobileThermalTier||0),
    updateRockRespawns(frameNow),
    mt.sheep.length <= 0 && !ut.flockLost && triggerFlockGameOver(),
    ut.hp <= 0 && !ut.flockLost &&
      ((ut.hp = 0),
      e("#gameOver").classList.remove("mission-fail"),
      trackDefeat("health"),
      (e("#gameOverTitle").textContent = "쓰러졌습니다"),
      (e("#gameOverText").textContent =
        "마지막 저장 지점에서 다시 시작하시겠습니까?"),
      C ||
        ((ut.money = Math.max(0, ut.money - 5)),
        (C = !0),
        eo("맹수에게 패배해 셰켈 5를 빼앗겼습니다.")),
      (b = !0),
      e("#gameOver").classList.remove("hidden"),
      document.exitPointerLock?.(),
      setTimeout(() => ke(e("#gameOver"), 0), 0)),
    frameNow >= performanceState.nextHudAt &&
      ((performanceState.nextHudAt = frameNow + (window.document.body.classList.contains("mobile-device") ? 160 : 100)), $e()),
    (function () {
      const o = e("#crosshair");
      if (!o || frameNow < performanceState.nextTargetLockAt) return;
      performanceState.nextTargetLockAt = frameNow + (window.document.body.classList.contains("mobile-device") ? 110 : 66);
      let n = !1;
      if (G && !forkOwned && ut.skill >= 50 && mt.enemies.some((t) => t.userData.hp > 0)) {
        const raycaster = performanceState.targetRaycaster;
        // Use the same swept body volumes as the flying stone. Raycasting
        // every triangle of a moving skinned predator stalls the aiming view.
        raycaster.setFromCamera(performanceState.targetCenter,r);
        const line=raycaster.ray,end=line.at(1100,performanceState.targetEnd);
        n=mt.enemies.some(actor=>actor.visible&&actor.userData.hp>0&&projectileTouchesActor(line.origin,end,actor));
      }
      o.classList.toggle("target-lock", n);
    })(),
    (function () {
      if (frameNow < performanceState.nextMinimapAt) return;
      performanceState.nextMinimapAt = frameNow + (mt.miniView?.moving?34:window.document.body.classList.contains("mobile-device") ? 240 : 150);
      mt.fieldMap?.(s,mt,B,Z);
    })();
}
function updateMobileThermalBudget(renderCostMs, frameDeltaMs, now) {
  if (!IS_MOBILE_DEVICE || !c) return;
  const renderInfo = c.info?.render;
  const calls = Number(renderInfo?.calls) || 0;
  const triangles = Number(renderInfo?.triangles) || 0;
  performanceState.mobileRenderCalls = calls;
  performanceState.mobileTriangles = triangles;
  performanceState.mobileRenderCostMs = t.MathUtils.lerp(
    performanceState.mobileRenderCostMs,
    Math.min(55,Math.max(0, renderCostMs)),
    0.08,
  );

  const p=performanceState;
  // Detect repeated misses, not one GC pause. On overload give pixels
  // and distant detail back to movement before reducing frame frequency.
  const interval=p.mobileFrameInterval;
  const ratio=Math.min(2,frameDeltaMs/interval);
  p.deadlineRatio=(p.deadlineRatio??1)*.90+ratio*.10;
  const elapsed=Math.min(70,frameDeltaMs);
  const stressed=p.deadlineRatio>1.12||p.mobileRenderCostMs>interval*.77;
  const light=p.deadlineRatio<1.065&&p.mobileRenderCostMs<interval*.59;
  p.mobileThermalPressure=t.MathUtils.clamp(p.mobileThermalPressure+
    elapsed*(stressed ? .0015 : light ? -.00032 : 0),0,8);
  if(now<p.nextThermalEvaluationAt)return;
  p.nextThermalEvaluationAt=now+400;
  const old=p.mobileThermalTier,pressure=p.mobileThermalPressure;
  p.mobileThermalTier=pressure>2.2||old===2&&pressure>1.4?2:
    pressure>.85||old>0&&pressure>.29?1:0;
  if(old!==p.mobileThermalTier)p.nextAdaptiveQualityAt=0;
  if(p.mobileTargetFps>30&&stressed){
    p.mobileBackoffUntil=now+12000;
    setTouchRate(p,30);
  }
}
function setTouchRate(p,fps){
  if(p.mobileTargetFps===fps)return;
  p.mobileTargetFps=fps;
  p.mobileFrameInterval=1000/fps;
  p.deadlineRatio=1;
  if(p.lastDisplayAt!=null)p.nextDisplayAt=p.lastDisplayAt+p.mobileFrameInterval;
}
// Spread one late refresh over neighbouring steps. Keep the timing
// measurement raw for load control and drop any backlog on resume.
function touchStep(p,raw,previous){
  // Sustained slow frames must not lower ground speed. Let swept
  // movement cover up to 1/13 s, while ignoring stalls and tab returns.
  const cap=raw>.10||mt.race||mt.journey||mt.tunnel||mt.insideLoom||
    !mt.player?.userData.grounded||mt.player.userData.climb||N||specialSlingAttack.active ? .05 : .076;
  const dt=Math.min(cap,raw);
  if(previous==null||raw>.10){
    p.stepCarry=0;
    return dt;
  }
  const budget=p.mobileFrameInterval*.001;
  const total=dt+(p.stepCarry||0);
  const smooth=t.MathUtils.clamp(budget+(total-budget)*.68,.004,cap);
  p.stepCarry=t.MathUtils.clamp(total-smooth,-.008,.012);
  return smooth;
}
function touchFrameDue(p,stamp,now,moving){
  // Observe *all* display callbacks, including the ones skipped at idle.
  // Use even refresh divisors on 60, 90 and 120 Hz screens.
  const gap=stamp-p.lastTouchTick;
  p.lastTouchTick=stamp;
  if(gap>5&&gap<19){
    p.refreshMs=p.refreshMs==null?gap:p.refreshMs+.13*(gap-p.refreshMs);
  }
  // Never spend the first touch waiting for the next idle frame.
  if(moving&&!p.hadMotion)p.nextDisplayAt=stamp;
  p.hadMotion=moving;
  if(moving)p.motionUntil=now+650;
  if(now>=(p.motionUntil||0))setTouchRate(p,30);
  else if(moving&&p.mobileTargetFps===30&&p.mobileThermalTier===0&&
     now>=(p.mobileBackoffUntil||0)&&p.mobileRenderCostMs<13&&p.refreshMs){
    const hz=1000/p.refreshMs;
    const fps=hz>134?48:hz>105?60:hz>82?45:hz>68?hz/2:60;
    setTouchRate(p,fps);
  }
  return frameDue(p,stamp,p.mobileFrameInterval);
}
// WebGLRenderer supplies the display timestamp. A late callback must
// not shift every subsequent mobile deadline by another screen refresh.
function frameDue(clock,stamp,interval){
  const due=clock.nextDisplayAt??stamp;
  if(stamp<due-1)return false;
  // A late callback must not be followed by a rapid catch-up frame.
  clock.nextDisplayAt=(stamp-due>interval*.49?stamp:due)+interval;
  return true;
}
// Cull using the actor, not a skinned mesh's rest pose. Never hide the
// gameplay object itself (sight, collision and AI still work behind David).
const pedestrianFrustum=new t.Frustum(),viewProjection=new t.Matrix4(),actorSphere=new t.Sphere();
function cullResidents(){
  if(mt.tunnel||!mt.player)return;
  r.updateMatrixWorld();
  pedestrianFrustum.setFromProjectionMatrix(viewProjection.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse));
  if(!mt.race?.active){
    for(const sheep of mt.sheep){
      const data=sheep.userData,model=data.importedSheepModel;
      if(!model)continue;
      actorSphere.center.copy(sheep.position);
      actorSphere.center.y+=22;
      actorSphere.radius=63;
      const max=n?(performanceState.mobileThermalTier>=2?1050:1250):mt.journey?.skyline?6800:2600;
      model.visible=sheep===mount || (mt.player.position.distanceToSquared(sheep.position)<max*max &&
        pedestrianFrustum.intersectsSphere(actorSphere));
      if(model.visible) data.fleece?.(r.position.distanceToSquared(actorSphere.center),
        performanceState.mobileThermalTier||performanceState.slowFrameFor>1.4,data.animalRig,sheep===mount);
    }
  }
  for(const person of mt.cityCitizens){
    const d=person.userData;
    if(!person.visible||!d.importedModel)continue;
    actorSphere.center.copy(person.position);actorSphere.center.y+=d.bodyHeight*.51;
    actorSphere.radius=d.bodyHeight*.9;
    d.importedModel.visible=pedestrianFrustum.intersectsSphere(actorSphere);
  }
}
const greetingPoint=new t.Vector3(),enemyScreen=new t.Vector3(),enemySize=new t.Vector2();
function displayGreeting(){
  const who=mt.greeter,label=e("#greeting");
  if(!who?.visible||!who.parent||mt.tunnel||mt.crossing||ut.respect<=80||mt.southGateGuard?.userData.alerted||mt.eastGateGuard?.userData.alerted){
    if(!label.hidden)label.hidden=true;
    return;
  }
  const q=greetingPoint.copy(who.position);
  q.y+=who.userData.bodyHeight+9;
  q.project(r);
  label.hidden=q.z>1||q.z< -1||Math.abs(q.x)>.78||Math.abs(q.y)>.83;
  if(!label.hidden){
    label.style.left=(50+50*q.x)+"%";
    label.style.top=(50-50*q.y)+"%";
  }
}
function Qe(stamp) {
  if(!S||b||document.hidden||battle)warStamp=null;
  trackAbsence(Number.isFinite(stamp)?stamp:performance.now());
  if (!S || b || document.visibilityState === "hidden") {
    royalInvitation(false);
    if(idleFor>0)stopIdle();
    performanceState.nextDisplayAt=performanceState.lastDisplayAt=null;
    return;
  }
  if(restoreBattleRatio!==null){
    if(c.getPixelRatio()!==restoreBattleRatio)c.setPixelRatio(restoreBattleRatio);
    restoreBattleRatio=null;
  }
  if(!Number.isFinite(stamp))stamp=performance.now();
  if(battle){battle.frame(stamp);return;}
  if(checkWar(stamp))return;
  const now=performance.now();
  if(mt.race?.overlay){
    // No world motion behind a static course card. Rebase on resume so time
    // spent reading the card never counts against the frame budget.
    performanceState.nextDisplayAt=performanceState.lastDisplayAt=null;
    mt.race.drawResult(c,now);
    return;
  }
  if(!Number.isFinite(stamp))stamp=now;
  if(n && !touchFrameDue(performanceState,stamp,now,mobileInput.active ||
      mobileInput.lookPointerId!==null || G || !!mt.race?.running))return;
  const previous=performanceState.lastDisplayAt;
  performanceState.lastDisplayAt=stamp;
  const rawDelta=previous==null || stamp<=previous ? 1/60 : (stamp-previous)/1000;
  const frameWorkStartedAt=now;
  // Discard a single long pause instead of spending three movement ticks
  // on the first visible frame. Still report raw time to the quality controller.
  const isolated=rawDelta>.18&&performanceState.lastObservedFrameMs<100;
  const step=isolated?(n?performanceState.mobileFrameInterval*.001:1/60):rawDelta;
  performanceState.lastObservedFrameMs=rawDelta*1000;
  const delta=n?touchStep(performanceState,step,isolated?null:previous):Math.min(.05,step);
  mt.outposts?.update(mt.player.position,now/1e3,!mt.journey&&!mt.race&&!mt.tunnel&&!mt.insideLoom,delta);
  _e(delta,now/1e3);
  updateScore(delta);
  mt.journey?.frame(delta);
  if(!mt.insideLoom&&!mt.race)cullResidents();
  if(!mt.race?.behindCurtain){
    renderPlay(delta);
    if(battleCurtain){
      const cover=battleCurtain;battleCurtain=null;
      const remove=()=>cover.remove();
      cover.animate([{opacity:1},{opacity:0}],{duration:280,easing:'ease-out',fill:'forwards'}).finished.then(remove,remove);
    }
  }
  if(!mt.insideLoom&&!mt.race)displayGreeting();
  const frameCompletedAt = performance.now();
  performanceState.lastMobileFrameCompletedAt = frameCompletedAt;
  updateMobileThermalBudget(
    frameCompletedAt - frameWorkStartedAt,
    rawDelta * 1000,
    frameCompletedAt,
  );
}
// Preserve the full simulation value. Do not invalidate text layout and
// dispatch translation observers on every frame for a subpixel change.
function showHydration(value){
  const panel=e("#thirstHud"),bar=e("#thirstBar"),number=e("#thirstValue");
  const width=Math.round(value*10)/10+"%",label=String(Math.round(value));
  if(!panel.classList.contains("show"))panel.classList.add("show");
  if(bar.style.width!==width)bar.style.width=width;
  if(number.textContent!==label)number.textContent=label;
}
function hudValue(selector,value){
  const node=e(selector);
  if(node.dataset.rawValue===value)return;
  node.dataset.rawValue=value;
  node.textContent=marketText(value);
}
function showWeaponCharge(){
  const meter=e("#slingMeter"),level=(mt.swim?.deep||L==="staff"?ut.clubCharge:ut.slingCharge)||0;
  if(meter.dataset.level!==String(level)){
    meter.dataset.level=String(level);
    meter.classList.toggle("ready",level===fullCharge);
    meter.querySelectorAll("i").forEach((bar,k)=>bar.classList.toggle("lit",k<level));
    meter.title=marketText("필살기")+" "+level+"/5";
  }
}
function $e() {
  const lang=window.ShepherdI18n?.getLanguage?.();
  const coinFormats=$e.coinFormats??=new Map();
  if(!coinFormats.has(lang))coinFormats.set(lang,new Intl.NumberFormat(lang==="he"?"he-IL":lang==="ko"?"ko-KR":"en-US"));
  if(mt.wardrobe?.override&&ut.money<500000)mt.wardrobe.override=false;
  showWeaponCharge();
  (ut.stones = t.MathUtils.clamp(ut.stones, 0, 25)),
    (ut.respect = t.MathUtils.clamp(ut.respect, 0, 100)),
    (ut.money = t.MathUtils.clamp(ut.money, 0, 1e7)),
    (e("#hpBar").style.width = t.MathUtils.clamp(ut.hp, 0, 100) + "%"),
    hudValue("#stoneCount","돌 " + ut.stones + "/25"),
    hudValue("#respect","존중 " + ut.respect + "/100"),
    hudValue("#money",
      coinFormats.get(lang).format(ut.money) + " 셰켈"),
    mt.player?.userData.setFinery?.(ut.money>=500000&&!mt.wardrobe?.override),
    Re();
}
let to;
function eo(t) {
  if(t==="양이 지쳤습니다"&&mount){
    e("#rideWarning").textContent=marketText(t);
    return;
  }
  const localized = window.ShepherdI18n?.tr?.(t) || t;
  (e("#notice").innerText = localized),
    clearTimeout(to),
    (to = setTimeout(() => (e("#notice").innerText = ""), 2800));
}
function isUsableSaveRecord(record) {
  if (!record || typeof record !== "object") return !1;
  if (record.schemaVersion && record.schemaVersion > SAVE_SCHEMA_VERSION) return !1;
  const player = record.player;
  return !!(
    record.state &&
    typeof record.state === "object" &&
    player &&
    Number.isFinite(Number(player.x)) &&
    Number.isFinite(Number(player.z))
  );
}
function openSaveDatabase() {
  if (saveDatabasePromise) return saveDatabasePromise;
  if (!("indexedDB" in window)) return Promise.reject(new Error("IndexedDB unavailable"));
  saveDatabasePromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(SAVE_DB_NAME, 1);
    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(SAVE_DB_STORE))
        database.createObjectStore(SAVE_DB_STORE);
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error("IndexedDB open failed"));
    request.onblocked = () => reject(new Error("IndexedDB open blocked"));
  });
  return saveDatabasePromise;
}
async function readIndexedGameSave() {
  const database = await openSaveDatabase();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(SAVE_DB_STORE, "readonly");
    const request = transaction.objectStore(SAVE_DB_STORE).get(SAVE_DB_SLOT);
    request.onsuccess = () => resolve(request.result || null);
    request.onerror = () => reject(request.error || new Error("IndexedDB read failed"));
  });
}
async function writeIndexedGameSave(record) {
  const database = await openSaveDatabase();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(SAVE_DB_STORE, "readwrite");
    transaction.objectStore(SAVE_DB_STORE).put(record, SAVE_DB_SLOT);
    transaction.oncomplete = () => resolve(true);
    transaction.onerror = () => reject(transaction.error || new Error("IndexedDB write failed"));
    transaction.onabort = () => reject(transaction.error || new Error("IndexedDB write aborted"));
  });
}
async function deleteIndexedGameSave() {
  try {
    const database = await openSaveDatabase();
    await new Promise((resolve, reject) => {
      const transaction = database.transaction(SAVE_DB_STORE, "readwrite");
      transaction.objectStore(SAVE_DB_STORE).delete(SAVE_DB_SLOT);
      transaction.oncomplete = resolve;
      transaction.onerror = () => reject(transaction.error || new Error("IndexedDB delete failed"));
    });
  } catch (error) {
    console.warn("Indexed save deletion skipped:", error);
  }
}
const saveStorageReadyPromise = (async () => {
  try {
    const record = await readIndexedGameSave();
    if (isUsableSaveRecord(record)) indexedSaveCache = record;
  } catch (error) {
    console.info("Indexed save fallback unavailable:", error);
  } finally {
    refreshContinueAvailability();
  }
})();
async function ensureSaveStorageReady() {
  await saveStorageReadyPromise;
}
function readStoredGameSave() {
  const candidates = [];
  for (const key of [SAVE_PRIMARY_KEY, SAVE_BACKUP_KEY]) {
    try {
      const encoded = localStorage.getItem(key);
      if (!encoded) continue;
      const record = JSON.parse(encoded);
      if (isUsableSaveRecord(record)) candidates.push(record);
    } catch (error) {
      console.warn(`저장 데이터 읽기 실패 (${key}):`, error);
    }
  }
  if (isUsableSaveRecord(indexedSaveCache)) candidates.push(indexedSaveCache);
  candidates.sort((a, b) =>
    savedNumber(b.savedAt, 0) - savedNumber(a.savedAt, 0),
  );
  return candidates[0] || null;
}
function refreshContinueAvailability() {
  const button = e("#continueBtn");
  if (!button) return;
  const available = !!readStoredGameSave();
  button.disabled = !available;
  button.setAttribute("aria-disabled", String(!available));
}
function clearStoredGameSave() {
  if(lessonMode)return;
  try {
    localStorage.removeItem(SAVE_PRIMARY_KEY);
    localStorage.removeItem(SAVE_BACKUP_KEY);
  } catch (error) {
    console.warn("저장 데이터 삭제 실패:", error);
  }
  indexedSaveCache = null;
  deleteIndexedGameSave();
  refreshContinueAvailability();
}
function buildSaveRecord() {
  if(battle?.record)return battle.record();
  const standing=mt.sky?.travel?.home??mt.voyage?.entry??mt.swim?.entry??mt.seat?.stand??mt.player.position;
  const state = {
    hp: ut.hp,
    stones: ut.stones,
    quality: ut.quality,
    money: ut.money,
    respect: ut.respect,
    invincible: !!ut.invincible,
    skill: ut.skill,
    slingCharge: ut.slingCharge,clubCharge:ut.clubCharge||0,
    missionDone: !!ut.missionDone,
    cheatUsed: !!ut.cheatUsed,
    thirst: ut.thirst,
    worldTime: ut.worldTime,
  };
  return {
    tirza:mt.tirza||null,campaign:{...warClock},outposts:mt.outposts?.record(),eagle:mt.sky?.record,airHold:mt.airHold??null,campFromAir:mt.spottedCamp??null,
    schemaVersion: SAVE_SCHEMA_VERSION,
    valleyRevision:1,
    raceStats: mt.raceStats,lakeRaceStats:mt.lakeRaceStats,
    version: Wt,
    savedAt: Date.now(),
    language: window.ShepherdI18n?.getLanguage?.() || "en",
    state,
    weapon: L,
    underground:mt.tunnel?{...mt.tunnel,yaw:B,pitch:I}:null,
    lastJar:mt.lastJar??-1,
    supplies: {...bag},
    wardrobe: mt.wardrobe, forkPurchased,camelOwned:!!mt.camelOwned,camelRidden:!!mount&&mount===mt.camel,
    camelFollower:mt.camel?.follow?{x:mt.camel.position.x,z:mt.camel.position.z,yaw:mt.camel.rotation.y}:null,
    slingType: forkOwned?"fork":"rotating",
    cameraMode: A,
    view: { yaw: mt.sky?.travel?.heading??mt.insideLoom?.yaw??B, pitch: mt.insideLoom?.pitch??I },
    missionCycle: $,
    goal: { x: Z.x, z: Z.z },
    player: {
      x: standing.x,
      z: standing.z,
      rotationY: mt.sky?.travel?.heading??mt.player.rotation.y,
      floor: mt.player.userData.grounded ? standing.y - pt : null,
    },
    sheep: mt.sheep.map((sheep) => ({
      x: sheep.position.x,
      z: sheep.position.z,
      rideable:!!sheep.userData.rideable,
      rideTime:sheep.userData.rideTime||0,rideRest:sheep.userData.rideRest||0,
      hp: Number.isFinite(sheep.userData.hp) ? sheep.userData.hp : 100,
    })),
    flock: {
      away:absenceRecord(),wellSeed:mt.wellSeed,pin:mt.pin??null,boarded:!!mt.boarded,northernPen:mt.northernPen??null,
      waitingForPickup: citySheepWaitingForPickup,
      playerWasInsideJerusalem,
      nightWatch: {
        active: nightWatch.active,
        perfect: !!nightWatch.perfect,
        warned: !!nightWatch.warned,
        camp: { x: nightWatch.camp.x, z: nightWatch.camp.z },
        lastPhase: nightWatch.lastPhase,
      },
    },
    route: {
      id: routeChoice.id,
      name: routeChoice.name,
      spawnMultiplier: routeChoice.spawnMultiplier,
      rewardRespect: routeChoice.rewardRespect,
    },
  };
}
let saveStatusTimer = 0;
function cancelQuitConfirm() {
  e("#quitConfirm").classList.add("hidden");
  e("#pause").classList.remove("hidden");
  setTimeout(() => e("#quitBtn").focus({ preventScroll: true }), 0);
}
function showPauseSaveStatus(message, failed = !1) {
  const status = e("#saveStatus");
  if (!status) return;
  status.textContent = window.ShepherdI18n?.tr?.(message) || message;
  status.classList.toggle("error", failed);
  clearTimeout(saveStatusTimer);
  saveStatusTimer = setTimeout(() => {
    status.textContent = "";
    status.classList.remove("error");
  }, 2600);
}
async function oo(silent = !1,raceSave=null) {
  if(lessonMode||mt.race&&!raceSave)return false;
  if (!S || !mt.player || ut.flockLost) return !1;
  try {
    const record = raceSave||buildSaveRecord();
    const encoded = JSON.stringify(record);
    const writeLocal = (key) => {
      try {
        localStorage.setItem(key, encoded);
        return localStorage.getItem(key) === encoded;
      } catch (error) {
        console.warn(`Local save unavailable (${key}):`, error);
        return false;
      }
    };
    const backupSaved = writeLocal(SAVE_BACKUP_KEY);
    const primarySaved = writeLocal(SAVE_PRIMARY_KEY);
    const localSaveSucceeded = backupSaved || primarySaved;
    if (localSaveSucceeded) {
      indexedSaveCache = record;
      if ("indexedDB" in window)
        writeIndexedGameSave(record).catch((error) =>
          console.warn("Indexed save backup failed:", error),
        );
    } else {
      if (!("indexedDB" in window))
        throw new Error("사용 가능한 브라우저 저장소가 없습니다.");
      await writeIndexedGameSave(record);
      indexedSaveCache = record;
    }
    refreshContinueAvailability();
    if (!silent) {
      eo("저장되었습니다.");
      showPauseSaveStatus("저장 완료");
    }
    return !0;
  } catch (error) {
    console.error("게임 저장 실패:", error);
    if (!silent) {
      eo("저장하지 못했습니다. 브라우저의 사이트 데이터 허용 여부를 확인해 주세요.");
      showPauseSaveStatus("저장 실패", !0);
    }
    return !1;
  }
}
function restoreSavedSheep(savedSheep, playerPosition) {
  if (!Array.isArray(savedSheep)) return;
  const entries = savedSheep
    .filter((sheep) => sheep && Number.isFinite(Number(sheep.x)) && Number.isFinite(Number(sheep.z)))
    // Preserve legacy flocks larger than the new purchase limit.
    .slice(0, 50);
  while (mt.sheep.length > entries.length) {
    const sheep = mt.sheep.pop();
    sheep?.parent?.remove(sheep);
  }
  while (mt.sheep.length < entries.length) Se(mt.sheep.length);
  entries.forEach((saved, index) => {
    const fallbackX = playerPosition.x + (index % 4) * 55;
    const fallbackZ = playerPosition.z - 120 + 62 * Math.floor(index / 4);
    const savedX = Number(saved.x);
    const savedZ = Number(saved.z);
    const safe = _t(
      Number.isFinite(savedX) ? savedX : fallbackX,
      Number.isFinite(savedZ) ? savedZ : fallbackZ,
      true,
    );
    const sheep = mt.sheep[index];
    sheep.position.set(safe.x, te(safe.x, safe.z) + 1, safe.z);
    sheep.visible=true;
    sheep.userData.rideable=saved.rideable===true;
    sheep.userData.rideTime=t.MathUtils.clamp(Number(saved.rideTime)||0,0,90);
    sheep.userData.rideRest=t.MathUtils.clamp(Number(saved.rideRest)||0,0,60);
    const savedHp = Number(saved.hp);
    sheep.userData.hp = t.MathUtils.clamp(Number.isFinite(savedHp) ? savedHp : 100, 1, 100);
    sheep.userData.safeHold = false;
    sheep.userData.cityGateHold = false;
    sheep.userData.jerusalemHoldSlot = null;
    sheep.userData.nightCampPosition = null;
    sheep.userData.cityPath = null;
    sheep.userData.campArrivalCycle = -1;
    sheep.userData.recallUntil = 0;
    sheep.userData.mobileRushUntil = 0;
    sheep.userData.urgeUntil = 0;
    sheep.userData.stuckTime = 0;
    sheep.userData.target?.set?.(0, 0, 0);
    sheep.userData.lastPos.copy(sheep.position);
  });
}
function savedNumber(value, fallback) {
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
}
function no() {
  const saved = rift.restoreValley(readStoredGameSave());
  if (!saved) return refreshContinueAvailability(), !1;
  mt.greeter=null;mt.helloWait=0;resetPassage();mt.tunnel=null;mt.lastJar=-1;document.body.classList.remove("underground","shaftFight","onRope");
  if(mt.buck)finishBuck(mt.player);
  if(mt.seat)leaveBench();
  mt.dog?.reset();mt.miniView?.end();mt.checkCampIn=0;
  resetVoyage(true);endSwim();mt.freshBank=null;endFloat();mt.saltWarning=false;mt.sipTime=null;mt.boarded=false;mt.northernPen=null;
  mt.tirza=saved.tirza??null;warClock=warSchedule(saved.campaign);warStamp=null;resetLongAbsence(saved.flock?.away);mt.outposts?.restore(saved.outposts);mt.sky?.reset(saved.eagle);mt.airHold=null;
  stableCamel(false);mt.camelOwned=false;
  mount=rest=null;
  try {
    const state = saved.state || {};
    mt.lakeRaceStats={done:saved.lakeRaceStats?.done&16,won:saved.lakeRaceStats?.won&16,best:Number.isFinite(saved.lakeRaceStats?.best)?saved.lakeRaceStats.best:0};
    const log=saved.raceStats;
    mt.raceStats={done:log?.done&31,won:log?.won&31,best:Array.isArray(log?.best)?log.best.slice(0,10).map(x=>Number.isFinite(x)&&x>0?x:null):[]};
    ut.hp = t.MathUtils.clamp(savedNumber(state.hp, 100), 1, 100);
    ut.stones = t.MathUtils.clamp(savedNumber(state.stones, 0), 0, 25);
    ut.quality = ["거친 돌", "둥근 돌", "좋은 돌", "큰 돌"].includes(state.quality)
      ? state.quality
      : "좋은 돌";
    ut.money = t.MathUtils.clamp(savedNumber(state.money, 0), 0, 1e7);
    ut.respect = t.MathUtils.clamp(savedNumber(state.respect, 0), 0, 100);
    ut.invincible = !!state.invincible;
    ut.clubCharge=Math.floor(t.MathUtils.clamp(savedNumber(state.clubCharge,0),0,fullCharge));
    ut.slingCharge = Math.floor(t.MathUtils.clamp(savedNumber(state.slingCharge,0),0,fullCharge));
    ut.skill = t.MathUtils.clamp(savedNumber(state.skill, 0), 0, 50);
    // Reward saves already point to the next destination. On reload there
    // is no pending practice dialog or transition timer to unlock it.
    ut.missionDone = false;
    ut.cheatUsed = !!state.cheatUsed;
    ut.thirst = t.MathUtils.clamp(savedNumber(state.thirst, 100), 0, 100);
    ut.worldTime = Number.isFinite(Number(state.worldTime))
      ? ((Number(state.worldTime) % 1) + 1) % 1
      : 0.29;
    ut.thirstFailed = !1;
    ut.flockLost = !1;
    bag = readBag(saved.supplies);
    forkOwned=saved.slingType==="fork";
    forkPurchased=forkOwned||saved.forkPurchased===true;
    mt.wardrobe=closet(saved.wardrobe);
    mt.wardrobe.override=saved.wardrobe?.override===true&&ut.money>=500000;
    mt.player.userData.changeClothes?.(mt.wardrobe.worn);
    L = belt.includes(saved.weapon) ? saved.weapon : "sling";
    A=Number.isInteger(saved.cameraMode)?t.MathUtils.clamp(saved.cameraMode,0,3):(IS_MOBILE_DEVICE?3:0);
    if(IS_MOBILE_DEVICE)mobileInput.height=A===3?245:F[A].height;
    $ = t.MathUtils.clamp(Math.floor(savedNumber(saved.missionCycle, 1)), 1, 1e6);
    if(Number.isInteger(saved.flock?.wellSeed)){
      watering.install(mt,i,z,saved.flock.wellSeed,IS_MOBILE_DEVICE);collisionRevision++;
    }
    if (saved.goal && Number.isFinite(Number(saved.goal.x)) && Number.isFinite(Number(saved.goal.z))) {
      Z.set(Number(saved.goal.x), 0, Number(saved.goal.z));
      if(saved.reprojected&&Z.x>3800&&Z.z>=-3800&&!le(Z.x,Z.z)){
        const fixed=rift.ledges.filter(([x,z])=>le(x,z)).sort(([a,b],[c,d])=>
          Math.hypot(a-Z.x,b-Z.z)-Math.hypot(c-Z.x,d-Z.z))[0];
        if(fixed)Z.set(fixed[0],0,fixed[1]);else Z.set(-1150,0,1050);
      }
      if (
        Ft.some((city) => Math.hypot(Z.x - city.x, Z.z - city.z) < city.r + 300) ||
        he(Z.x, Z.z) > 0.65
      )
        Z.set(-1150, 0, 1050);
      ce();
    }
    const player = saved.player || qt;
    const oldX=Number(player.x),oldZ=Number(player.z);
    const safeX=oldZ>=-31100&&oldX>8400&&rift.outside(oldX,oldZ)?Math.min(oldX,rift.midstream(oldZ)-3):oldX;
    const placedPlayer = Jt(safeX,oldZ,safeX===oldX?player.floor:undefined);
    if (Number.isFinite(Number(player.rotationY))) mt.player.rotation.y = Number(player.rotationY);
    if (saved.view) {
      if (Number.isFinite(Number(saved.view.yaw))) B = Number(saved.view.yaw);
      if (Number.isFinite(Number(saved.view.pitch))) I = t.MathUtils.clamp(Number(saved.view.pitch), -1.25, 0.62);
    }
    if (IS_MOBILE_DEVICE) {
      I = -Math.PI / 4;
      B = Number.isFinite(Number(player.rotationY)) ? Number(player.rotationY) : B;
      mobileInput.movementYaw = B;
      mobileInput.desiredWorldHeading = B;
    }
    citySheepWaitingForPickup = false;
    playerWasInsideJerusalem = false;
    nightWatch.active = false;
    nightWatch.startedAt = 0;
    nightWatch.lastPhase = "";
    nightWatch.sheepLocked = false;
    if(!worldAtlas.keepTitle())mt.pin=worldAtlas.valid(saved.flock?.pin)?saved.flock.pin:null;
    restoreSavedSheep(saved.sheep, placedPlayer);
    mt.camelOwned=saved.camelOwned===true;
    if(mt.camelOwned&&saved.camelRidden===true&&!saved.underground){
      const p=mt.player.position;
      if(!jt(p,23)&&!Yt(p.x,p.z,58)&&rift.depth(p.x,p.z)<=10){
        const yaw=mt.player.rotation.y;
        mount=camelAt(p.x,p.z,yaw-Math.PI/2);mount.lastYaw=yaw;Re();
      }
    }
    if(!saved.underground)restoreFollower(saved.camelFollower,!!saved.airHold);
    chooseRiders();
    if (saved.flock && typeof saved.flock === "object") {
      citySheepWaitingForPickup = !!saved.flock.waitingForPickup;
      playerWasInsideJerusalem = !!saved.flock.playerWasInsideJerusalem;
      const watch = saved.flock.nightWatch;
      nightWatch.perfect = !!watch?.active && watch.perfect === true;
      nightWatch.warned = watch?.warned === true;
      if (
        watch?.active &&
        Number.isFinite(Number(watch.camp?.x)) &&
        Number.isFinite(Number(watch.camp?.z))
      ) {
        nightWatch.active = true;
        nightWatch.camp.copy(Z);
        nightWatch.startedAt = performance.now();
        nightWatch.lastPhase = typeof watch.lastPhase === "string"
          ? watch.lastPhase
          : Ze(ut.worldTime).name;
        nightWatch.sheepLocked = true;
        startRest();
      } else if (saved.flock.boarded===true) {
        const info=saved.flock.northernPen;
        if(info&&north.penById.has(info.id))keepNorth({id:info.id,camel:info.camel===true});else shelter();
      } else if (citySheepWaitingForPickup) {
        mt.sheep.forEach((sheep, index) =>
          parkSheepAtJerusalemHold(sheep, index),
        );
      }
    }
    if(saved.campFromAir&&saved.campFromAir.x===Z.x&&saved.campFromAir.z===Z.z)mt.spottedCamp=saved.campFromAir;
    if(saved.airHold&&Number.isFinite(saved.airHold.x)&&Number.isFinite(saved.airHold.z))holdFlock(saved.airHold);
    if (saved.route && typeof saved.route === "object") {
      routeChoice.id = typeof saved.route.id === "string" ? saved.route.id : "";
      routeChoice.name = typeof saved.route.name === "string" ? saved.route.name : "";
      routeChoice.spawnMultiplier = t.MathUtils.clamp(savedNumber(saved.route.spawnMultiplier, 1), 0.5, 3);
      routeChoice.rewardRespect = t.MathUtils.clamp(savedNumber(saved.route.rewardRespect, 0), 0, 10);
    }
    mt.lastJar=Number.isInteger(saved.lastJar)?saved.lastJar:-1;
    if(saved.underground&&[0,1].includes(saved.underground.source)){
      B=savedNumber(saved.underground.yaw,Math.PI);
      I=t.MathUtils.clamp(savedNumber(saved.underground.pitch,0),-1.3,1.1);
      enterTunnel(saved.underground.source,saved.underground);
    }
    $e();
    Re();
    oo(!0);
    return !0;
  } catch (error) {
    console.error("게임 불러오기 실패:", error);
    return !1;
  }
}
refreshContinueAvailability();
window.addEventListener("gamedistribution:pause", () => {
  if (distributionAdPauseActive) return;
  mobileInput.cancelAll?.();
  distributionAdPauseActive = true;
  distributionWasPausedBeforeAd = b;
  b = true;
  Object.keys(K).forEach((key) => (K[key] = false));
  resetMobileMovement();
  mobileInput.running = false;
  G = false;
  P = false;
  updateMobileCharge(0);
  pauseAllGameAudio();
  document.exitPointerLock?.();
});
window.addEventListener("gamedistribution:resume", () => {
  if (!distributionAdPauseActive) return;
  distributionAdPauseActive = false;
  if (!distributionWasPausedBeforeAd && (!n || innerWidth >= innerHeight)) {
    b = false;
    Bt();
  }
  updateOrientationGate();
});
// Save through the explicit pause control or the quit confirmation. A hidden
// page must not silently overwrite the save after "exit without saving".
addEventListener("shepherd:language-changed", () => {
  mt.north?.setShelterLabel?.(marketText("가축 보호소"));
  if (!mt.player) return;
  for(const node of document.querySelectorAll("[data-raw-value]"))delete node.dataset.rawValue;
  performanceState.nextMinimapAt=0;
  e("#timePhaseLabel").textContent=Ze(ut.worldTime).name;
  e("#saveStatus")?.replaceChildren();
  $e();
});

// Flight uses the same streamed world and save record as travel on foot.
function skyTop(x,z,h){
 if(collisionRevision!==indexedCollisionRevision)rebuildCollisionIndex();
 const cell=collisionGrid.get(collisionCellKey(Math.floor(x/COLLISION_CELL_SIZE),Math.floor(z/COLLISION_CELL_SIZE)));
 for(let j=0;j<2;j++){
  const a=j===0?cell:globalCollisionObjects;
  if(a)for(const item of a)if(item.yMax>h&&Number.isFinite(item.yMax)&&colliderBlocksHorizontal(item,x,z,30))h=item.yMax;
 }
 return h;
}
function holdFlock(anchor){
 if(mt.boarded||mt.airHold||citySheepWaitingForPickup||nightWatch.active||!mt.sheep.length)return;
 let a=anchor;
 if(!a){
  const p=mt.player.position;
  let best=Infinity;
  for(const s of mt.sheep){
   const q=s.position;
   const distance=p.distanceToSquared(q);
   if(distance<best&&!rift.depth(q.x,q.z)&&!isSheepBlockedAt(q,22)){best=distance;a=q}
  }
  a??=p;
 }
 mt.airHold={x:a.x,z:a.z,active:true};
 for(const sheep of mt.sheep){
  const d=sheep.userData;
  d.safeHold=true;d.fear=0;d.cityPath=null;
 }
}
function dropHold(){
 if(!mt.airHold)return;
 mt.airHold=null;
 for(const sheep of mt.sheep){
  const d=sheep.userData;
  d.safeHold=false;d.lastPos.copy(sheep.position);d.replan=0;d.target.set(0,0,0);
 }
}
function watchFlock(dt){
 const a=mt.airHold,p=mt.player.position;
 if(!a)return;
 const gap=Math.hypot(p.x-a.x,p.z-a.z);
 if(!mt.sky.flying&&gap<460){dropHold();return}
 if(mt.sky.flying&&gap<870){
  if(mt.camel?.follow){
    const c=mt.camel,v=c.position;
    const dx=a.x-v.x,dz=a.z-v.z,len=Math.hypot(dx,dz);
    if(len>104&&len<550){
     const yaw=Math.atan2(-dz,dx),x=v.x+dx*dt*71/len,z=v.z+dz*dt*71/len;
     if(camelFits(x,z,yaw)){c.rotation.y=yaw;v.set(x,te(x,z),z);c.updateProceduralGait(71/town.metre,0,dt,te)}
    }
  }
  for(const [j,sheep] of mt.sheep.entries()){
   const v=sheep.position,dx=a.x+Math.sin(j*2.4)*(48+3*j)-v.x,dz=a.z+Math.cos(j*2.4)*(48+3*j)-v.z;
   const length=Math.hypot(dx,dz);
   if(length<5||length>600)continue;
   const step=dt*39/length,x=v.x+step*dx,z=v.z+step*dz,y=te(x,z);
   if(Math.abs(y-v.y)<6&&!rift.depth(x,z)&&!jt({x,y:y+pt,z},16)){
    v.set(x,y+1,z);sheep.rotation.y=Math.atan2(dx,dz);
   }
  }
  tend(mt.dog,dt,mt,a,a,te);
 }
}
function installFlight(){
 let lod=0;
 const clear=()=>{for(const code in K)K[code]=false;N=ct=false;mt.duel?.cancel();k=0;stopIdle()};
 const sounds=flightSounds(warAudio);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)sounds.stop()});
 return aerie({
  scene:i,renderer:c,cam:r,world:mt,state:ut,keys:K,ground:te,mobile:IS_MOBILE_DEVICE,pt,notice:eo,save:()=>oo(true),hud:$e,
  pen:()=>nearSheepPen()?0:regionalPen()?.id??null,yaw:()=>B,orient:v=>{B=v},stream:geo.waterAt,temple:isInsideTempleCourt,
  town:(x,z,pad=0)=>insideCityPerimeter(x,z)||Yt(x,z,pad)||mt.jericho?.contains({x,z}),blocked:(x,y,z,radius)=>jt({x,y:y+pt,z},radius),
  free:()=>!mount&&!G&&!P&&!mt.tunnel&&!mt.voyage&&!mt.buck&&!mt.swim&&!mt.float&&!mt.insideLoom&&!mt.seat&&!mt.crossing&&!mt.race&&!mt.journey&&!specialSlingAttack.active&&!at.active&&mt.player?.userData.grounded&&!mt.player.userData.climb&&!mt.player.userData.inTent,
  busy:()=>mt.duel?.active||H||mt.enemies.some(o=>o.userData.hp>0)||[mt.southGateGuard,mt.eastGateGuard].some(o=>o?.userData.alerted||o?.userData.chaseActivated),
  sounds,
  map:()=>mt.fieldMap?.(s,mt,B,Z),top:skyTop,defend:site=>challengeDesert(site),
  start(){
   const held=['KeyW','KeyA','KeyS','KeyD','Space','ShiftLeft','ShiftRight'].filter(k=>K[k]);
   clear();for(const key of held)K[key]=true;
   fieldMusic.stop();holdFlock();lod=0;It();currentSheepBleatAudio?.pause();
   clearTimeout(to);e('#notice').innerText='';nt=false;
   const d=mt.player.userData;d.staffSwing=0;d.strike=null;
   if(mt.aimRig)mt.aimRig.visible=false;
   if(mt.staffNightLight)mt.staffNightLight.visible=false;
   for(const el of ['#sheepPrompt','#marketPrompt','#thirstHud'])e(el)?.classList.remove('show');
   e('#sheepPrompt')?.classList.add('hidden');
   for(const mesh of performanceState.hiddenCameraMeshes){mesh.visible=!mesh.userData.distanceHidden;mesh.userData.cameraHidden=false}
   performanceState.hiddenCameraMeshes.length=0;
  },
  finish(yaw){
   clear();It();B=Math.atan2(Math.sin(yaw),Math.cos(yaw));I=-.31;
   const d=mt.player.userData;d.trackingPivot=null;d.climb=null;
   mt.player.rotation.set(0,B,0,'XYZ');
   selectBelt(L);Re();performanceState.nextTreesAt=performanceState.nextAdaptiveQualityAt=performanceState.nextOcclusionAt=0;
  },
  streamFlight(dt,time,ground,mode){
   const p=mt.player.position;
   mt.crossingView?.(p);mt.north?.frame(p,dt,r.position,true,true,B);
   mt.wadi?.update(p,dt);mt.east?.frame(mt.player,dt,0,false);
   mt.updateAtmosphere?.(time,r,mt.darkness||0,0);
   watchFlock(dt);
   if(time>=lod){lod=time+.12;mt.jericho?.update(p,true);mt.landmarks?.frame(p,null,time);updateJerusalemBuildingLOD()}
  }
 });
}
