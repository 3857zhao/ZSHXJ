const STORAGE_ENABLED = 'zshxj.visual.c038.music';
const STORAGE_VOLUME = 'zshxj.visual.c038.musicVolume';
const DEFAULT_VOLUME = 0.6;
const CROSSFADE_SECONDS = 1.6;
const SILENCE_SECONDS = 0.2;
const SETTINGS_ATTENUATION = 10 ** (-8 / 20);

const trackRows = [
  ['jieyuan-zhiyi', '界园志异', '岁的界园志异OST', 0.45],
  ['jinshan-he', '锦绣山河', '怀黍离OST', 0.50],
  ['zhen-jing', '枕景', '岁的界园志异OST', 0.50],
  ['xi-jing-shi', '栖景室', '岁的界园志异OST', 0.40],
  ['qiao-zhu-ba-fang', '巧筑八方', '岁的界园志异OST', 0.40],
  ['lai-zhe-ke-zhui', '来者可追', '辞岁行OST', 0.50],
  ['ji-rang-ge', '击壤歌', '怀黍离OST', 0.35],
  ['can-juan', '残卷', '岁的界园志异OST', 0.55],
  ['shou-ju-wei-yi', '守矩为义', '岁的界园志异OST', 0.45],
  ['du-guan-shan', '度关山', '登临意OST', 0.50],
  ['jiang-jin-jiu', '将进酒', '将进酒', 0.40],
  ['xiang-feng-shi-yu', '祥风时雨', '怀黍离OST', 0.50],
  ['sui-shi-qixiang', '岁识气象', '岁的界园志异OST', 0.55],
  ['xiao-yao-nan', '逍遥难', '岁的界园志异OST', 0.55],
  ['yi-nan-ping', '意难平', '岁的界园志异OST', 0.55],
  ['xu-cang-mang', '叙苍茫', '岁的界园志异OST', 0.45],
  ['fu-da-huang', '赴大荒', '怀黍离OST', 0.40],
  ['ding-feng-bo', '定风波', '单曲', 0.45],
  ['du-xian-bei', '独衔杯', '将进酒OST', 0.45],
  ['tian-bu-yu', '天不予', '岁的界园志异OST', 0.35],
  ['deng-lin-yi', '登临意', '登临意OST', 0.50],
  ['po-hui', '破晦', '岁的界园志异OST', 0.40],
  ['jin-xi-he-xi', '今夕何夕', '画中人OST', 0.50],
  ['zi-you-qian-kun', '自有乾坤', '岁的界园志异OST', 0.50],
  ['yang-guan-yi-yuan', '阳关已远', '辞岁行OST', 0.40],
  ['yan-yi-shi-ge', '湮佚诗歌', '照我以火OST', 0.55],
];

export const TRACKS = Object.freeze(trackRows.map(([id, title, album, gain], index) => Object.freeze({
  id, title, album, gain, phase: index < 12 ? 1 : 2,
  file: `assets/audio/bgm/${id}.mp3`,
})));

const trackById = new Map(TRACKS.map(track => [track.id, track]));
const sceneMap = new Map([
  ['landing', 'jieyuan-zhiyi'], ['auth', 'jieyuan-zhiyi'], ['home', 'jieyuan-zhiyi'],
  ['world', 'jinshan-he'], ['chapter', 'zhen-jing'], ['levels', 'qiao-zhu-ba-fang'],
  ['level', 'qiao-zhu-ba-fang'], ['scores', 'lai-zhe-ke-zhui'], ['leaderboard', 'lai-zhe-ke-zhui'],
]);
const roomMap = new Map([
  ['mengjin-jade-courtyard', 'ji-rang-ge'], ['mengjin-diviner-residence', 'sui-shi-qixiang'],
  ['mengjin-school-courtyard', 'shou-ju-wei-yi'], ['taosi-old-academy', 'can-juan'],
  ['taosi-old-academy-return', 'shou-ju-wei-yi'], ['taosi-old-academy-night', 'shou-ju-wei-yi'],
  ['yin-zhongcun-tent', 'jiang-jin-jiu'], ['yin-zhenxun-road', 'du-guan-shan'],
  ['yin-jingbo-meeting', 'du-xian-bei'], ['yin-jingbo-accounts', 'xu-cang-mang'],
  ['yin-jingbo-peach-cla', 'tian-bu-yu'], ['yin-jingbo-peach-wait', 'deng-lin-yi'],
  ['yin-jingbo-peach-dusk', 'zhen-jing'], ['yin-jingbo-peach-night', 'zhen-jing'],
  ['yin-jingbo-peach-vow', 'zhen-jing'], ['yin-zhenxun-hq-exam', 'tian-bu-yu'],
  ['yin-zhenxun-hq-war', 'po-hui'], ['yin-zhenxun-hq-insight', 'deng-lin-yi'],
  ['yin-zhenxun-hq-death', 'SILENCE'], ['mao-jingbo-peach-return', 'jin-xi-he-xi'],
  ['mao-courtyard-day', 'xiang-feng-shi-yu'], ['mao-study-day', 'xiang-feng-shi-yu'],
  ['mao-ferry-dusk', 'xiang-feng-shi-yu'], ['mao-study-night', 'zi-you-qian-kun'],
]);
const familyFallback = new Map([
  ['mengjin', 'ji-rang-ge'], ['taosi', 'can-juan'], ['yanwei', 'can-juan'],
  ['yangcheng', 'du-guan-shan'], ['yin', 'jiang-jin-jiu'], ['mao', 'xiang-feng-shi-yu'],
]);
const cueMap = new Map([
  ['hai-array', 'po-hui'], ['hai-jade-shop', 'ji-rang-ge'], ['hai-diviner', 'sui-shi-qixiang'],
  ['hai-old-age', 'xiao-yao-nan'], ['hai-death', 'yi-nan-ping'], ['zi-split', 'xu-cang-mang'],
  ['zi-depart', 'fu-da-huang'], ['zi-recall', 'can-juan'], ['zi-defeat', 'SILENCE'],
  ['chou-study', 'shou-ju-wei-yi'], ['chou-march', 'du-guan-shan'], ['chou-victory', 'ding-feng-bo'],
  ['chou-death', 'yi-nan-ping'], ['yin-entrance', 'jiang-jin-jiu'], ['yin-alliance', 'du-xian-bei'],
  ['yin-beacon', 'xu-cang-mang'], ['yin-exam', 'tian-bu-yu'], ['yin-battle', 'po-hui'],
  ['yin-death', 'SILENCE'], ['mao-cg-1', 'jin-xi-he-xi'], ['mao-cg-2', 'yan-yi-shi-ge'],
  ['mao-teaching', 'xiang-feng-shi-yu'], ['mao-array', 'zi-you-qian-kun'],
  ['mao-leave', 'yang-guan-yi-yuan'], ['chapter-end', 'lai-zhe-ke-zhui'],
]);

export function resolveScene({ family, locationId, pageClass } = {}) {
  const classes = String(pageClass || '').split(/\s+/);
  if (classes.includes('page--settings')) return null;
  if (locationId || family === 'room') {
    const location = String(locationId || '');
    if (roomMap.has(location)) return roomMap.get(location);
    for (const [prefix, track] of familyFallback) {
      if (location.startsWith(`${prefix}-`)) return track;
    }
    return 'xi-jing-shi';
  }
  if (familyFallback.has(String(family || '').toLowerCase())) return familyFallback.get(String(family).toLowerCase());
  if (classes.includes('map--world')) return sceneMap.get('world');
  if (classes.includes('map--chapter')) return sceneMap.get('chapter');
  for (const name of classes) {
    if (name.startsWith('page--') && sceneMap.has(name.slice(6))) return sceneMap.get(name.slice(6));
  }
  return 'xi-jing-shi';
}

export function resolveCue(cue) {
  const id = cueMap.get(String(cue || '')) || 'SILENCE';
  return id === 'SILENCE' ? id : (trackById.has(id) ? id : 'SILENCE');
}

function readSetting(key, fallback, parse) {
  try {
    if (typeof localStorage === 'undefined') return fallback;
    const value = localStorage.getItem(key);
    return value == null ? fallback : parse(value);
  } catch { return fallback; }
}
function writeSetting(key, value) {
  try { if (typeof localStorage !== 'undefined') localStorage.setItem(key, String(value)); } catch { /* storage unavailable */ }
}

export function createMusic({onPlayingChange = () => {}} = {}) {
  let enabled = readSetting(STORAGE_ENABLED, true, value => value === "on" || value === "true");
  let volume = readSetting(STORAGE_VOLUME, DEFAULT_VOLUME, value => {
    const n = Number(value); return Number.isFinite(n) ? Math.max(0, Math.min(1, n)) : DEFAULT_VOLUME;
  });
  let desired = null, current = null, unlocked = false, settings = false, generation = 0;
  let settingsFactor = 1, settingsTimer = null;
  const channels = [new Audio(), new Audio()].map(audio => ({audio, id: null, factor: 0, request: 0, pending: false}));
  const warned = new Set();
  let timer = null;
  function warn(id) {
    if (!warned.has(id)) { warned.add(id); console.warn(`[配乐] 无法播放 ${id}`); }
  }
  function report() { onPlayingChange(channels.some(c => !c.audio.paused && c.factor > 0)); }
  function render() {
    for (const c of channels) {
      const track = trackById.get(c.id);
      c.audio.volume = Math.max(0, Math.min(1, (track?.gain || 0) * volume * settingsFactor * c.factor));
    }
    report();
  }
  function animate(targets, duration, done) {
    clearInterval(timer);
    const initial = channels.map(c => c.factor), start = performance.now();
    timer = setInterval(() => {
      const p = Math.min(1, (performance.now() - start) / duration);
      channels.forEach((c, i) => { c.factor = initial[i] + (targets[i] - initial[i]) * p; });
      render();
      if (p === 1) { clearInterval(timer); timer = null; done?.(); }
    }, 30);
  }
  function stop() {
    ++generation;
    channels.forEach(c => { c.pending = false; });
    animate([0, 0], SILENCE_SECONDS * 1000, () => { channels.forEach(c => c.audio.pause()); current = null; report(); });
  }
  function play() {
    if (!unlocked || !enabled || document.hidden || !desired || desired === "SILENCE") { stop(); return; }
    const id = desired, track = trackById.get(id);
    if (!track) return;
    const existing = channels.find(c => c.id === id && (!c.audio.paused || c.pending));
    if (existing?.pending) return;
    const token = ++generation;
    channels.forEach(c => { c.pending = false; });
    if (existing) {
      existing.request = token;
      current = id;
      animate(channels.map(c => c === existing ? 1 : 0), 300, () => channels.forEach(c => { if (c !== existing) c.audio.pause(); }));
      return;
    }
    const old = channels.find(c => !c.audio.paused && c.id === current);
    const next = channels.find(c => c.id === id) || channels.find(c => c !== old) || channels[0];
    next.audio.pause();
    if (next.id !== id) {
      next.id = id;
      next.audio.src = "/" + track.file;
      next.audio.loop = true; next.audio.preload = "auto";
    }
    next.factor = 0;
    next.request = token; next.pending = true;
    next.audio.onerror = () => { if (next.id === id) { warn(track.file); next.audio.pause(); report(); } };
    render();
    try {
      Promise.resolve(next.audio.play()).then(() => {
        if (next.request !== token) return;
        next.pending = false;
        if (token !== generation || desired !== id || !enabled || document.hidden) { next.audio.pause(); return; }
        current = id;
        animate(channels.map(c => c === next ? 1 : 0), CROSSFADE_SECONDS * 1000, () => channels.forEach(c => { if (c !== next) c.audio.pause(); }));
      }).catch(() => { if (next.request === token) next.pending = false; if (token === generation) { warn(track.file); report(); } });
    } catch { next.pending = false; warn(track.file); }
  }
  document.addEventListener("visibilitychange", () => { if (document.hidden) stop(); else play(); });
  return {
    start() { if (!unlocked) { unlocked = true; play(); } },
    scene(scene) {
      const isSettings = String(scene.pageClass || "").split(/\s+/).includes("page--settings");
      if (settings !== isSettings) {
        settings = isSettings;
        clearInterval(settingsTimer);
        const initial = settingsFactor, target = settings ? SETTINGS_ATTENUATION : 1, start = performance.now();
        settingsTimer = setInterval(() => {
          const p = Math.min(1, (performance.now() - start) / 300);
          settingsFactor = initial + (target - initial) * p;
          render();
          if (p === 1) { clearInterval(settingsTimer); settingsTimer = null; }
        }, 30);
      }
      const id = resolveScene(scene);
      if (id !== null && id !== desired) { desired = id; play(); }
    },
    cue(id) { desired = resolveCue(id); play(); },
    enabled: () => enabled, volume: () => volume,
    setEnabled(value) { enabled = Boolean(value); writeSetting(STORAGE_ENABLED, enabled ? "on" : "off"); if (enabled) play(); else stop(); },
    setVolume(value) { const n = Number(value); if (Number.isFinite(n)) volume = Math.max(0, Math.min(1, n)); writeSetting(STORAGE_VOLUME, volume); render(); },
    current: () => current,
  };
}
