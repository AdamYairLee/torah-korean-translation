import { installAtmosphere } from "./atmosphere.js?v=2.5.0";
import * as t from "./three.module.js";
import { clone as cloneSkinnedModel } from "./SkeletonUtils.js";
import { GLTFLoader } from "./GLTFLoader.js";
import { mergeGeometries } from "./BufferGeometryUtils.js";
import { JERUSALEM_DATA } from "./jerusalemData.js";
import { createDavidModel } from "./davidModel.js?v=2.5.0";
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
  lookX: 0,
  lookY: 0,
  movementYaw: Math.PI,
  desiredWorldHeading: Math.PI,
};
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
    b = true;
    Object.keys(K).forEach((key) => (K[key] = false));
    mobileInput.active = false;
    mobileInput.running = false;
    pauseAllGameAudio();
  } else if (n && S && !distributionAdPauseActive &&
             e("#pause")?.classList.contains("hidden") &&
             e("#quitConfirm")?.classList.contains("hidden")) {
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
let i,
  r,
  c,
  l,
  h = null,
  d = null,
  p = null,
  u = null,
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
  onOliveMount: false,
  smoothedFrameMs: 16.7,
  lastObservedFrameMs: 16.7,
  lastMobileRenderAt: 0,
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
  distantFogDensity: 0.00046,
  cityStaticBatches: [],
  cityCitizenAccumulator: 0,
  nextLightingAt: 0,
  nextAmbientAudioAt: 0,
  nextRegionUiAt: 0,
  nextEnemyHealthUiAt: 0,
  nextCosmeticAt: 0,
  minimapRoadCacheRevision: -1,
  minimapVisibleRoads: [],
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
      ? 360000
      : performanceState.mobileThermalTier === 1
        ? 470000
        : 620000;
  if (onOliveMount || insideCity) pixelBudget *= 0.93;
  if (slow) pixelBudget *= 0.9;
  const budgetRatio = Math.sqrt(pixelBudget / cssPixels);
  return Math.min(dpr, 1.08, Math.max(0.42, budgetRatio));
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
  R = 190,
  V = 135,
  U = 58,
  A = 0;
let startupPromise = null;
let startupComplete = false;
const F = [
    { name: "기본 시점", distance: 190, height: 135, fov: 58 },
    { name: "사람 확대 시점", distance: 95, height: 105, fov: 52 },
    { name: "눈 시점", distance: 0, height: 77, fov: 64, firstPerson: !0 },
    { name: "원거리 시점", distance: 335, height: 205, fov: 61 },
  ],
  W = 1900,
  q = [];
let N = !1,
  O = 0,
  j = 0,
  H = !1;
const K = {},
  X = 7600;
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
  oliveTreeModelTemplate = null,
  datePalmModelPromise = null,
  datePalmModelTemplate = null,
  houseModelTemplates = null,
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
  nextSunShadowUpdateAt: 0,
  maxLocalPointLights: n ? 1 : 2,
  torchLightDistance: n ? 520 : 680,
  torchVisualDistance: n ? 1450 : 1800,
  sunShadowEnabled: !n,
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
  startedAt: 0,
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
const SPECIAL_SLING_CHANCE = 0.07;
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
  projectileColliders: new Set(["building", "wall", "temple", "temple-wall", "jerusalem-map"]),
};
const pt = 33,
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
    effects: [],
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
    kohen: null,
    cityCitizens: [],
    cityCitizensLoading: false,
  },
  ft = { x: 1065, z: 300, r: 145 },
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
  return At(continueFromSave);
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
function openKeyGuide(source) {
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
  (Gt.textContent = bt.value),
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
      Ct(),
      y && setTimeout(() => Ut(620, 0.12, 0.07, "sine", 180), 80);
  }),
  bt.addEventListener("input", () => {
    (v = Number(bt.value) / 100),
      (Gt.textContent = bt.value),
      localStorage.setItem("shepherdVolume", String(bt.value)),
      Rt(),
      m?.resume?.(),
      Vt(y),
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
  sheep: [
    new Audio("./assets/audio/sheep1.mp3"),
    new Audio("./assets/audio/sheep2.mp3"),
    new Audio("./assets/audio/sheep3.mp3"),
    new Audio("./assets/audio/sheep4.mp3"),
  ],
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
function Ct() {
  const t = y ? v : 0;
  (Lt.wind.volume = 0.45 * t),
    (Lt.birds.volume = 0.55 * t),
    (Lt.night.volume = 0.45 * t),
    (Lt.pickup.volume = 0.8 * t),
    (Lt.mission.volume = 0.85 * t),
    (Lt.danger.volume = 0.92 * t),
    (Lt.staff.volume = 0.7 * t),
    Lt.sheep.forEach((e) => (e.volume = 0.55 * t));
}
function kt(t) {
  if (!y) return;
  if ("sheep" === t) {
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
        audio.currentTime = 0;
        audio.play().catch(() => {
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
function Bt() {
  m && "suspended" === m.state && m.resume().catch(() => {}), y && It();
}
function It() {
  if (!y) return Lt.wind.pause(), Lt.birds.pause(), void Lt.night.pause();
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
    (M.gain.value = y ? Math.max(0.12, v) : 0),
    M.connect(m.destination);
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
    (w.gain.value = 0.22),
    f.connect(s).connect(w).connect(M),
    f.start();
}
function Vt(t) {
  m &&
    M &&
    (M.gain.cancelScheduledValues(m.currentTime),
    M.gain.linearRampToValueAtTime(
      t ? Math.max(0.12, v) : 0,
      m.currentTime + 0.15,
    ));
}
function pauseAllGameAudio() {
  const audioTracks = [
    Lt.wind,
    Lt.birds,
    Lt.night,
    Lt.pickup,
    Lt.mission,
    Lt.danger,
    Lt.staff,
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

function createWildernessTexture() {
  const texture = new t.TextureLoader().load(
    "assets/terrain/judean_wilderness_diffuse_2k.jpg",
  );
  texture.wrapS = texture.wrapT = t.RepeatWrapping;
  texture.repeat.set(18, 18);
  texture.colorSpace = t.SRGBColorSpace;
  texture.anisotropy = Math.min(8, c?.capabilities?.getMaxAnisotropy?.() || 1);
  return texture;
}

function createWildernessNormalTexture() {
  const texture = new t.TextureLoader().load(
    "assets/terrain/judean_wilderness_normal_1k.jpg",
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
  if (n) {
    // Everything visible in the opening world is decoded behind the loading
    // overlay. The optimized Temple and vegetation assets are small enough to
    // prepare here, and doing so prevents the obsolete fallback Temple or an
    // empty grove from appearing during play.
    await Promise.allSettled([
      settleWithin(davidObjTask, 10000, "David OBJ"),
      settleWithin(loadSheepModel(), 16000, "Sheep model"),
      settleWithin(loadFirstTempleModel(), 30000, "First Temple"),
      settleWithin(loadOliveTreeModel(), 20000, "Olive tree"),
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
    [loadOliveTreeModel(), "Olive tree"],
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

async function finishStartupWarmup(loadingScreen, loadingBar, loadingPercent, loadingStatus) {
  // Scene construction, shader compilation and the first real frame all happen
  // behind the loading overlay. This prevents the player from entering while
  // the GPU and browser are still settling the newly-created wilderness.
  if (c && i && r) {
    try {
      if (typeof c.compileAsync === "function")
        await settleWithin(c.compileAsync(i, r), IS_MOBILE_DEVICE ? 5500 : 14000, "GPU shader warmup");
      else c.compile(i, r);
    } catch (error) {
      console.warn("Startup shader warmup skipped:", error);
    }
    try {
      c.render(i, r);
    } catch (error) {
      console.warn("First frame render skipped:", error);
    }
    await settleWithin(
      new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve)),
      ),
      1800,
      "First animation frame",
    );
  }
  if (loadingBar) loadingBar.style.width = "97%";
  if (loadingPercent) loadingPercent.textContent = "97%";
  if (loadingStatus) loadingStatus.textContent = loadingMessage("finalizing");
}

async function revealPlayableGame(loadingScreen, loadingBar, loadingPercent, loadingStatus) {
  // The simulation is allowed to render behind the opaque loading screen. Only
  // after two complete frames have run do we expose the controls to the player.
  // This includes the long first-frame work that previously looked like a hang.
  S = true;
  b = false;
  l?.start();
  l?.getDelta();
  await settleWithin(
    new Promise((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(resolve)),
    ),
    IS_MOBILE_DEVICE ? 4200 : 2600,
    "Playable first frames",
  );
  try {
    c?.render?.(i, r);
  } catch (error) {
    console.warn("Playable frame verification skipped:", error);
  }
  if (loadingBar) loadingBar.style.width = "100%";
  if (loadingPercent) loadingPercent.textContent = "100%";
  if (loadingStatus) loadingStatus.textContent = loadingMessage("ready");
  await new Promise((resolve) => setTimeout(resolve, 220));
  loadingScreen?.classList.add("hidden");
}

function updateJerusalemBuildingLOD() {
  const detailed = southernJerusalemUpgrade.detailedGroup;
  const procedural = southernJerusalemUpgrade.proceduralGroup;
  // Stable rollback: the lightweight instanced city and procedural palace are
  // the only active building layers at every distance. This prevents an empty
  // near-LOD group from hiding the city when the player approaches Jerusalem.
  southernJerusalemUpgrade.detailedVisible = false;
  if (detailed) detailed.visible = false;
  if (procedural) procedural.visible = true;
  if (mt.davidPalaceDetailed) mt.davidPalaceDetailed.visible = false;
  if (mt.davidPalaceProcedural) mt.davidPalaceProcedural.visible = true;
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
  startupPromise = runGameStartup(e)
    .then(() => {
      startupComplete = true;
    })
    .catch((error) => {
      console.error("게임 시작 실패:", error);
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
  loadingScreen?.classList.remove("hidden");
  setLoadingStage(8, "starting");
  await loadStartupAssets(setLoadingStage),
    (async function () {
      if ((Ct(), y))
        try {
          await Lt.wind.play();
        } catch {}
    })(),
    Et().then(() => {
      y && Ut(520, 0.12, 0.08, "sine", 160);
    }),
    Dt("gameScreen"),
    setLoadingStage(46, "world"),
    c ||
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
            0.1,
            9e3,
          )),
          (c = new t.WebGLRenderer({
            antialias: !1,
            powerPreference: n ? "low-power" : "high-performance",
            failIfMajorPerformanceCaveat: false,
          })),
          (performanceState.currentPixelRatio = targetPixelRatio(false, false, false)),
          c.setPixelRatio(performanceState.currentPixelRatio),
          c.setSize(innerWidth, innerHeight),
          (c.shadowMap.enabled = !n),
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
          (l = new t.Clock()),
          (d = new t.HemisphereLight(13098736, 6243373, 2.2)),
          i.add(d);
        const e = new t.DirectionalLight(16769706, 3);
        (h = e),
          e.position.set(-700, 1200, 500),
          (e.castShadow = !n),
          e.shadow.mapSize.set(1024, 1024),
          (e.shadow.intensity = 0.77),
          (e.shadow.camera.far = 4400),
          (e.shadow.normalBias = 1.5),
          (e.shadow.bias = -0.00019),
          i.add(e.target),
          (e.shadow.camera.left = -980),
          (e.shadow.camera.right = 980),
          (e.shadow.camera.top = 980),
          (e.shadow.camera.bottom = -980),
          e.shadow.camera.updateProjectionMatrix(),
          i.add(e),
          (function () {
            const e = new t.SphereGeometry(5200, 24, 12),
              o = new t.ShaderMaterial({
                side: t.BackSide,
                depthWrite: !1,
                uniforms: {
                  top: { value: new t.Color(4034513) },
                  middle: { value: new t.Color(7715304) },
                  bottom: { value: new t.Color(13032941) },
                },
                vertexShader:
                  "varying vec3 vPos; void main(){vPos=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
                fragmentShader:
                  "varying vec3 vPos; uniform vec3 top; uniform vec3 middle; uniform vec3 bottom; void main(){float h=normalize(vPos).y; vec3 c=h>0.15?mix(middle,top,smoothstep(0.15,0.9,h)):mix(bottom,middle,smoothstep(-0.25,0.15,h)); gl_FragColor=vec4(c,1.0);}",
              });
            p = o;
            const n = new t.Mesh(e, o);
            i.add(n);
            // A single GPU draw call supplies the whole star field.  Per-star
            // reveal thresholds let dusk uncover stars gradually without
            // creating lights, meshes, shadows or per-frame object loops.
            const starCount = n ? 140 : 280,
              starPositions = new Float32Array(3 * starCount),
              starColors = new Float32Array(3 * starCount),
              starReveal = new Float32Array(starCount),
              starSizes = new Float32Array(starCount);
            for (let starIndex = 0; starIndex < starCount; starIndex++) {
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
                "uniform float revealLimit; uniform float starOpacity; varying vec3 vColor; varying float vReveal; void main(){if(vReveal>revealLimit)discard;float d=length(gl_PointCoord-vec2(0.5));float a=smoothstep(0.5,0.08,d)*starOpacity;if(a<0.015)discard;gl_FragColor=vec4(vColor,a);}",
            });
            const stars = new t.Points(starGeometry, starMaterial);
            (stars.frustumCulled = !1),
              // Draw after the opaque sky dome; terrain still occludes the
              // points through the normal depth test.
              (stars.renderOrder = 1),
              i.add(stars),
              (mt.stars = stars);
            const s = new t.Mesh(
              new t.CircleGeometry(95, 32),
              new t.MeshBasicMaterial({
                color: 16771250,
                transparent: !0,
                opacity: 0.75,
                depthWrite: !1,
              }),
            );
            s.position.set(-1300, 1150, -2500),
              s.lookAt(0, 300, 0),
              i.add(s),
              (u = s);
          })(),
          (function () {
            const e = new t.PlaneGeometry(X, X, 220, 220);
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
              u = new t.Color(12628878);
            for (let e = 0; e < o.count; e++) {
              const i = o.getX(e),
                m = o.getZ(e),
                f = te(i, m);
              o.setY(e, f);
              const w = t.MathUtils.smoothstep(m, -1700, 1700),
                M = t.MathUtils.smoothstep(i, 650, 2800),
                y = 0,
                x =
                  (Math.sin(0.031 * i + 0.017 * m) +
                    Math.cos(0.019 * i - 0.027 * m) +
                    2) /
                  4,
                g = (Math.sin(0.0048 * i) + Math.cos(0.0056 * m) + 2) / 4,
                v =
                  0.58 * g +
                  0.28 * x +
                  ((Math.sin(0.012 * (i + m)) + 1) / 2) * 0.14;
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
                n.push(z.r, z.g, z.b);
            }
            e.setAttribute("color", new t.Float32BufferAttribute(n, 3)),
              e.computeVertexNormals();
            const m = createWildernessTexture();
            const normalMap = createWildernessNormalTexture();
            const f = new t.MeshStandardMaterial({
                vertexColors: !0,
                flatShading: !0,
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
                const e = ee(210041),
                  o = [ge(9269845), ge(11111269), ge(12624501), ge(7495500)];
                for (let n = 0; n < 140; n++) {
                  const s = 7180 * (e() - 0.5),
                    a = 7180 * (e() - 0.5);
                  if (Kt(s, a, 110) || he(s, a) > 0.62) continue;
                  const r = new t.Mesh(
                    new t.CircleGeometry(9 + 31 * e(), 5 + Math.floor(3 * e())),
                    o[n % o.length],
                  );
                  (r.rotation.x = -Math.PI / 2),
                    (r.rotation.z = e() * Math.PI),
                    r.scale.set(1.5 + 3.5 * e(), 0.6 + 0.55 * e(), 1),
                    r.position.set(s, te(s, a) + 0.34, a),
                    (r.receiveShadow = !0),
                    dressing.add(r);
                }
                const n = [ge(6246465), ge(7758157), ge(9598810), ge(11571816)];
                for (let o = 0; o < 640; o++) {
                  const s = 7100 * (e() - 0.5),
                    a = 7100 * (e() - 0.5);
                  if (Kt(s, a, 90) || he(s, a) > 0.74) continue;
                  const r = 2.2 + 9.5 * e(),
                    c = r > 8 ? 1 : 0,
                    l = new t.Mesh(
                      new t.IcosahedronGeometry(r, c),
                      n[o % n.length],
                    );
                  l.scale.set(
                    1 + 2.2 * e(),
                    0.28 + 0.55 * e(),
                    0.65 + 1.35 * e(),
                  ),
                    l.rotation.set(
                      0.45 * (e() - 0.5),
                      e() * Math.PI,
                      0.35 * (e() - 0.5),
                    ),
                    l.position.set(s, te(s, a) + 0.23 * r, a),
                    (l.castShadow = !0),
                    (l.receiveShadow = !0),
                    dressing.add(l);
                }
                for (let o = 0; o < 115; o++) {
                  const s = 6700 * (e() - 0.5),
                    a = 6700 * (e() - 0.5);
                  if (Kt(s, a, 220) || he(s, a) > 0.55) continue;
                  const r = new t.Group(),
                    c = 3 + Math.floor(5 * e());
                  for (let s = 0; s < c; s++) {
                    const a = 7 + 14 * e(),
                      i = new t.Mesh(
                        new t.DodecahedronGeometry(a, 0),
                        n[(o + s) % n.length],
                      );
                    i.scale.set(
                      1.5 + 1.6 * e(),
                      0.35 + 0.42 * e(),
                      0.65 + 0.8 * e(),
                    ),
                      i.position.set(
                        (s - (c - 1) / 2) * (10 + 7 * e()),
                        0.18 * a,
                        12 * (e() - 0.5),
                      ),
                      i.rotation.set(
                        0.3 * (e() - 0.5),
                        e() * Math.PI,
                        0.22 * (e() - 0.5),
                      ),
                      r.add(i);
                  }
                  r.position.set(s, te(s, a) + 0.2, a),
                    (r.rotation.y = e() * Math.PI),
                    dressing.add(r);
                }
                const s = [ge(10192220), ge(11639404), ge(7759950)],
                  a = [ge(9143401), ge(10327674), ge(7564377)];
                for (let o = 0; o < 520; o++) {
                  const n = 6980 * (e() - 0.5),
                    a = 6980 * (e() - 0.5);
                  if (Kt(n, a, 150) || he(n, a) > 0.5) continue;
                  const r = Math.exp(
                      -((n - 1030 - 70 * Math.sin(0.00125 * (a + 180))) ** 2) /
                        24e4,
                    ),
                    c =
                      0.35 + ((Math.sin(0.006 * n + 0.003 * a) + 1) / 2) * 0.65;
                  if (e() > c * (0.34 + 0.3 * r)) continue;
                  const l = new t.Group(),
                    h = 3 + Math.floor(5 * e());
                  for (let n = 0; n < h; n++) {
                    const a = 5 + 12 * e(),
                      i = new t.Mesh(
                        new t.ConeGeometry(0.6 + 0.8 * e(), a, 4),
                        s[(o + n) % s.length],
                      );
                    i.position.set(7 * (e() - 0.5), 0.5 * a, 7 * (e() - 0.5)),
                      (i.rotation.z = 0.48 * (e() - 0.5)),
                      (i.rotation.x = 0.2 * (e() - 0.5)),
                      l.add(i);
                  }
                  l.position.set(n, te(n, a) + 0.15, a),
                    (l.rotation.y = e() * Math.PI),
                    l.scale.setScalar(0.75 + 0.75 * e()),
                    dressing.add(l);
                }
                for (let o = 0; o < 190; o++) {
                  const n = 6900 * (e() - 0.5),
                    s = 6900 * (e() - 0.5);
                  if (Kt(n, s, 180) || he(n, s) > 0.42) continue;
                  const r = new t.Group(),
                    c = 4 + Math.floor(5 * e());
                  for (let n = 0; n < c; n++) {
                    const s = new t.Mesh(
                      new t.DodecahedronGeometry(3.2 + 4.8 * e(), IS_MOBILE_DEVICE ? 0 : 1),
                      a[(o + n) % a.length],
                    );
                    s.scale.set(
                      1.4 + 0.7 * e(),
                      0.35 + 0.25 * e(),
                      1 + 0.5 * e(),
                    ),
                      s.position.set(
                        18 * (e() - 0.5),
                        1.5 + 2 * e(),
                        18 * (e() - 0.5),
                      ),
                      r.add(s);
                  }
                  r.position.set(n, te(n, s) + 0.2, s),
                    (r.rotation.y = e() * Math.PI),
                    dressing.add(r);
                }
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
                  { name: "동문", x: s, z: -120, rot: Math.PI / 2 },
                ],
                p = [];
              for (let wallIndex = 0; wallIndex < h; wallIndex++) {
                const e = (wallIndex / h) * Math.PI * 2,
                  o = 1 + 0.035 * Math.sin(3 * e) - 0.018 * Math.cos(5 * e);
                let wallX = Math.sin(e) * s * o,
                  wallZ = Math.cos(e) * a * o;
                // Expand only the north-east city wall toward the Kidron shoulder.
                // The extension stops before the valley and creates a broad interior
                // circulation area beside the Temple Mount without enlarging the west.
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
                d.some((o) => Math.hypot(t - o.x, e - o.z) < 189);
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
                  L = t.MathUtils.lerp(300 + 32 * Math.sin(3 * i), 176, southWallBlend),
                  C = G - 18,
                  k = P + L,
                  B = k - C,
                  I = new t.Mesh(
                    new t.BoxGeometry(x + 24, Math.max(70, P - G + 52), 96),
                    c[0],
                  );
                I.position.set(M, G + Math.max(70, P - G + 52) / 2 - 15, y),
                  (I.rotation.y = T),
                  (I.castShadow = !0),
                  (I.receiveShadow = !0),
                  r.add(I);
                const E = new t.Mesh(new t.BoxGeometry(x + 9, B, 70), l);
                E.position.set(M, C + B / 2, y),
                  (E.rotation.y = T),
                  (E.castShadow = !0),
                  (E.receiveShadow = !0),
                  r.add(E);
                for (let e = 0; e < 8; e++) {
                  const o = C + 42 + (e * (B - 84)) / 7,
                    n = new t.Mesh(
                      new t.BoxGeometry(x + 12, 3.4, 74),
                      e % 2 ? c[0] : c[2],
                    );
                  n.position.set(M, o, y), (n.rotation.y = T), r.add(n);
                }
                const R = (B - 82) / 7;
                for (let e = 0; e < 7; e++) {
                  const o = Math.max(2, Math.round(x / 88));
                  for (let n = 0; n < o; n++) {
                    const s = x / o - 3.5,
                      a = -x / 2 + s / 2 + n * (x / o) + (e % 2 ? 0.34 * s : 0);
                    if (a > x / 2 - s / 3) continue;
                    const i = M + Math.cos(T) * a,
                      l = y - Math.sin(T) * a,
                      h = new t.Mesh(
                        new t.BoxGeometry(s, R - 5, 9.5),
                        c[(e + n) % 3],
                      );
                    h.position.set(i, C + 48 + e * R, l),
                      (h.rotation.y = T),
                      h.translateZ(39.5),
                      (h.castShadow = !0),
                      r.add(h);
                  }
                }
                const V = new t.Mesh(new t.BoxGeometry(x + 14, 12, 104), c[2]);
                if (
                  (V.position.set(M, k - 8, y),
                  (V.rotation.y = T),
                  (V.receiveShadow = !0),
                  r.add(V),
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
                  const e = L + 105,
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
              for (const t of d) pe(r, o, n, t.x, t.z, 270, l, 0, t.rot, 1);
              (function (e, o, n, s, a, i, r) {
                const c = ee(20260716);
                for (let t = 1; t <= 7; t++) {
                  const o = 8 + 5 * t,
                    n = 0.1 + 0.087 * t;
                  for (let a = 0; a < o; a++) {
                    const l = (a / o) * Math.PI * 2 + (t % 2) * 0.055,
                      h = 610 * Math.sin(l) * n + 30 * (c() - 0.5),
                      d = 1520 * Math.cos(l) * n + 38 * (c() - 0.5);
                    if (!Kt(i + h, r + d, -145)) continue;
                    if (Zt(h, d, 126)) continue;
                    if (zt(i + h, r + d, 175)) continue;
                    // Temple Mount and its eastern access road must contain no houses.
                    if (d < -620) continue;
                    if (h > 170 && d < 120) continue;
                    const p = d > 250;
                    ue(
                      e,
                      h,
                      d,
                      (p ? 78 : 92) + c() * (p ? 52 : 66),
                      (p ? 68 : 82) + c() * (p ? 45 : 58),
                      (p ? 125 : 155) + c() * (p ? 100 : 145),
                      s[(a + t) % s.length],
                      i,
                      r,
                      -l + 0.08 * (c() - 0.5),
                    );
                  }
                }
                const l = new t.MeshToonMaterial({
                  color: 13283722,
                });
                for (const [t, o, n] of Xt)
                  zt(i + (t[0] + o[0]) / 2, r + (t[1] + o[1]) / 2, 85) ||
                    me(e, t, o, n, i, r, l);
                const h = [
                  [[0, 1500], [-620, 1320], 62],
                  [[0, 1500], [610, 1340], 62],
                  [[0, 930], [-760, 760], 66],
                  [[0, 930], [760, 760], 66],
                  [[0, 360], [-820, 160], 68],
                  [[0, 360], [760, 120], 70],
                  [[0, -250], [-650, -430], 72],
                ];
                for (const [t, o, n] of h) me(e, t, o, n, i, r, ge(12559742));
              })(r, 0, 0, c, 0, o, n),
                // Restore a dense southern residential quarter while preserving all mapped roads.
                (function (group, materials, cityX, cityZ) {
                  const rnd = ee(2026071903);
                  let placed = 0;
                  // The southern quarter is built by createSouthernJerusalemUpgrade().
                  // Keeping this older random pass as well made the final density depend
                  // on collision-registration order and could paradoxically remove houses.
                  for (let attempt = 0; attempt < 0 && placed < 0; attempt++) {
                    const localX = -650 + rnd() * 1300;
                    const localZ = 300 + rnd() * 1500;
                    const worldX = cityX + localX;
                    const worldZ = cityZ + localZ;
                    if (!Kt(worldX, worldZ, -125)) continue;
                    if (Zt(localX, localZ, 125)) continue;
                    if (zt(worldX, worldZ, 145)) continue;
                    // Keep the Siloam approach and main southern gate plaza open.
                    if (localZ > 1320 && Math.abs(localX) < 190) continue;
                    // Keep the entire northern Temple Mount and curved eastern approach clear.
                    if (localZ < -620) continue;
                    if (localX > 170 && localZ < 140) continue;
                    const width = 62 + rnd() * 54;
                    const depth = 58 + rnd() * 48;
                    const height = 92 + rnd() * 88;
                    const rot = (rnd() - 0.5) * 0.22;
                    // Reject overlaps with already registered houses/walls.
                    if (jt(new t.Vector3(worldX, te(worldX, worldZ) + 4, worldZ), 42)) continue;
                    ue(
                      group,
                      localX,
                      localZ,
                      width,
                      depth,
                      height,
                      materials[placed % materials.length],
                      cityX,
                      cityZ,
                      rot,
                    );
                    placed++;
                  }
                })(r, c, o, n),
                (function (e, o, n, s) {
                  const a = 40,
                    i = -410,
                    r = 720,
                    c = 430,
                    l = [];
                  for (const t of [-360, 0, 360])
                    for (const e of [-215, 0, 215])
                      l.push(te(n + a + t, s + i + e));
                  const h = Math.min(...l),
                    d = Math.max(...l) + 10,
                    p = d - h + 42,
                    u = new t.Mesh(new t.BoxGeometry(810, p, 510), o[0]);
                  u.position.set(a, h + p / 2 - 6, i),
                    (u.castShadow = !0),
                    (u.receiveShadow = !0),
                    e.add(u);
                  const m = new t.Mesh(new t.BoxGeometry(r, 18, c), o[2]);
                  m.position.set(a, d + 9, i), (m.receiveShadow = !0), e.add(m);
                  const f = [
                    [-205, -70, 225, 190, 180],
                    [40, -80, 250, 205, 215],
                    [220, 55, 170, 150, 175],
                    [-95, 100, 230, 135, 165],
                  ];
                  for (const [dx, dz, width, depth, height] of f)
                    Ot(n + a + dx, s + i + dz, width + 10, depth + 10, 0, "building", -Infinity, d + 28 + height);
                  for (const [n, s, r, c, l] of f) {
                    const h = new t.Mesh(new t.BoxGeometry(r, l, c), o[1]);
                    h.position.set(a + n, d + 18 + l / 2, i + s),
                      (h.castShadow = !0),
                      (h.receiveShadow = !0),
                      e.add(h);
                    const p = new t.Mesh(
                      new t.BoxGeometry(r + 10, 10, c + 10),
                      o[2],
                    );
                    p.position.set(a + n, d + 23 + l, i + s), e.add(p);
                  }
                  for (let o = -5; o <= 5; o++) {
                    const n = new t.Mesh(
                      new t.CylinderGeometry(8, 10, 88, 8),
                      ge(14206628),
                    );
                    n.position.set(a + 48 * o, d + 53, -216.5), e.add(n);
                  }
                  Ot(n + a, s + i, 810, 510, 0, "government", -Infinity, d + 36);
                  for (let col = -5; col <= 5; col++)
                    Ot(n + a + 48 * col, s - 216.5, 20, 20, 0, "building", -Infinity, d + 97);
                })(r, c, o, n),
                (function (e, o, n, s) {
                  const a = new t.Group(),
                    i = -45,
                    r = -1010,
                    c = 600,
                    l = 360,
                    h = [
                      [-300, -180],
                      [300, -180],
                      [-300, 180],
                      [300, 180],
                      [0, 0],
                    ].map(([t, e]) => te(n + i + t, s + r + e)),
                    d = Math.min(...h),
                    p = Math.max(...h) + 12,
                    u = p - d + 35,
                    m = new t.Mesh(new t.BoxGeometry(575, u, 365), o[0]);
                  m.position.set(i, d + u / 2 - 5, r),
                    (m.castShadow = !0),
                    (m.receiveShadow = !0),
                    a.add(m);
                  const f = new t.Mesh(new t.BoxGeometry(c, 14, l), o[2]);
                  f.position.set(i, p + 8, r), (f.receiveShadow = !0), a.add(f);
                  const w = [
                    [-150, 0, 165, 170, 170],
                    [55, -55, 205, 155, 215],
                    [120, 80, 120, 105, 150],
                    [-50, 90, 115, 90, 145],
                  ];
                  for (const [dx, dz, width, depth, height] of w)
                    Ot(n + i + dx, s + r + dz, width + 8, depth + 8, 0, "building", -Infinity, p + 26 + height);
                  for (const [e, n, s, c, l] of w) {
                    const h = new t.Mesh(new t.BoxGeometry(s, l, c), o[1]);
                    h.position.set(i + e, p + 16 + l / 2, r + n),
                      (h.castShadow = !0),
                      (h.receiveShadow = !0),
                      a.add(h);
                    const d = new t.Mesh(
                      new t.BoxGeometry(s + 8, 10, c + 8),
                      o[2],
                    );
                    d.position.set(i + e, p + 21 + l, r + n), a.add(d);
                  }
                  for (let e = -3; e <= 3; e++) {
                    const o = new t.Mesh(
                      new t.CylinderGeometry(9, 11, 105, 8),
                      ge(14272680),
                    );
                    o.position.set(i + 42 * e, p + 68, -844.4),
                      (o.castShadow = !0),
                      a.add(o);
                  }
                  a.name = "DavidPalaceProceduralLOD";
                  mt.davidPalaceProcedural = a;
                  e.add(a);
                  Ot(n + i, s + r, 575, 365, 0, "palace", -Infinity, p + 30);
                  Ot(n + i, s + r, c, l, 0, "palace", -Infinity, p + 15);
                  for (let col = -3; col <= 3; col++)
                    Ot(n + i + 42 * col, s - 844.4, 22, 22, 0, "building", -Infinity, p + 120.5);
                })(r, c, o, n),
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
                      e.setY(t, underTempleCourt ? d - 3 : te(terrainX, terrainZ));
                    }
                    e.needsUpdate = true;
                    mt.terrain.geometry.computeVertexNormals();
                    mt.terrain.geometry.computeBoundingSphere();
                  }
                  const templeMarble = new t.MeshToonMaterial({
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
                  // The court is intentionally open. Do not rebuild the obsolete
                  // procedural perimeter, gate lintel, piers or entry lip around the
                  // purchased columned court: from outside those meshes read as a
                  // solid closed wall and no longer match the visible architecture.
                  const y = -210,
                    x = new t.Mesh(new t.BoxGeometry(420, 430, 320), o[2]);
                  x.position.set(-315, d + 239, 0),
                    (x.castShadow = !0),
                    (x.receiveShadow = !0),
                    r.add(x);
                  const g = new t.Mesh(new t.BoxGeometry(295, 165, 270), o[1]);
                  g.position.set(-375, d + 520, 0),
                    (g.castShadow = !0),
                    (g.visible = !1),
                    r.add(g);
                  const v = new t.Mesh(new t.BoxGeometry(124, 490, 410), o[0]);
                  v.position.set(-35, d + 265, 0),
                    (v.castShadow = !0),
                    r.add(v);
                  const z = ge(12819259),
                    D = ge(7033909);
                  for (const e of [-112, 112]) {
                    const o = new t.Mesh(
                      new t.CylinderGeometry(23, 29, 372, 12),
                      z,
                    );
                    o.position.set(35, d + 212, e),
                      (o.castShadow = !0),
                      r.add(o);
                    const n = new t.Mesh(
                      new t.CylinderGeometry(36, 29, 36, 12),
                      z,
                    );
                    n.position.set(35, d + 415, e), r.add(n);
                  }
                  const S = new t.Mesh(new t.BoxGeometry(8, 245, 120), D);
                  S.position.set(28, d + 212, 0),
                    r.add(S),
                    // Collision proxy for the purchased sanctuary's closed rear body.
                    // The former 350 x 330 box covered the entrance landing and caused
                    // an invisible block in the middle of the doors.  Keep the entire
                    // eastern stair and landing open; only the masonry behind them blocks.
                    Ot(
                      n + a - 125,
                      s + i - 30,
                      190,
                      310,
                      0,
                      "temple",
                      d + 4,
                      d + 620,
                    );
                  const b = 255,
                    altarLocalZ = -265,
                    G = 184,
                    P = ge(9332808),
                    T = d + 2 + 105,
                    L = new t.Mesh(new t.BoxGeometry(170, 105, G), P);
                  L.position.set(b, d + 2 + 52.5, altarLocalZ),
                    (L.castShadow = !0),
                    (L.receiveShadow = !0),
                    r.add(L);
                  const C = new t.BufferGeometry(),
                    k = d + 3,
                    B = T - 2;
                  C.setAttribute(
                    "position",
                    new t.Float32BufferAttribute(
                      [
                        125,
                        k,
                        250,
                        285,
                        k,
                        250,
                        125,
                        B,
                        90,
                        285,
                        B,
                        90,
                        125,
                        k,
                        90,
                        285,
                        k,
                        90,
                      ],
                      3,
                    ),
                  ),
                    C.setIndex([
                      0, 1, 2, 1, 3, 2, 0, 2, 4, 1, 5, 3, 2, 3, 4, 3, 5, 4,
                    ]),
                    C.computeVertexNormals();
                  const I = new t.Mesh(C, P);
                  (I.castShadow = !0), (I.receiveShadow = !0), r.add(I);
                  // Keep the original lightweight altar until the cleaned GLB is ready,
                  // then replace only its visible body and ramp. Fire and smoke below
                  // remain separate effects and therefore survive the replacement.
                  // The purchased full-scene temple includes its own altar and
                  // approach. Keep these lightweight meshes only as a fallback
                  // if the new GLB cannot be loaded.
                  // Replace every hidden procedural visual with the purchased model
                  // before creating live effects. Fire, smoke and the laver are added
                  // afterwards so loading the temple can never hide them again.
                  const templeFallbackChildren = [...r.children].filter(
                    (child) => !child.isLight,
                  );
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
                  // addPurchasedFirstTemple removes the old visual construction, so
                  // its old collision proxies must not survive invisibly. Rebuild the
                  // collision set from the two actual solid bodies only.
                  for (let colliderIndex = z.length - 1; colliderIndex >= 0; colliderIndex--)
                    if (z[colliderIndex].type === "temple") z.splice(colliderIndex, 1);
                  collisionRevision++;
                  // Sanctuary masonry stops before the measured landing and stair.
                  Ot(n + a - 125, s + i - 95, 190, 220, 0, "temple", d + 58, d + 620);
                  // Altar: three thin faces stay exactly on the measured 60 x 80 body.
                  // The entire stair side remains open, with no enlarged flank boxes.
                  Ot(dt.altarX - dt.altarHalfX + 3, dt.altarZ, 6, dt.altarHalfZ * 2, 0, "temple", d + 2, dt.altarTopY);
                  Ot(dt.altarX + dt.altarHalfX - 3, dt.altarZ, 6, dt.altarHalfZ * 2, 0, "temple", d + 2, dt.altarTopY);
                  Ot(dt.altarX, dt.altarZ - dt.altarHalfZ + 3, dt.altarHalfX * 2, 6, 0, "temple", d + 2, dt.altarTopY);
                  mt.altarFire = new t.Vector3(dt.altarX,dt.altarTopY+1,dt.altarZ);
                  // One shadow-free light keeps the Temple readable at night.
                  // It is enabled only while David is near the Temple Mount.
                  const templeNightLight = new t.PointLight(
                    16765872,
                    0,
                    980,
                    1.45,
                  );
                  templeNightLight.position.set(-170, d + 255, 0);
                  templeNightLight.castShadow = false;
                  r.add(templeNightLight);
                  mt.templeNightLight = templeNightLight;
                  // Do not recreate the later procedural bronze basin. The purchased
                  // model contains the original authored laver restored in the GLB.
                  e.add(r);
                })(r, c, o, n);
              const m = ge(13086339),
                f = [
                  [[s - 135, 120], [330, -320], 84],
                  [[330, -320], [260, -1030], 92],
                ];
              for (const [t, e, s] of f) me(r, t, e, s, o, n, m);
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
                ge(10125923);
                for (let t = 0; t < 7; t++) {
                  const e = 2480 + 105 * t,
                    o = [];
                  for (let n = -1900; n <= 1700; n += 180)
                    o.push([e + 30 * Math.sin(0.002 * (n + 80 * t)), n]);
                  we(o, 10125923, 12, 0.72);
                }
                // Only the Mount of Olives receives olive trees. The imported
                // model is instanced in several spatial batches so the grove is
                // dense without multiplying geometry, materials, or draw calls.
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
            const e = ee(4401),
              o = [8416601, 9599068, 10849128, 7234390];
            for (let n = 0; n < 300; n++) {
              const s = (e() - 0.5) * X * 0.9,
                a = (e() - 0.5) * X * 0.9;
              if (Yt(s, a, 80)) continue;
              const r = 4 + 16 * e(),
                c = new t.Mesh(new t.DodecahedronGeometry(r, 0), ge(o[n % 4]));
              c.scale.set(0.8 + 0.9 * e(), 0.45 + 0.55 * e(), 0.7 + 1.1 * e()),
                c.position.set(s, te(s, a) + 0.35 * r, a),
                c.rotation.set(e(), e() * Math.PI, e()),
                // Decorative wilderness rocks do not need hundreds of
                // individual sun-shadow submissions.
                (c.castShadow = !1),
                mt.wilderness.add(c);
                // Decorative wilderness rocks no longer create invisible movement blockers.
                // Buildings, walls and trees retain collision, but open ground stays traversable.
              }
            batchJerusalemStaticGeometry(mt.wilderness,true);
            oe(1550, 900, 1.05),
              oe(1900, 250, 0.9),
              oe(-1750, 850, 0.8),
              (function () {
                const { x: e, z: o, r: n } = ft,
                  s = new t.Group(),
                  a = [ge(9403233), ge(11574136), ge(7299150)],
                  r = [];
                for (let t = -2; t <= 2; t++)
                  for (let n = -2; n <= 2; n++)
                    r.push(te(e + 55 * t, o + 55 * n));
                const c = Math.min(...r),
                  l = Math.max(...r) + 3,
                  h = l - c + 38,
                  d = new t.Mesh(new t.CylinderGeometry(128, 150, h, 20), a[2]);
                d.position.set(0, -h / 2 + 8, 0),
                  (d.castShadow = !0),
                  (d.receiveShadow = !0),
                  s.add(d);
                for (let e = 0; e < 18; e++) {
                  const o = (e / 18) * Math.PI * 2,
                    n = 88 + (e % 3) * 5;
                  if (Math.cos(o) < -0.35) continue;
                  const i = new t.Mesh(
                    new t.BoxGeometry(30, 34 + (e % 2) * 8, 44),
                    a[e % 3],
                  );
                  i.position.set(Math.sin(o) * n, 18, Math.cos(o) * n),
                    (i.rotation.y = o),
                    (i.castShadow = !0),
                    s.add(i);
                }
                const p = new t.Mesh(
                  new t.CylinderGeometry(64, 72, 20, 20),
                  a[0],
                );
                (p.position.y = 4), s.add(p);
                const u = new t.Mesh(
                  new t.CircleGeometry(56, 24),
                  new t.MeshToonMaterial({
                    color: 5212048,
                    transparent: !0,
                    opacity: 0.92,
                  }),
                );
                (u.rotation.x = -Math.PI / 2),
                  (u.position.y = 15),
                  s.add(u),
                  s.position.set(e, l, o),
                  i.add(s),
                  (mt.gihon = s),
                  q.push({ x: e, z: o, r: n });
                const m = new t.Group();
                me(m, [840, 110], [915, 165], 52, 0, 0, ge(11836019)),
                  me(m, [915, 165], [990, 230], 48, 0, 0, ge(11836019)),
                  me(m, [990, 230], [1065, 300], 44, 0, 0, ge(11836019)),
                  i.add(m);
              })(),
              (function () {
                // The pool belongs outside the south-east wall on the Kidron
                // shoulder, rather than projecting through the southern gate.
                const poolX = 1035,
                  e = 2380,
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
                for (let e = 0; e < 7; e++) {
                  const s = 9 * -e,
                    a = 340 - e * c * 2,
                    i = 260 - e * c * 2,
                    r = new t.Mesh(new t.BoxGeometry(a, 9, c), n);
                  r.position.set(0, s, i / 2 - 9), o.add(r);
                  const l = r.clone();
                  (l.position.z = -i / 2 + 9), o.add(l);
                  const h = Math.max(20, i - 36),
                    d = new t.Mesh(new t.BoxGeometry(c, 9, h), n);
                  d.position.set(a / 2 - 9, s, 0), o.add(d);
                  const p = d.clone();
                  (p.position.x = -a / 2 + 9), o.add(p);
                }
                o.position.set(poolX, r + 28.35, e),
                  i.add(o),
                  (mt.siloam = o),
                  q.push({ x: poolX, z: e, r: 205, name: "쉴로악흐" });
              })();
          })(),
          (function () {
            const e = new t.Mesh(
              new t.RingGeometry(130, 150, 48),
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
                  const localX = 155 * Math.sin(s);
                  const localZ = 120 * Math.cos(s);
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
                const p = new t.Mesh(
                  new t.CylinderGeometry(4.5, 6.2, 92, 8),
                  ge(5912867),
                );
                (p.position.y = 46), (p.castShadow = !0), d.add(p);
                const u = new t.Mesh(
                  new t.CylinderGeometry(13, 8, 10, 10),
                  ge(3878178),
                );
                (u.position.y = 94), d.add(u);
                const m = new t.Mesh(
                  new t.ConeGeometry(10, 30, 9),
                  new t.MeshBasicMaterial({
                    color: 16742946,
                    transparent: !0,
                    opacity: 0,
                    depthWrite: !1,
                  }),
                );
                (m.position.y = 115), d.add(m);
                const f = new t.PointLight(16753212, 0, 520, 1.2);
                (f.position.y = 110),
                  (f.castShadow = !1),
                  d.add(f),
                  (d.userData = {
                    flame: m,
                    glow: f,
                    phase: Math.random() * Math.PI * 2,
                    campTorch: !0,
                  }),
                  e.add(d),
                  mt.cityTorches.push(d);
                const w = new t.Mesh(
                  new t.ConeGeometry(8, 22, 7),
                  ge(13859388),
                );
                w.position.set(160, 11, -35), e.add(w);
                loadCampProp(e, {
                  name: "CampHayTrough",
                  url: "./assets/models/camp_hay_trough_game.glb",
                  position: [-236, 78],
                  size: 122,
                  yaw: Math.PI / 2,
                });
                loadCampProp(e, {
                  name: "CampWaterTrough",
                  // Desktop GLB is truncated (10,944,512 of 16,132,264 bytes).
                  // Use the complete same-design asset on both profiles.
                  url: "./assets/models/mobile/camp_water_trough_game.glb",
                  position: [-204, -76],
                  size: 127,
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

            // The first-person limbs repeat David's established tunic, skin
            // and hand palette instead of the old anonymous rectangular arm.
            const tunicMaterial = ge(0xc8a06c);
            const skinMaterial = ge(0xc9895a);
            const handMaterial = ge(0xe3a06a);
            const rightShoulder = new t.Group();
            rightShoulder.name = "DavidFirstPersonRightShoulder";
            // Corner-entry first-person framing: only the hand and a clipped
            // strip of wrist rise from the lower-right edge.  The hidden
            // shoulder remains outside the camera frustum.
            rightShoulder.position.set(65, -34, -50);
            rightShoulder.rotation.set(-0.05, -0.06, -0.1);
            const upperArm = new t.Mesh(
              new t.CylinderGeometry(5.4, 4.8, 6, 7),
              tunicMaterial,
            );
            upperArm.position.y = -3;
            upperArm.visible = false;
            const elbow = new t.Group();
            elbow.position.y = 0;
            elbow.rotation.z = -0.04;
            const forearm = new t.Mesh(
              new t.CylinderGeometry(4.3, 3.7, 12, 7),
              skinMaterial,
            );
            forearm.position.set(-3, 2, 0);
            forearm.rotation.z = 0.45;
            const hand = new t.Mesh(
              new t.DodecahedronGeometry(5.1, 1),
              handMaterial,
            );
            hand.name = "DavidFirstPersonRightHand";
            hand.position.set(-7, 8, 0);
            hand.scale.set(0.78, 1.05, 0.72);
            const grip = new t.Group();
            grip.name = "SlingGripPivot";
            grip.position.set(-11, 8, -0.5);
            elbow.add(forearm, hand, grip);
            rightShoulder.add(upperArm, elbow);
            e.add(rightShoulder);

            const slingSpin = new t.Group();
            slingSpin.name = "HistoricalRotatingSlingSpinPivot";
            grip.add(slingSpin);
            // The source asset is authored vertically (grip at Y=0, pouch at
            // negative Y).  Its resting direction now hangs down-left under
            // gravity and also points slightly forward into the scene rather
            // than lying perfectly horizontal across the screen.
            const slingDisplay = new t.Group();
            slingDisplay.name = "HistoricalRotatingSlingDownLeftForwardDisplay";
            const slingReadyDirection = new t.Vector3(-0.92, -0.4, -0.32).normalize();
            slingDisplay.quaternion.setFromUnitVectors(
              new t.Vector3(0, -1, 0),
              slingReadyDirection,
            );
            slingSpin.add(slingDisplay);
            const stone = new t.Mesh(
              new t.DodecahedronGeometry(3.9, 1),
              ge(0x6b6254),
            );
            stone.name = "LoadedSlingStone";
            stone.position.set(0, -41, 0);
            stone.scale.set(1.18, 0.82, 0.92);
            stone.castShadow = true;
            slingDisplay.add(stone);

            // Keep a lightweight sling visible while the supplied GLB is
            // decoded; it is replaced, not duplicated, when loading finishes.
            const fallbackSling = new t.Group();
            const cordMaterial = new t.LineBasicMaterial({ color: 0xc9ad78 });
            const fallbackCord = new t.Line(
              new t.BufferGeometry().setFromPoints([
                new t.Vector3(-2.2, 0, 0),
                new t.Vector3(-4.2, -36, 0),
                new t.Vector3(0, -42, 0),
                new t.Vector3(4.2, -36, 0),
                new t.Vector3(2.2, 0, 0),
              ]),
              cordMaterial,
            );
            fallbackSling.add(fallbackCord);
            slingDisplay.add(fallbackSling);

            new GLTFLoader().load(
              modelAssetPath("./assets/models/david_rotating_sling.glb"),
              (gltf) => {
                const slingModel = gltf.scene;
                slingModel.name = "DavidHistoricalRotatingSlingModel";
                slingModel.traverse((object) => {
                  if (!object.isMesh) return;
                  object.castShadow = true;
                  object.frustumCulled = false;
                  const materials = Array.isArray(object.material)
                    ? object.material
                    : [object.material];
                  for (const material of materials) {
                    if (!material) continue;
                    material.roughness = Math.max(0.7, material.roughness ?? 0.7);
                    material.metalness = 0;
                    material.side = t.DoubleSide;
                    if (material.map) {
                      material.map.colorSpace = t.SRGBColorSpace;
                      material.map.anisotropy = 2;
                    }
                  }
                });
                slingModel.updateMatrixWorld(true);
                let box = new t.Box3().setFromObject(slingModel);
                const size = box.getSize(new t.Vector3());
                const scale = 42 / Math.max(size.y, size.x, size.z, 0.001);
                slingModel.scale.setScalar(scale);
                slingModel.updateMatrixWorld(true);
                box = new t.Box3().setFromObject(slingModel);
                const center = box.getCenter(new t.Vector3());
                // Highest end is the hand grip; the low central recess is the
                // pouch. This removes the source model's arbitrary origin.
                slingModel.position.set(-center.x, -box.max.y, -center.z);
                slingModel.updateMatrixWorld(true);
                const fittedBox = new t.Box3().setFromObject(slingModel);
                const pouchCenter = fittedBox.getCenter(new t.Vector3());
                stone.position.set(
                  pouchCenter.x,
                  fittedBox.min.y + Math.min(4.2, fittedBox.getSize(new t.Vector3()).y * 0.07),
                  pouchCenter.z + 1.2,
                );
                slingDisplay.add(slingModel);
                fallbackSling.visible = false;
              },
              undefined,
              (error) => console.warn("돌팔매 모델 로딩 실패; 대체 모델 유지:", error),
            );

            e.userData.sling = slingSpin;
            e.userData.slingDisplay = slingDisplay;
            // This near-camera-facing axis is also perpendicular to the new
            // down-left/forward resting vector.  That preserves a large,
            // readable orbit instead of shrinking the sling into a cone.
            e.userData.slingSpinAxis = new t.Vector3(-0.3, -0.06, 1).normalize();
            e.userData.slingStone = stone;
            e.userData.rightShoulder = rightShoulder;
            e.userData.rightElbow = elbow;
              e.position.set(0, 0, -10),
              (e.visible = !1),
              r.add(e),
              (mt.aimRig = e);
          })(),
          i.add(r),
          addEventListener("resize", Le),
          c.setAnimationLoop(Qe);
      })();

  // All heavy synchronous world work stays behind the loading screen. This is
  // the stage that used to run after the overlay disappeared on mobile.
  setLoadingStage(90, "finalizing");
  Te();
  try {
    createSouthernJerusalemUpgrade();
  } catch (error) {
    console.error("예루샬라임 주택·골목 생성 실패:", error);
  }
  buildGateApproaches();
  if (southernJerusalemUpgrade.proceduralGroup)
    mt.updateAtmosphere = installAtmosphere(i,mt,southernJerusalemUpgrade,
      IS_MOBILE_DEVICE,te,samplePlayerSurface,pt);
  if (e) no();
  // Build once behind the loading overlay instead of hitching at the gate.
  getCitizenGrid();
  setLoadingStage(94, "graphics");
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
  requestLandscapeMode();
  if (!n) c.domElement.requestPointerLock?.();
  eo(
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
  Wt = "2.5.0",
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
  collisionRevision++;
}
const COLLISION_CELL_SIZE = 320;
let collisionRevision = 0,
  indexedCollisionRevision = -1,
  collisionQueryStamp = 0;
const collisionGrid = new Map(),
  globalCollisionObjects = [];
function collisionCellKey(x, z) {
  return `${x},${z}`;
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
    if (collider.type==="building" || collider.type==="wall") {
      halfX+=25;
      halfZ+=25;
    }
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
const playerPlatforms = new Set(["building", "wall", "government", "palace", "lintel", "stairs", "rampart"]);
function outsideColliderHeight(collider, y, padding) {
  // Missing Y is a ground-navigation query. Preserve temple stair tolerance.
  const tolerance = playerPlatforms.has(collider.type) ? 0.001 : 5;
  return y - padding >= collider.yMax - tolerance || y + padding <= collider.yMin;
}
function colliderBlocksPoint(collider, point, clearance, verticalPadding = 0) {
  return !outsideColliderHeight(collider, point.y, verticalPadding) &&
    colliderBlocksHorizontal(collider, point.x, point.z,
      (collider.type === "stairs" || collider.type === "rampart") && verticalPadding === pt ? 0 : clearance);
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
function jt(t, e = 18) {
  if (Math.abs(t.x) > 4050 || Math.abs(t.z) > 4050) return !0;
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
    const o = mt.goalSite.localToWorld(
      mt.goalSite.userData.campTreeLocal.clone(),
    );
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
    if ((collider.type === "stairs" || collider.type === "rampart") && !colliderBlocksHorizontal(collider,point.x,point.z,0)) continue;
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
    const tree = mt.goalSite.localToWorld(
        mt.goalSite.userData.campTreeLocal.clone(),
      ),
      overlap =
        mt.goalSite.userData.campTreeRadius +
        clearance -
        Math.hypot(point.x - tree.x, point.z - tree.z);
    if (overlap > 0) score += overlap;
  }
  return score;
}
function canPlayerMoveTo(current, candidate, clearance = 17) {
  // During a night watch the flock and camp stay fixed, never David.  Camp
  // props are intentionally non-blocking for the player inside the watch area
  // so entering between several overlapping props cannot freeze every exit.
  if (
    nightWatch.active && !aboveCityWall(current) && !insideCityPerimeter(candidate.x, candidate.z) &&
    Math.hypot(candidate.x - nightWatch.camp.x, candidate.z - nightWatch.camp.z) <
      520
  )
    return !0;
  if (!jt(candidate, clearance)) return !0;
  const currentOverlap = collisionPenetrationScore(current, clearance);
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
  const feet = currentPlayerY - pt;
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
    if ((collider.type === "wall" || collider.type === "building") &&
        collider.yMax > terrain && colliderBlocksHorizontal(collider,worldX,worldZ,17)) {
      edges++;
      if (feet+0.001 >= collider.yMax) ledge = Math.max(ledge,collider.yMax);
    }
    if (playerPlatforms.has(collider.type) && collider.yMax > surface &&
        feet + 0.001 >= collider.yMax &&
        colliderBlocksHorizontal(collider, worldX, worldZ, 0))
      surface = collider.yMax;
  }
  return edges>1 ? Math.max(surface,ledge) : surface;
}
function updatePlayerHeight(player, delta, jump) {
  const data = player.userData, position = player.position;
  const floor = samplePlayerSurface(position.x, position.z, position.y) + pt;
  // Remember the last clear departure, not an airborne frame. A deeper pocket
  // may fit the player yet have no way out within the normal jump arc.
  if (data.grounded && (jump || position.y > floor+10) && data.clearFooting)
    data.departure = data.clearFooting.clone();
  if (data.grounded && !jump && position.y > floor + 10) {
    data.grounded = false;
    data.verticalVelocity = 0;
  }
  if (data.grounded && jump) {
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
        if(c.type!=="stairs" || c.yMin<position.y+pt-0.001 ||
           c.yMin>position.y+pt+data.verticalVelocity*delta+1 ||
           !colliderBlocksHorizontal(c,position.x,position.z,0)) continue;
        data.verticalVelocity=0;
        return;
      }
    }
    position.y += (data.verticalVelocity + 455 * 0.5 * Math.max(0, delta - 1/60)) * delta;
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
                y:position.y+60},17)) {clear=false; break;}
      }
      if (clear) exits++;
    }
    // A narrow corridor may have a valid exit in just one direction.
    // Also recover if gravity put the body inside opposing solid faces.
    if ((!exits || jt(position,17)) && !jt(data.departure,17))
      position.copy(data.departure);
  }
  data.departure = null;
  if ((!data.clearFooting || !data.clearFooting.equals(position)) && !jt(position,17))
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
  const canStep = player.userData.grounded;
  if (canStep && !player.userData.clearFooting && !jt(player.position,17))
    player.userData.clearFooting=player.position.clone();
  const height = canStep ? 10 : 0;
  for (let step = 0; step < steps; step++) {
    const p = player.position;
    const xProbe = player.position.clone();
    xProbe.y += height;
    xProbe.x += stepX;
    if (canPlayerMoveTo(player.position, xProbe, 17))
      player.position.x = xProbe.x;
    const zProbe = player.position.clone();
    zProbe.y += height;
    zProbe.z += stepZ;
    if (canPlayerMoveTo(player.position, zProbe, 17))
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
  if (!insideCityPerimeter(pivot.x,pivot.z) && !aboveCityWall(pivot)) return;
  if (indexedCollisionRevision!==collisionRevision) rebuildCollisionIndex();
  const count=Math.ceil(pivot.distanceTo(end)/12);
  const point=new t.Vector3();
  for(let j=1;j<=count;j++) {
    point.lerpVectors(pivot,end,j/count);
    const cell=collisionCellKey(Math.floor(point.x/COLLISION_CELL_SIZE),Math.floor(point.z/COLLISION_CELL_SIZE));
    const bucket=collisionGrid.get(cell);
    if (bucket?.some(c=>playerPlatforms.has(c.type) && colliderBlocksPoint(c,point,4,4))) {
      end.lerp(pivot,1-(j-1)/count);
      break;
    }
  }
}
function northBypassWidth(x, z) {
  if (x <= 0 || z >= -1400) return 0;
  return 240 * t.MathUtils.smoothstep(x, 0, 320) * Math.exp(-(((z + 2650) / 300) ** 2));
}
function Ht(t, e, o, n = 0) {
  let s = (t.wallRX || t.wallR) + n;
  const a = (t.wallRZ || t.wallR) + n,
    localX = e - t.x - northBypassWidth(e - t.x, o - t.z),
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
const Xt = [
  [[0, 1700], [0, -1320], 108],
  [[-420, 1180], [420, 1180], 72],
  [[-500, 680], [500, 680], 76],
  [[-520, 180], [520, 180], 78],
  [[-460, -340], [460, -340], 84],
  [[0, 1260], [310, 850], 74],
  [[310, 850], [430, 360], 76],
  [[430, 360], [350, -260], 82],
  [[350, -260], [350, -760], 92],
  // Broad eastern approach to the Temple Mount: the road leaves the eastern
  // city lane, bends north, then turns gently west into the eastern gate.
  [[350, -760], [430, -780], 110],
  [[430, -780], [560, -1050], 126],
  [[560, -1050], [690, -1320], 132],
  [[690, -1320], [790, -1560], 138],
  [[790, -1560], [800, -1780], 142],
  [[800, -1780], [760, -1930], 146],
  [[760, -1930], [720, -2050], 150],
  [[0, 980], [-350, 620], 68],
  [[-350, 620], [-390, -260], 70],
  // Narrow southern-quarter alleys. These exact center lines are also drawn
  // by the minimap, so the map and the playable lanes cannot drift apart.
  [[-420, 1180], [-610, 1510], 52],
  [[-610, 1510], [-480, 1840], 48],
  [[420, 1180], [600, 1490], 54],
  [[600, 1490], [470, 1830], 48],
  [[-480, 1840], [-250, 2130], 50],
  [[470, 1830], [250, 2130], 50],
  [[-250, 2130], [250, 2130], 52],
  [[-390, 620], [-610, 900], 48],
  [[430, 360], [610, 900], 50],
  [[-610, 900], [-300, 1080], 44],
  [[-300, 1080], [0, 1260], 44],
  [[610, 900], [300, 1080], 44],
  [[300, 1080], [0, 1260], 44],
  [[-610, 1510], [-250, 1580], 42],
  [[-250, 1580], [120, 1510], 42],
  [[120, 1510], [600, 1490], 42],
  [[-480, 1840], [-100, 1900], 40],
  [[-100, 1900], [250, 2130], 40],
  // Fine-grained lanes between the southern housing blocks.  The same
  // segments drive placement clearance, navigation, torches and the minimap.
  [[-700, 560], [-700, 2050], 28],
  [[-520, 500], [-520, 2160], 28],
  [[-335, 470], [-335, 2200], 26],
  [[-165, 440], [-165, 2240], 26],
  [[165, 440], [165, 2240], 26],
  [[335, 470], [335, 2200], 26],
  [[520, 500], [520, 2160], 28],
  [[700, 560], [700, 2050], 28],
  [[-760, 760], [760, 760], 28],
  [[-780, 1030], [780, 1030], 26],
  [[-800, 1320], [800, 1320], 28],
  [[-790, 1600], [790, 1600], 26],
  [[-720, 1880], [720, 1880], 28],
];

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
function isSheepBlockedAt(point, clearance = 24) {
  if (!point || !Number.isFinite(point.x) || !Number.isFinite(point.z)) return !0;
  if (jt(point, clearance)) return !0;
  // Sheep never enter Jerusalem. This also prevents a sheep from being
  // squeezed into a wall segment while trying to follow a player through a gate.
  if (Yt(point.x, point.z, 72 + clearance)) return !0;
  if (
    mt.sheepShop &&
    Math.hypot(
      point.x - mt.sheepShop.position.x,
      point.z - mt.sheepShop.position.z,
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
function _t(e, o) {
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
        Math.abs(e) > 3980 ||
        Math.abs(o) > 3980 ||
        he(e, o) > 0.68 ||
        jt(new t.Vector3(e, te(e, o) + 4, o), 28)
      )
    )
      return { x: e, z: o };
  return { x: qt.x, z: qt.z };
}
function Jt(t, e, savedFloor) {
  const player = mt.player;
  player.userData.departure = player.userData.clearFooting = null;
  player.userData.grounded = true;
  player.userData.verticalVelocity = 0;
  if (Number.isFinite(savedFloor) && Math.abs(t) <= 3720 && Math.abs(e) <= 3720) {
    const floor = samplePlayerSurface(t, e, savedFloor + pt);
    const point = { x: t, y: floor + pt, z: e };
    if (Math.abs(savedFloor-floor)<0.001) {
      // A v2.4.0 wall save can now be inside a new watchtower tread.
      // Lift only a verified old crown, never a save underneath a gate.
      if (jt(point,17) && z.some(c=>(c.type==="wall" || c.type==="lintel") &&
          Math.abs(c.yMax-savedFloor)<0.001 && colliderBlocksHorizontal(c,t,e,0))) {
        for(const c of z) {
          if(c.type==="rampart" && c.yMax>point.y-pt && colliderBlocksHorizontal(c,t,e,0))
            point.y=c.yMax+pt;
        }
      }
      if(!jt(point,17)) {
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
  D = t;
  const o = e("#worldRegionLabel");
  // Keep region state for ambience and missions without showing a feature
  // banner every time the player crosses a regional boundary.
  o?.classList.remove("show");
}
function $t(e, o) {
  // v1.0 playable geography: City of David ridge, Temple Mount,
  // Kidron Valley and the Mount of Olives. Western terrain remains open pasture.
  let n = 58;

  // Broad natural undulation.
  n += 11 * Math.sin(0.0036 * e) + 8 * Math.cos(0.0041 * o);
  n += 5 * Math.sin(0.0052 * (e + o));

  // Narrow north-south ridge of ancient Jerusalem / City of David.
  const ridgeWidth = 520 + 80 * t.MathUtils.clamp((900 - o) / 2400, 0, 1);
  const ridge = Math.exp(-(e * e) / (ridgeWidth * ridgeWidth));
  const northRise = 105 + 150 * t.MathUtils.clamp((1250 - o) / 2700, 0, 1);
  n += ridge * northRise;

  // Southern City of David spur, descending toward Siloam.
  n += 62 * Math.exp(-((e + 20) ** 2) / 170000 - ((o - 720) ** 2) / 720000);
  n -= 70 * Math.exp(-((e + 10) ** 2) / 240000 - ((o - 1720) ** 2) / 220000);
  // Inside Jerusalem the southern ridge now descends continuously away from
  // the Temple Mount. This removes the old raised southern lip.
  const cityRidgeMask = Math.exp(-(e * e) / 760000);
  n -= cityRidgeMask * 126 * t.MathUtils.smoothstep(o, 260, 2850);

  // Temple Mount: a broad continuation of the northern ridge. The mountain rises
  // gradually from the city on the south and west, while its eastern shoulder stops
  // before the Kidron Valley instead of spilling down into it.
  const templeBase = Math.exp(-((e - 40) ** 2) / 3600000 - ((o + 1780) ** 2) / 4700000);
  const templeShoulder = Math.exp(-((e - 10) ** 2) / 2600000 - ((o + 1500) ** 2) / 3400000);
  const templeSummit = Math.exp(-((e - 70) ** 2) / 1750000 - ((o + 2050) ** 2) / 1550000);
  // Keep the Temple Mount lower than the previous versions. It is a broad,
  // gently raised continuation of the city ridge, not a separate earthen tower.
  n += 22 * templeBase + 14 * templeShoulder + 16 * templeSummit;
  n += 16 * Math.exp(-((e - 430) ** 2) / 1700000 - ((o + 1050) ** 2) / 2200000);
  n += 18 * Math.exp(-((e - 650) ** 2) / 1300000 - ((o + 1450) ** 2) / 2100000);
  n += 20 * Math.exp(-((e - 760) ** 2) / 1100000 - ((o + 1800) ** 2) / 1700000);
  n += 16 * Math.exp(-((e + 380) ** 2) / 2200000 - ((o + 1700) ** 2) / 3200000);
  // A wide low summit replaces the former steep mound. The blend is smooth,
  // so the eastern road reaches the court without a sudden climb or drop.
  const lowSummitInfluence = Math.exp(-((e - 70) ** 2) / 2100000 - ((o + 2050) ** 2) / 2200000);
  n = t.MathUtils.lerp(n, 172, 0.82 * lowSummitInfluence);

  // Kidron Valley: a deep, traversable north-south valley east of the city.
  const kidronX = 1080 + 70 * Math.sin(0.0014 * (o + 300));
  n -= 245 * Math.exp(-((e - kidronX) ** 2) / 105000);
  n -= 55 * Math.exp(-((e - kidronX - 150) ** 2) / 250000);

  // Mount of Olives rises east of Kidron, with broad climbable slopes.
  n += 245 * Math.exp(-((e - 2200) ** 2) / 820000) *
       Math.exp(-((o + 100) ** 2) / 5000000);

  // Tyropoeon / western saddle. West remains open grazing terrain.
  n -= 55 * Math.exp(-((e + 720) ** 2) / 170000);
  n += 45 * Math.exp(-((e + 1750) ** 2) / 1800000) *
       Math.exp(-((o - 200) ** 2) / 5000000);

  // Siloam basin and Gihon spring vicinity.
  n -= 42 * Math.exp(-((e - 900) ** 2 + (o - 1050) ** 2) / 150000);
  n -= 52 * Math.exp(-((e - 1035) ** 2 + (o - 2380) ** 2) / 170000);

  // Keep distant map edges below the core elevations without creating cliffs.
  const edge = Math.max(Math.abs(e), Math.abs(o));
  if (edge > 3100) n -= 90 * t.MathUtils.smoothstep(edge, 3100, 5200);

  return n;
}
function initializeCourt(n, s) {
  const a = 70,
    i = -2050;
  const c = 650,
    l = 520,
    h = [];
  for (const t of [-500, -250, 0, 250, 500])
    for (const e of [-460, -230, 0, 230, 460])
      h.push($t(n + a + t, s + i + e));
  // Keep the court only slightly above the natural summit. The previous
  // max+18 calculation forced a visible artificial pedestal.
  const summitAverage = h.reduce((sum, value) => sum + value, 0) / h.length,
    d = t.MathUtils.clamp(summitAverage + 2, 166, 178),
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
    courtSurfaceY: d + 4,
    // Bounds measured from first_temple_game.glb after applying
    // the exact runtime rotation and non-uniform scale.
    altarX: n + a + 270,
    altarZ: s + i - 275,
    altarHalfX: 30,
    altarHalfZ: 35,
    altarTopY: d + 41.65,
    altarRampXMin: n + a + 250,
    altarRampXMax: n + a + 290,
    altarRampZMin: s + i - 240,
    altarRampZMax: s + i - 180,
    altarRampSteps: 5,
    templeStageXMin: n + a - 345,
    templeStageXMax: n + a + 90,
    templeStageZMin: s + i - 205,
    templeStageZMax: s + i + 15,
    templeStageTopY: d + 58.43,
    templeStageRampXMin: n + a + 90,
    templeStageRampXMax: n + a + 155,
    templeStageRampZMin: s + i - 105,
    templeStageRampZMax: s + i + 5,
    templeStageSteps: 10,
  };
}
function te(e, o) {
  const n = $t(e, o),
    s = dt;
  if (!s) return n;
  const a = (function (e, o, n) {
    if (!n?.points?.length) return null;
    let s = null,
      a = 0;
    const i = [];
    for (let t = 0; t < n.points.length - 1; t++) {
      const e = n.points[t],
        o = n.points[t + 1],
        s = Math.hypot(o.x - e.x, o.z - e.z);
      i.push(s), (a += s);
    }
    let r = 0;
    for (let c = 0; c < n.points.length - 1; c++) {
      const l = n.points[c],
        h = n.points[c + 1],
        d = h.x - l.x,
        p = h.z - l.z,
        u = d * d + p * p || 1,
        m = t.MathUtils.clamp(((e - l.x) * d + (o - l.z) * p) / u, 0, 1),
        f = l.x + d * m,
        w = l.z + p * m,
        M = Math.hypot(e - f, o - w),
        y = (r + i[c] * m) / Math.max(a, 1);
      (!s || M < s.distance) &&
        (s = { distance: M, progress: y, px: f, pz: w }),
        (r += i[c]);
    }
    return s;
  })(e, o, s);
  // Smooth the north end of the access ramp into the bypass. Blend
  // against the original shoulder too, so neither edge creates a cliff.
  const bypass = o < -2200 && e > 430 && (e > s.courtXMax || o < s.courtZMin)
    ? t.MathUtils.smoothstep(e, 430, 700) * (1 - t.MathUtils.smoothstep(e, 875, 1200)) *
      t.MathUtils.smoothstep(-o, 2200, 2320) * (1 - t.MathUtils.smoothstep(-o, 2610, 2940))
    : 0;
  if (a && a.distance <= s.halfWidth) {
    const e = a.progress * a.progress * (3 - 2 * a.progress),
      o = t.MathUtils.lerp(s.startY, s.courtY, e),
      i = t.MathUtils.smoothstep(a.distance, 0.68 * s.halfWidth, s.halfWidth);
    return t.MathUtils.lerp(t.MathUtils.lerp(o, n, i), s.courtY, bypass);
  }
  // Blend the temple court into the surrounding summit instead of cutting a hard
  // rectangular cliff. The inner court stays level, while a broad shoulder transitions
  // smoothly back to the natural hill on all sides.
  const dx = Math.max(s.courtXMin - e, 0, e - s.courtXMax);
  const dz = Math.max(s.courtZMin - o, 0, o - s.courtZMax);
  const outsideDistance = Math.hypot(dx, dz);
  const inside =
    e >= s.courtXMin &&
    e <= s.courtXMax &&
    o >= s.courtZMin &&
    o <= s.courtZMax;
  if (inside) {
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
      const localZ = o - (s.altarRampZMax + 180);
      if (localZ > -185) return courtSurfaceY;
      if (localZ > -195) return s.courtY + 8.24;
      if (localZ > -205) return s.courtY + 12.98;
      if (localZ > -215) return s.courtY + 22.45;
      if (localZ > -225) return s.courtY + 31.93;
      if (localZ > -235) return s.courtY + 32.52;
      return s.altarTopY;
    }

    // The altar top itself is a stable walkable surface at one fixed height.
    if (
      Math.abs(e - s.altarX) <= s.altarHalfX &&
      Math.abs(o - s.altarZ) <= s.altarHalfZ
    )
      return s.altarTopY;

    // Every other point inside the Temple court uses the exact marble height.
    // No natural terrain height is allowed to leak through this area.
    return courtSurfaceY;
  }
  if (outsideDistance < 560) {
    // The lowered court merges into the natural ridge without producing a mound.
    const shoulderBlend = 1 - t.MathUtils.smoothstep(outsideDistance, 70, 560);
    const shoulder = t.MathUtils.lerp(n, s.courtY, 0.5 * shoulderBlend * shoulderBlend);
    return t.MathUtils.lerp(shoulder, s.courtY, bypass);
  }
  return t.MathUtils.lerp(n, s.courtY, bypass);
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
  rebuildDatePalmInstances();
  return mt.datePalmGrove;
}
function ne(t = 4300) {
  const o = e("#mission");
  o &&
    ((o.textContent =
      "밤" === Ze(ut.worldTime).name || nightWatch.active
        ? "이 야영지에 머물며 밤이 끝날 때까지 양 떼를 지키십시오."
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
      "밤" === Ze(ut.worldTime).name
        ? "밤 동안에는 이 야영지에 머물러 양 떼를 지키십시오."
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
      updateCampPropGrounding());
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
      model.updateMatrixWorld(true);

      // Correct the imported origin from measured geometry rather than using
      // an asset-specific magic Y offset. This guarantees the actual lowest
      // vertex rests on the holder's ground plane.
      const scaledBounds = new t.Box3().setFromObject(model);
      model.position.y -= scaledBounds.min.y;
      model.traverse((part) => {
        if (!part.isMesh) return;
        part.castShadow = false;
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
      updateCampPropGrounding();
    },
    undefined,
    (error) => console.error(`${config.name} 모델 로딩 실패:`, error),
  );
}

function updateCampPropGrounding() {
  const camp = mt.goalSite;
  const props = camp?.userData?.campProps;
  if (!camp || !props?.length) return;
  const up = new t.Vector3(0, 1, 0);
  const worldNormal = new t.Vector3();
  const localNormal = new t.Vector3();
  const inverseCampYaw = new t.Quaternion().setFromAxisAngle(
    up,
    -camp.rotation.y,
  );
  const cosYaw = Math.cos(camp.rotation.y);
  const sinYaw = Math.sin(camp.rotation.y);
  const worldPoint = (localX, localZ) => ({
    x: camp.position.x + localX * cosYaw + localZ * sinYaw,
    z: camp.position.z - localX * sinYaw + localZ * cosYaw,
  });

  props.forEach((holder) => {
    const localX = holder.userData.campLocalX;
    const localZ = holder.userData.campLocalZ;
    const center = worldPoint(localX, localZ);
    const plusX = worldPoint(localX + 10, localZ);
    const minusX = worldPoint(localX - 10, localZ);
    const plusZ = worldPoint(localX, localZ + 10);
    const minusZ = worldPoint(localX, localZ - 10);
    const centerY = te(center.x, center.z);
    const slopeX = (te(plusX.x, plusX.z) - te(minusX.x, minusX.z)) / 20;
    const slopeZ = (te(plusZ.x, plusZ.z) - te(minusZ.x, minusZ.z)) / 20;
    worldNormal.set(-slopeX, 1, -slopeZ).normalize();
    localNormal.copy(worldNormal).applyQuaternion(inverseCampYaw);
    holder.position.set(localX, centerY - camp.position.y, localZ);
    holder.quaternion.setFromUnitVectors(up, localNormal);
    holder.rotateY(holder.userData.campYaw);
  });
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
  if (Math.abs(e) > 3280 || Math.abs(o) > 3280) return !1;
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
      m = new t.Mesh(new t.BoxGeometry(18, 24, 22), r);
    m.position.set(
      s + Math.cos(i) * c + p * l,
      n + 12,
      a - Math.sin(i) * c + u * l,
    ),
      (m.rotation.y = i),
      (m.castShadow = !0),
      e.add(m);
  }
}
function pe(e, o, n, s, a, i, r, c, l = 0, h = 1) {
  const d = 138 * h,
    p = 345 * h,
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
    const b = new t.Mesh(new t.BoxGeometry(d, p, u), r);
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
  de(e, i + 12, v + 58, s, a, l, r, 34, 36 * Math.sign(s * w + a * M || 1));
}
function ue(e, o, n, s, a, i, r, c, l, h = 0) {
  const d = [];
  for (const t of [0.5 * -s, 0, 0.5 * s])
    for (const e of [0.5 * -a, 0, 0.5 * a]) d.push(te(c + o + t, l + n + e));
  const p = Math.min(...d),
    u = Math.max(...d) - 3,
    m = Math.max(20, u - p + 18),
    f = new t.Mesh(new t.BoxGeometry(s + 8, m, a + 8), ge(10257766));
  f.position.set(o, p + m / 2 - 2, n),
    (f.rotation.y = h),
    (f.castShadow = !0),
    (f.receiveShadow = !0),
    e.add(f);
  const w = new t.Mesh(new t.BoxGeometry(s, i, a), r);
  w.position.set(o, u + i / 2, n),
    (w.rotation.y = h),
    (w.castShadow = !0),
    (w.receiveShadow = !0),
    e.add(w);
  const M = new t.Mesh(new t.BoxGeometry(s + 5, 9, a + 5), r);
  M.position.set(o, u + i + 4, n), (M.rotation.y = h), e.add(M);
  const y = new t.Mesh(
    new t.BoxGeometry(Math.max(14, 0.2 * s), Math.min(52, 0.42 * i), 4),
    ge(5522227),
  );
  y.position.set(o, u + Math.min(52, 0.42 * i) / 2, n),
    (y.rotation.y = h),
    y.translateZ(0.5 * a + 2),
    e.add(y);
  const x = new t.Mesh(new t.BoxGeometry(s + 9, 7, a + 9), ge(14140316));
  x.position.set(o, u + i + 10, n), (x.rotation.y = h), e.add(x);
  for (const r of [-1, 1]) {
    const c = new t.Mesh(
      new t.BoxGeometry(Math.max(9, 0.08 * s), 14, 3),
      ge(5062708),
    );
    c.position.set(o, u + 0.62 * i, n),
      (c.rotation.y = h),
      c.translateX(r * s * 0.25),
      c.translateZ(0.5 * a + 2),
      e.add(c);
  }
  Ot(c + o, l + n, s + 9, a + 9, h, "building", -Infinity, u + i + 13.5);
}
function createSouthernJerusalemUpgrade() {
  if (southernJerusalemUpgrade.created || !i || !mt.jerusalem) return;
  southernJerusalemUpgrade.created = true;
  const group = new t.Group();
  group.name = "JerusalemProceduralSurfaceResidentialLayer";
  // Houses and roads use the exact same height function as David, the visible
  // terrain and the original city. No imported-map coordinates are involved.
  const visibleGroundCache = new Map();
  function visibleGroundAt(x, z) {
    const key = `${Math.round(x / 4)},${Math.round(z / 4)}`;
    if (visibleGroundCache.has(key)) return visibleGroundCache.get(key);
    const ground = te(x, z) + 2;
    visibleGroundCache.set(key, ground);
    return ground;
  }
  const stoneMaterials = [
    new t.MeshToonMaterial({ color: 0xbca579 }),
    new t.MeshToonMaterial({ color: 0xcab58a }),
    new t.MeshToonMaterial({ color: 0xa98f65 }),
  ];
  southernJerusalemUpgrade.stoneMaterials = stoneMaterials;
  const roofMaterials = [
    new t.MeshToonMaterial({ color: 0xd5c39c }),
    new t.MeshToonMaterial({ color: 0xc6b187 }),
    new t.MeshToonMaterial({ color: 0xb9a078 }),
  ];
  const doorMaterial = new t.MeshToonMaterial({ color: 0x493421 });
  const houseGeometry = new t.BoxGeometry(1, 1, 1);
  const roofGeometry = new t.BoxGeometry(1, 1, 1);
  const parapetGeometry = new t.BoxGeometry(1, 1, 1);
  const doorGeometry = new t.BoxGeometry(1, 1, 1);
  const random = ee(2026072619);
  const houses = [];
  // Rebuilt from fixed lots. Roads are cut from this grid, rather than houses
  // being added by an unreliable random-attempt loop.
  for (let zBase = 400; zBase <= 2320; zBase += 92) {
    for (let xBase = -860; xBase <= 860; xBase += 92) {
      const x = xBase + (random() - 0.5) * 13;
      const z = zBase + (random() - 0.5) * 13;
      if (!Kt(x, z, -72)) continue;
      const road = closestPointOnCityRoad(x, z);
      if (road && road.distance < road.width * 0.5 + 15) continue;
      const ground = visibleGroundAt(x, z);
      if (!Number.isFinite(ground)) continue;
      // Do not place a new lot through an original house, wall or landmark.
      // The existing city remains authoritative and the new layer only fills
      // genuinely open blocks between its streets.
      if (jt(new t.Vector3(x, ground + 8, z), 34)) continue;
      const width = 72 + random() * 12;
      const depth = 70 + random() * 13;
      const tierWave = Math.floor((Math.abs(xBase) / 92 + (zBase - 400) / 92) % 4);
      const tier = Math.min(3, Math.max(0, tierWave + (random() > 0.82 ? 1 : 0)));
      const height = 72 + tier * 22 + random() * 8;
      const rotation = Math.round(random() * 3) * Math.PI / 2;
      houses.push({
        x,
        z,
        ground,
        width,
        depth,
        height,
        rotation,
        material: Math.floor(random() * 3),
      });
    }
  }
  southernJerusalemUpgrade.houseCount = houses.length;
  // Fill the centres of the real blocks, not the shoulders of a road. The
  // previous x=±142 candidates sat only 23 units from the x=±165 lanes, so the
  // road-clearance test rejected every candidate and could add zero houses.
  // These anchors lie between the shared road segments and never replace the
  // grid houses above; they only add a compact house to a genuinely empty lot.
  const infillBlockCentres = [];
  for (const x of [-610, -425, -250, 250, 425, 610])
    for (const z of [590, 895, 1175, 1460, 1740, 2020])
      infillBlockCentres.push([x, z]);
  let infillHouseCount = 0;
  for (const [baseX, baseZ] of infillBlockCentres) {
    const width = 54 + random() * 7;
    const depth = 54 + random() * 7;
    let chosen = null;
    // Search a small area inside the same block. This handles an original
    // imported house occupying the exact centre without crossing a road.
    for (const [offsetX, offsetZ] of [
      [0, 0], [-18, 0], [18, 0], [0, -18], [0, 18],
    ]) {
      const x = baseX + offsetX;
      const z = baseZ + offsetZ;
      if (!Kt(x, z, -72)) continue;
      const road = closestPointOnCityRoad(x, z);
      const lotRadius = Math.max(width, depth) * 0.5;
      if (road && road.distance < road.width * 0.5 + lotRadius + 18) continue;
      if (
        houses.some(
          (house) =>
            Math.abs(house.x - x) < (house.width + width) * 0.54 &&
            Math.abs(house.z - z) < (house.depth + depth) * 0.54,
        )
      )
        continue;
      const ground = visibleGroundAt(x, z);
      if (
        !Number.isFinite(ground) ||
        jt(new t.Vector3(x, ground + 8, z), lotRadius + 5)
      )
        continue;
      chosen = { x, z, ground };
      break;
    }
    if (!chosen) continue;
    houses.push({
      ...chosen,
      width,
      depth,
      height: 78 + random() * 34,
      rotation: Math.round(random()) * Math.PI / 2,
      material: Math.floor(random() * 3),
    });
    infillHouseCount++;
  }
  southernJerusalemUpgrade.houseCount = houses.length;
  southernJerusalemUpgrade.houses = houses;
  // The supplied image-to-3D house meshes are unsuitable for city-wide
  // replication: even their reduced versions are too dense and contain
  // reconstruction artifacts. Keep every lot on the stable instanced house
  // renderer so geometry, collision and roof height remain consistent.
  houses.forEach((house) => {
    house.detailed = false;
  });

  // Keep road coordinates for lot spacing, minimap and sheep navigation only.
  // No visible stone-road geometry is generated inside the city.
  const roadTiles = [];
  for (const [start, end, width] of Xt) {
    const dx = end[0] - start[0], dz = end[1] - start[1];
    const length = Math.hypot(dx, dz);
    const steps = Math.max(1, Math.ceil(length / 54));
    const angle = Math.atan2(dx, dz);
    for (let step = 0; step < steps; step++) {
      const amount = (step + 0.5) / steps;
      const x = t.MathUtils.lerp(start[0], end[0], amount);
      const z = t.MathUtils.lerp(start[1], end[1], amount);
      if (!Kt(x, z, -58)) continue;
      roadTiles.push({
        x,
        z,
        y: visibleGroundAt(x, z) + 2.2,
        width: Math.max(24, width),
        length: length / steps + 7,
        angle,
      });
    }
  }
  for (let materialIndex = 0; materialIndex < stoneMaterials.length; materialIndex++) {
    const selected = houses.filter(
      (house) => house.material === materialIndex && !house.detailed,
    );
    const mesh = new t.InstancedMesh(houseGeometry, stoneMaterials[materialIndex], selected.length);
    const dummy = new t.Object3D();
    selected.forEach((house, index) => {
      dummy.position.set(house.x, house.ground + house.height / 2 + 2, house.z);
      dummy.rotation.set(0, house.rotation, 0);
      dummy.scale.set(house.width, house.height, house.depth);
      dummy.updateMatrix();
      mesh.setMatrixAt(index, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.castShadow = false;
    mesh.receiveShadow = false;
    mesh.computeBoundingSphere();
    mesh.frustumCulled = false;
    group.add(mesh);

    const roofs = new t.InstancedMesh(roofGeometry, roofMaterials[materialIndex], selected.length);
    selected.forEach((house, index) => {
      dummy.position.set(house.x, house.ground + house.height + 5, house.z);
      dummy.rotation.set(0, house.rotation, 0);
      dummy.scale.set(house.width + 7, 10, house.depth + 7);
      dummy.updateMatrix();
      roofs.setMatrixAt(index, dummy.matrix);
    });
    roofs.instanceMatrix.needsUpdate = true;
    roofs.frustumCulled = false;
    group.add(roofs);
  }
  // Four low parapet runs per roof. These make the residential quarter read as
  // real flat-roofed houses from street level without adding hundreds of meshes.
  for (let edge = 0; edge < 4; edge++) {
    const parapets = new t.InstancedMesh(
      parapetGeometry,
      roofMaterials[edge % roofMaterials.length],
      houses.filter((house) => !house.detailed).length,
    );
    const dummy = new t.Object3D();
    houses.filter((house) => !house.detailed).forEach((house, index) => {
      const horizontal = edge < 2;
      const side = edge % 2 === 0 ? -1 : 1;
      const localX = horizontal ? 0 : side * (house.width / 2 + 1);
      const localZ = horizontal ? side * (house.depth / 2 + 1) : 0;
      const cos = Math.cos(house.rotation), sin = Math.sin(house.rotation);
      dummy.position.set(
        house.x + localX * cos + localZ * sin,
        house.ground + house.height + 14,
        house.z - localX * sin + localZ * cos,
      );
      dummy.rotation.set(0, house.rotation, 0);
      dummy.scale.set(horizontal ? house.width + 7 : 8, 12, horizontal ? 8 : house.depth + 7);
      dummy.updateMatrix();
      parapets.setMatrixAt(index, dummy.matrix);
    });
    parapets.instanceMatrix.needsUpdate = true;
    parapets.frustumCulled = false;
    group.add(parapets);
  }
  const simpleHouses = houses.filter((house) => !house.detailed);
  const doors = new t.InstancedMesh(doorGeometry, doorMaterial, simpleHouses.length);
  const doorDummy = new t.Object3D();
  simpleHouses.forEach((house, index) => {
    const side = index % 4;
    const direction = house.rotation + side * Math.PI / 2;
    const alongX = Math.sin(direction);
    const alongZ = Math.cos(direction);
    const outward = side % 2 === 0 ? house.depth / 2 + 1.2 : house.width / 2 + 1.2;
    const ground = house.ground;
    house.doorX = house.x + alongX * outward;
    house.doorZ = house.z + alongZ * outward;
    house.doorDirection = direction;
    doorDummy.position.set(house.doorX, ground + 23, house.doorZ);
    doorDummy.rotation.set(0, direction, 0);
    doorDummy.scale.set(18, 42, 3);
    doorDummy.updateMatrix();
    doors.setMatrixAt(index, doorDummy.matrix);
    // The roof box is centred five units above the wall and is ten units thick,
    // so its true walkable upper face is wallTop + 10.
    const roofSurface = ground + house.height + 10;
    Ot(
      house.x,
      house.z,
      house.width + 7,
      house.depth + 7,
      house.rotation,
      "building",
      -Infinity,
      roofSurface,
    );
  });
  doors.instanceMatrix.needsUpdate = true;
  doors.castShadow = false;
  doors.computeBoundingSphere();
  doors.frustumCulled = false;
    group.add(doors);

  // Detailed lots use their measured model height for the walkable collision
  // top. This avoids an invisible roof plane floating above a shorter model.
  houses.filter((house) => house.detailed).forEach((house) => {
    Ot(
      house.x,
      house.z,
      house.width,
      house.depth,
      house.rotation,
      "building",
      -Infinity,
      house.ground + house.modelHeight,
    );
  });

  // Near LOD: every current lot receives one of the three supplied house
  // models. Geometry and textures remain shared between clones; only transforms
  // differ. Uniform scaling prevents the six-view models from being stretched.
  const detailedGroup = new t.Group();
  detailedGroup.name = "JerusalemDetailedHouseLOD";
  detailedGroup.visible = false;
  if (houseModelTemplates) {
    houses.filter((house) => house.detailed).forEach((house, index) => {
      const kind = house.modelKind;
      const template = houseModelTemplates[kind];
      const native = template.userData.nativeSize;
      const quarterTurn = house.rotation + (native.z > native.x ? Math.PI / 2 : 0);
      const building = template.clone(true);
      building.name = `JerusalemHouse_${kind}_${index}`;
      building.scale.set(
        house.modelScale.x,
        house.modelScale.y,
        house.modelScale.z,
      );
      building.rotation.y = quarterTurn;
      building.position.set(house.x, house.ground - 1.5, house.z);
      building.traverse((part) => {
        if (part.isMesh) part.frustumCulled = true;
      });
      detailedGroup.add(building);
    });
  }
  i.add(detailedGroup);
  southernJerusalemUpgrade.detailedGroup = detailedGroup;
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
        const x = t.MathUtils.lerp(roadStart[0], roadEnd[0], amount);
        const z = t.MathUtils.lerp(roadStart[1], roadEnd[1], amount);
        const probe = new t.Vector3(x, te(x, z) + 48, z);
        if (
          jt(probe, 11) ||
          acceptedTorchPositions.some(
            (other) => Math.hypot(other.x - x, other.z - z) < 175,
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

  // The earlier earthen ramps, raised towers and extra wall walk are deliberately
  // removed. The original imported southern wall remains untouched at its native
  // height and silhouette.
  i.add(group);
  mt.southernJerusalemUpgrade = group;
  console.info(
    `[Jerusalem] visible-surface quarter rendered: ${houses.length} houses (${infillHouseCount} verified infill); visible stone roads removed`,
  );
}
function me(e, o, n, s, a, i, r) {
  const c = Math.max(12, Math.ceil(Math.hypot(n[0] - o[0], n[1] - o[1]) / 32)),
    l = [],
    h = [];
  for (let e = 0; e <= c; e++) {
    const r = e / c,
      d = t.MathUtils.lerp(o[0], n[0], r),
      p = t.MathUtils.lerp(o[1], n[1], r),
      u = n[0] - o[0],
      m = n[1] - o[1],
      f = Math.hypot(u, m) || 1,
      w = ((-m / f) * s) / 2,
      M = ((u / f) * s) / 2;
    for (const t of [-1, 1]) {
      const e = d + w * t,
        o = p + M * t;
      l.push(e, te(a + e, i + o) + 0.06, o);
    }
    if (e < c) {
      const t = 2 * e;
      h.push(t, t + 2, t + 1, t + 2, t + 3, t + 1);
    }
  }
  const d = new t.BufferGeometry();
  d.setAttribute("position", new t.Float32BufferAttribute(l, 3)),
    d.setIndex(h),
    d.computeVertexNormals();
  const p = new t.Mesh(d, r);
  return (p.receiveShadow = !0), e.add(p), p;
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
  const l = new t.Mesh(new t.CylinderGeometry(4.2, 5.6, 92, 9), ge(5978659));
  (l.position.y = 46), (l.castShadow = !0), r.add(l);
  const h = new t.Mesh(new t.CylinderGeometry(12, 7, 10, 10), ge(4010022));
  (h.position.y = 94), r.add(h);
  const d = new t.MeshBasicMaterial({
      color: 16743204,
      transparent: !0,
      opacity: 0,
      depthWrite: !1,
    }),
    p = new t.Mesh(new t.ConeGeometry(9, 27, 9), d);
  (p.position.y = 112), r.add(p);
  const u = new t.PointLight(16752954, 0, 430, 1.25);
  return (
    (u.position.y = 108),
    r.add(u),
    (r.userData = { flame: p, glow: u, phase: Math.random() * Math.PI * 2 }),
    e.add(r),
    mt.cityTorches.push(r),
    r
  );
}
// The city wall is generated in perimeter order. Follow its actual crowns,
// replacing the missing segments at the gates with their tower and arch tops.
function buildGateApproaches() {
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
  for(const [x,w] of [[354,2907],[480,-2938],[949,-489]]) {
    const pad=ring.filter(p=>Math.hypot(p.x-x,p.z-w)<60);
    const height=Math.max(...pad.map(p=>p.y));
    for(const p of pad) p.y=height;
  }
  grade();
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
    while(end<count && at(end).y===p.y && end-j<5) end++;
    const a=at(j-1).clone().lerp(p,0.5),b=at(end-1).clone().lerp(at(end),0.5);
    let base=p.y-12;
    for(let k=j;k<end;k++) {
      const q=at(k);
      let support=0;
      for(const c of crowns) if(c.yMax>support && colliderBlocksHorizontal(c,q.x,q.z,0))
        support=c.yMax;
      base=Math.min(base,Math.max(support-3,p.y-210));
    }
    stone(a,b,48,p.y+1,base,8,"rampart",j);
    j=end;
  }

  // Narrow corbelled flights run parallel to the inner face. Only the
  // first treads reach the street. Upper slabs are clear underneath.
  mt.gateFlights=[];
  for(const [side,from,to] of [
    ["south",617,354],["north",954,480],["east",-911,-489],
  ]) {
    const strip=walls.filter(c=>side==="south"?c.z>2400 && c.x>0:
      side==="north"?c.z<-2300 && c.x>0:c.x>900 && c.z<0);
    const coord=c=>side==="east"?c.z:c.x;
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
      block((a.x+b.x)/2+sign*26*Math.sin(yaw),y-7,
        (a.z+b.z)/2+sign*26*Math.cos(yaw),a.distanceTo(b)+1,12,34,0xc3a37c,yaw);
      const base=te(course[j].x,course[j].z);
      stone(course[j],course[j+1],42,y,y-base<85?Math.min(base-16,y-14):y-14,1.2,"stairs",j);
    }
    stone(course.at(-1),turn,42,top,top-16,1,"stairs",0);
    // One continuous turning platform overlaps both flights. Its street
    // edge stays flush with the narrow flight, even on a curved section.
    const across=landing.clone().setY(0).sub(end).normalize();
    const inner=end.clone().addScaledVector(across,-20);
    const outer=landing.clone().addScaledVector(across,12);
    stone(inner,outer,76,top,top-16,1,"stairs",0);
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
    const color=j%2?0xa83220:0xffdd91;
    stall(j*16,94,0,16,6,96,color);
    stall(j*16,86,46,16,14,5,color);
  }
  Ot(x,w,148,96,yaw,"building",-Infinity,y+97);
  const mesh = new t.InstancedMesh(new t.BoxGeometry(),new t.MeshLambertMaterial(),blocks.length);
  const dummy = new t.Object3D();
  blocks.forEach(({x,y,z,width,height,depth,color,rotation},index)=>{
    dummy.position.set(x,y,z);
    dummy.rotation.y=rotation;
    dummy.scale.set(width,height,depth);
    dummy.updateMatrix();
    mesh.setMatrixAt(index,dummy.matrix);
    mesh.setColorAt(index,new t.Color(color));
  });
  mesh.receiveShadow = true;
  mesh.name = "Gate stairs and south market";
  i.add(mesh);
  mt.gateMasonry = mesh;
}
function we(e, o, n = 22, s = 0.72) {
  const a = e.map(([e, o]) => new t.Vector3(e, te(e, o) + 2, o)),
    r = new t.CatmullRomCurve3(a),
    c = new t.Mesh(
      new t.TubeGeometry(r, 220, n, 8, !1),
      new t.MeshToonMaterial({
        color: o,
        transparent: !0,
        opacity: s,
      }),
    );
  return (c.scale.y = 0.035), (c.receiveShadow = !0), i.add(c), c;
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
    const cast=!wilderness && !IS_MOBILE_DEVICE && mesh.castShadow;
    const receive=!IS_MOBILE_DEVICE && (wilderness || mesh.receiveShadow);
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
        const a = new t.PointLight(0xffb667, 0, 510, 1.15);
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
      // 86% is the absolute largest sheep. Most of the flock remains smaller,
      // so no sheep visually rivals David's body size.
      modelScale: 0.68 + ((e * 37) % 10) * 0.02,
    }),
    i.add(o),
    mt.sheep.push(o),
    applySheepModel(o),
    o
  );
}
function be(e, o, n) {
  const s = {
      "거친 돌": 7101513,
      "둥근 돌": 8945784,
      "좋은 돌": 10718572,
      "큰 돌": 5589824,
    }[e],
    a = new t.Mesh(
      new t.DodecahedronGeometry("큰 돌" === e ? 9 : 6.2, 0),
      ge(s),
    );
  a.position.set(o, te(o, n) + 4, n),
    (a.castShadow = !0),
    (a.userData = { quality: e, pickup: !0 }),
    i.add(a),
    mt.rocks.push(a);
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
        prepareImportedAnimalModel(model);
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
function applyLionModel(enemy, fallbackModel) {
  loadLionModel()
    .then((template) => {
      if (!enemy.parent || enemy.userData.type !== "lion") return;
      const model = cloneSkinnedModel(template);
      model.name = "Lion3DModel";
      model.updateMatrixWorld(true);
      const initialBox = new t.Box3().setFromObject(model);
      const initialSize = initialBox.getSize(new t.Vector3());
      const longest = Math.max(initialSize.x, initialSize.z, 0.001);
      const scale = 92 / longest;
      model.scale.setScalar(scale);
      model.updateMatrixWorld(true);
      const box = new t.Box3().setFromObject(model);
      const center = box.getCenter(new t.Vector3());
      model.position.x -= center.x;
      model.position.z -= center.z;
      model.position.y -= box.min.y;
      model.rotation.y = IMPORTED_ANIMAL_FACING_Y.lion;
      enemy.add(model);
      fallbackModel.visible = false;
      enemy.userData.animalRig = createRiggedAnimalAnimation(model, "lion");
      enemy.userData.lion3D = model;
      enemy.userData.importedModel = model;
      enemy.userData.importedModelBaseY = model.position.y;
    })
    .catch(() => {
      fallbackModel.visible = true;
    });
}

function prepareImportedAnimalModel(model) {
  model.traverse((obj) => {
    if (!(obj.isMesh || obj.isSkinnedMesh)) return;
    // Imported animal meshes are visually detailed and duplicated across the
    // flock. Keeping them out of the shadow pass removes the largest repeated
    // GPU cost while the terrain still supplies grounding shadows.
    obj.castShadow = false;
    obj.receiveShadow = false;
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
  const find = (name) => bones[`tripo::${name}`] || null;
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
  return rig;
}
function setAnimalBoneRotation(bone, x = 0, y = 0, z = 0) {
  if (!bone?.userData?.animalRestQuaternion) return;
  animalAnimationEuler.set(x, y, z, "XYZ");
  animalAnimationOffset.setFromEuler(animalAnimationEuler);
  bone.quaternion
    .copy(bone.userData.animalRestQuaternion)
    .multiply(animalAnimationOffset);
}
function updateRiggedAnimalAnimation(owner, moving, intensity, attacking = false) {
  const rig = owner?.userData?.animalRig;
  if (!rig || !mt.player) return;
  // `frameNow` belongs to the main update function's local scope and is not
  // visible here. Referencing it stopped the render loop as soon as the first
  // rigged animal finished loading. Use this function's own monotonic clock so
  // asynchronous model attachment can never break rendering.
  const now = performance.now();
  const distance = Math.hypot(
    owner.position.x - mt.player.position.x,
    owner.position.z - mt.player.position.z,
  );
  // Bone matrices are the expensive part for a flock. Near animals remain
  // fluid, while distant/off-action animals update at a progressively lower
  // cadence without changing their AI or travel speed.
  const interval = n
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
  if (now < rig.nextUpdateAt) return;
  const step = Math.min(0.18, Math.max(0.016, (now - (rig.lastUpdateAt || now - interval)) / 1000));
  rig.lastUpdateAt = now;
  rig.nextUpdateAt = now + interval + ((owner.id || 0) % 4) * 4;
  const gait = moving ? 5.6 + 7.2 * intensity : 0;
  rig.phase += step * gait;
  rig.idlePhase += step * 1.35;
  const wave = Math.sin(rig.phase);
  const counter = Math.sin(rig.phase + Math.PI);
  const breathe = Math.sin(rig.idlePhase);
  const gaitAmount = moving ? 0.22 + 0.48 * intensity : 0;
  const attackPulse = attacking ? Math.sin(Math.min(Math.PI, (rig.phase % Math.PI))) : 0;

  rig.legs.forEach((chain, index) => {
    const diagonal = index === 0 || index === 3 ? wave : counter;
    chain.forEach((bone, joint) => {
      const bend = joint === 0
        ? diagonal * gaitAmount
        : joint === 1
          ? -diagonal * gaitAmount * 0.72
          : Math.max(0, -diagonal) * gaitAmount * 0.36;
      setAnimalBoneRotation(bone, 0, 0, bend);
    });
  });
  rig.spine.forEach((bone, index) => {
    const bodyWave = moving
      ? Math.sin(rig.phase * 2 + index * 0.55) * (0.012 + intensity * 0.022)
      : breathe * 0.009;
    setAnimalBoneRotation(bone, 0, bodyWave, attacking && index > 1 ? -0.07 * attackPulse : 0);
  });
  rig.head.forEach((bone, index) => {
    let nod = moving ? Math.sin(rig.phase * 2) * 0.025 * intensity : breathe * 0.018;
    let look = moving ? 0 : Math.sin(rig.idlePhase * 0.47) * 0.035;
    if (rig.type === "sheep" && !moving) {
      // A calm sheep periodically lowers its head to graze, then looks up.
      const graze = Math.max(0, Math.sin(rig.idlePhase * 0.31));
      nod += graze * (index === 0 ? 0.16 : 0.07);
      look += Math.sin(rig.idlePhase * 0.23) * 0.025;
    }
    if (attacking) nod -= attackPulse * (index === 0 ? 0.2 : 0.08);
    setAnimalBoneRotation(bone, 0, look, nod);
  });
  rig.tail.forEach((bone, index) => {
    const tailSpeed = rig.type === "sheep" ? 1.4 : moving ? 1.9 : 0.72;
    const tailAmount = rig.type === "lion" ? 0.12 : rig.type === "fox" ? 0.18 : 0.14;
    setAnimalBoneRotation(
      bone,
      0,
      Math.sin(rig.phase * tailSpeed + index * 0.5) * tailAmount * (moving ? 1 : 0.65),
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
        foxModelTemplate = prepareImportedAnimalModel(model);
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
        const scene = prepareImportedAnimalModel(gltf.scene);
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
function loadSheepModel() {
  if (sheepModelTemplate) return Promise.resolve(sheepModelTemplate);
  if (sheepModelPromise) return sheepModelPromise;
  sheepModelPromise = new Promise((resolve, reject) => {
    new GLTFLoader().load(
      modelAssetPath("./assets/models/animals/sheep_rigged_game.glb"),
      (gltf) => {
        const scene = prepareImportedAnimalModel(gltf.scene);
        sheepModelTemplate = scene;
        resolve(scene);
      },
      undefined,
      (error) => {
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
      model.rotation.set(0, IMPORTED_ANIMAL_FACING_Y.sheep, 0);
      model.updateMatrixWorld(true);
      let box = new t.Box3().setFromObject(model);
      const size = box.getSize(new t.Vector3());
      const targetHeight = 72 * (sheep.userData.modelScale || 1);
      model.scale.setScalar(targetHeight / Math.max(size.y, 0.001));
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
      modelAssetPath("./assets/models/bandit_rigged_game.glb"),
      (gltf) => {
        const scene = prepareImportedAnimalModel(gltf.scene);
        scene.animations = gltf.animations || [];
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
      modelAssetPath("./assets/models/kohen_rigged_game.glb"),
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
          part.receiveShadow = false;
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
        kohenModelTemplate = scene;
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
      modelAssetPath("./assets/models/south_gate_guard.glb"),
      (gltf) => {
        const scene = gltf.scene;
        scene.traverse((part) => {
          if (!part.isMesh) return;
          part.castShadow = false;
          part.receiveShadow = false;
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
        guardModelTemplate = scene;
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
  marker.textContent = "✡";
  marker.setAttribute("aria-label", "경비병 경계");
  (document.querySelector("#weaponHud") || document.body).appendChild(marker);
  return marker;
}
function setGuardAlerted(alerted) {
  const guard = mt.southGateGuard;
  if (!guard) return;
  if (alerted && getActiveCityBandits().length) alerted = false;
  guard.userData.alerted = !!alerted;
  const marker = ensureGuardAlertIndicator();
  marker.classList.toggle("show", !!alerted);
  marker.style.display = alerted ? "" : "none";
  marker.setAttribute("aria-hidden", alerted ? "false" : "true");
}
function createSouthGateGuard() {
  if (!i) return;
  if (mt.southGateGuard?.parent) return;
  // Remove every stale guard left by a restarted/continued session before
  // creating the one authoritative south-gate instance.
  const staleGuards = [];
  i.traverse((object) => {
    if (
      object !== i &&
      (object.name === "SingleSouthGateGuard" ||
        object.name === "SouthGateGuardTripoSingleModel" ||
        object.userData?.isSouthGateGuard)
    ) staleGuards.push(object);
  });
  staleGuards.forEach((object) => object.parent?.remove(object));
  const guard = new t.Group();
  guard.name = "SingleSouthGateGuard";
  // The old z=2865 point was still inside the south-wall ellipse. Starting a
  // large NPC there made every first step overlap the wall. Keep the guard
  // wholly outside, left of the open gate, with a clear approach to its centre.
  const homeX = -170;
  const homeZ = 3135;
  guard.position.set(homeX, te(homeX, homeZ), homeZ);
  guard.userData = {
    homeX,
    homeZ,
    alerted: false,
    chaseActivated: false,
    runPhase: 0,
    speed: 126,
    hitRadius: 42,
    importedModel: null,
    importedModelBaseY: 0,
    isSouthGateGuard: true,
    // The extracted guard asset's authored front follows the same +Z heading
    // used by NPC movement. The old PI offset made his back face David.
    facingOffset: 0,
    chasePose: 0,
    // Larger than David, but small enough to negotiate the broad city lanes.
    collisionRadius: 34,
    bodyHeight: 168,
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
  mt.southGateGuard = guard;
  setGuardAlerted(false);
  loadSouthGateGuardModel()
    .then((template) => {
      if (!guard.parent || mt.southGateGuard !== guard) return;
      guard.clear();
      const model = template.clone(true);
      model.name = "SouthGateGuardTripoSingleModel";
      model.rotation.set(0, 0, 0);
      model.updateMatrixWorld(true);
      let box = new t.Box3().setFromObject(model);
      const size = box.getSize(new t.Vector3());
      // Slightly smaller than the previous guard while remaining clearly
      // taller than David.
      model.scale.setScalar(176 / Math.max(size.y, 0.001));
      model.updateMatrixWorld(true);
      box = new t.Box3().setFromObject(model);
      const center = box.getCenter(new t.Vector3());
      model.position.x -= center.x;
      model.position.z -= center.z;
      model.position.y -= box.min.y;
      guard.add(model);
      guard.userData.importedModel = model;
      guard.userData.importedModelBaseY = model.position.y;
    })
    .catch(() => {
      if (guard.parent) i.remove(guard);
      if (mt.southGateGuard === guard) mt.southGateGuard = null;
    });
}
function hitSouthGateGuard() {
  const guard = mt.southGateGuard;
  if (!guard?.parent) return false;
  if (getActiveCityBandits().length) {
    suspendGuardForCityBandits();
    return false;
  }
  setGuardAlerted(true);
  guard.userData.returningHome = false;
  guard.userData.searchFor = 0;
  guard.userData.searchWaypoint = 0;
  guard.userData.searchWaypointFor = 0;
  guard.userData.sightLostFor = 0;
  guard.userData.lastSeenX = mt.player.position.x;
  guard.userData.lastSeenZ = mt.player.position.z;
  if (playerInCity(-55))
    guard.userData.chaseActivated = true;
  eo("남문 경비병이 다비드를 추격합니다.");
  return true;
}
function resetSouthGateGuard(guard, clearAlert = true) {
  if (!guard) return;
  if (clearAlert) setGuardAlerted(false);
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
  guard.rotation.y = guard.userData.facingOffset;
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
  setGuardAlerted(false);
  guard.userData.chaseActivated = false;
  guard.userData.searchFor = 0;
  guard.userData.stuckFor = 0;
  guard.userData.sightLostFor = 0;
  guard.userData.returningHome = true;
  guard.userData.returnStuckFor = 0;
}
function showGuardCaught() {
  const caught = e("#guardCaught");
  const guard = mt.southGateGuard;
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
    resetSouthGateGuard(guard, true);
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
function tryMoveGuard(guard, dx, dz, distance, step) {
  const desired = Math.atan2(dx, dz);
  // Try the direct route first, then increasingly broad left/right detours.
  // This lets the large guard follow alleys without ever passing through walls.
  const offsets = [0, 0.34, -0.34, 0.68, -0.68, 1.02, -1.02, 1.4, -1.4];
  for (const offset of offsets) {
    const angle = desired + offset;
    if (moveNpcWithSweptCollision(guard, angle, step)) return true;
  }
  return false;
}
function chooseGuardRoadWaypoint(guard, targetX, targetZ) {
  const candidates = [...CITY_CITIZEN_MAIN_LOOP, ...CITY_CITIZEN_SOUTH_SPUR];
  let best = null;
  for (const point of candidates) {
    const fromDistance = Math.hypot(
      point.x - guard.position.x,
      point.z - guard.position.z,
    );
    const targetDistance = Math.hypot(point.x - targetX, point.z - targetZ);
    if (fromDistance < 35 || isInsideTempleCourt(point.x, point.z, 40)) continue;
    const score = fromDistance * 0.38 + targetDistance;
    if (!best || score < best.score) best = { ...point, score };
  }
  if (best) {
    guard.userData.roadWaypointX = best.x;
    guard.userData.roadWaypointZ = best.z;
    guard.userData.roadWaypointFor = 1.1;
  }
}
function updateSouthGateGuard(delta) {
  const guard = mt.southGateGuard;
  const player = mt.player;
  if (!guard?.parent || !player) return;
  if (getActiveCityBandits().length) suspendGuardForCityBandits();
  const playerInside = playerInCity(-55);
  if (guard.userData.alerted && playerInside)
    guard.userData.chaseActivated = true;
  if (guard.userData.alerted && !playerInside && guard.userData.chaseActivated)
    beginGuardReturn(guard);
  const playerDx = player.position.x - guard.position.x;
  const playerDz = player.position.z - guard.position.z;
  const playerDistance = Math.max(0.001, Math.hypot(playerDx, playerDz));
  // Sight ray sampling is one of the most expensive NPC operations.  Cache it
  // briefly; pursuit remains responsive while avoiding dozens of collision
  // probes every rendered frame.
  guard.userData.sightCheckFor -= delta;
  if (guard.userData.sightCheckFor <= 0) {
    guard.userData.sightCheckFor = 0.11;
    guard.userData.cachedHasSight =
      guard.userData.alerted &&
      playerInside &&
      playerDistance < 920 &&
      hasClearNpcSight(guard, player);
  }
  const hasSight = guard.userData.cachedHasSight;
  if (hasSight) {
    guard.userData.lastSeenX = player.position.x;
    guard.userData.lastSeenZ = player.position.z;
    guard.userData.sightLostFor = 0;
  } else if (guard.userData.alerted && playerInside) {
    guard.userData.sightLostFor += delta;
  }
  // When chasing from outside, route through the physical south-gate opening
  // before pursuing David. A direct line to an interior player intersects the
  // wall and leaves a large NPC wedged against it.
  const guardInside = Yt(guard.position.x, guard.position.z, -42);
  const gateWaypointActive =
    guard.userData.alerted && playerInside && !guardInside;
  let targetX = gateWaypointActive
    ? 0
    : hasSight
      ? player.position.x
      : guard.userData.lastSeenX;
  let targetZ = gateWaypointActive
    ? 2825
    : hasSight
      ? player.position.z
      : guard.userData.lastSeenZ;
  if (
    guard.userData.alerted &&
    playerInside &&
    !gateWaypointActive &&
    (guard.userData.roadWaypointFor || 0) > 0
  ) {
    const waypointDistance = Math.hypot(
      guard.userData.roadWaypointX - guard.position.x,
      guard.userData.roadWaypointZ - guard.position.z,
    );
    guard.userData.roadWaypointFor -= delta;
    if (waypointDistance > 28) {
      targetX = guard.userData.roadWaypointX;
      targetZ = guard.userData.roadWaypointZ;
    } else {
      guard.userData.roadWaypointFor = 0;
    }
  }
  if (guard.userData.returningHome) {
    // An interior guard first walks through the actual south-gate opening,
    // then turns toward his outside post. He is never teleported home.
    if (guardInside) {
      targetX = 0;
      targetZ = 3060;
    } else {
      targetX = guard.userData.homeX;
      targetZ = guard.userData.homeZ;
    }
  }
  const dx = targetX - guard.position.x;
  const dz = targetZ - guard.position.z;
  const distance = Math.max(0.001, Math.hypot(dx, dz));
  let moving = false;
  if (guard.userData.returningHome) {
    if (distance <= 18 && !guardInside) {
      guard.position.set(
        guard.userData.homeX,
        te(guard.userData.homeX, guard.userData.homeZ),
        guard.userData.homeZ,
      );
      guard.userData.lastSafePosition?.copy(guard.position);
      guard.userData.returningHome = false;
      guard.userData.returnStuckFor = 0;
      guard.rotation.y = guard.userData.facingOffset;
    } else {
      const step = Math.min(Math.max(0, distance - 10), guard.userData.speed * 0.72 * delta);
      if (tryMoveGuard(guard, dx, dz, distance, step)) {
        moving = true;
        guard.userData.returnStuckFor = Math.max(
          0,
          guard.userData.returnStuckFor - delta * 2,
        );
      } else {
        guard.userData.returnStuckFor += delta;
        // Keep visibly searching for a walkable direction instead of vanishing.
        guard.rotation.y += delta * 1.5;
      }
    }
  } else if (guard.userData.searchFor > 0) {
    guard.userData.searchFor -= delta;
    guard.userData.searchPhase += delta * 2.7;
    if (hasSight) {
      guard.userData.searchFor = 0;
      guard.userData.stuckFor = 0;
    } else {
      // Actively sweep several reachable points around the last sighting.
      // When a doorway or alley is blocked the guard tries the next point,
      // visibly turning and walking instead of rotating in one spot.
      const searchOffsets = [
        [0, 0], [95, 0], [-95, 0], [0, 95], [0, -95],
        [72, 72], [-72, 72], [72, -72], [-72, -72],
      ];
      const offset =
        searchOffsets[guard.userData.searchWaypoint % searchOffsets.length];
      const searchX = guard.userData.searchOriginX + offset[0];
      const searchZ = guard.userData.searchOriginZ + offset[1];
      const searchDx = searchX - guard.position.x;
      const searchDz = searchZ - guard.position.z;
      const searchDistance = Math.hypot(searchDx, searchDz);
      guard.userData.searchWaypointFor += delta;
      if (
        searchDistance < 24 ||
        guard.userData.searchWaypointFor > 1.15
      ) {
        guard.userData.searchWaypoint =
          (guard.userData.searchWaypoint + 1) % searchOffsets.length;
        guard.userData.searchWaypointFor = 0;
      } else {
        const searchStep = Math.min(
          searchDistance - 12,
          guard.userData.speed * 0.64 * delta,
        );
        moving = tryMoveGuard(
          guard,
          searchDx,
          searchDz,
          searchDistance,
          searchStep,
        );
        if (moving)
          guard.rotation.y =
            Math.atan2(searchDx, searchDz) + guard.userData.facingOffset;
        else
          guard.rotation.y += delta * 1.8;
      }
      if (guard.userData.searchFor <= 0) beginGuardReturn(guard);
    }
  } else if (guard.userData.alerted && distance > 70) {
    const step = Math.min(distance - 62, guard.userData.speed * delta);
    if (tryMoveGuard(guard, dx, dz, distance, step)) {
      moving = true;
      guard.userData.stuckFor = Math.max(0, guard.userData.stuckFor - delta * 2);
    } else {
      guard.userData.stuckFor += delta;
      if (guard.userData.stuckFor > 0.22)
        chooseGuardRoadWaypoint(
          guard,
          hasSight ? player.position.x : guard.userData.lastSeenX,
          hasSight ? player.position.z : guard.userData.lastSeenZ,
        );
    }
    if (
      guard.userData.stuckFor > 2.4 ||
      (!hasSight && guard.userData.sightLostFor > 4.2 && distance < 92)
    ) {
      // Look substantially farther left/right before giving up the search.
      guard.userData.searchFor = 5.2;
      guard.userData.searchPhase = 0;
      guard.userData.searchWaypoint = 0;
      guard.userData.searchWaypointFor = 0;
      guard.userData.searchOriginX = guard.userData.lastSeenX;
      guard.userData.searchOriginZ = guard.userData.lastSeenZ;
      guard.userData.stuckFor = 0;
    }
  } else if (
    guard.userData.alerted &&
    !gateWaypointActive &&
    playerDistance <= 70 &&
    performance.now() >= guard.userData.caughtCooldownUntil
  ) {
    showGuardCaught();
  }
  if (guard.userData.searchFor <= 0) {
    if (guard.userData.returningHome || guard.userData.alerted) {
      guard.rotation.y = Math.atan2(dx, dz) + guard.userData.facingOffset;
    } else {
      // Idle surveillance is independent of stale chase/search targets.
      // Re-evaluate David's live position every frame while he loiters near
      // the south gate; otherwise face outward (+Z) from the wall.
      const watchingGateVisitor =
        ut.respect <= 70 &&
        playerDistance < 760 &&
        hasClearNpcSight(guard, player);
      guard.rotation.y = watchingGateVisitor
        ? Math.atan2(playerDx, playerDz) + guard.userData.facingOffset
        : guard.userData.facingOffset;
    }
  }
  const groundedY = te(guard.position.x, guard.position.z);
  if (Number.isFinite(groundedY)) guard.position.y = groundedY;
  else if (guard.userData.lastSafePosition)
    guard.position.copy(guard.userData.lastSafePosition);
  const model = guard.userData.importedModel;
  if (model) {
    if (moving) {
      guard.userData.runPhase += delta * 11;
      model.position.y =
        guard.userData.importedModelBaseY +
        Math.abs(Math.sin(guard.userData.runPhase)) * 1.2;
      model.rotation.z = Math.sin(guard.userData.runPhase) * 0.022;
      // The supplied guard is one fused mesh, so the spear cannot be animated
      // independently. A restrained forward pursuit lean makes the held spear
      // read as aimed without deforming or duplicating the character.
      guard.userData.chasePose = t.MathUtils.lerp(
        guard.userData.chasePose,
        0.12,
        Math.min(1, delta * 7),
      );
      model.rotation.x = -guard.userData.chasePose;
    } else {
      model.position.y = t.MathUtils.lerp(
        model.position.y,
        guard.userData.importedModelBaseY,
        Math.min(1, delta * 10),
      );
      model.rotation.z *= Math.max(0, 1 - delta * 10);
      guard.userData.chasePose = t.MathUtils.lerp(
        guard.userData.chasePose,
        0,
        Math.min(1, delta * 8),
      );
      model.rotation.x = -guard.userData.chasePose;
    }
  }
}
function loadOliveTreeModel() {
  if (oliveTreeModelTemplate) return Promise.resolve(oliveTreeModelTemplate);
  if (oliveTreeModelPromise) return oliveTreeModelPromise;
  oliveTreeModelPromise = new Promise((resolve, reject) => {
    new GLTFLoader().load(
      modelAssetPath("./assets/models/olive_tree_game.glb"),
      (gltf) => {
        const scene = gltf.scene;
        // Keep the authored olive proportions. Palm-trunk deformation must
        // never be applied to this separate olive asset.
        scene.traverse((obj) => {
          if (!obj.isMesh) return;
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
              material.map.anisotropy = Math.min(2, c?.capabilities?.getMaxAnisotropy?.() || 1);
            }
          });
        });
        oliveTreeModelTemplate = scene;
        resolve(scene);
      },
      undefined,
      (error) => {
        console.warn("올리브나무 모델을 불러오지 못했습니다.", error);
        oliveTreeModelPromise = null;
        reject(error);
      },
    );
  });
  return oliveTreeModelPromise;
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
          // Dynamic shadow sampling across all of its columns was a major
          // entrance-frame cost, so both passes stay disabled.
          obj.castShadow = false;
          obj.receiveShadow = false;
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
            // The purchased model's authored metal group contains the laver.
            // Give it a matte copper finish without adding a glow or reflection pass.
            if (material.name === "TempleGold") {
              material.color.setHex(0xb87333);
              // The optimized primitive still carries the source vertex colours.
              // Disable their multiplication here so the authored laver cannot
              // remain ivory even after the material colour is changed.
              material.vertexColors = false;
              material.metalness = 0.12;
              material.roughness = 0.82;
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
  // Leave a circulation margin inside the existing 1300 x 1040 court.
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
  // Permanently remove the obsolete procedural temple, wall and basin meshes.
  // Removing them (instead of toggling visibility) prevents the old enclosure
  // from returning after entering/leaving the Temple Mount.
  const obsoleteChildren = removableChildren || [...parent.children].filter((child) => !child.isLight);
  for (const child of obsoleteChildren) {
    if (child.parent === parent && !child.isLight) parent.remove(child);
  }
  parent.add(model);
  // The imported court must not receive an old rectangular collision shell.
  // Only the sanctuary, altar and real fixtures use the explicit colliders
  // registered by the authored court code.
  mt.purchasedFirstTemple = model;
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
      if (obj.isInstancedMesh) obj.instanceMatrix.dispose?.();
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
}
function createMountOfOlivesGrove() {
  loadOliveTreeModel()
    .then((template) => {
      if (!i || mt.oliveGrove) return;
      const source = getBakedInstancingSource(template);
      if (!source) return;
      const random = ee(118611);
      // Desktop trees have a much denser mesh. Subdivide the long rows so
      // walking up to one tree does not promote an entire hillside.
      const columns = n ? 1 : 3;
      const zones = Array.from({ length: 8*columns }, () => []);
      let attempts = 0;
      const treeTarget = n ? 64 : 88;
      while (zones.reduce((sum, zone) => sum + zone.length, 0) < treeTarget && attempts++ < 1800) {
        // Bias the distribution toward the western and central slopes rather
        // than stacking rows on the far-eastern summit.
        const westBiased = random() < 0.62;
        const x = westBiased
          ? 1460 + 780 * Math.pow(random(), 0.82)
          : 2180 + 760 * random();
        const z = -1900 + 3800 * random();
        const kidronCenter = 1080 + 70 * Math.sin(0.0014 * (z + 300));
        // Keep the Kidron floor completely treeless. A few trees begin only on
        // the rising route and western foot of the Mount of Olives.
        if (x < kidronCenter + 300) continue;
        if (he(x, z, 34) > 0.57 || Kt(x, z, 70) || zt(x, z, 80)) continue;
        const zone = Math.min(7, Math.max(0, Math.floor((z + 1900) / 475)));
        const column = Math.min(columns-1,Math.max(0,Math.floor((x-1460)/500)));
        zones[zone*columns+column].push({
          x,
          z,
          scale: 112 + 42 * random(),
          rotation: random() * Math.PI * 2,
        });
      }
      const grove = new t.Group();
      grove.name = "MountOfOlivesGrove";
      const dummy = new t.Object3D();
      const farTrunkGeometry = new t.CylinderGeometry(1, 1.2, 1, 6);
      const farCanopyGeometry = new t.IcosahedronGeometry(1, 1);
      const farTrunkMaterial = new t.MeshToonMaterial({
        color: 0x6c5133,
      });
      const farCanopyMaterial = new t.MeshToonMaterial({
        color: 0x73784d,
      });
      for (const zone of zones) {
        if (!zone.length) continue;
        const batch = new t.Group();
        batch.name = "OliveGroveSpatialBatch";
        const detailedInstances = new t.InstancedMesh(
          source.geometry,
          source.material,
          zone.length,
        );
        detailedInstances.castShadow = false;
        detailedInstances.receiveShadow = true;
        detailedInstances.frustumCulled = true;
        const farTrunks = new t.InstancedMesh(
          farTrunkGeometry,
          farTrunkMaterial,
          zone.length,
        );
        const farCanopies = new t.InstancedMesh(
          farCanopyGeometry,
          farCanopyMaterial,
          zone.length,
        );
        farTrunks.castShadow = false;
        farTrunks.receiveShadow = true;
        farCanopies.castShadow = false;
        farCanopies.receiveShadow = true;
        let centerX = 0;
        let centerZ = 0;
        zone.forEach((tree, index) => {
          const groundY = te(tree.x, tree.z);
          centerX += tree.x;
          centerZ += tree.z;
          dummy.position.set(tree.x, groundY, tree.z);
          dummy.rotation.set(0, tree.rotation, 0);
          dummy.scale.setScalar(tree.scale);
          dummy.updateMatrix();
          detailedInstances.setMatrixAt(index, dummy.matrix);

          dummy.position.set(tree.x, groundY + tree.scale * 0.28, tree.z);
          dummy.rotation.set(0, tree.rotation, 0);
          dummy.scale.set(
            tree.scale * 0.065,
            tree.scale * 0.56,
            tree.scale * 0.065,
          );
          dummy.updateMatrix();
          farTrunks.setMatrixAt(index, dummy.matrix);

          dummy.position.set(tree.x, groundY + tree.scale * 0.72, tree.z);
          dummy.rotation.set(0, tree.rotation, 0);
          dummy.scale.set(
            tree.scale * 0.38,
            tree.scale * 0.31,
            tree.scale * 0.4,
          );
          dummy.updateMatrix();
          farCanopies.setMatrixAt(index, dummy.matrix);
        });
        detailedInstances.instanceMatrix.needsUpdate = true;
        farTrunks.instanceMatrix.needsUpdate = true;
        farCanopies.instanceMatrix.needsUpdate = true;
        detailedInstances.computeBoundingSphere();
        farTrunks.computeBoundingSphere();
        farCanopies.computeBoundingSphere();
        const farGroup = new t.Group();
        farGroup.name = "OliveGroveDistantSilhouette";
        farGroup.add(farTrunks, farCanopies);
        // Warm up with the inexpensive silhouette until the first LOD pass.
        farGroup.visible = true;
        detailedInstances.visible = false;
        batch.userData.centerX = centerX / zone.length;
        batch.userData.centerZ = centerZ / zone.length;
        batch.userData.detailedInstances = detailedInstances;
        batch.userData.farGroup = farGroup;
        batch.add(detailedInstances, farGroup);
        grove.add(batch);
      }
      i.add(grove);
      mt.oliveGrove = grove;
      performanceState.nextAdaptiveQualityAt=0;
    })
    .catch(() => {
      // Keep the wilderness treeless rather than substituting acacias on the
      // Mount of Olives when the olive asset is unavailable.
    });
}
function createDistantMountainHorizon() {
  if (!i || mt.distantMountains) return;
  const horizon = new t.Group();
  horizon.name = "DistantDetailedMountainHorizon";
  const materials = [
    new t.MeshToonMaterial({ color: 10062454, fog: false }),
    new t.MeshToonMaterial({ color: 11180920, fog: false }),
    new t.MeshToonMaterial({ color: 12234612, fog: false }),
  ];
  const segments = 80;
  for (let layer = 0; layer < 3; layer++) {
    const positions = [];
    const indices = [];
    for (let index = 0; index <= segments; index++) {
      const angle = (index / segments) * Math.PI * 2;
      const eastness = Math.max(0, Math.cos(angle));
      // East of Jerusalem opens toward the Dead Sea descent, so its opposite
      // ridge sits substantially farther away than the north/west/south ring.
      const radius =
        5350 + layer * 620 +
        eastness * eastness * (2600 + layer * 320) +
        180 * Math.sin(angle * 5 + layer * 1.7);
      const outer = radius + 360 + 80 * Math.sin(angle * 9 + layer);
      const baseY = -35 + layer * 22;
      const peak =
        230 + layer * 105 +
        95 * Math.sin(angle * 7 + layer * 2.1) +
        52 * Math.sin(angle * 17 - layer);
      const x = Math.cos(angle);
      const zc = Math.sin(angle);
      positions.push(x * (radius - 260), baseY, zc * (radius - 260));
      positions.push(x * radius, baseY + Math.max(115, peak), zc * radius);
      positions.push(x * outer, baseY - 20, zc * outer);
      if (index < segments) {
        const a = index * 3;
        const b = (index + 1) * 3;
        indices.push(a, b, a + 1, b, b + 1, a + 1);
        indices.push(a + 1, b + 1, a + 2, b + 1, b + 2, a + 2);
      }
    }
    const geometry = new t.BufferGeometry();
    geometry.setAttribute("position", new t.Float32BufferAttribute(positions, 3));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    const ridge = new t.Mesh(geometry, materials[layer]);
    ridge.castShadow = false;
    ridge.receiveShadow = false;
    ridge.frustumCulled = true;
    ridge.renderOrder = -2 - layer;
    horizon.add(ridge);
  }
  i.add(horizon);
  mt.distantMountains = horizon;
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
      model.name = "BanditRiggedGameModel";
      model.traverse((part) => {
        if (!part.isMesh) return;
        // The scanned model's complex shadow read as a second flattened body.
        // Terrain lighting still grounds the character without that duplicate.
        part.castShadow = false;
        part.receiveShadow = false;
      });
      model.rotation.set(0, 0, 0);
      model.updateMatrixWorld(true);
      let box = new t.Box3().setFromObject(model);
      const size = box.getSize(new t.Vector3());
      // Keep bandits larger than both David and the Kohen.
      const scale = 190 / Math.max(size.y, 0.001);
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
function applyImportedPredatorModel(enemy, type) {
  const config = {
    fox: {
      load: loadFoxModel,
      targetLength: 138,
      rotationY: IMPORTED_ANIMAL_FACING_Y.fox,
      rotationX: 0,
    },
    wolf: {
      load: loadWolfModel,
      targetLength: 122,
      rotationY: IMPORTED_ANIMAL_FACING_Y.wolf,
      rotationX: 0,
    },
  }[type];
  if (!config) return;
  const fallbackChildren = [...enemy.children];
  config.load()
    .then((template) => {
      if (!enemy.parent || enemy.userData.type !== type) return;
      const model = cloneSkinnedModel(template);
      model.name = type === "fox" ? "Fox3DModel" : "Wolf3DModel";
      model.updateMatrixWorld(true);
      const initialBox = new t.Box3().setFromObject(model);
      const initialSize = initialBox.getSize(new t.Vector3());
      const horizontalLength = Math.max(initialSize.x, initialSize.z, 0.001);
      const scale = config.targetLength / horizontalLength;
      model.scale.setScalar(scale);
      model.rotation.x = config.rotationX || 0;
      model.rotation.y = config.rotationY;
      model.updateMatrixWorld(true);
      const box = new t.Box3().setFromObject(model);
      const center = box.getCenter(new t.Vector3());
      model.position.x -= center.x;
      model.position.z -= center.z;
      model.position.y -= box.min.y;
      enemy.add(model);
      fallbackChildren.forEach((child) => { child.visible = false; });
      enemy.userData.importedModel = model;
      enemy.userData.importedModelBaseY = model.position.y;
      enemy.userData.importedModelPhase = Math.random() * Math.PI * 2;
      enemy.userData.animalRig = createRiggedAnimalAnimation(model, type);
    })
    .catch(() => fallbackChildren.forEach((child) => { child.visible = true; }));
}
function Pe(o = "lion") {
  const n = new t.Group(),
    lionFallback = new t.Group(),
    banditFallback = new t.Group(),
    s = {
      lion: {
        hp: 105,
        speed: 60,
        body: 11631160,
        head: 10117677,
        scale: 1.18,
        label: "사자",
      },
      wolf: {
        hp: 52,
        speed: 78,
        body: 7368553,
        head: 5132364,
        scale: 0.68,
        label: "늑대",
      },
      fox: {
        hp: 34,
        speed: 88,
        body: 12150322,
        head: 9257765,
        scale: 0.54,
        label: "여우",
      },
      bandit: {
        hp: 78,
        speed: 62,
        body: 7031863,
        head: 10118985,
        scale: 0.78,
        label: "강도",
      },
    },
    a = s[o] || s.lion;
  if ("bandit" === o) {
    n.add(banditFallback);
    n.userData.banditFallback = banditFallback;
    ze(banditFallback, 9, 14, 52, [0, 40, 0], a.body, 7),
      ze(banditFallback, 9, 9, 16, [0, 76, 0], a.head, 8),
      ve(banditFallback, [8, 48, 8], [-18, 38, 0], a.body),
      ve(banditFallback, [8, 48, 8], [18, 38, 0], a.body),
      ve(banditFallback, [7, 46, 7], [-8, 4, 0], 5060908),
      ve(banditFallback, [7, 46, 7], [8, 4, 0], 5060908),
      (ve(banditFallback, [8, 54, 8], [27, 38, 0], 5978916).rotation.z = -0.35);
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
    (n.userData = {
      hp: a.hp,
      maxHp: a.hp,
      speed: a.speed,
      state: "hunt",
      type: o,
      label: a.label,
      banditFallback: "bandit" === o ? banditFallback : null,
    }),
    n.scale.setScalar(a.scale),
    i.add(n),
    "lion" === o && applyLionModel(n, lionFallback),
    ("wolf" === o || "fox" === o) && applyImportedPredatorModel(n, o),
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
function isBanditStreetPointClear(x, z, clearance = 34) {
  if (!Yt(x, z, -74) || isInsideTempleCourt(x, z, 10)) return false;
  if (jt({ x, z }, clearance)) return false;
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
function moveBanditAlongStreets(bandit, target, delta) {
  const dx = target.position.x - bandit.position.x;
  const dz = target.position.z - bandit.position.z;
  const distance = Math.max(0.001, Math.hypot(dx, dz));
  const desired = Math.atan2(dx, dz);
  const travel = Math.min(bandit.userData.speed * delta, 8);
  const probe = Math.max(54, travel * 8);
  const offsets = [0, 0.34, -0.34, 0.7, -0.7, 1.08, -1.08, 1.5, -1.5, Math.PI];
  let best = null;
  for (const offset of offsets) {
    const angle = desired + offset;
    const ux = Math.sin(angle);
    const uz = Math.cos(angle);
    let clear = true;
    // Three probes prevent a valid endpoint from cutting through a house corner.
    for (const fraction of [0.34, 0.67, 1]) {
      if (!isBanditStreetPointClear(
        bandit.position.x + ux * probe * fraction,
        bandit.position.z + uz * probe * fraction,
      )) {
        clear = false;
        break;
      }
    }
    if (!clear) continue;
    const nextX = bandit.position.x + ux * travel;
    const nextZ = bandit.position.z + uz * travel;
    if (!isBanditStreetPointClear(nextX, nextZ)) continue;
    const remaining = Math.hypot(target.position.x - nextX, target.position.z - nextZ);
    const turn = Math.abs(Math.atan2(
      Math.sin(angle - (bandit.userData.streetHeading ?? desired)),
      Math.cos(angle - (bandit.userData.streetHeading ?? desired)),
    ));
    const score = remaining + Math.abs(offset) * 13 + turn * 7;
    if (!best || score < best.score) best = { angle, nextX, nextZ, score };
  }
  if (!best) {
    bandit.userData.streetBlockedFor = (bandit.userData.streetBlockedFor || 0) + delta;
    if (bandit.userData.streetBlockedFor > 0.65) {
      bandit.userData.streetHeading = desired +
        (bandit.userData.streetTurnSide || 1) * (Math.PI * 0.5);
      bandit.userData.streetTurnSide = -(bandit.userData.streetTurnSide || 1);
      bandit.userData.streetBlockedFor = 0;
    }
    return false;
  }
  bandit.userData.streetBlockedFor = 0;
  bandit.userData.streetHeading = best.angle;
  if (!moveNpcWithSweptCollision(bandit, best.angle, travel)) return false;
  bandit.rotation.y = best.angle;
  return true;
}
function isKohenPatrolPointClear(x, z) {
  if (!isInsideTempleCourt(x, z, -95)) return false;
  // The sanctuary entrance faces east (positive X). Its western side is the
  // rear: keep the priest on the two flanks and the open eastern forecourt.
  if (x < dt.templeStageXMin + 5) return false;
  if (
    x >= dt.templeStageXMin - 42 &&
    x <= dt.templeStageXMax + 42 &&
    z >= dt.templeStageZMin - 42 &&
    z <= dt.templeStageZMax + 42
  ) return false;
  return Math.hypot(x - dt.altarX, z - dt.altarZ) > 105 &&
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
  const spacing = 100;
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
    isKohenSegmentClear(kohen, kohen.position, node));
  if (!anchor) { kohen.userData.route = []; return; }
  const previous = new Array(nodes.length).fill(-1);
  const distance = new Array(nodes.length).fill(Infinity);
  const queue = [anchor.index];
  distance[anchor.index] = 0;
  for (let head = 0; head < queue.length; head++) {
    const index = queue[head];
    for (const next of nodes[index].edges) {
      if (distance[next] !== Infinity) continue;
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
  if (!i || !dt || mt.kohen?.parent) return;
  const kohen = new t.Group();
  kohen.name = "TempleCourtKohen";
  const startX = dt.courtXMin + 165;
  const startZ = dt.courtZMax - 165;
  kohen.position.set(startX, te(startX, startZ), startZ);
  kohen.userData = {
    isKohen: true,
    bodyHeight: 106,
    collisionRadius: 20,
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
  mt.kohen = kohen;
  if (!isKohenPatrolPointClear(startX, startZ)) {
    const nearest = buildKohenPatrolGraph(kohen).nodes.slice().sort((a, b) =>
      Math.hypot(a.x - startX, a.z - startZ) - Math.hypot(b.x - startX, b.z - startZ))[0];
    if (nearest) {
      kohen.position.set(nearest.x, te(nearest.x, nearest.z), nearest.z);
      kohen.userData.lastSafePosition.copy(kohen.position);
    }
  }
  chooseKohenWaypoint(kohen);
  loadKohenModel().then((template) => {
    if (!kohen.parent || mt.kohen !== kohen) return;
    const model = cloneSkinnedModel(template);
    model.name = "KohenOptimizedModel";
    model.updateMatrixWorld(true);
    let box = new t.Box3().setFromObject(model);
    const size = box.getSize(new t.Vector3());
    // Match the intended human scale: only a little taller than David.
    model.scale.setScalar(106 / Math.max(size.y, 0.001));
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
  const kohen = mt.kohen;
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
    const step = Math.min(distance, 35 * delta);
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
    part.receiveShadow = false;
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
  return scene;
}
function loadCityBoyModel() {
  if (cityBoyModelTemplate) return Promise.resolve(cityBoyModelTemplate);
  if (cityBoyModelPromise) return cityBoyModelPromise;
  cityBoyModelPromise = new Promise((resolve, reject) => {
    new GLTFLoader().load(
      modelAssetPath("./assets/models/city_boy_rigged_game.glb"),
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
      modelAssetPath("./assets/models/city_boy1_walk_game.glb"),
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
      modelAssetPath("./assets/models/city_girl2_walk_game.glb"),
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
      modelAssetPath("./assets/models/city_girl1_rigged_game.glb"),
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
const CITIZEN_CLEARANCE = 38;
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
  if (isInsideTempleCourt(x, z, 44 + margin) || !insideCityPerimeter(x, z))
    return false;
  if (indexedCollisionRevision !== collisionRevision) rebuildCollisionIndex();
  // Ground structures always block, even on a slope where the ground could
  // lie below a model's foundation. Leave clear headroom below suspended stone.
  const r = CITIZEN_CLEARANCE + margin;
  for (let cx = Math.floor((x-r)/COLLISION_CELL_SIZE); cx <= Math.floor((x+r)/COLLISION_CELL_SIZE); cx++)
    for (let cz = Math.floor((z-r)/COLLISION_CELL_SIZE); cz <= Math.floor((z+r)/COLLISION_CELL_SIZE); cz++) {
      const bucket = collisionGrid.get(collisionCellKey(cx, cz));
      if (!bucket) continue;
      for (const solid of bucket)
        if (solid.type !== "lintel" && solid.type !== "rampart" &&
            colliderBlocksHorizontal(solid,x,z,r) &&
            (solid.type !== "stairs" || solid.yMin < te(x,z)+120)) return false;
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
    if (!citizenGroundClear(x, z) ||
        Math.abs(y - next) > Math.max(3, 0.7 * distance / count)) return false;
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
function suspendGuardForCityBandits() {
  const guard = mt.southGateGuard;
  const marker = ensureGuardAlertIndicator();
  marker.classList.remove("show");
  marker.style.display = "none";
  marker.setAttribute("aria-hidden", "true");
  if (!guard) return;
  guard.userData.alerted = false;
  guard.userData.chaseActivated = false;
  guard.userData.searchFor = 0;
  guard.userData.searchWaypoint = 0;
  guard.userData.searchWaypointFor = 0;
  guard.userData.sightLostFor = 0;
  // If the guard had already started pursuing David, he disengages and walks
  // back to his post. A robber event and a wanted-star event never overlap.
  if (
    Math.hypot(
      guard.position.x - guard.userData.homeX,
      guard.position.z - guard.userData.homeZ,
    ) > 18
  ) {
    guard.userData.returningHome = true;
    guard.userData.returnStuckFor = 0;
  }
}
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
  boy1: { name: "JerusalemBiblicalBoy1", height: 106, radius: 20, walkSpeed: 32, fleeSpeed: 108 },
  boy2: { name: "JerusalemBiblicalBoy2", height: 92, radius: 16, walkSpeed: 34, fleeSpeed: 112 },
  // David's imported mesh is fitted to 164 local units, then the complete
  // playable group is scaled to 0.54. Match the real world-space height.
  girl1: { name: "JerusalemBiblicalGirl1", height: 88.56, radius: 16, walkSpeed: 31, fleeSpeed: 106 },
  girl2: { name: "JerusalemBiblicalGirl2", height: 106, radius: 20, walkSpeed: 33, fleeSpeed: 110 },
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
    hitRadius: Math.max(25, profile.radius + 9),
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
    if (citizen.userData.entryRole === "hidden") placeCitizenOnGrid(citizen);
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
function ensureCityCitizens() {
  if (!i || !dt || mt.cityCitizens.length >= 4 || mt.cityCitizensLoading) return;
  // Reserve creation once, but let every asset succeed independently. One bad
  // model must never cancel the other three citizens.
  mt.cityCitizensLoading = true;
  const requests = [
    ["boy1", 0, loadCityCitizenWithRetry(loadCityBoy1Model)],
    ["boy2", 1, loadCityCitizenWithRetry(loadCityBoyModel)],
    ["girl1", 2, loadCityCitizenWithRetry(loadCityGirl1Model)],
    ["girl2", 3, loadCityCitizenWithRetry(loadCityGirlModel)],
  ];
  Promise.allSettled(requests.map((entry) => entry[2])).then((results) => {
    if (!i) {
      mt.cityCitizensLoading = false;
      return;
    }
    removeDuplicateDavidCharacters();
    const hadCitizens = mt.cityCitizens.length > 0;
    const newlyAdded = [];
    results.forEach((result, index) => {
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
    });
    mt.cityCitizensLoading = false;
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
  });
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
  suspendGuardForCityBandits();
}
function endCityBanditEmergency() {
  cityBanditEmergencyActive = false;
}
function updateCityCitizens(delta) {
  const playerInside = !!mt.player &&
    playerInCity(-55);
  const playerNearCity = !!mt.player &&
    playerInCity(320);
  if (playerNearCity && mt.cityCitizens.length < 4 && !mt.cityCitizensLoading)
    ensureCityCitizens();
  if (playerInside && !citizensPlayerWasInsideJerusalem) {
    removeDuplicateDavidCharacters();
    resetCityCitizensForEntry();
  }
  citizensPlayerWasInsideJerusalem = playerInside;
  if (cityCitizenSchedulePhase && playerNearCity) updateCityCitizenSchedule();
  if (!playerNearCity) {
    mt.cityCitizens.forEach((citizen) => {
      citizen.visible = false;
    });
    performanceState.cityCitizenAccumulator = 0;
    return;
  }
  const activeBandits = getActiveCityBandits();
  const banditActive = activeBandits.length > 0;
  if (banditActive && !cityBanditEmergencyActive)
    beginCityBanditEmergency();
  else if (banditActive)
    suspendGuardForCityBandits();
  else if (cityBanditEmergencyActive)
    endCityBanditEmergency();
  // Advance active residents at up to 24 Hz on mobile, 30 Hz on desktop.
  performanceState.cityCitizenAccumulator += delta;
  const citizenInterval = playerInside
    ? IS_MOBILE_DEVICE
      ? 1 / 24
      : 1 / 30
    : 1 / 10;
  if (performanceState.cityCitizenAccumulator < citizenInterval) return;
  const stepDelta = Math.min(0.13, performanceState.cityCitizenAccumulator);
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
  const banditEmergency = getActiveCityBandits().length > 0;
  setGuardAlerted(!banditEmergency);
  const guard = mt.southGateGuard;
  if (guard && !banditEmergency) {
    guard.userData.returningHome = false;
    guard.userData.searchFor = 0;
    guard.userData.lastSeenX = mt.player.position.x;
    guard.userData.lastSeenZ = mt.player.position.z;
    guard.userData.chaseActivated = playerInCity(-55);
  } else if (banditEmergency) {
    suspendGuardForCityBandits();
  }
  citizen.userData.fleeing = true;
  citizen.userData.attackedFleeFor = 6;
  citizen.userData.path = [];
  citizen.userData.repathFor = 0;
  if (!banditEmergency)
    eo("성 안의 사람을 공격해 경비병이 추격합니다.");
  return true;
}
function Te() {
  bag=readBag();
  nightWatch.perfect=false;
  nightWatch.warned=false;
  nightWatch.nextBleat=0;
  specialSlingAttack.active && finishSpecialSlingAttack();
  [mt.player, mt.sheepShop, mt.southGateGuard, mt.kohen, ...mt.cityCitizens, ...mt.sheep, ...mt.rocks, ...mt.enemies, ...mt.projectiles]
    .filter(Boolean)
    .forEach((t) => i.remove(t)),
    (mt.sheep = []),
    (mt.sheepShop = null),
    (mt.rocks = []),
    (mt.enemies = []),
    (mt.projectiles = []),
    (mt.southGateGuard = null),
    (mt.kohen = null),
    (mt.cityCitizens = []),
    (cityCitizenSchedulePhase = null),
    (kohenPatrolGraph = null),
    (mt.cityCitizensLoading = false),
    (performanceState.cityCitizenAccumulator = 0),
    (mt.effects = []),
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
            Kt(n, s, 220) ||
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
  for (let t = 0; t < 10; t++) {
    const e = Se(t),
      o = mt.player.position.x - 80 + (t % 4) * 55,
      n = mt.player.position.z - 130 + 62 * Math.floor(t / 4);
    e.position.set(o, te(o, n) + 1, n);
  }
  const s = ["거친 돌", "둥근 돌", "좋은 돌", "큰 돌"];
  let a = 0,
    r = 0;
  for (; a < 90 && r++ < 700; ) {
    const e = 5400 * Math.random() - 2700,
      o = 5400 * Math.random() - 2700;
    Kt(e, o, 40) ||
      he(e, o) > 0.48 ||
      jt(new t.Vector3(e, te(e, o) + 5, o), 14) ||
      (be(s[a % 4], e, o), a++);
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
    createSheepShop(),
    createSouthGateGuard(),
    $e(),
    e("#thirstHud").classList.add("show"),
    (e("#thirstBar").style.width = ut.thirst + "%"),
    (e("#thirstValue").textContent = Math.round(ut.thirst));
}
function Le() {
  (r.aspect = innerWidth / innerHeight),
    r.updateProjectionMatrix(),
    c.setSize(innerWidth, innerHeight),
    c.setPixelRatio(
      performanceState.currentPixelRatio || targetPixelRatio(false, false, false),
    );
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
const belt = ["sling","staff",...wares.map(item=>item.id)];
function readBag(source) {
  return Object.fromEntries(wares.map(({id})=>[id,
    Number.isSafeInteger(source?.[id]) ? Math.max(0,Math.min(999,source[id])) : 0]));
}
let bag = readBag(), marketOpen = false, selectedWare = 0;
function trade(item) {
  if (ut.money < item.price) return "셰켈이 부족합니다.";
  if (bag[item.id]>=999) return "가방이 가득 찼습니다.";
  ut.money -= item.price;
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
  selectedWare=(index+wares.length)%wares.length;
  e("#marketMoney").textContent=ut.money+" "+marketText("셰켈");
  e("#marketMessage").textContent=marketText(message);
  wares.forEach(({id,name,price,effect},j)=>{
    const row=e("#buy-"+id);
    row.setAttribute("aria-pressed",String(j===selectedWare));
    row.querySelector("strong").textContent=marketText(name)+" ×"+bag[id];
    row.querySelector("small").textContent=marketText(effect);
    row.querySelector("b").textContent=price+" "+marketText("셰켈");
    if (j===selectedWare) row.focus({preventScroll:true});
  });
}
function openMarket() {
  if (!S||b||!nearMarket()||specialSlingAttack.active||at.active) return;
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
  showMarket(selectedWare,trade(wares[selectedWare]));
  Re();
  $e();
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
      else if (button?.id?.startsWith("buy-") && button!==e("#buy-"+wares[selectedWare].id)) button.click();
      else buySelected();
    }
    return true;
  }
  if (key==="ControlLeft" || key==="ControlRight") {
    if (S && !b && !event.repeat && !event.metaKey && !event.altKey &&
        !at.active && wares.some(item=>item.id===L)) {
      event.preventDefault();
      useSelected();
    }
    return true;
  }
  if (!S||b||specialSlingAttack.active||event.ctrlKey||event.metaKey||event.altKey||
      !["Tab","KeyE","KeyF"].includes(key)) return false;
  event.preventDefault();
  if (!event.repeat) {
    if (key==="KeyF") openMarket();
    else if (key==="KeyE") ct=true;
    else {
      selectBelt(belt[(belt.indexOf(L)+1)%belt.length]);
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
  e("#marketBack").onclick=closeMarket;
  e("#confirmPurchase").onclick=buySelected;
  for(const [j,item] of wares.entries()) {
    e("#buy-"+item.id).onclick=()=>showMarket(j);
    e("#pack-"+item.id).onclick=()=>{
      if (!S||b||specialSlingAttack.active) return;
      selectBelt(item.id);
      useSelected();
    };
  }
  e("#mobileJump").onclick=()=>{if (S&&!b&&!specialSlingAttack.active) N=true;};
}
setupMarket();
function Re() {
  const signature=[L,bag.water,bag.care,bag.food].join("/");
  if (signature===Re.last) return;
  Re.last=signature;
  const item=wares.find(w=>w.id===L);
  const label=marketText(item?.name || (L==="sling"?"회전식 돌팔매":"지팡이"));
  e("#beltName").textContent=label+(item?" ×"+bag[L]:"");
  for(const {id,name} of wares) {
    const pack=e("#pack-"+id);
    pack.querySelector("small").textContent=bag[id];
    pack.setAttribute("aria-label",marketText(name)+" ×"+bag[id]);
    pack.disabled=!bag[id];
  }
  const t = e("#weaponIcon");
  if (t) t.style.backgroundImage=item?'url("./assets/ui/market-'+L+'-v25.svg")':"";
  t &&
    (t.classList.toggle("sling", "sling" === L),
    t.classList.toggle("staff", "staff" === L),
    t.setAttribute("aria-label",label));
  const mobileAttack = e("#mobileAttackBtn");
  const mobileWeaponButton = e("#mobileWeaponBtn");
  const mobileWeaponIcon = e("#mobileWeaponIcon");
  if (mobileAttack) {
    // Mobile has two dedicated action buttons. The large edge button always
    // remains the sling, regardless of the weapon last used on desktop/HUD.
    mobileAttack.classList.add("sling");
    mobileAttack.classList.remove("staff");
    mobileAttack.setAttribute("aria-label", "돌팔매 던지기");
  }
  if (mobileWeaponIcon) {
    mobileWeaponIcon.classList.remove("sling");
    mobileWeaponIcon.classList.add("staff");
    mobileWeaponButton?.setAttribute("aria-label", "지팡이 사용");
  }
}
function triggerCombatFeedback(kind) {
  const now = performance.now();
  if (kind === "damage" && now - combatFeedback.lastDamagePulseAt < 420) return;
  const duration = kind === "damage" ? 240 : 145;
  combatFeedback.shakeUntil = now + duration;
  combatFeedback.shakeDuration = duration;
  combatFeedback.shakeStrength = kind === "damage" ? 4.2 : 2.15;
  if (kind === "damage") {
    combatFeedback.lastDamagePulseAt = now;
    const overlay = e("#damageEdge");
    if (overlay) {
      overlay.classList.remove("pulse");
      overlay.offsetWidth;
      overlay.classList.add("pulse");
    }
  }
}
function Ve(t,reward) {
  kt("mission"),
    Ut(440, 0.2, 0.085, "sine", 180),
    setTimeout(() => Ut(660, 0.22, 0.04, "sine", 210), 180);
  const o = e("#missionResult");
  (o.querySelector("strong").textContent = "미션 성공!"),
    (o.querySelector("span").textContent = "존중 +" + t + " 상승 · 셰켈 +"+reward),
    o.classList.remove("show"),
    o.offsetWidth,
    o.classList.add("show"),
    clearTimeout(Ve.timer),
    (Ve.timer = setTimeout(() => o.classList.remove("show"), 4200));
}
function Ue(t) {
  if (t && !(t.userData.hp > 0)) {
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
      ut.respect = Math.min(100, ut.respect + 10);
      eo("늑대 떼를 모두 물리쳤습니다. 존중 +10 · " + rewardText);
    } else {
      ut.respect = Math.min(100, ut.respect + 5);
      eo(t.userData.label + "을 물리쳤습니다. 존중 +5 · " + rewardText);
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
function updateJerusalemSheepHold() {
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
    eo("양들은 남문 밖 양 상점 곁의 안전한 대기장에서 기다립니다.");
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
  if (!sheep || !mt.sheep.includes(sheep) || sheep.userData.safeHold) return false;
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
  shop.position.set(230, te(230, 3190) + 1, 3190);
  const mat = ge(11776947), dark = ge(6049085);
  const canopy = new t.Mesh(new t.ConeGeometry(92, 48, 4), mat);
  canopy.position.y = 92; canopy.rotation.y = Math.PI / 4; shop.add(canopy);
  for (const x of [-58,58]) for (const zc of [-48,48]) {
    const post = new t.Mesh(new t.CylinderGeometry(4,5,92,6), dark);
    post.position.set(x,44,zc); shop.add(post);
  }
  const pen = new t.Mesh(new t.BoxGeometry(150,5,120), dark);
  pen.position.y=3; shop.add(pen);
  // Replace the temporary white marker with two small copies of the supplied
  // sheep graphic. Geometry and materials are shared with the flock model.
  loadSheepModel().then((template) => {
    if (!shop.parent) return;
    for (const [index, localX] of [-34, 34].entries()) {
      const sheepDisplay = cloneSkinnedModel(template);
      sheepDisplay.name = `SouthGateSheepShopDisplay${index + 1}`;
      sheepDisplay.rotation.y = Math.PI / 4 + (index ? -0.24 : 0.24);
      sheepDisplay.updateMatrixWorld(true);
      let bounds = new t.Box3().setFromObject(sheepDisplay);
      const size = bounds.getSize(new t.Vector3());
      const displayHeight = 48;
      const scale = displayHeight / Math.max(size.y, 0.001);
      sheepDisplay.scale.setScalar(scale);
      sheepDisplay.updateMatrixWorld(true);
      bounds = new t.Box3().setFromObject(sheepDisplay);
      const center = bounds.getCenter(new t.Vector3());
      sheepDisplay.position.set(
        localX - center.x,
        5 - bounds.min.y,
        -center.z,
      );
      sheepDisplay.traverse((obj) => {
        if (!obj.isMesh) return;
        obj.castShadow = false;
        obj.receiveShadow = false;
        obj.frustumCulled = true;
      });
      shop.add(sheepDisplay);
    }
  }).catch(() => null);
  shop.userData = { sheepShop:true, price:100 };
  i.add(shop); mt.sheepShop=shop; return shop;
}
function tryBuySheep() {
  const shop = mt.sheepShop;
  if (!shop || !mt.player || mt.player.position.distanceTo(shop.position) > 185) return false;
  if (mt.sheep.length>=30) {
    eo("양은 최대 30마리까지 살 수 있습니다.");
    return true;
  }
  if (ut.money < 100) { eo("양 한 마리는 100셰켈입니다. 셰켈이 부족합니다."); return true; }
  const slot=findJerusalemSheepHoldSlot(mt.sheep.length,true);
  if(!slot) {eo("양 대기장에 빈자리가 없습니다.");return true;}
  const sheep=Se(mt.sheep.length);
  sheep.position.set(slot.x,te(slot.x,slot.z)+1,slot.z);
  sheep.userData.lastPos.copy(sheep.position);
  ut.money-=100;
  sheep.userData.recallUntil = performance.now()+15000;
  eo("양 한 마리를 100셰켈에 샀습니다. 현재 " + mt.sheep.length + "마리");
  $e();
  return true;
}
function updateRockRespawns(now) {
  if (!mt.player || now < (ut.nextRockSpawnAt || 0)) return;
  ut.nextRockSpawnAt = now + 10000 + Math.random()*9000;
  const visible = mt.rocks.filter(r => r?.visible).length;
  if (visible >= 95) return;
  const qualities=["거친 돌","둥근 돌","좋은 돌","큰 돌"];
  let made=0;
  for (let tries=0; tries<100 && made<4; tries++) {
    const angle=Math.random()*Math.PI*2, dist=850+Math.random()*1800;
    const x=mt.player.position.x+Math.sin(angle)*dist, zc=mt.player.position.z+Math.cos(angle)*dist;
    if (Math.abs(x)>3300 || Math.abs(zc)>3300 || jt(new t.Vector3(x,te(x,zc)+4,zc),16) || he(x,zc)>0.5) continue;
    be(qualities[Math.floor(Math.random()*qualities.length)],x,zc); made++;
  }
}

function removeSheepFromFlock(sheep, attacker) {
  if (!sheep || !mt.sheep.includes(sheep) || sheep.userData.safeHold) return !1;
  const index = mt.sheep.indexOf(sheep);
  if (index < 0) return !1;
  if (nightWatch.active) nightWatch.perfect=false;
  mt.sheep.splice(index, 1);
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
  e("#gameOverTitle").textContent = "모든 양을 잃었습니다";
  e("#gameOverText").textContent =
    "양 떼를 모두 잃어 셰켈과 존중을 포함한 모든 진행 상황이 초기화되었습니다. 처음부터 다시 시작하십시오.";
  e("#gameOver").classList.remove("hidden");
  document.exitPointerLock?.();
  setTimeout(() => ke(e("#gameOver"), 0), 0);
}
function Ae(e, o = "ground") {
  const n = new t.Group();
  n.position.copy(e);
  const s = "target" === o ? 16766298 : "enemy" === o ? 16730930 : 14205851,
    a = new t.MeshBasicMaterial({
      color: s,
      transparent: !0,
      opacity: 0.95,
      depthWrite: !1,
    }),
    r = new t.Mesh(new t.SphereGeometry("target" === o ? 12 : 8, 10, 7), a);
  n.add(r);
  const c = new t.MeshBasicMaterial({
      color: s,
      transparent: !0,
      opacity: 0.9,
      side: t.DoubleSide,
      depthWrite: !1,
    }),
    l = new t.Mesh(new t.RingGeometry(4, 7, 24), c);
  (l.rotation.x = -Math.PI / 2), n.add(l);
  for (let e = 0; e < 10; e++) {
    const o = new t.Mesh(
        new t.DodecahedronGeometry(1.2 + (e % 3) * 0.5, 0),
        new t.MeshBasicMaterial({ color: s, transparent: !0, opacity: 0.9 }),
      ),
      a = (e / 10) * Math.PI * 2,
      i = 28 + (e % 4) * 8;
    o.position.set(0, 2, 0),
      (o.userData.vel = new t.Vector3(
        Math.cos(a) * i,
        18 + (e % 3) * 9,
        Math.sin(a) * i,
      )),
      n.add(o);
  }
  (n.userData = { life: 0.46, maxLife: 0.46, flash: r, ring: l }),
    i.add(n),
    mt.effects.push(n),
    kt("target" === o ? "pickup" : "staff");
}
function canTriggerSpecialSlingAttack() {
  const player = mt.player;
  return !!(
    player &&
    !at.active &&
    player.userData.specialSlingReady &&
    !playerInCity(0)
  );
}
function findSpecialSlingAnimalTarget() {
  if (!canTriggerSpecialSlingAttack()) return null;
  const cameraDirection = new t.Vector3();
  r.getWorldDirection(cameraDirection).normalize();
  let best = null;
  let bestScore = -Infinity;
  for (const enemy of mt.enemies) {
    if (enemy.userData.hp <= 0 || enemy.userData.type === "bandit") continue;
    const aimPoint = enemy.position.clone().add(new t.Vector3(0, 28, 0));
    const offset = aimPoint.sub(r.position);
    const distance = offset.length();
    if (distance < 70 || distance > 1200) continue;
    const alignment = offset.normalize().dot(cameraDirection);
    if (alignment < 0.48) continue;
    const score = alignment * 2.2 - distance / 1500;
    if (score > bestScore) {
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
  announcement.classList.remove("show");
  // Restart the entrance animation even when two activations happen close
  // together without adding another timer to the combat loop.
  void announcement.offsetWidth;
  announcement.classList.add("show");
}
function createSpecialSlingEnergy() {
  const player = mt.player;
  if (!player) return;
  const group = new t.Group();
  group.name = "DavidSpecialSlingBlueEnergy";
  group.position.y = 68;
  const shell = new t.Mesh(
    new t.SphereGeometry(76, 16, 11),
    new t.MeshBasicMaterial({
      color: 0x218fff,
      transparent: true,
      opacity: 0.12,
      wireframe: true,
      depthWrite: false,
      blending: t.AdditiveBlending,
    }),
  );
  shell.name = "SpecialEnergyShell";
  group.add(shell);
  const ringMaterial = new t.MeshBasicMaterial({
    color: 0x51b9ff,
    transparent: true,
    opacity: 0.62,
    side: t.DoubleSide,
    depthWrite: false,
    blending: t.AdditiveBlending,
  });
  const ringA = new t.Mesh(new t.RingGeometry(57, 61, 36), ringMaterial);
  ringA.rotation.x = Math.PI / 2;
  ringA.name = "SpecialEnergyRingA";
  const ringB = new t.Mesh(new t.RingGeometry(70, 73, 36), ringMaterial.clone());
  ringB.rotation.set(Math.PI / 2, 0.45, 0.7);
  ringB.name = "SpecialEnergyRingB";
  group.add(ringA, ringB);
  const particlePositions = new Float32Array(42 * 3);
  for (let index = 0; index < 42; index++) {
    const angle = index * 2.399963229728653;
    const radius = 42 + (index % 8) * 5.2;
    particlePositions[index * 3] = Math.cos(angle) * radius;
    particlePositions[index * 3 + 1] = -58 + ((index * 31) % 117);
    particlePositions[index * 3 + 2] = Math.sin(angle) * radius;
  }
  const particleGeometry = new t.BufferGeometry();
  particleGeometry.setAttribute(
    "position",
    new t.BufferAttribute(particlePositions, 3),
  );
  const particles = new t.Points(
    particleGeometry,
    new t.PointsMaterial({
      color: 0x7dd7ff,
      size: 7,
      transparent: true,
      opacity: 0.88,
      depthWrite: false,
      blending: t.AdditiveBlending,
    }),
  );
  particles.name = "SpecialEnergyParticles";
  group.add(particles);
  const glow = new t.PointLight(0x258dff, 5.4, 390, 1.6);
  glow.name = "SpecialEnergyGlow";
  group.add(glow);
  player.add(group);
  specialSlingAttack.energyGroup = group;

  const rightHand = player.userData.importedAvatar?.getObjectByName("R_Hand");
  if (rightHand) {
    const heldStone = new t.Mesh(
      new t.DodecahedronGeometry(0.034, 1),
      new t.MeshStandardMaterial({
        color: 0x746c5d,
        roughness: 0.9,
        metalness: 0,
      }),
    );
    heldStone.name = "SpecialSlingHeldStone";
    heldStone.position.set(0.012, 0.065, 0.018);
    heldStone.scale.set(1.1, 0.86, 0.94);
    rightHand.add(heldStone);
    specialSlingAttack.heldStone = heldStone;
  }
}
function disposeSpecialSlingVisuals() {
  const group = specialSlingAttack.energyGroup;
  if (group) {
    group.parent?.remove(group);
    group.traverse((object) => {
      object.geometry?.dispose?.();
      const materials = Array.isArray(object.material)
        ? object.material
        : [object.material];
      materials.forEach((material) => material?.dispose?.());
    });
  }
  specialSlingAttack.energyGroup = null;
  const heldStone = specialSlingAttack.heldStone;
  if (heldStone) {
    heldStone.parent?.remove(heldStone);
    heldStone.geometry?.dispose?.();
    heldStone.material?.dispose?.();
  }
  specialSlingAttack.heldStone = null;
}
function launchSpecialSlingStone() {
  const target = specialSlingAttack.target;
  const player = mt.player;
  if (!player) return;
  const hasTarget = !!(
    specialSlingAttack.targetLocked &&
    target?.userData.hp > 0 &&
    target.userData.type !== "bandit" &&
    mt.enemies.includes(target)
  );
  player.userData.releaseSpecialSlingAnimation?.();
  const origin = new t.Vector3();
  if (specialSlingAttack.heldStone)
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
  const stone = new t.Mesh(
    new t.DodecahedronGeometry("큰 돌" === ut.quality ? 7 : 5.5, 1),
    new t.MeshStandardMaterial({
      color: 0x7c7362,
      emissive: 0x0d55b8,
      emissiveIntensity: 1.25,
      roughness: 0.75,
    }),
  );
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
  const trailGeometry = new t.BufferGeometry();
  const trailPositions = new Float32Array(30);
  for (let index = 0; index < 10; index++) {
    trailPositions[index * 3] = origin.x;
    trailPositions[index * 3 + 1] = origin.y;
    trailPositions[index * 3 + 2] = origin.z;
  }
  trailGeometry.setAttribute(
    "position",
    new t.BufferAttribute(trailPositions, 3),
  );
  const trail = new t.Line(
    trailGeometry,
    new t.LineBasicMaterial({
      color: 0x58c4ff,
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
      blending: t.AdditiveBlending,
    }),
  );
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
  target.userData.hp -= stone.userData.damage;
  ut.skill = Math.min(50, ut.skill + 2);
  Ae(stone.position, "enemy");
  triggerCombatFeedback("hit");
  const now = performance.now();
  combatFeedback.shakeUntil = now + 390;
  combatFeedback.shakeDuration = 390;
  combatFeedback.shakeStrength = 7.2;
  eo(target.userData.label + "에게 필살기 명중!");
  Ut(58, 0.32, 0.13, "triangle", -24);
  target.userData.hp <= 0 && Ue(target);
  return true;
}
function finishSpecialSlingAttack() {
  if (!specialSlingAttack.active) return;
  specialSlingAttack.active = false;
  specialSlingAttack.target = null;
  specialSlingAttack.targetLocked = false;
  specialSlingAttack.released = false;
  specialSlingAttack.projectile = null;
  mt.player?.userData.stopSpecialSlingAnimation?.();
  disposeSpecialSlingVisuals();
  const overlay = e("#specialAttackOverlay");
  overlay?.classList.remove("active", "release");
  e("#specialAttackAnnouncement")?.classList.remove("show");
  if (r) {
    r.fov = specialSlingAttack.previousFov || F[A].fov;
    r.updateProjectionMatrix();
  }
}
function startSpecialSlingAttack(target, charge, aimDirection) {
  const player = mt.player;
  if (!player || !canTriggerSpecialSlingAttack()) return false;
  const validTarget = !!(
    target?.userData.hp > 0 &&
    target.userData.type !== "bandit" &&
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
  specialSlingAttack.startedAt = performance.now();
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
  player.userData.playSpecialSlingAnimation?.();
  createSpecialSlingEnergy();
  e("#specialAttackOverlay")?.classList.add("active");
  showSpecialAttackAnnouncement();
  playSpecialSlingChargeAudio();
  return true;
}
function updateSpecialSlingAttack(delta, now) {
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
  const elapsed = now - specialSlingAttack.startedAt;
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

  const energy = specialSlingAttack.energyGroup;
  if (energy) {
    const pulse = 1 + 0.08 * Math.sin(elapsed * 0.021);
    const fade = elapsed > specialSlingAttack.releaseAt
      ? Math.max(0.22, 1 - (elapsed - specialSlingAttack.releaseAt) / 1250)
      : 1;
    energy.scale.setScalar(pulse * fade);
    const shell = energy.getObjectByName("SpecialEnergyShell");
    const ringA = energy.getObjectByName("SpecialEnergyRingA");
    const ringB = energy.getObjectByName("SpecialEnergyRingB");
    const particles = energy.getObjectByName("SpecialEnergyParticles");
    if (shell) shell.rotation.y += delta * 2.6;
    if (ringA) ringA.rotation.z += delta * 4.8;
    if (ringB) ringB.rotation.y -= delta * 3.6;
    if (particles) particles.rotation.y += delta * 2.1;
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
    r.lookAt(player.position.clone().add(new t.Vector3(0, 73, 0)));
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
    const lookPoint = player.position
      .clone()
      .add(new t.Vector3(0, 73, 0))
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
document.addEventListener(
  "pointerdown",
  () => {
    Et();
  },
  { passive: !0 },
),
  window.addEventListener(
    "keydown",
    (t) => {
      S &&
        !b &&
        t.ctrlKey &&
        "KeyW" === t.code &&
        (t.preventDefault(),
        t.stopImmediatePropagation(),
        (K.KeyW = !0));
    },
    { capture: !0 },
  ),
  document.addEventListener("keydown", (t) => {
    if (distributionAdPauseActive || e("#quitSaveBtn").disabled) {
      t.preventDefault();
      return;
    }
    if (t.code==="Escape" && !e("#keyGuidePanel").classList.contains("hidden")) {
      t.preventDefault();
      if(!t.repeat) closeKeyGuide();
      return;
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
        const t = performance.now();
        mt.sheep.forEach((e, o) => {
          const n = (o / mt.sheep.length) * Math.PI * 2;
          e.userData.target.set(
            mt.player.position.x + 90 * Math.sin(n),
            0,
            mt.player.position.z + 90 * Math.cos(n),
          ),
            (e.userData.recallUntil = t + 18e3),
            (e.userData.stuckTime = 0);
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
  document.addEventListener("keyup", (t) => (K[t.code] = !1)),
  document.addEventListener("mousemove", (e) => {
    document.pointerLockElement !== c?.domElement ||
      b ||
      specialSlingAttack.active ||
      ((B -= e.movementX * E),
      (I -= e.movementY * E * 0.68),
      (I = t.MathUtils.clamp(I, -1.3, 1.1)));
  }),
  a.addEventListener("click", () => {
    !n &&
      S &&
      !b &&
      document.pointerLockElement !== c?.domElement &&
      c?.domElement.requestPointerLock?.();
  }),
  document.addEventListener("pointerlockchange", () => {
    const t = document.pointerLockElement === c?.domElement;
    e("#reconnectHint")?.classList.toggle("show", S && !b && !t);
    // Losing pointer lock must never pause or stop the simulation. Browsers can
    // release pointer lock when a notification/overlay is updated, which used
    // to call Ie() and freeze David and the camera exactly as the night-watch
    // mission began. WASD now keeps working; clicking the game restores mouse
    // look. Explicit Escape still opens the real pause menu.
  }),
  window.addEventListener("focus", () => {
    !n && S && !b && c?.domElement.requestPointerLock?.().catch?.(() => {});
  }),
  a.addEventListener("mouseenter", () => {
    !n && S && !b && c?.domElement.requestPointerLock?.().catch?.(() => {});
  }),
  document.addEventListener("contextmenu", (t) => t.preventDefault()),
  document.addEventListener("mousedown", (o) => {
    if (o.target?.closest?.("button, #marketPanel")) return;
    if (o.button===0 && wares.some(w=>w.id===L)) {
      if (document.pointerLockElement===c?.domElement) useSelected();
      return;
    }
    S &&
      !b &&
      !specialSlingAttack.active &&
      (2 === o.button &&
        "sling" === L &&
        ((G = !0), (e("#crosshair").style.display = "block")),
      0 === o.button && "staff" === L
        ? (function () {
            const o = mt.player;
            if (!o || k > 0) return;
            (k = 0.55), (o.userData.staffSwing = 0.36);
            const n = e("#weaponIcon");
            n?.classList.remove("swing"), n?.classList.add("swing");
            let s = !1;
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
              n < 155 &&
                n > 0 &&
                e.normalize().dot(a) > -0.18 &&
                ((t.userData.hp -= 38),
                t.position.addScaledVector(a, 48),
                (s = !0),
                triggerCombatFeedback("hit"),
                t.userData.hp <= 0 && Ue(t));
            }
            const guard = mt.southGateGuard;
            if (guard) {
              const offset = guard.position.clone().sub(o.position);
              offset.y = 0;
              const guardDistance = offset.length();
              guardDistance < 155 &&
                guardDistance > 0 &&
                offset.normalize().dot(a) > -0.18 &&
                (hitSouthGateGuard(), (s = !0), triggerCombatFeedback("hit"));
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
            // The staff has two deliberately separate contexts: close defence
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
                ? eo("지팡이로 양들을 재촉했습니다.")
                : s && eo("지팡이로 상대를 밀쳐냈습니다.");
          })()
        : 0 === o.button &&
          G &&
          ut.stones > 0 &&
          ((P = !0), (T = 0), (e("#charge").style.display = "block")));
  }),
  document.addEventListener("mouseup", (o) => {
    2 === o.button &&
      ((G = !1),
      (P = !1),
      (e("#crosshair").style.display = "none"),
      (e("#charge").style.display = "none")),
      0 === o.button &&
        P &&
        ((mt.aimRig &&
          ((mt.aimRig.userData.slingReleaseStartedAt = performance.now()),
          (mt.aimRig.userData.slingReleaseCharge = T))),
        (function () {
          if (ut.stones <= 0)
            return (
              (L = "staff"),
              Re(),
              void eo("돌이 없어 지팡이로 자동 전환했습니다.")
            );
          ut.stones--,
            at.active && (at.shotsLeft = Math.max(0, at.shotsLeft - 1));
          const e = new t.Vector3();
          r.getWorldPosition(e);
          const o = new t.Vector3();
          r.getWorldDirection(o).normalize();
          const specialTarget = findSpecialSlingAnimalTarget();
          if (
            canTriggerSpecialSlingAttack() &&
            Math.random() < SPECIAL_SLING_CHANCE &&
            startSpecialSlingAttack(specialTarget, T, o)
          ) {
            $e();
            return;
          }
          const n = (0.024 + 0.035 * T) * (1 - 0.008 * ut.skill);
          (o.x += (Math.random() - 0.5) * n),
            (o.y += (Math.random() - 0.5) * n),
            (o.z += (Math.random() - 0.5) * n),
            o.normalize();
          const s = new t.Mesh(
            new t.DodecahedronGeometry("큰 돌" === ut.quality ? 5 : 3.5, 0),
            ge(4998203),
          );
          s.position.copy(e).addScaledVector(o, 20),
            (s.castShadow = !0),
            (s.userData = {
              velocity: o.multiplyScalar(340 + 360 * T),
              life: 4,
              damage: ("큰 돌" === ut.quality ? 55 : 35) * (0.55 + 0.75 * T),
              previous: s.position.clone(),
            });
          const a = new t.BufferGeometry(),
            c = new Float32Array(30);
          for (let t = 0; t < 10; t++)
            (c[3 * t] = s.position.x),
              (c[3 * t + 1] = s.position.y),
              (c[3 * t + 2] = s.position.z);
          a.setAttribute("position", new t.BufferAttribute(c, 3));
          const l = new t.Line(
            a,
            new t.LineBasicMaterial({
              color: 16110218,
              transparent: !0,
              opacity: 0.72,
              depthWrite: !1,
            }),
          );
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
        const e = new t.Group(),
          o =
            (ze(e, 4, 5, 115, [0, 55, 0], 6242344, 7),
            new t.Mesh(
              new t.CircleGeometry(58, 24),
              new t.MeshToonMaterial({ color: 14270606, side: t.DoubleSide }),
            ));
        o.position.set(0, 108, 0),
          e.add(o),
          [
            [43, 8273711],
            [29, 14798749],
            [15, 9252393],
          ].forEach(([o, n], s) => {
            const a = new t.Mesh(
              new t.RingGeometry(s ? 0 : o - 8, o, 24),
              new t.MeshBasicMaterial({ color: n, side: t.DoubleSide }),
            );
            a.position.set(0, 108, -0.7 - 0.15 * s),
              e.add(a);
          });
        const n = Math.atan2(
            mt.player.position.x - Z.x,
            mt.player.position.z - Z.z,
          ),
          s = mt.player.position.x - 210 * Math.sin(n),
          a = mt.player.position.z - 210 * Math.cos(n);
        return (
          e.position.set(s, te(s, a), a),
          e.lookAt(
            mt.player.position.x,
            e.position.y + 105,
            mt.player.position.z,
          ),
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
        (I = -0.04),
        (A = 1),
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
  (e("#quitNoSaveBtn").onclick = () => location.reload()),
  (e("#quitSaveBtn").onclick = async () => {
    const saveButton = e("#quitSaveBtn");
    const noSaveButton = e("#quitNoSaveBtn");
    const cancelButton = e("#quitCancelBtn");
    saveButton.disabled = true;
    noSaveButton.disabled = true;
    cancelButton.disabled = true;
    try {
      if (await oo(!1)) location.reload();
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
function dispatchMobileKey(code, type = "keydown") {
  const keyByCode = { Tab: "Tab", KeyE: "e", Space: " ", KeyZ: "z" };
  document.dispatchEvent(
    new KeyboardEvent(type, {
      code,
      key: keyByCode[code] || code,
      bubbles: true,
      cancelable: true,
    }),
  );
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
function setupMobileControls() {
  if (!n) return;
  const joystick = e("#mobileJoystick"),
    knob = e("#mobileJoystickKnob"),
    pauseButton = e("#mobilePauseBtn"),
    weaponButton = e("#mobileWeaponBtn"),
    collectButton = e("#mobileCollectBtn"),
    runButton = e("#mobileRunBtn"),
    callButton = e("#mobileCallBtn"),
    attackButton = e("#mobileAttackBtn");
  if (!joystick || !knob || !attackButton) return;

  const updateJoystick = (event) => {
    if (mobileInput.joystickPointerId !== event.pointerId) return;
    const rect = joystick.getBoundingClientRect();
    // The visual knob and the movement vector use the same physical radius.
    // A modest dead zone filters resting-thumb noise without delaying a real
    // direction change.
    const radius = Math.max(38, rect.width * 0.42);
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
    const deadZone = 0.13;
    mobileInput.active = magnitude > deadZone;
    mobileInput.targetMagnitude = mobileInput.active
      ? Math.pow((magnitude - deadZone) / (1 - deadZone), 1.08)
      : 0;
    mobileInput.targetForward = mobileInput.active
      ? -normalizedY / Math.max(magnitude, 0.001)
      : 0;
    mobileInput.targetStrafe = mobileInput.active
      ? normalizedX / Math.max(magnitude, 0.001)
      : 0;
    if (mobileInput.active) {
      const nextSteeringAngle = Math.atan2(
        mobileInput.targetStrafe,
        mobileInput.targetForward,
      );
      if (!mobileInput.steeringInitialized) {
        mobileInput.movementYaw = B;
        mobileInput.steeringInitialized = true;
      }
      // Keep the touch-start camera yaw as the basis for this whole gesture.
      // Re-anchoring to B while B itself is following David makes tiny thumb
      // motion move the target again and can create a runaway/overshoot turn.
      mobileInput.targetSteeringAngle = nextSteeringAngle;
      mobileInput.steeringAngle = nextSteeringAngle;
      mobileInput.desiredWorldHeading =
        t.MathUtils.euclideanModulo(
          mobileInput.movementYaw - nextSteeringAngle + Math.PI,
          Math.PI * 2,
        ) - Math.PI;
    } else {
      mobileInput.magnitude = 0;
      mobileInput.forward = 0;
      mobileInput.strafe = 0;
    }
    knob.style.transform = `translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px))`;
  };
  joystick.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    event.stopPropagation();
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

  pauseButton?.addEventListener("click", (event) => {
    event.preventDefault();
    if (S && !b) Ie();
  });
  weaponButton?.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (!S || b || specialSlingAttack.active || attackPointerId !== null) return;
    // This is a dedicated staff action, not a weapon-switch menu. One touch
    // equips the staff and immediately performs the existing attack/guidance
    // action according to what is in front of David.
    L = "staff";
    Re();
    document.dispatchEvent(
      new MouseEvent("mousedown", { button: 0, bubbles: true, cancelable: true }),
    );
  });
  collectButton?.addEventListener("click", (event) => {
    event.preventDefault();
    if (!S || b || specialSlingAttack.active) return;
    dispatchMobileKey("KeyE");
    dispatchMobileKey("KeyE", "keyup");
  });
  callButton?.addEventListener("click", (event) => {
    event.preventDefault();
    if (!S || b || specialSlingAttack.active) return;
    const player = mt.player;
    if (!player) return;
    const now = performance.now();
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
      sheep.userData.stuckTime = 0;
      sheep.userData.lostSince = 0;
    });
    kt("sheep");
    eo("양 떼 전체를 불러 모았습니다.");
  });
  const finishRun = (event) => {
    if (event) event.preventDefault();
    mobileInput.running = false;
    runButton?.classList.remove("pressed");
  };
  runButton?.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (!S || b || specialSlingAttack.active) return;
    runButton.setPointerCapture?.(event.pointerId);
    mobileInput.running = true;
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
    if (attackMode === "sling") {
      document.dispatchEvent(
        new MouseEvent("mouseup", { button: 0, bubbles: true, cancelable: true }),
      );
      document.dispatchEvent(
        new MouseEvent("mouseup", { button: 2, bubbles: true, cancelable: true }),
      );
    }
    attackPointerId = null;
    attackMode = null;
    attackButton.classList.remove("pressed");
    updateMobileCharge(0);
  };
  attackButton.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (!S || b || specialSlingAttack.active || attackPointerId !== null) return;
    attackPointerId = event.pointerId;
    attackMode = "sling";
    attackButton.setPointerCapture?.(event.pointerId);
    attackButton.classList.add("pressed");
    L = "sling";
    Re();
    document.dispatchEvent(
      new MouseEvent("mousedown", { button: 2, bubbles: true, cancelable: true }),
    );
    document.dispatchEvent(
      new MouseEvent("mousedown", { button: 0, bubbles: true, cancelable: true }),
    );
    updateMobileCharge(0.001);
  });
  attackButton.addEventListener("pointerup", finishAttack);
  attackButton.addEventListener("pointercancel", finishAttack);
  attackButton.addEventListener("lostpointercapture", finishAttack);
  addEventListener("blur", () => {
    resetMobileMovement();
    finishRun();
    finishAttack();
  });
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
  const e = mt.player?.position;
  if (!e || playerInCity(-55) || citySheepWaitingForPickup) {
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
function je(t, o = 4200) {
  const n = e("#dangerNotice");
  const localized = window.ShepherdI18n?.tr?.(t) || t;
  (n.textContent = localized),
    clearTimeout(je.timer),
    t &&
      (je.timer = setTimeout(() => {
        n.textContent === localized && (n.textContent = "");
      }, o));
}
let He = !1;
function Ke(reward=15) {
  (ut.respect = Math.min(100, ut.respect + 2 + routeChoice.rewardRespect)),
    (ut.money = Math.min(1e7, ut.money + reward)),
    (ut.thirst = 100),
    ut.hp < 100 && (ut.hp = Math.min(100, ut.hp + 14)),
    e("#thirstHud").classList.add("show"),
    (e("#mission").style.display = "none"),
    Ve(2 + routeChoice.rewardRespect,reward),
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
    const e = mt.player?.position || Z,
      o = Z.clone();
    let n = null,
      s = -1 / 0;
    for (let a = 0; a < 1200; a++) {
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
  { name: "새벽", start: 0, end: 0.1 },
  { name: "아침", start: 0.1, end: 0.28 },
  { name: "점심", start: 0.28, end: 0.43 },
  { name: "오후", start: 0.43, end: 0.64 },
  { name: "저녁", start: 0.64, end: 0.78 },
  { name: "밤", start: 0.78, end: 1 },
];
function Ze(t) {
  return Xe.find((e) => t >= e.start && t < e.end) || Xe[0];
}
function updateRouteChoice(now) {
  const player = mt.player?.position;
  if (!player || playerInCity(-60) || nightWatch.active) return;
  let next = null;
  // The lower Kidron/wadi route is the shortest direct crossing, but exposes
  // the flock to far more predators. The olive ridge is longer and safer.
  if (
    Math.hypot(player.x - ft.x, player.z - ft.z) < ft.r + 360 ||
    Math.hypot(player.x - 1035, player.z - 2380) < 520
  )
    next = {
      id: "water",
      name: "물이 있는 샘길",
      spawnMultiplier: 0.9,
      rewardRespect: 0,
      notice: "샘길: 기혼 샘이나 쉴로악흐에서 양 떼의 갈증을 채울 수 있습니다.",
    };
  else if (player.x > 720 && player.x < 1420)
    next = {
      id: "wadi",
      name: "짧고 위험한 와디 길",
      spawnMultiplier: 1.8,
      rewardRespect: 2,
      notice: "짧은 와디 길: 맹수가 자주 나타나지만 도착 시 존중 보너스를 받습니다.",
    };
  else if (player.x >= 1420 && player.x < 3100)
    next = {
      id: "ridge",
      name: "길고 안전한 올리브산 능선길",
      spawnMultiplier: 0.58,
      rewardRespect: 0,
      notice: "올리브산 능선길: 더 멀지만 맹수 출현이 적습니다.",
    };
  if (!next || routeChoice.id === next.id) return;
  Object.assign(routeChoice, next);
  // Route effects remain active, but entering a road no longer interrupts play
  // with a feature-description notice.
}
function updateAdaptiveRendering(now) {
  if (!c || !mt.player || now < performanceState.nextAdaptiveQualityAt) return;
  performanceState.nextAdaptiveQualityAt = now + 900;
  const player = mt.player.position;
  const onOliveMount = player.x > 1050 && player.x < 3300;
  const insideCity = playerInCity(-70);
  performanceState.onOliveMount = onOliveMount;
  const consistentlySlow =
    performanceState.slowFrameFor > 1.4 ||
    performanceState.mobileThermalTier > 0;
  const targetRatio = targetPixelRatio(consistentlySlow, onOliveMount, insideCity);
  if (Math.abs(targetRatio - performanceState.currentPixelRatio) > 0.01) {
    performanceState.currentPixelRatio = targetRatio;
    c.setPixelRatio(targetRatio);
  }
  // More haze is used only when the frame rate remains low. This masks the
  // shorter detail range and softens distant flock/background silhouettes at
  // almost no GPU cost.
  // A cheap photographic-focus effect: David and the nearby road remain
  // crisp, while distant scenery loses contrast before it reaches the culling
  // range. This avoids the large heat cost of a depth-of-field post-process.
  const focusedBaseFog = n
    ? insideCity
      ? 0.00052
      : onOliveMount
        ? 0.0005
        : 0.00048
    : performanceState.distantFogDensity;
  const targetFogDensity = consistentlySlow
    ? n
      ? onOliveMount
        ? 0.00062
        : insideCity
          ? 0.0006
          : 0.00057
      : onOliveMount
        ? 0.00059
        : insideCity
          ? 0.00056
          : 0.00054
    : focusedBaseFog;
  if (i.fog)
    i.fog.density = t.MathUtils.lerp(i.fog.density, targetFogDensity, 0.45);
  const targetFar = n
    ? performanceState.mobileThermalTier >= 2
      ? 5400
      : consistentlySlow
        ? 6300
        : 7700
    : consistentlySlow
      ? 7600
      : 9000;
  if (r.far !== targetFar) {
    r.far = targetFar;
    r.updateProjectionMatrix();
  }
  // Spatially merged city cells disappear only after they are already deep in
  // the distance haze. Nearby streets keep the exact same geometry/materials.
  // This is real draw-call culling, not a post-processing blur.
  const cityBatchRange = n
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
    const radius = Math.min(520, batch.userData.batchRadius || 0);
    const distanceHidden =
      dx * dx + dz * dz > (cityBatchRange + radius) ** 2;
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
  // Nearby olive batches retain the optimized authored tree. Distant batches
  // switch to a tiny two-draw silhouette and are softened by fog, so the grove
  // remains visible from Jerusalem without submitting every detailed leaf.
  if (mt.oliveGrove) {
    mt.oliveGrove.children.forEach((batch) => {
      const detailed = batch.userData?.detailedInstances;
      const farGroup = batch.userData?.farGroup;
      if (!detailed || !farGroup) {
        batch.visible = true;
        return;
      }
      const dx = player.x - (batch.userData.centerX || 0);
      const dz = player.z - (batch.userData.centerZ || 0);
      const distanceSq = dx * dx + dz * dz;
      const nearRange = !n ? (consistentlySlow ? 665 : 925) :
        performanceState.mobileThermalTier >= 2
          ? 850
          : consistentlySlow
            ? 1000
            : onOliveMount
              ? 1300
              : 1150;
      const farRange = !n ? 4600 :
        performanceState.mobileThermalTier >= 2
          ? 2750
          : consistentlySlow
            ? 3150
            : 3900;
      const enterDistance = nearRange + (detailed.visible ? 90 : 0);
      const showDetailed = distanceSq < enterDistance * enterDistance;
      const showFar = !showDetailed && distanceSq < farRange * farRange;
      detailed.visible = showDetailed;
      farGroup.visible = showFar;
      batch.visible = showDetailed || showFar;
    });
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
  // Short grass and pebbles occupy only a few pixels at this range.
  const detailRange = n ? (performanceState.mobileThermalTier>=2 ? 800 : 1350) : 2100;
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
function _e(o, n) {
  const frameNow = n * 1000;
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
  updateAdaptiveRendering(frameNow);
  updateRouteChoice(frameNow);
  e("#marketPrompt").classList.toggle("hidden",!nearMarket()||at.active||specialSlingAttack.active);
  if (frameNow >= performanceState.nextAutoSaveAt) {
    performanceState.nextAutoSaveAt = frameNow + 45000;
    oo(!0);
  }
  (function () {
    if (!ct || lt) return;
    ct = !1;
    const t = performance.now();
    if (!(t - ht < 350)) {
      (ht = t), (lt = !0);
      try {
        !(function () {
          if (!S || b || !mt.player || !Array.isArray(mt.rocks)) return;
          if (tryBuySheep()) return;
          if ((Number.isFinite(ut.stones) || (ut.stones = 0), ut.stones >= 25))
            return void eo("돌은 최대 25개까지 지닐 수 있습니다.");
          const t = mt.player.position?.x,
            e = mt.player.position?.z;
          if (!Number.isFinite(t) || !Number.isFinite(e)) return;
          let o = null,
            n = 13225;
          for (const s of [...mt.rocks]) {
            if (!s || !s.visible || !s.position) continue;
            const a = s.position.x - t,
              i = s.position.z - e,
              r = a * a + i * i;
            Number.isFinite(r) && r < n && ((n = r), (o = s));
          }
          if (o) {
            i.remove(o),
              mt.rocks.splice(mt.rocks.indexOf(o), 1),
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
      Number.isFinite(ut.worldTime) || (ut.worldTime = 0.29),
        // One full in-game day now takes 22 real minutes instead of 24.
        // The 9% increase is noticeable without making dusk or night rush by.
        (ut.worldTime = (ut.worldTime + o / 1320) % 1);
      const s = ut.worldTime,
        a = Ze(s);
      if (s<0.64) nightWatch.warned=false;
      if (s>=0.735 && s<0.78 && !nightWatch.warned && !at.active) {
        nightWatch.warned=true;
        eo("해가 지기 전에 양 떼를 모아 야영지로 향하세요.");
      }
      const phaseLabel = e("#timePhaseLabel");
      if (phaseLabel)
        phaseLabel.textContent =
          window.ShepherdI18n?.tr?.(a.name) || a.name;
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
      mt.darkness = z;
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
        const localLights = new Set(
          torchCandidates.slice(0, lightingPerformance.maxLocalPointLights),
        );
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
          o = t.userData.campTorch
            ? "저녁" === a.name
              ? Math.max(0.62, z)
              : "밤" === a.name
                ? Math.max(0.9, z)
                : 0
            : z;
        const showVisual =
          t.userData.campTorch ||
          t.userData.distanceSq <= lightingPerformance.torchVisualDistance ** 2;
        const useRealLight = o > 0.025 && localLights.has(t);
        t.userData.glow.visible = useRealLight;
        (t.userData.glow.intensity =
          useRealLight ? o * (t.userData.campTorch ? 4.5 : 3.8) * e : 0),
          (t.userData.flame.material.opacity = o * (0.78 + 0.18 * e)),
          (t.userData.flame.scale.y = 0.88 + 0.18 * e),
          (t.visible = o > 0.025 && showVisual);
        }
      }
      if (mt.staffNightLight?.userData) {
        const t = mt.staffNightLight,
          e =
            0.88 +
            0.12 * Math.sin(15 * n + t.userData.phase) +
            0.06 * Math.sin(31 * n),
          o = ["저녁", "밤", "새벽"].includes(a.name) ? Math.max(0.78, z) : 0;
        (t.userData.glow.intensity = 490 * o * e),
          (t.userData.flame.visible = !mt.updateAtmosphere),
          (t.userData.flame.material.opacity = o * (0.84 + 0.12 * e)),
          (t.userData.flame.scale.y = 0.92 + 0.18 * e),
          (t.visible = o > 0.02);
      }
      if (mt.templeNightLight) {
        const playerPosition = mt.player?.position;
        const nearTemple =
          !!playerPosition &&
          Math.hypot(playerPosition.x + 100, playerPosition.z + 2050) < 1180;
        const templeDarkness =
          ["저녁", "밤", "새벽"].includes(a.name) ? z : 0;
        mt.templeNightLight.visible =
          nearTemple && templeDarkness > 0.025;
        mt.templeNightLight.intensity = mt.templeNightLight.visible
          ? 2.75 * templeDarkness
          : 0;
      }
      // Strong blue daylight sky.  The distant mountain meshes use their own
      // fog-free materials, so their authored colours remain untouched.
      const D = Ye(1516347, 4034513, l).lerp(new t.Color(4886441), 0.18 * v),
        S = Ye(3687517, 7715304, l).lerp(new t.Color(9432036), 0.26 * v),
        b = Ye(4936551, 13032941, l).lerp(new t.Color(14542066), 0.34 * v);
      if (
        (p &&
          (p.uniforms.top.value.copy(D),
          p.uniforms.middle.value.copy(S),
          p.uniforms.bottom.value.copy(b)),
        i.background.copy(D.clone().lerp(S, 0.5)),
        i.fog.color.copy(b.clone().lerp(S, 0.35)),
        h)
      ) {
        const e = (s - 0.25) * Math.PI * 2;
        h.position.set(
          1500 * Math.cos(e),
          150+1250*l,
          850 * Math.sin(e),
        ),
          h.target.position.copy(mt.player.position),
          h.position.add(h.target.position),
          (h.intensity = 0.34 + 2.72 * l),
          h.color.copy(
            Ye(10200776, 16769187, l).lerp(new t.Color(16756088), 0.5 * v),
          );
        const needsSunShadow =
          !IS_MOBILE_DEVICE && l > 0.16 && performanceState.slowFrameFor <= 1.4;
        if (lightingPerformance.sunShadowEnabled !== needsSunShadow) {
          lightingPerformance.sunShadowEnabled = needsSunShadow;
          h.castShadow = needsSunShadow;
          c.shadowMap.needsUpdate = needsSunShadow;
          lightingPerformance.nextSunShadowUpdateAt = 0;
        }
        if (
          needsSunShadow &&
          n * 1000 >= lightingPerformance.nextSunShadowUpdateAt
        ) {
          const playerInsideCity = !!mt.player &&
            playerInCity(-70);
          lightingPerformance.nextSunShadowUpdateAt =
            n * 1000 + (playerInsideCity ? 520 : 360);
          c.shadowMap.needsUpdate = true;
        }
      }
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
      if (
        (d &&
          ((d.intensity = 0.66 + 1.56 * l),
          d.color.copy(Ye(5400719, 13098736, l)),
          d.groundColor.copy(Ye(3813680, 6243373, l))),
        u)
      ) {
        const t = (s - 0.25) * Math.PI * 2;
        u.position.set(
          3e3 * Math.cos(t),
          1800 * Math.sin(t),
          -2300 * Math.sin(t),
        ),
          (u.visible = l > 0.04),
          (u.material.opacity = 0.35 + 0.45 * l),
          u.lookAt(r.position);
      }
      m &&
        w &&
        w.gain.linearRampToValueAtTime(
          y ? 0.07 + 0.06 * (1 - l) : 0,
          m.currentTime + 0.2,
        ),
        y &&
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
      if (frameNow < performanceState.nextRegionUiAt) return;
      performanceState.nextRegionUiAt =
        frameNow + (IS_MOBILE_DEVICE ? 260 : 120);
      const o = playerInCity(-70),
        n = e("#jerusalemLandmark");
      n && n.classList.toggle("show", o),
        zt(t.x, t.z, 135)
          ? Qt("성전산")
          : o
            ? Qt("예루샬라임 성내")
            : t.x > 520
              ? Qt("키드론 골짜기")
              : Qt("예루샬라임 주변 광야");
    })(),
    (function () {
      const e = mt.player;
      if (
        !e ||
        !mt.jerusalem ||
        !mt.jerusalem.visible ||
        A === 2 ||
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
      const o = e.position.clone().sub(r.position),
        n = o.length(),
        raycaster = performanceState.occlusionRaycaster;
      raycaster.set(r.position, o.normalize()),
        (raycaster.near = 0),
        (raycaster.far = Math.max(0, n - 28));
      const s = raycaster.intersectObjects(mt.jerusalem.children, !0);
      for (const t of s) {
        const e = t.object;
        e?.isMesh &&
          !e.userData.cityStaticBatch &&
          !e.userData.distanceHidden &&
          !e.userData.neverOcclude &&
          t.distance > 45 &&
          t.distance < n - 25 &&
          e.geometry?.parameters?.height < 260 &&
          ((e.visible = !1),
          (e.userData.cameraHidden = !0),
          performanceState.hiddenCameraMeshes.push(e));
      }
    })(),
    (function (e) {
      const o = mt.player;
      if (!o) return;
      if (((k = Math.max(0, k - e)), o.userData.staff))
        if (o.userData.staffSwing > 0) {
          o.userData.staffSwing = Math.max(0, o.userData.staffSwing - e);
          const swingProgress = 1 - o.userData.staffSwing / 0.36;
          const swingAmount = Math.sin(swingProgress * Math.PI);
          const staff = o.userData.staff;
          if (staff.userData.baseQuaternion) {
            staff.quaternion
              .copy(staff.userData.baseQuaternion)
              .multiply(
                new t.Quaternion().setFromEuler(
                  new t.Euler(
                    0.35 * swingAmount,
                    0,
                    1.45 * swingAmount,
                    "XYZ",
                  ),
                ),
              );
          } else {
            (staff.rotation.z = 1.45 * swingAmount - 0.45),
              (staff.rotation.x = 0.35 * swingAmount);
          }
        } else {
          const staff = o.userData.staff;
          if (staff.userData.baseQuaternion) {
            staff.quaternion.slerp(
              staff.userData.baseQuaternion,
              Math.min(1, 12 * e),
            );
          } else {
            (staff.rotation.z = t.MathUtils.lerp(
              staff.rotation.z,
              -0.025,
              Math.min(1, 10 * e),
            )),
              (staff.rotation.x *= Math.max(0, 1 - 10 * e));
          }
        }
      if (IS_MOBILE_DEVICE) {
        // Direction is applied immediately; only speed receives a short ramp.
        // The old angular cap made the vector lag behind the visible knob and
        // was the main source of delayed or opposite-feeling steering.
        const magnitudeResponse = 1 - Math.exp(-12.5 * e);
        mobileInput.magnitude = t.MathUtils.lerp(
          mobileInput.magnitude,
          mobileInput.targetMagnitude,
          magnitudeResponse,
        );
        if (mobileInput.active && mobileInput.steeringInitialized)
          mobileInput.steeringAngle = mobileInput.targetSteeringAngle;
        mobileInput.forward =
          Math.cos(mobileInput.steeringAngle) * mobileInput.magnitude;
        mobileInput.strafe =
          Math.sin(mobileInput.steeringAngle) * mobileInput.magnitude;
      }
      const forwardInput = t.MathUtils.clamp(
          (K.KeyW ? 1 : 0) - (K.KeyS ? 1 : 0) + mobileInput.forward,
          -1,
          1,
        ),
        strafeInput = t.MathUtils.clamp(
          (K.KeyD ? 1 : 0) - (K.KeyA ? 1 : 0) + mobileInput.strafe,
          -1,
          1,
        ),
        movementYaw = IS_MOBILE_DEVICE && mobileInput.active ? mobileInput.movementYaw : B,
        a = new t.Vector3(Math.sin(movementYaw), 0, Math.cos(movementYaw)).normalize(),
        i = new t.Vector3(-Math.cos(movementYaw), 0, Math.sin(movementYaw)).normalize(),
        c = (o.position.clone(), new t.Vector3());
      const running = !!K.Space || mobileInput.running;
      const movementMagnitude = mobileInput.active
        ? t.MathUtils.clamp(Math.hypot(forwardInput, strafeInput), 0, 1)
        : 1;
      const hasMovementInput =
        !specialSlingAttack.active &&
        c
          .addScaledVector(a, forwardInput)
          .addScaledVector(i, strafeInput)
          .lengthSq() > 0;
      o.userData.updateLocomotionAnimation?.(
        e,
        hasMovementInput,
        hasMovementInput && running,
      );
      if (hasMovementInput) {
        c.normalize();
        const r = Math.atan2(c.x, c.z);
        if (IS_MOBILE_DEVICE) mobileInput.desiredWorldHeading = r;
        const moveSpeed =
            (running ? 310 : 145) *
            (G ? 0.55 : 1) *
            Math.max(0.18, movementMagnitude),
          moveStep = c.clone().multiplyScalar(moveSpeed * e);
        movePlayerWithSweptCollision(o, moveStep);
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
      // Entering the actual Temple courtyard restores David's energy once per
      // visit. Leaving the court rearms the blessing for a later damaged visit.
      if (dt) {
        const insideTempleCourt =
          o.position.x >= dt.courtXMin &&
          o.position.x <= dt.courtXMax &&
          o.position.z >= dt.courtZMin &&
          o.position.z <= dt.courtZMax;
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
      // Altar fail-safe: when crossing the scanned model's rim, never allow the
      // player to drop into its hollow visual shell.  The stair remains the normal
      // approach, while any position still inside the square footprint resolves
      // to the real, reinforced top surface.
      if (dt) {
        const insideAltar =
          Math.abs(o.position.x - dt.altarX) <= dt.altarHalfX - 2 &&
          Math.abs(o.position.z - dt.altarZ) <= dt.altarHalfZ - 2;
        const altarStandingY = dt.altarTopY + pt;
        if (
          insideAltar &&
          o.position.y < altarStandingY - 8 &&
          o.position.y > dt.courtSurfaceY + pt - 12
        ) {
          o.position.y = altarStandingY;
          o.userData.verticalVelocity = 0;
          o.userData.grounded = true;
        }
      }
      updatePlayerHeight(o, e, !specialSlingAttack.active && N);
      N = false;
      h.position.y = t.MathUtils.lerp(h.position.y, o.userData.grounded ? 0 : 5,
        Math.min(1, (o.userData.grounded ? 12 : 10) * e));
      if (!o.userData.grounded)
        h.rotation.x = t.MathUtils.lerp(h.rotation.x, -0.1, Math.min(1, 8 * e));
      (o.position.x = t.MathUtils.clamp(o.position.x, -3720, 3720)),
        (o.position.z = t.MathUtils.clamp(o.position.z, -3720, 3720)),
        o.userData.lastSafePosition?.copy(o.position),
        o.position.x > 3300 && (o.position.x = 3300);
      if (IS_MOBILE_DEVICE) {
        A = 3;
        const mobileAimPitch = G ? -0.56 : -Math.PI / 4;
        I = t.MathUtils.lerp(I, mobileAimPitch, Math.min(1, 5.2 * e));
        if (hasMovementInput) {
          const cameraTurn =
            t.MathUtils.euclideanModulo(
              mobileInput.desiredWorldHeading - B + Math.PI,
              2 * Math.PI,
            ) -
            Math.PI;
          const insideCitySteering = playerInCity(-55);
          // Camera inertia is intentionally heavier than David's movement.
          // Movement direction is immediate, but the view follows with a
          // capped, predictable pan and is even calmer inside Jerusalem.
          const maximumCameraTurn = (insideCitySteering ? 1.85 : 2.35) * e;
          const weightedCameraTurn = cameraTurn * (1 - Math.exp(-5.7 * e));
          B += t.MathUtils.clamp(
            weightedCameraTurn,
            -maximumCameraTurn,
            maximumCameraTurn,
          );
          B = t.MathUtils.euclideanModulo(B + Math.PI, Math.PI * 2) - Math.PI;
        }
      }
      const d = F[A],
        mobileFocusedAim = IS_MOBILE_DEVICE && G,
        p = G && !IS_MOBILE_DEVICE
          ? 92
          : mobileFocusedAim
            ? 154
            : IS_MOBILE_DEVICE
              ? 340
              : d.distance,
        u = G && !IS_MOBILE_DEVICE
          ? 78
          : mobileFocusedAim
            ? 116
            : IS_MOBILE_DEVICE
              ? 340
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
        x = new t.Vector3(o.position.x, o.position.y + 58, o.position.z),
        g = G && !IS_MOBILE_DEVICE ? i.clone().multiplyScalar(20) : new t.Vector3();
      x.add(g);
      const mobileFollowView = IS_MOBILE_DEVICE,
        v = !mobileFollowView && !G && F[A].firstPerson,
        z = new t.Vector3(
          o.position.x,
          o.position.y + (v ? 74 : G ? 55 : 68),
          o.position.z,
        ).add(g);
      // Smooth only small vertical footstep changes in third person.
      if (!mobileFollowView && !v && !G && o.userData.grounded) {
        const last=o.userData.cameraFloor ?? z.y;
        if (Math.abs(last-z.y)<24) z.y=t.MathUtils.lerp(last,z.y,1-Math.exp(-30*e));
      }
      o.userData.cameraFloor=z.y;
      let D;
      if (mobileFollowView) {
        const flatForward = new t.Vector3(Math.sin(B), 0, Math.cos(B));
        D = new t.Vector3(
          o.position.x - flatForward.x * R,
          o.position.y + V,
          o.position.z - flatForward.z * R,
        );
      } else if (v) {
        D = z.clone().addScaledVector(y, 9);
      } else {
        D = z.clone().addScaledVector(y, -R);
        D.y += G ? 8 : 3 === A ? 34 : 24;
      }
      if (!v && !specialSlingAttack.active) shortenCameraBoom(z,D);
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
        mobileFollowView ? r.position.lerp(D,f) : r.position.copy(D);
      const b = mobileFollowView
        ? new t.Vector3(
            o.position.x + Math.sin(B) * (mobileFocusedAim ? 330 : 150),
            o.position.y + (mobileFocusedAim ? 76 : 58),
            o.position.z + Math.cos(B) * (mobileFocusedAim ? 330 : 150),
          )
        : z.clone().addScaledVector(y, 520);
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
        })(),
        r.updateMatrixWorld(),
        (o.visible = mobileFollowView || !(G || (!G && F[A].firstPerson))),
        mt.aimRig)
      ) {
        mt.aimRig.visible = G && !mobileFollowView;
        const t = mt.aimRig.userData.sling;
        const shoulder = mt.aimRig.userData.rightShoulder;
        const elbow = mt.aimRig.userData.rightElbow;
        const spinAxis = mt.aimRig.userData.slingSpinAxis;
        const spinning = G && P;
        const phase = performance.now() * 0.014;
        const releaseStartedAt = mt.aimRig.userData.slingReleaseStartedAt || 0;
        const releaseAge = performance.now() - releaseStartedAt;
        const releasing = G && releaseAge >= 0 && releaseAge < 300;
        const releaseT = releasing
          ? Math.max(0, Math.min(1, releaseAge / 300))
          : 0;
        // Fast forward cast for the first half, then a softer return.  This is
        // deliberately separate from the backward preparation orbit: the hand
        // does not continuously circle with the sling.
        const castEnvelope = releasing
          ? releaseT < 0.46
            ? Math.sin((releaseT / 0.46) * Math.PI * 0.5)
            : Math.cos(((releaseT - 0.46) / 0.54) * Math.PI * 0.5)
          : 0;
        if (t) {
          // Clockwise on-screen motion (left side rising, top moving right)
          // is the player's backward preparation rotation in this right-hand
          // first-person view.  The slightly tilted, mostly camera-facing
          // axis makes the full pouch orbit legible instead of collapsing to
          // a thin depth-line.  Release remains a separate forward cast.
          const orbitAngle = spinning
            ? -phase
            : releasing
              ? -castEnvelope * 0.92
              : 0;
          if (spinAxis) t.quaternion.setFromAxisAngle(spinAxis, orbitAngle);
        }
        if (shoulder) {
          shoulder.rotation.z = -0.1 - castEnvelope * 0.05;
          shoulder.rotation.x = -0.05 + castEnvelope * 0.2;
          shoulder.rotation.y = -0.06 - castEnvelope * 0.07;
        }
        if (elbow) {
          elbow.rotation.z = -0.04 + castEnvelope * 0.06;
          elbow.rotation.x = castEnvelope * 0.2;
        }
        const loadedStone = mt.aimRig.userData.slingStone;
        if (loadedStone)
          loadedStone.visible = G && ut.stones > 0 && !(releasing && releaseAge < 175);
          (mt.aimRig.rotation.z = 0);
      }
      updateSpecialSlingAttack(e, performance.now());
    })(o),
    (function (e, o) {
      updateJerusalemBuildingLOD();
      updateJerusalemSheepHold(),
        updateSouthGateGuard(e),
        y && !K.KeyZ && Math.random() < 0.012 * e && kt("sheep");
      if (IS_MOBILE_DEVICE) {
        // Flock navigation performs collision sweeps and pair separation. Run
        // it on two of every three 30 FPS frames and compensate the elapsed
        // time, reducing its CPU/heat cost by roughly one third without
        // changing travel speed or the visible animation rate.
        performanceState.sheepUpdatePhase =
          (performanceState.sheepUpdatePhase + 1) % 3;
        if (performanceState.sheepUpdatePhase === 0) return;
        e *= 1.5;
      }
      const n = mt.player;
      const night = Ze(ut.worldTime).name==="밤";
      const spread = night ? 78 : 110;
      const activePredators = mt.enemies.filter(
        (enemy) => enemy.userData.hp > 0 && enemy.userData.type !== "bandit",
      );
      // Include resting sheep, which skip the regular movement loop.
      if (night && activePredators.length && frameNow>=(nightWatch.nextBleat||0)) {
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
          let i = s.userData.target;
          const now = performance.now();
          if (nightWatch.active) {
            if (!s.userData.nightCampPosition)
              s.userData.nightCampPosition = s.position.clone();
            s.position.x = s.userData.nightCampPosition.x;
            s.position.z = s.userData.nightCampPosition.z;
            s.position.y = te(s.position.x, s.position.z) + 1;
            s.userData.target?.set?.(0, 0, 0);
            s.userData.recallUntil = 0;
            s.userData.urgeUntil = 0;
            s.userData.stuckTime = 0;
            s.userData.lostSince = 0;
            if (s.userData.legs)
              for (const leg of s.userData.legs)
                leg.rotation.z *= Math.max(0, 1 - 8 * e);
            updateRiggedAnimalAnimation(s, false, 0, false);
            return;
          } else if (s.userData.nightCampPosition) {
            s.userData.nightCampPosition = null;
          }
          // While Z remains held, keep each running slot centred on David.
          // Updating the target here lets the flock follow a moving/running
          // player without retriggering either the notice or the bleat.
          if (K.KeyZ && !s.userData.safeHold) {
            const recallAngle =
              (a / Math.max(1, mt.sheep.length)) * Math.PI * 2;
            s.userData.target.set(
              n.position.x + 90 * Math.sin(recallAngle),
              0,
              n.position.z + 90 * Math.cos(recallAngle),
            );
            s.userData.recallUntil = now + 250;
            s.userData.stuckTime = 0;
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
            const rushCount = Math.max(
              1,
              s.userData.mobileRushCount || mt.sheep.length,
            );
            const rushAngle =
              ((s.userData.mobileRushSlot || 0) / rushCount) * Math.PI * 2;
            s.userData.target.set(
              n.position.x + 76 * Math.sin(rushAngle),
              0,
              n.position.z + 76 * Math.cos(rushAngle),
            );
            s.userData.recallUntil = now + 350;
            s.userData.stuckTime = 0;
          }
          // Repair sheep already embedded in the wall (including positions
          // loaded from an older save) before any steering or flock separation.
          if (
            !s.userData.safeHold &&
            isNearJerusalemWall(s.position) &&
            Yt(s.position.x, s.position.z, 90)
          ) {
            const escape = findSheepWallEscape(s.position, 38);
            if (escape) {
              s.position.set(escape.x, te(escape.x, escape.z) + 1, escape.z);
              s.userData.lastPos.copy(s.position);
              s.userData.cityPath = null;
              s.userData.stuckTime = 0;
              s.userData.rescueAttempts = 0;
            }
          }
          // Resolve flock overlap once per pair. Sheep keep their own physical
          // footprint instead of oscillating into the same point while idle or
          // gathering around David.
          for (let otherIndex = a + 1; otherIndex < mt.sheep.length; otherIndex++) {
            const other = mt.sheep[otherIndex];
            if (!other || other.userData.safeHold !== s.userData.safeHold) continue;
            let separationX = other.position.x - s.position.x;
            let separationZ = other.position.z - s.position.z;
            let separationDistance = Math.hypot(separationX, separationZ);
            const minimumSpacing = 64;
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
            if (!isSheepBlockedAt(sCandidate, isNearJerusalemWall(s.position) ? 34 : 18)) {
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
                isNearJerusalemWall(other) ? 34 : 18,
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
          if (mobileFlockRush) {
            s.userData.fear = Math.max(0, (s.userData.fear || 0) - e * 3.2);
            i = s.userData.target;
          } else if ((s.userData.fear || 0) > 0.18 && !s.userData.safeHold) {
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
              n.position.x - spread + spread * Math.sin(t),
              0,
              n.position.z - spread + spread * Math.cos(t),
            );
          }
          const baseGoalX = i.x;
          const baseGoalZ = i.z;
          const followsCityRoad =
            !s.userData.safeHold &&
            (Kt(s.position.x, s.position.z, -55) ||
              playerInCity(-55));
          if (followsCityRoad) {
            if (jt(s.position, 22)) {
              const clearRoadPoint = nearestClearCityRoadPoint(
                s.position.x,
                s.position.z,
                28,
              );
              if (clearRoadPoint) {
                s.position.x = clearRoadPoint.x;
                s.position.z = clearRoadPoint.z;
                s.position.y = te(clearRoadPoint.x, clearRoadPoint.z) + 1;
                s.userData.cityPath = null;
              }
            }
            const goalMoved =
              !s.userData.cityPathGoal ||
              Math.hypot(
                baseGoalX - s.userData.cityPathGoal.x,
                baseGoalZ - s.userData.cityPathGoal.z,
              ) > 80;
            if (
              !s.userData.cityPath?.length ||
              goalMoved ||
              performance.now() > (s.userData.cityPathRefreshAt || 0)
            ) {
              s.userData.cityPath = makeCitySheepPath(
                s.position.x,
                s.position.z,
                baseGoalX,
                baseGoalZ,
              );
              s.userData.cityPathIndex = 0;
              s.userData.cityPathGoal = { x: baseGoalX, z: baseGoalZ };
              s.userData.cityPathRefreshAt = performance.now() + 1100;
            }
            while (
              s.userData.cityPathIndex <
                Math.max(0, s.userData.cityPath.length - 1) &&
              Math.hypot(
                s.position.x -
                  s.userData.cityPath[s.userData.cityPathIndex].x,
                s.position.z -
                  s.userData.cityPath[s.userData.cityPathIndex].z,
              ) < 34
            ) {
              s.userData.cityPathIndex++;
            }
            i =
              s.userData.cityPath[s.userData.cityPathIndex] ||
              closestPointOnCityRoad(baseGoalX, baseGoalZ) ||
              i;
          } else {
            s.userData.cityPath = null;
            s.userData.cityPathIndex = 0;
            s.userData.cityPathGoal = null;
          }
          const r = i,
            c = r.x - s.position.x,
            l = r.z - s.position.z,
            h = Math.hypot(c, l),
            d = (s.userData.recallUntil || 0) > performance.now();
          const flockRunning = !!K.KeyZ || mobileFlockRush;
          if (h > 18) {
            const o =
              flockRunning
                ? 310
                : (s.userData.fear || 0) > 0.18
                  ? 98 + 52 * s.userData.fear
                  : (s.userData.urgeUntil || 0) > performance.now()
                    ? 112
                  : d
                    ? 82
                    : 58;
            let moveX = s.position.x;
            let moveZ = s.position.z;
            const desiredAngle = Math.atan2(l, c);
            const turnOrder = followsCityRoad
              ? [0, 0.28, -0.28, 0.52, -0.52, 0.82, -0.82, 1.2, -1.2]
              : [0, 0.48, -0.48, 0.9, -0.9, 1.45, -1.45];
            const clearance = isNearJerusalemWall(s.position)
              ? 38
              : followsCityRoad
                ? 28
                : 16;
            const openMountain =
              performanceState.onOliveMount && !followsCityRoad;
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
              const fullStepX = Math.cos(angle) * o * e;
              const fullStepZ = Math.sin(angle) * o * e;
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
            const f = s.position.distanceTo(s.userData.lastPos || s.position);
            if (
              ((s.userData.stuckTime =
                f < 0.25 ? (s.userData.stuckTime || 0) + e : 0),
              f > 0.8 && (s.userData.rescueAttempts = 0),
              s.userData.stuckTime > (d ? 2.2 : 4.5))
            ) {
              (s.userData.rescueAttempts =
                (s.userData.rescueAttempts || 0) + 1),
                (s.userData.lostSince =
                  s.userData.lostSince || performance.now()),
                Ne();
              const t = (a / Math.max(1, mt.sheep.length)) * Math.PI * 2,
                cityRescue = followsCityRoad
                  ? nearestClearCityRoadPoint(
                      s.position.x,
                      s.position.z,
                      26,
                    )
                  : null,
                e =
                  cityRescue ||
                  _t(
                    n.position.x + 92 * Math.sin(t),
                    n.position.z + 92 * Math.cos(t),
                  );
              s.userData.target.set(e.x, 0, e.z),
                ((followsCityRoad &&
                  s.userData.stuckTime > 1.1 &&
                  s.userData.rescueAttempts >= 2) ||
                  (performance.now() - s.userData.lostSince > 3e4 &&
                    s.userData.rescueAttempts >= 6)) &&
                  (s.position.set(e.x, te(e.x, e.z) + 1, e.z),
                  s.userData.lastPos.copy(s.position),
                  (s.userData.cityPath = null),
                  (s.userData.rescueAttempts = 0),
                  (s.userData.lostSince = 0)),
                (s.userData.stuckTime = 0);
            }
            s.userData.lastPos.copy(s.position);
          } else
            s.userData.target.lengthSq() > 0 &&
              !s.userData.safeHold &&
              (s.userData.target.set(0, 0, 0), (s.userData.recallUntil = 0));
          const p = h > 18;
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
            false,
          );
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
          s.position.y = te(s.position.x, s.position.z) + 1 + u;
        }),
        mt.sheep.some(
          (t) =>
            t.position.distanceTo(n.position) > 680 ||
            (t.userData.stuckTime || 0) > 3.5 ||
            (t.userData.lostSince &&
              performance.now() - t.userData.lostSince > 1800),
        ))
      )
        Ne();
      else {
        nt = !1;
        for (const t of mt.sheep)
          t.position.distanceTo(n.position) < 420 && (t.userData.lostSince = 0);
      }
    })(o, n),
    updateKohen(o),
    updateCityCitizens(o),
    (function (t) {
      j > 0 && (j -= t);
      const e = playerInCity(-80);
      for (const t of mt.enemies)
        e &&
          "bandit" !== t.userData.type &&
          ((t.userData.hp = 0), Ge(t), i.remove(t));
      const playerInTempleCourt =
        e && isInsideTempleCourt(mt.player.position.x, mt.player.position.z);
      if (playerInTempleCourt && O <= 0) {
        O = Oe(true);
        H = false;
        je("");
      }
      0 === mt.enemies.length &&
        ((O -= t),
        O <= 18 &&
          O > 0 &&
          !H &&
          !playerInTempleCourt &&
          ((H = !0),
          kt("danger"),
          Ut(118, 0.42, 0.055, "sawtooth", -35),
          je(
            e
              ? "성 안에서 강도의 기척이 느껴집니다."
              : "멀리서 맹수의 기척이 느껴집니다.",
            5200,
          )),
        O <= 0 &&
          j <= 0 &&
          !(e && isInsideTempleCourt(mt.player.position.x, mt.player.position.z)) &&
          ((function () {
            const t = mt.player.position,
              e = playerInCity(-80),
              o = Math.random(),
              n = e
                ? "bandit"
                : o < 0.24
                  ? "lion"
                  : o < 0.7
                    ? "wolf"
                    : "fox",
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
            for (let o = 0; o < s; o++) {
              let s, i, foundStreet = false;
              for (let n = 0; n < 80; n++) {
                const n = Math.random() * Math.PI * 2,
                  a = e
                    ? 360 + 260 * Math.random()
                    : 720 + 420 * Math.random() + 50 * o;
                (s = t.x + Math.sin(n) * a), (i = t.z + Math.cos(n) * a);
                const r = Yt(s, i, -90);
                if (e && r && isBanditStreetPointClear(s, i, 38)) {
                  foundStreet = true;
                  break;
                }
                if (!e && !r) break;
              }
              // Do not create a robber inside geometry when no street point
              // can be resolved around the player in this frame.
              if (e && !foundStreet) continue;
              const r = Pe(n);
              (r.userData.packId = a), r.position.set(s, te(s, i) + 1, i);
            }
            // A city robbery cancels the guard's wanted-star state. Robbers
            // and the guard never share one pursuit state.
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
          (O = 1 / 0)));
      const availableSheep = mt.sheep.filter((sheep) => !sheep.userData.safeHold);
      for (const e of mt.enemies) {
        e.userData.mixer?.update(t);
        if (e.userData.hp <= 0) continue;
        if (
          ("bandit" === e.userData.type) !==
          Yt(e.position.x, e.position.z, -70)
        ) {
          (e.userData.hp = 0), Ge(e), i.remove(e);
          continue;
        }
        if (
          e.userData.type === "bandit" &&
          isInsideTempleCourt(e.position.x, e.position.z, 12)
        ) {
          e.userData.hp = 0;
          Ge(e);
          i.remove(e);
          continue;
        }
        const now = frameNow;
        let o = e.userData.targetEntity;
        const isAnimal = e.userData.type !== "bandit";
        const validSheep = availableSheep;
        const targetInvalid =
          !o ||
          (o !== mt.player && !mt.sheep.includes(o)) ||
          (o !== mt.player && o.userData.safeHold);
        if (targetInvalid || now >= (e.userData.nextTargetAt || 0)) {
          if (isAnimal && validSheep.length && Math.random() < 0.58) {
            o = validSheep[Math.floor(Math.random() * validSheep.length)];
          } else {
            o = mt.player;
          }
          e.userData.targetEntity = o;
          e.userData.nextTargetAt = now + 2500 + Math.random() * 3000;
        }
        if (!o) o = mt.player;
        const banditBlockedByTemple =
          e.userData.type === "bandit" &&
          o === mt.player &&
          isInsideTempleCourt(mt.player.position.x, mt.player.position.z);
        const s = o.position.x - e.position.x,
          a = o.position.z - e.position.z,
          r = Math.hypot(s, a);
        if (e.userData.walkAction)
          e.userData.walkAction.paused = r <= 42 || banditBlockedByTemple;
        if (isAnimal)
          updateRiggedAnimalAnimation(
            e,
            r > 42,
            r > 42 ? Math.min(1, e.userData.speed / 88) : 0,
            r <= 42,
          );
        if (r > 42 && !banditBlockedByTemple) {
          if (e.userData.type === "bandit") {
            moveBanditAlongStreets(e, o, t);
          } else {
            const stepX = (s / r) * e.userData.speed * t;
            const stepZ = (a / r) * e.userData.speed * t;
            const fullX = e.position.x + stepX;
            const fullZ = e.position.z + stepZ;
            if (!jt({ x: fullX, z: fullZ }, 12)) {
              e.position.x = fullX;
              e.position.z = fullZ;
            }
            e.rotation.y = Math.atan2(s, a);
          }
        } else if (o === mt.player) {
          // Ground pursuers cannot reach David through an elevated roof.
          const onPlatform = samplePlayerSurface(o.position.x, o.position.z, o.position.y) >
            te(o.position.x, o.position.z) + 0.001;
          if (!ut.invincible && !onPlatform) {
            ut.hp -= 8.5 * t;
            triggerCombatFeedback("damage");
          }
        } else if (isAnimal && now >= (e.userData.nextSheepAttackAt || 0)) {
          damageSheep(o, e);
          e.userData.nextSheepAttackAt = now + 2000;
        }
        e.position.y = te(e.position.x, e.position.z) + 1;
        if (e.userData.type === "bandit" && e.userData.banditRig) {
          const rig = e.userData.banditRig;
          const moving = r > 42 && !banditBlockedByTemple;
          const phase = (e.userData.importedModelPhase +=
            t * (moving ? 8.5 : 2.25));
          Object.values(rig).forEach((entry) => {
            entry.bone.rotation.copy(entry.base);
          });
          const apply = (name, axis, amount) => {
            const entry = rig[name];
            if (entry) entry.bone.rotation[axis] = entry.base[axis] + amount;
          };
          if (moving) {
            const stride = Math.sin(phase) * 0.48;
            apply("L_Thigh", "x", stride);
            apply("R_Thigh", "x", -stride);
            apply("L_Calf", "x", Math.max(0, -stride) * 0.45);
            apply("R_Calf", "x", Math.max(0, stride) * 0.45);
            apply("L_Upperarm", "x", -stride * 0.62);
            apply("R_Upperarm", "x", stride * 0.62);
            apply("Spine01", "z", Math.sin(phase * 0.5) * 0.035);
          } else {
            const threat = Math.sin(phase * 2.1);
            apply("L_Upperarm", "z", -0.42 - threat * 0.16);
            apply("R_Upperarm", "z", 0.42 + threat * 0.16);
            apply("L_Forearm", "x", -0.35 + threat * 0.12);
            apply("R_Forearm", "x", -0.35 - threat * 0.12);
            apply("Spine02", "x", 0.08 + Math.abs(threat) * 0.05);
            apply("Head", "y", threat * 0.08);
          }
        }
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
              animal.userData.type !== "bandit" &&
              closestPoint.distanceTo(animalPoint) < 48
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
            setTimeout(() => re(!0), 240)),
          !n && !o.userData.special)
        )
          for (const t of mt.enemies)
            if (t.userData.hp > 0 && o.position.distanceTo(t.position) < 35) {
              (t.userData.hp -= o.userData.damage),
                (o.userData.life = 0),
                (ut.skill = Math.min(50, ut.skill + 1)),
                Ae(o.position, "enemy"),
                triggerCombatFeedback("hit"),
                eo(t.userData.label + " 명중!"),
                (n = !0),
                t.userData.hp <= 0 && Ue(t);
              break;
            }
        if (!n && !o.userData.special) {
          const guard = mt.southGateGuard;
          if (
            guard &&
            o.position.distanceTo(
              guard.position.clone().add(new t.Vector3(0, 92, 0)),
            ) < guard.userData.hitRadius
          ) {
            o.userData.life = 0;
            hitSouthGateGuard();
            Ae(o.position, "enemy");
            triggerCombatFeedback("hit");
            n = true;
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
            for (const collider of z) {
              if (
                southernJerusalemUpgrade.projectileColliders.has(collider.type) &&
                colliderBlocksPoint(collider, point, 3)
              ) {
                o.position.copy(point);
                o.userData.life = 0;
                Ae(o.position, "ground");
                n = true;
                break;
              }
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
      (mt.projectiles = mt.projectiles.filter(
        (t) =>
          !(
            t.userData.life <= 0 &&
            (t.userData.trail && i.remove(t.userData.trail), i.remove(t), 1)
          ),
      )),
        (mt.enemies = mt.enemies.filter(
          (t) => !(t.userData.hp <= 0 && (Ge(t), 1)),
        )),
        at.active &&
          !at.hit &&
          at.shotsLeft <= 0 &&
          0 === mt.projectiles.length &&
          setTimeout(() => {
            at.active && re(!1);
          }, 180);
    })(o),
    (function (t) {
      for (const e of mt.effects) {
        e.userData.life -= t;
        const o = 1 - e.userData.life / e.userData.maxLife;
        e.userData.flash.scale.setScalar(1 + 2.5 * o),
          (e.userData.flash.material.opacity = Math.max(0, 1 - 1.35 * o)),
          e.userData.ring.scale.setScalar(1 + 5.5 * o),
          (e.userData.ring.material.opacity = Math.max(0, 0.9 - 1.2 * o));
        for (const n of e.children)
          n.userData.vel &&
            (n.position.addScaledVector(n.userData.vel, t),
            (n.userData.vel.y -= 70 * t),
            (n.material.opacity = Math.max(0, 1 - o)));
      }
      mt.effects = mt.effects.filter(
        (t) => !(t.userData.life <= 0 && (i.remove(t), 1)),
      );
    })(o),
    (function () {
      if (
        IS_MOBILE_DEVICE &&
        frameNow < performanceState.nextEnemyHealthUiAt
      )
        return;
      performanceState.nextEnemyHealthUiAt =
        frameNow + (IS_MOBILE_DEVICE ? 100 : 0);
      const t = mt.player;
      if (t)
        for (const e of mt.enemies) {
          const o = e.userData.healthUI;
          if (!o) continue;
          const n = e.position.distanceTo(t.position);
          if (!(e.userData.hp > 0 && n < 520)) {
            o.wrap.style.display = "none";
            continue;
          }
          const s = e.position.clone();
          if (((s.y += 75), s.project(r), s.z < -1 || s.z > 1)) {
            o.wrap.style.display = "none";
            continue;
          }
          const i = (0.5 * s.x + 0.5) * a.clientWidth,
            c = (0.5 * -s.y + 0.5) * a.clientHeight;
          (o.wrap.style.left = i + "px"),
            (o.wrap.style.top = c + "px"),
            (o.wrap.style.display = "block"),
            (o.fill.style.width =
              Math.max(0, (e.userData.hp / e.userData.maxHp) * 100) + "%");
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
      if (s || i)
        return (
          (ut.thirst = 100),
          (ut.lowThirstWarned = !1),
          e("#thirstHud").classList.add("show"),
          (e("#thirstBar").style.width = "100%"),
          (e("#thirstValue").textContent = "100"),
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
        (ut.thirst = t.MathUtils.clamp(ut.thirst - o * (100 / 720), 0, 100));
      const r = e("#thirstHud"),
        c = e("#thirstBar"),
        l = e("#thirstValue");
      r.classList.add("show"),
        (c.style.width = ut.thirst + "%"),
        (l.textContent = Math.round(ut.thirst)),
        ut.thirst < 30 &&
          !ut.lowThirstWarned &&
          ((ut.lowThirstWarned = !0),
          eo("양 떼가 심하게 목말라합니다. 다음 물구유를 서둘러 찾으십시오.")),
        ut.thirst > 45 && (ut.lowThirstWarned = !1),
        ut.thirst <= 0 &&
          (ut.thirstFailed ||
            ((ut.thirstFailed = !0),
            (b = !0),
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
      if (ut.missionDone || ut.thirstFailed || at.active) return;
      const phase = Ze(ut.worldTime).name;
      if (nightWatch.active) {
        const mission = e("#mission");
        if (mission) {
          mission.textContent =
            "이 야영지에 머물며 밤이 끝날 때까지 양 떼를 지키십시오.";
          mission.style.display = "block";
        }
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
          eo(bonus ? "양을 모두 지켰습니다! 야간 보너스 10셰켈" :
            "새벽이 되었습니다. 양 떼가 야영지에서 다시 이동을 시작합니다.");
          Ke(bonus ? 25 : 15);
        } else {
          nightWatch.lastPhase = phase;
          const playerDistance = Math.hypot(
            mt.player.position.x - nightWatch.camp.x,
            mt.player.position.z - nightWatch.camp.z,
          );
          if (
            playerDistance > 620 &&
            performance.now() - nightWatch.startedAt > 6000
          ) {
            je("야영지에서 너무 멀리 벗어났습니다. 양 떼 곁으로 돌아가십시오.", 3200);
            nightWatch.startedAt = performance.now();
          }
        }
        return;
      }
      let sheepAtCampCount = 0;
      const campCenter = mt.goalSite?.position || Z;
      for (let sheepIndex = 0; sheepIndex < mt.sheep.length; sheepIndex++) {
        const sheep = mt.sheep[sheepIndex];
        if (
          !Number.isFinite(sheep.position.x) ||
          !Number.isFinite(sheep.position.z)
        ) {
          const angle =
            (sheepIndex / Math.max(1, mt.sheep.length)) * Math.PI * 2;
          const repairX = campCenter.x + Math.sin(angle) * 180;
          const repairZ = campCenter.z + Math.cos(angle) * 180;
          sheep.position.set(repairX, te(repairX, repairZ) + 1, repairZ);
          sheep.userData.lastPos.copy(sheep.position);
        }
        const campDistance = Math.hypot(
          sheep.position.x - campCenter.x,
          sheep.position.z - campCenter.z,
        );
        if (campDistance <= 405) sheep.userData.campArrivalCycle = $;
        else if (campDistance > 540) sheep.userData.campArrivalCycle = -1;
        if (sheep.userData.campArrivalCycle === $) sheepAtCampCount++;
      }
      const requiredSheep = Math.max(1, mt.sheep.length);
      if (sheepAtCampCount < requiredSheep && sheepAtCampCount >= Math.max(1, requiredSheep - 3)) {
        et += o; // simulation seconds, independent of render frequency
        if (et > 2.2) {
          Ne();
          et = 0;
        }
      } else et = 0;
      sheepAtCampCount >= requiredSheep &&
          ("밤" === phase
            ? ((nightWatch.active = !0),
              // Arrive during the first minute of night. Late arrival still
              // completes the watch, but cannot earn an instant dawn bonus.
              (nightWatch.perfect = ut.worldTime <= 0.78+60/1320),
              nightWatch.camp.copy(Z),
              (nightWatch.startedAt = performance.now()),
              (nightWatch.lastPhase = "밤"),
              (nightWatch.sheepLocked = !0),
              mt.sheep.forEach((sheep) => {
                sheep.userData.nightCampPosition = sheep.position.clone();
                sheep.userData.target?.set?.(0, 0, 0);
                sheep.userData.recallUntil = 0;
                sheep.userData.urgeUntil = 0;
              }),
              // Starting the watch changes only flock state. David, camera,
              // pointer lock and pause state are deliberately untouched.
              (O = Math.min(O, Oe(!0))),
              ne(7e3),
              eo("야영지에 도착했습니다. 이곳에서 밤이 끝날 때까지 양 떼를 지키십시오."))
            : ((ut.missionDone = !0), Ke()));
    })(),
    mt.updateAtmosphere?.(n,r,mt.darkness||0,performanceState.mobileThermalTier||0),
    updateRockRespawns(frameNow),
    mt.sheep.length <= 0 && !ut.flockLost && triggerFlockGameOver(),
    ut.hp <= 0 && !ut.flockLost &&
      ((ut.hp = 0),
      e("#gameOver").classList.remove("mission-fail"),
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
      if (G && ut.skill >= 50 && mt.enemies.some((t) => t.userData.hp > 0)) {
        const raycaster = performanceState.targetRaycaster;
        raycaster.setFromCamera(performanceState.targetCenter, r),
          (n = raycaster
            .intersectObjects(mt.enemies, !0)
            .some((t) => t.distance < 1100));
      }
      o.classList.toggle("target-lock", n);
    })(),
    (function () {
      if (frameNow < performanceState.nextMinimapAt) return;
      performanceState.nextMinimapAt = frameNow + (window.document.body.classList.contains("mobile-device") ? 240 : 150);
      const mapWidth = 180,
        mapHeight = 232,
        e = 90,
        mapCenterY = 116,
        mapHalfX = 76,
        mapHalfY = 103;
      s.clearRect(0, 0, mapWidth, mapHeight),
        s.save(),
        s.beginPath(),
        typeof s.roundRect === "function"
          ? s.roundRect(3, 2, mapWidth - 6, mapHeight - 4, 8)
          : s.rect(3, 2, mapWidth - 6, mapHeight - 4),
        s.clip(),
        (s.fillStyle = (() => {
          const parchment = s.createLinearGradient(0, 0, mapWidth, mapHeight);
          parchment.addColorStop(0, "#ead7a5");
          parchment.addColorStop(0.48, "#c6a46b");
          parchment.addColorStop(1, "#e0c58d");
          return parchment;
        })()),
        s.fillRect(0, 0, mapWidth, mapHeight);
      s.save();
      s.globalAlpha = 0.13;
      s.strokeStyle = "#6e4c26";
      s.lineWidth = 0.7;
      for (let fiber = 12; fiber < mapHeight; fiber += 17) {
        s.beginPath();
        s.moveTo(8, fiber + 1.4 * Math.sin(fiber));
        s.bezierCurveTo(
          48,
          fiber - 2,
          124,
          fiber + 2,
          mapWidth - 8,
          fiber - 1,
        );
        s.stroke();
      }
      s.restore();
      const o = mt.player.position,
        n = Math.cos(B),
        a = Math.sin(B),
        i = (t) => {
          const s = t.x - o.x,
            i = t.z - o.z,
            r = s * -n + i * a,
            c = -(s * a + i * n);
          return {
            x: e + (r / W) * mapHalfX,
            z: mapCenterY + (c / W) * mapHalfY,
            dx: s,
            dz: i,
            rx: r,
            rz: c,
          };
        };
      s.fillStyle = "#eee2bc";
      for (const t of mt.sheep) {
        const e = i(t.position);
        Math.hypot(e.dx, e.dz) <= W && s.fillRect(e.x - 1.5, e.z - 1.5, 3, 3);
      }
      s.fillStyle = "#b6302b";
      for (const t of mt.enemies) {
        const e = i(t.position);
        Math.hypot(e.dx, e.dz) <= W && s.fillRect(e.x - 2, e.z - 2, 4, 4);
      }
      s.font = "bold 9px sans-serif";
      for (const t of Ft) {
        const e = i(t),
          o = Math.hypot(e.dx, e.dz);
        // Jerusalem is a permanent landmark: draw its correctly georeferenced
        // wall as soon as any part of the city can enter the minimap radius,
        // even before David crosses a gate.
        const cityReach = Math.max(t.wallRX || t.wallR, t.wallRZ || t.wallR) * 1.1;
        if (o > W + cityReach) continue;
        (s.strokeStyle = "#6a5137"), (s.lineWidth = 2.4), s.beginPath();
        // Project the same perimeter that was used to build the wall and
        // bound resident movement, including the bypass to the north gate.
        southernJerusalemUpgrade.perimeter.forEach((point, index) => {
          const marker = i(point);
          if (index === 0) s.moveTo(marker.x, marker.z);
          else s.lineTo(marker.x, marker.z);
        });
        s.closePath(),
          s.stroke(),
          (s.strokeStyle = "#f0dfb7"),
          (s.lineWidth = 3),
          (s.lineCap = "round"),
          (s.lineJoin = "round");
        for (const [e, o, roadWidth] of getCachedMinimapRoads(t)) {
          const n = i({ x: t.x + e[0], z: t.z + e[1] }),
            a = i({ x: t.x + o[0], z: t.z + o[1] });
          s.lineWidth = Math.max(1.5, Math.min(4.8, (roadWidth / W) * 84));
          s.beginPath(), s.moveTo(n.x, n.z), s.lineTo(a.x, a.z), s.stroke();
        }
        // The residential layer and minimap share these exact lot positions.
        // Drawing compact footprints makes the new street blocks legible
        // without turning the minimap into a dense texture.
        if (t.name === "예루샬라임" && southernJerusalemUpgrade.houses.length) {
          s.fillStyle = "#9c7a4f";
          for (const house of southernJerusalemUpgrade.houses) {
            const marker = i({ x: house.x, z: house.z });
            if (Math.hypot(marker.dx, marker.dz) > W) continue;
            s.fillRect(marker.x - 1.4, marker.z - 1.4, 2.8, 2.8);
          }
        }
        const n = [
          [0, t.wallRZ],
          [0, -t.wallRZ],
          [t.wallRX, -120],
        ];
        s.fillStyle = "#7a5a38";
        for (const [e, o] of n) {
          const n = i({ x: t.x + e, z: t.z + o });
          s.fillRect(n.x - 3, n.z - 3, 6, 6);
        }
        o < 1482 &&
          ((s.fillStyle = "#5d4530"), s.fillText(window.ShepherdI18n?.tr(t.name) || t.name, e.x + 5, e.z - 8));
      }
      const r = i({ x: 70, z: yt });
      if (Math.hypot(r.dx, r.dz) <= 2420) {
        (s.strokeStyle = "#8a6a3f"), (s.lineWidth = 3);
        const t = [
          [-650, -520],
          [650, -520],
          [650, 520],
          [-650, 520],
        ];
        s.beginPath(),
          t.forEach(([t, e], o) => {
            const n = i({ x: 70 + t, z: yt + e });
            0 === o ? s.moveTo(n.x, n.z) : s.lineTo(n.x, n.z);
          }),
          s.closePath(),
          s.stroke(),
          dt?.points &&
            ((s.strokeStyle = "#f0dfb7"),
            (s.lineWidth = 4),
            s.beginPath(),
            dt.points.forEach((t, e) => {
              const o = i(t);
              0 === e ? s.moveTo(o.x, o.z) : s.lineTo(o.x, o.z);
            }),
            s.stroke());
      }
      const c = i(Z),
        l = Math.max(1, Math.hypot(c.dx, c.dz)),
        edgeScale = Math.max(1, Math.abs(c.rx) / W, Math.abs(c.rz) / W),
        p = e + (c.rx / W / edgeScale) * mapHalfX,
        u = mapCenterY + (c.rz / W / edgeScale) * mapHalfY,
        d = Math.atan2(u - mapCenterY, p - e);
      (s.strokeStyle = "#f2d35b"),
        (s.lineWidth = 3),
        s.beginPath(),
        s.arc(p, u, 7, 0, 2 * Math.PI),
        s.stroke(),
        l > W &&
          ((s.fillStyle = "#f2d35b"),
          s.beginPath(),
          s.moveTo(p + 8 * Math.cos(d), u + 8 * Math.sin(d)),
          s.lineTo(p + 8 * Math.cos(d + 2.45), u + 8 * Math.sin(d + 2.45)),
          s.lineTo(p + 8 * Math.cos(d - 2.45), u + 8 * Math.sin(d - 2.45)),
          s.closePath(),
          s.fill()),
        (s.fillStyle = "#203b67"),
        s.beginPath(),
        s.moveTo(e, mapCenterY - 17),
        s.lineTo(e - 7, mapCenterY + 8),
        s.lineTo(e + 7, mapCenterY + 8),
        s.closePath(),
        s.fill();
      const m = i({ x: o.x, z: o.z - 100 }),
        f = Math.hypot(m.rx, m.rz) || 1,
        w = m.rx / f,
        M = m.rz / f;
      (s.fillStyle = "#2d241b"),
        (s.font = "bold 12px sans-serif"),
        s.fillText(
          window.ShepherdI18n?.tr("N") || "N",
          e + (mapHalfX - 9) * w - 4,
          mapCenterY + (mapHalfY - 11) * M + 4,
        ),
        s.restore();
    })();
}
function Je(e, o, n) {
  for (let s = 2; s <= 8; s++) {
    const a = s / 10,
      i = e.x + t.MathUtils.lerp(o[0], n[0], a),
      r = e.z + t.MathUtils.lerp(o[1], n[1], a);
    if (jt(new t.Vector3(i, te(i, r) + 4, r), 8) || he(i, r) > 0.72) return !1;
  }
  return !0;
}
function getCachedMinimapRoads(city) {
  if (performanceState.minimapRoadCacheRevision !== collisionRevision) {
    performanceState.minimapVisibleRoads = Xt.filter(([start, end]) =>
      Je(city, start, end),
    );
    performanceState.minimapRoadCacheRevision = collisionRevision;
  }
  return performanceState.minimapVisibleRoads;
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
    Math.max(0, renderCostMs),
    0.08,
  );

  // Native Android titles can query ADPF thermal headroom; a browser game
  // cannot. Draw calls, submitted triangles, CPU render cost and missed frame
  // deadlines form a conservative local proxy for sustained power demand.
  const interval = performanceState.mobileFrameInterval;
  const pressureRatio = Math.max(
    performanceState.mobileRenderCostMs / Math.max(6.5, interval * 0.36),
    calls / 190,
    triangles / 520000,
    frameDeltaMs / Math.max(1, interval * 1.18),
  );
  const elapsedSeconds = Math.min(0.08, Math.max(0.012, frameDeltaMs / 1000));
  if (pressureRatio > 1) {
    performanceState.mobileThermalPressure +=
      elapsedSeconds * Math.min(2.4, pressureRatio);
  } else {
    performanceState.mobileThermalPressure -= elapsedSeconds * 0.28;
  }
  performanceState.mobileThermalPressure = t.MathUtils.clamp(
    performanceState.mobileThermalPressure,
    0,
    32,
  );
  if (now < performanceState.nextThermalEvaluationAt) return;
  performanceState.nextThermalEvaluationAt = now + 1000;

  const pressure = performanceState.mobileThermalPressure;
  const previousTier = performanceState.mobileThermalTier;
  if (pressure >= 12) performanceState.mobileThermalTier = 2;
  else if (pressure >= 4) performanceState.mobileThermalTier = 1;
  else if (previousTier === 2 && pressure < 7)
    performanceState.mobileThermalTier = 1;
  else if (previousTier === 1 && pressure < 1.5)
    performanceState.mobileThermalTier = 0;

  // 30 and 20 FPS divide evenly into common 60/120 Hz displays. This avoids
  // the uneven 24/27 FPS cadence that feels slower while still consuming GPU.
  performanceState.mobileTargetFps =
    performanceState.mobileThermalTier >= 2 ? 20 : 30;
  performanceState.mobileFrameInterval =
    1000 / performanceState.mobileTargetFps;
  if (previousTier !== performanceState.mobileThermalTier)
    performanceState.nextAdaptiveQualityAt = 0;
}
function Qe() {
  if (!S || b || document.visibilityState === "hidden") return;
  const now = performance.now();
  if (
    n &&
    now - performanceState.lastMobileRenderAt <
      performanceState.mobileFrameInterval - 1
  )
    return;
  performanceState.lastMobileRenderAt = now;
  const frameWorkStartedAt = performance.now();
  const rawDelta = l.getDelta();
  performanceState.lastObservedFrameMs = rawDelta * 1000;
  _e(Math.min(0.045, rawDelta), now / 1e3);
  c.render(i, r);
  const frameCompletedAt = performance.now();
  performanceState.lastMobileFrameCompletedAt = frameCompletedAt;
  updateMobileThermalBudget(
    frameCompletedAt - frameWorkStartedAt,
    rawDelta * 1000,
    frameCompletedAt,
  );
}
function $e() {
  (ut.stones = t.MathUtils.clamp(ut.stones, 0, 25)),
    (ut.respect = t.MathUtils.clamp(ut.respect, 0, 100)),
    (ut.money = t.MathUtils.clamp(ut.money, 0, 1e7)),
    (e("#hpBar").style.width = t.MathUtils.clamp(ut.hp, 0, 100) + "%"),
    (e("#stoneCount").textContent = "돌 " + ut.stones + "/25"),
    (e("#respect").textContent = "존중 " + ut.respect + "/100"),
    (e("#money").textContent =
      ut.money.toLocaleString(
        window.ShepherdI18n?.getLanguage?.() === "he"
          ? "he-IL"
          : window.ShepherdI18n?.getLanguage?.() === "ko"
            ? "ko-KR"
            : "en-US",
      ) + " 셰켈"),
    (function () {
      const e = mt.player;
      if (!e) return;
      let o = e.userData.wealthRobe;
      if (!o) {
        o = new t.Group();
        const n = ge(5973087),
          s = (ge(4069183), ge(13081147)),
          a = new t.Mesh(new t.CylinderGeometry(30, 35, 104, 18, 6), n);
        (a.scale.z = 0.72), (a.position.y = -10), (a.castShadow = !0), o.add(a);
        const i = new t.Mesh(new t.TorusGeometry(17, 3.2, 7, 24), s);
        (i.rotation.x = Math.PI / 2), (i.position.y = 38), o.add(i);
        const r = new t.Mesh(new t.TorusGeometry(34, 2.6, 7, 24), s);
        (r.rotation.x = Math.PI / 2),
          (r.scale.z = 0.72),
          (r.position.y = -62),
          o.add(r);
        const c = new t.Mesh(new t.BoxGeometry(5, 96, 2.4), s);
        c.position.set(0, -12, 25),
          o.add(c),
          (o.visible = !1),
          e.add(o),
          (e.userData.wealthRobe = o);
      }
      o.visible = ut.money >= 5e5;
    })(),
    Re();
}
let to;
function eo(t) {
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
  const state = {
    hp: ut.hp,
    stones: ut.stones,
    quality: ut.quality,
    money: ut.money,
    respect: ut.respect,
    invincible: !!ut.invincible,
    skill: ut.skill,
    missionDone: !!ut.missionDone,
    cheatUsed: !!ut.cheatUsed,
    thirst: ut.thirst,
    worldTime: ut.worldTime,
  };
  return {
    schemaVersion: SAVE_SCHEMA_VERSION,
    version: Wt,
    savedAt: Date.now(),
    language: window.ShepherdI18n?.getLanguage?.() || "en",
    state,
    weapon: L,
    supplies: {...bag},
    cameraMode: A,
    view: { yaw: B, pitch: I },
    missionCycle: $,
    goal: { x: Z.x, z: Z.z },
    player: {
      x: mt.player.position.x,
      z: mt.player.position.z,
      rotationY: mt.player.rotation.y,
      floor: mt.player.userData.grounded ? mt.player.position.y - pt : null,
    },
    sheep: mt.sheep.map((sheep) => ({
      x: sheep.position.x,
      z: sheep.position.z,
      hp: Number.isFinite(sheep.userData.hp) ? sheep.userData.hp : 100,
    })),
    flock: {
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
async function oo(silent = !1) {
  if (!S || !mt.player || ut.flockLost) return !1;
  try {
    const record = buildSaveRecord();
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
    );
    const sheep = mt.sheep[index];
    sheep.position.set(safe.x, te(safe.x, safe.z) + 22, safe.z);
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
  const saved = readStoredGameSave();
  if (!saved) return refreshContinueAvailability(), !1;
  try {
    const state = saved.state || {};
    ut.hp = t.MathUtils.clamp(savedNumber(state.hp, 100), 1, 100);
    ut.stones = t.MathUtils.clamp(savedNumber(state.stones, 0), 0, 25);
    ut.quality = ["거친 돌", "둥근 돌", "좋은 돌", "큰 돌"].includes(state.quality)
      ? state.quality
      : "좋은 돌";
    ut.money = t.MathUtils.clamp(savedNumber(state.money, 0), 0, 1e7);
    ut.respect = t.MathUtils.clamp(savedNumber(state.respect, 0), 0, 100);
    ut.invincible = !!state.invincible;
    ut.skill = t.MathUtils.clamp(savedNumber(state.skill, 0), 0, 50);
    ut.missionDone = !!state.missionDone;
    ut.cheatUsed = !!state.cheatUsed;
    ut.thirst = t.MathUtils.clamp(savedNumber(state.thirst, 100), 0, 100);
    ut.worldTime = Number.isFinite(Number(state.worldTime))
      ? ((Number(state.worldTime) % 1) + 1) % 1
      : 0.29;
    ut.thirstFailed = !1;
    ut.flockLost = !1;
    bag = readBag(saved.supplies);
    L = belt.includes(saved.weapon) ? saved.weapon : "sling";
    A = IS_MOBILE_DEVICE
      ? 3
      : Number.isInteger(saved.cameraMode)
        ? t.MathUtils.clamp(saved.cameraMode, 0, 3)
        : 0;
    $ = t.MathUtils.clamp(Math.floor(savedNumber(saved.missionCycle, 1)), 1, 1e6);
    if (saved.goal && Number.isFinite(Number(saved.goal.x)) && Number.isFinite(Number(saved.goal.z))) {
      Z.set(Number(saved.goal.x), 0, Number(saved.goal.z));
      if (
        Ft.some((city) => Math.hypot(Z.x - city.x, Z.z - city.z) < city.r + 300) ||
        he(Z.x, Z.z) > 0.65
      )
        Z.set(-1150, 0, 1050);
      ce();
    }
    const player = saved.player || qt;
    const placedPlayer = Jt(Number(player.x), Number(player.z), player.floor);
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
    restoreSavedSheep(saved.sheep, placedPlayer);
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
        nightWatch.camp.set(Number(watch.camp.x), 0, Number(watch.camp.z));
        nightWatch.startedAt = performance.now();
        nightWatch.lastPhase = typeof watch.lastPhase === "string"
          ? watch.lastPhase
          : Ze(ut.worldTime).name;
        nightWatch.sheepLocked = true;
        mt.sheep.forEach((sheep) => {
          sheep.userData.nightCampPosition = sheep.position.clone();
        });
      } else if (citySheepWaitingForPickup) {
        mt.sheep.forEach((sheep, index) =>
          parkSheepAtJerusalemHold(sheep, index),
        );
      }
    }
    if (saved.route && typeof saved.route === "object") {
      routeChoice.id = typeof saved.route.id === "string" ? saved.route.id : "";
      routeChoice.name = typeof saved.route.name === "string" ? saved.route.name : "";
      routeChoice.spawnMultiplier = t.MathUtils.clamp(savedNumber(saved.route.spawnMultiplier, 1), 0.5, 3);
      routeChoice.rewardRespect = t.MathUtils.clamp(savedNumber(saved.route.rewardRespect, 0), 0, 10);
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
addEventListener("shepherd:before-language-change", () => oo(!0));
