const CACHE_VERSION = "protect-the-flock-v3.50.8";
const SHELL_CACHE = `${CACHE_VERSION}-shell`;
const RUNTIME_CACHE = `${CACHE_VERSION}-runtime`;
const SHELL_FILES = [
  "./tirzaSupport.js?v=3.50.8","./battleMenu.js?v=3.50.8","./fronts.js?v=3.50.7",
  "./cartBars.js?v=3.50.6","./battleMap.js?v=3.50.6","./dispatch.js?v=3.50.8",
  "./game.js?v=3.50.8","./campaign.js?v=3.50.8","./battleFollow.js?v=3.50.7","./tirza.js?v=3.50.8","./tirzaView.js?v=3.50.8","./tirzaLand.js?v=3.50.0","./tirzaField.js?v=3.50.8","./tirzaHud.js?v=3.50.8","./tirzaWar.js?v=3.50.8","./tirzaSound.js?v=3.50.0","./recordings.js?v=3.50.0","./warMoves.js?v=3.50.4","./frontView.js?v=3.50.0","./northView.js?v=3.50.0","./install-pwa.js?v=3.50.8",
  "./recordings.js?v=3.49.1","./tirzaSound.js?v=3.49.1","./frontMusic.js?v=3.49.1","./eagle.js?v=3.49.1",
  "./royal.js?v=3.50.1","./tirzaView.js?v=3.49.0","./tirza.js?v=3.49.1","./frontView.js?v=3.49.0","./missionArt.js?v=3.49.0","./warArt.js?v=3.49.0",
  "./tactics.js?v=3.50.4","./joinery.js?v=3.48.3",
  "./mission.js?v=3.48.3","./missionArt.js?v=3.48.3","./backdrop.js?v=3.47.4",
  "./convoy.js?v=3.47.3","./battleQueue.js?v=3.47.3",
  "./battleStreams.js?v=3.47.3",
  "./rankIndex.js?v=3.47.0","./palm347.js?v=3.47.0",
  "./muster.js?v=3.48.3","./warLand.js?v=3.48.3","./fletcher.js?v=3.47.0","./warArt.js?v=3.48.3",
  "./fronts.js?v=3.48.3","./warHud.js?v=3.48.3","./warBand.js?v=3.48.3","./warrior.js?v=3.48.3","./racePaths.js?v=3.45.0","./frontView.js?v=3.48.3","./frontMusic.js?v=3.46.1","./frontKit.js?v=3.48.3","./frontText.js?v=3.50.7","./frontBattle.js?v=3.50.4",
  "./fieldCombat.js?v=3.43.7","./warMoves.js?v=3.48.3","./bandit.js?v=3.43.7",
  "./warCamp.js?v=3.44.3",
  "./regatta.js?v=3.45.0", "./derby.css?v=3.42.11",
  "./catfish.js?v=3.42.8",
  "./outletBridge.js?v=3.42.5",
  "./mustard.js?v=3.42.1",
  "./portView.js?v=3.47.3",
  "./assets/ui/galilee342.webp",
  "./harbor.js?v=3.42.7", "./lakeTowns.js?v=3.42.5", "./lakeFish.js?v=3.42.1",
  "./lakeDepth.js?v=3.42.1", "./assets/ui/hermon342.webp",
  "./kinneret.js?v=3.44.4",
  "./galileeDem.js?v=3.41.0",
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./game.css?v=3.43.8", "./journey.css", "./journey.js", "./journeyText.js",
  "./i18n.js?v=3.46.1", "./arrival.css", "./animalSteps.js",
  "./assets/fonts/Cinzel.ttf","./assets/fonts/Cinzel-OFL.txt",
  "./assets/ui/wadi-tablet.webp", "./assets/ui/minimap-scroll.webp", "./mapMarker.js", "./valleyData.js?v=3.39.0-r1", "./saltCoast.js?v=3.39.0-r1", "./assets/ui/watershed.webp?v=3.40.0",
  "./assets/audio/tracks-337.mp3","./assets/audio/tracks-337.txt",
  "./gd-sdk.js", "./flock-metrics.js",
  "./courtRange.js", "./flockDraw.js", "./pulses.js?v=3.46.1", "./hydrology.js", "./landmarks.js?v=3.43.9", "./riftWorker.js?v=3.47.3", "./living.js", "./portrait.js", "./aerie.js?v=3.49.1", "./daylight.js?v=3.47.3", "./strata.js?v=3.47.2", "./meshopt_decoder.module.js", "./CamelRig.js", "./Sheepdog.js", "./travel.js?v=3.42.4",
  "./attire.js",
  "./formal.js",
  "./loomRoom.js",
  "./boutique.js",
  "./town.js",
  "./craft.js", "./groves.js", "./lens.js", "./jericho.js?v=3.39.0-r1", "./flints.js",
  "./architecture.js", "./masonry.js",
  "./north.js?v=3.44.4", "./northView.js?v=3.47.4", "./northView.js?v=3.47.3", "./ridgeData.js", "./northMap.js?v=3.42.4",
  "./runnerDetail.js?v=3.40.1","./parkour.js?v=3.45.0","./racePaths.js","./raceArt.js?v=3.42.6","./raceUI.js?v=3.48.3","./race.css","./raceLines.json",
  "./assets/ui/roofs/titles.webp",...Array.from({length:10},(_,i)=>`./assets/ui/roofs/course${i}.webp`),
  "./tsinor.js", "./karst.js",
  "./shaftArt.js?v=3.47.1",
  "./caveAnimals.js",
  "./bandit.js",
  "./waystone.js?v=3.41.0",
  "./field.js?v=3.44.0", "./wells.js?v=3.42.0", "./atlas.js?v=3.44.0", "./dawn.js", "./assets/ui/dawn.webp",
  "./assets/ui/quarry-ko.webp", "./assets/ui/quarry-en.webp", "./assets/ui/quarry-he.webp",
  "./limestone.js",
  "./geography.js?v=3.42.1",
  "./azazel.js?v=3.39.2", "./westBank.js?v=3.40.0", "./oasis.js?v=3.40.0", "./oasisWorker.js?v=3.40.0", "./rift.js?v=3.40.0", "./jordan.js?v=3.42.0", "./marsh.js?v=3.42.7",
  "./basin.js?v=3.47.3",
  "./landscape.js",
  "./flock.js",
  "./soundscape.js",
  "./assets/audio/wall-cry.mp3",
  "./assets/audio/gravel-steps.mp3",
  ...Array.from({length:6},(_,i)=>"./assets/audio/flock"+(i+1)+".mp3"),
  "./artisan.js",
  "./follow.js",
  "./mobileGraphics.js?v=3.47.3", "./oliveLods.js", "./assets/models/olive-depth.webp",
  "./assets/ui/david-turn.webp",
  "./assets/ui/straw-dye-313.webp",
  "./assets/ui/straw-coil-313.webp",
  "./atmosphere.js",
  "./davidModel.js?v=3.47.3",
  "./three.module.js",
  "./SkeletonUtils.js",
  "./GLTFLoader.js",
  "./BufferGeometryUtils.js",
  "./jerusalemData.js",
  "./assets/icons/icon-192.png",
  "./assets/icons/icon-512.png",
  "./assets/icons/icon-maskable-192.png",
  "./assets/icons/icon-maskable-512.png",
  "./assets/icons/apple-touch-icon-180.png",
  "./assets/icons/favicon-64.png",
  "./assets/ui/market-water-v25.svg",
  "./assets/ui/market-care-v25.svg",
  "./assets/ui/market-food-v25.svg",
  "./assets/ui/weapon-sling.svg",
  "./gear.js?v=3.47.0",
  "./kinnor.js",
  "./assets/ui/weapon-rod.svg", "./assets/ui/weapon-staff.svg",
  "./assets/ui/weapon-fork.svg"
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(SHELL_CACHE).then((cache) => cache.addAll(SHELL_FILES)));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith("protect-the-flock-") && !key.startsWith(CACHE_VERSION))
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

async function networkFirst(request, fallbackUrl = null) {
  const cache = await caches.open(RUNTIME_CACHE);
  try {
    const response = await fetch(request,{cache:"no-cache"});
    if (response && response.ok) await cache.put(request, response.clone());
    return response;
  } catch {
    const cached = await cache.match(request) || await (await caches.open(SHELL_CACHE)).match(request);
    if (cached) return cached;
    if (fallbackUrl) return caches.match(fallbackUrl);
    return Response.error();
  }
}

async function cacheFirst(request, event) {
  const cached = await caches.match(request, { ignoreSearch: true });
  if (cached) return cached;
  const response = await fetch(request);
  if (response && response.ok) {
    // Never hold the game's response until a large GLB/audio file has also
    // finished writing to Cache Storage. On older Android devices that doubled
    // startup pressure and left the loading overlay at its artificial 92% cap.
    const cacheWrite = caches
      .open(RUNTIME_CACHE)
      .then((cache) => cache.put(request, response.clone()))
      .catch((error) => console.warn("Runtime asset cache skipped:", error));
    event?.waitUntil?.(cacheWrite);
  }
  return response;
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET" || request.headers.has("range")) return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(networkFirst(request, "./index.html"));
    return;
  }

  if (/\.(?:js|css|webmanifest)$/i.test(url.pathname) || /\/ui\/market-[^/]+\.svg$/i.test(url.pathname)) {
    event.respondWith(networkFirst(request));
    return;
  }

  event.respondWith(cacheFirst(request, event));
});
