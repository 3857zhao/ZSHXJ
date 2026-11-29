import assert from "node:assert/strict";
import {TRACKS, resolveScene, resolveCue, createMusic} from "../public/story-music.js";
const ids = new Set(TRACKS.map(track => track.id));
assert.equal(ids.size, TRACKS.length, "track ids unique");
assert.equal(new Set(TRACKS.map(track => track.file)).size, TRACKS.length, "track files unique");
for (const track of TRACKS) { assert.ok(track.file.endsWith(".mp3")); assert.ok(track.gain >= 0 && track.gain <= 1); }
const cases = {"mengjin-jade-courtyard":"ji-rang-ge","mengjin-diviner-residence":"sui-shi-qixiang","mengjin-school-courtyard":"shou-ju-wei-yi","taosi-old-academy":"can-juan","taosi-old-academy-return":"shou-ju-wei-yi","taosi-old-academy-night":"shou-ju-wei-yi","yangcheng-watch-night":"du-guan-shan","yin-zhongcun-tent":"jiang-jin-jiu","yin-zhenxun-road":"du-guan-shan","yin-jingbo-meeting":"du-xian-bei","yin-jingbo-accounts":"xu-cang-mang","yin-jingbo-peach-cla":"tian-bu-yu","yin-jingbo-peach-wait":"deng-lin-yi","yin-jingbo-peach-dusk":"zhen-jing","yin-jingbo-peach-night":"zhen-jing","yin-jingbo-peach-vow":"zhen-jing","yin-zhenxun-hq-exam":"tian-bu-yu","yin-zhenxun-hq-war":"po-hui","yin-zhenxun-hq-insight":"deng-lin-yi","yin-zhenxun-hq-death":"SILENCE","mao-jingbo-peach-return":"jin-xi-he-xi","mao-courtyard-day":"xiang-feng-shi-yu","mao-study-day":"xiang-feng-shi-yu","mao-ferry-dusk":"xiang-feng-shi-yu","mao-study-night":"zi-you-qian-kun"};
for (const [locationId, expected] of Object.entries(cases)) assert.equal(resolveScene({family:"room", locationId}), expected);
assert.equal(resolveScene({pageClass:"page page--map map--world"}), "jinshan-he");
assert.equal(resolveScene({pageClass:"page page--map map--chapter"}), "zhen-jing");
assert.equal(resolveScene({pageClass:"page page--levels"}), "qiao-zhu-ba-fang");
for (const [family, expected] of Object.entries({mengjin:"ji-rang-ge",taosi:"can-juan",yanwei:"can-juan",yangcheng:"du-guan-shan",yin:"jiang-jin-jiu",mao:"xiang-feng-shi-yu",other:"xi-jing-shi"})) assert.equal(resolveScene({family,locationId:""}), expected);
for (const [pageClass, expected] of Object.entries({"page--landing":"jieyuan-zhiyi","page--auth":"jieyuan-zhiyi","page--home":"jieyuan-zhiyi","page--world":"jinshan-he","page--chapter":"zhen-jing","page--level":"qiao-zhu-ba-fang","page--scores":"lai-zhe-ke-zhui","page--leaderboard":"lai-zhe-ke-zhui","page--settings":null})) assert.equal(resolveScene({pageClass}), expected);
const cues = {"hai-array":"po-hui","hai-jade-shop":"ji-rang-ge","hai-diviner":"sui-shi-qixiang","hai-old-age":"xiao-yao-nan","hai-death":"yi-nan-ping","zi-split":"xu-cang-mang","zi-depart":"fu-da-huang","zi-recall":"can-juan","zi-defeat":"SILENCE","chou-study":"shou-ju-wei-yi","chou-march":"du-guan-shan","chou-victory":"ding-feng-bo","chou-death":"yi-nan-ping","yin-entrance":"jiang-jin-jiu","yin-alliance":"du-xian-bei","yin-beacon":"xu-cang-mang","yin-exam":"tian-bu-yu","yin-battle":"po-hui","yin-death":"SILENCE","mao-cg-1":"jin-xi-he-xi","mao-cg-2":"yan-yi-shi-ge","mao-teaching":"xiang-feng-shi-yu","mao-array":"zi-you-qian-kun","mao-leave":"yang-guan-yi-yuan","chapter-end":"lai-zhe-ke-zhui"};
for (const [cue, expected] of Object.entries(cues)) assert.equal(resolveCue(cue), expected);
assert.equal(resolveCue("unknown"), "SILENCE");

let now = 0, nextTimer = 0;
const timers = new Map(), audios = [], listeners = {};
globalThis.performance = {now: () => now};
globalThis.setInterval = callback => { const id = ++nextTimer; timers.set(id, callback); return id; };
globalThis.clearInterval = id => timers.delete(id);
globalThis.document = {hidden: false, addEventListener: (name, callback) => { listeners[name] = callback; }};
globalThis.Audio = class {
  constructor() { this.paused = true; this.currentTime = 0; this.calls = []; this.sources = 0; audios.push(this); }
  set src(value) { this._src = value; this.currentTime = 0; this.sources++; }
  get src() { return this._src; }
  pause() { this.paused = true; }
  play() { this.paused = false; return new Promise((resolve, reject) => this.calls.push({resolve, reject})); }
};
const advance = ms => { now += ms; for (const callback of [...timers.values()]) callback(); };
const flush = async () => { await Promise.resolve(); await Promise.resolve(); };
const music = createMusic();
music.scene({pageClass: "page--home"}); music.start();
const a = audios[0];
a.calls[0].resolve(); await flush(); advance(1600);
a.currentTime = 42;
music.cue("hai-array");
const b = audios[1];
music.scene({pageClass: "page--home"});
b.calls[0].resolve(); await flush();
assert.equal(a.paused, false, "stale play must not stop the selected track");
advance(300);
assert.equal(music.current(), "jieyuan-zhiyi");
music.cue("hai-array");
const pending = b.calls.at(-1);
music.cue("hai-array");
assert.equal(b.calls.length, 2, "same pending track is not restarted");
pending.resolve(); await flush(); advance(1600);
b.currentTime = 19;
music.setEnabled(false); advance(200);
music.setEnabled(true);
assert.equal(b.sources, 1, "resume preserves source");
assert.equal(b.currentTime, 19, "resume preserves progress");
b.calls.at(-1).resolve(); await flush(); advance(1600);
const fullVolume = b.volume;
music.scene({pageClass: "page--settings"});
assert.equal(b.volume, fullVolume, "settings attenuation starts smoothly");
advance(150); assert.ok(b.volume < fullVolume && b.volume > fullVolume * 10 ** (-8 / 20));
advance(150); assert.ok(Math.abs(b.volume - fullVolume * 10 ** (-8 / 20)) < 1e-10);
music.scene({pageClass: "page--settings"});
music.cue("hai-array");
assert.equal(b.calls.length, 3, "same playing track is not restarted");
document.hidden = true; listeners.visibilitychange(); advance(200);
document.hidden = false; listeners.visibilitychange();
assert.equal(b.currentTime, 19, "visibility resume preserves progress");
b.calls.at(-1).resolve(); await flush(); advance(1600);
music.scene({pageClass: "page--home"});
const stale = a.calls.at(-1);
music.cue("yin-alliance");
const latest = a.calls.at(-1);
stale.resolve(); await flush();
assert.equal(a.paused, false, "stale completion must not pause a reused channel");
latest.resolve(); await flush(); advance(1600);
assert.equal(music.current(), "du-xian-bei");
console.log("Story music tests PASS");
