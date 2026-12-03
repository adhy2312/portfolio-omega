/**
 * Lightweight standalone RAF loop, state store, and pub/sub event bus.
 * Replaces the external core/NervousSystem dependency for UI-only builds.
 */
const subscribers = new Map();
const rafTasks = new Map();
let rafId = null;
let lastTime = 0;

function tick(now) {
  if (rafTasks.size === 0) {
    rafId = null;
    return;
  }
  const dt = lastTime ? now - lastTime : 16.67;
  lastTime = now;
  rafTasks.forEach((task) => {
    try {
      task.fn(now, dt);
    } catch {
      // Keep loop resilient if a single subscriber throws
    }
  });
  rafId = requestAnimationFrame(tick);
}

function ensureLoop() {
  if (rafId === null && typeof window !== 'undefined' && rafTasks.size > 0) {
    lastTime = performance.now();
    rafId = requestAnimationFrame(tick);
  }
}

const ns = {
  performanceTier: 2,
  _history: [],
  state: {
    tier: 'SUBCONSCIOUS',
    score: 0,
    isReturningVisitor: false,
    totalVisits: 1,
    adrenaline: 0,
    idleSeconds: 0,
    isDreaming: false,
    isSystemThinking: false,
    sectionAtmosphere: 'open',
    sectionWarmth: 0.6,
    sectionGlow: 0.7,
    sectionSilence: false,
    activeSection: 'Hero',
    weatherCondition: 'Clouds',
    isLateNight: false,
    isRaining: false,
    isHyperActive: false,
    fps: 60,
  },

  register(id, fn, opts = {}) {
    rafTasks.set(id, { fn, priority: opts.priority || 'NORMAL' });
    ensureLoop();
    return () => this.unregister(id);
  },

  unregister(id) {
    rafTasks.delete(id);
    if (rafTasks.size === 0 && rafId !== null && typeof cancelAnimationFrame !== 'undefined') {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  },

  subscribe(event, callback) {
    if (!subscribers.has(event)) subscribers.set(event, new Set());
    subscribers.get(event).add(callback);
    return () => this.off(event, callback);
  },

  off(event, callback) {
    const set = subscribers.get(event);
    if (set) set.delete(callback);
  },

  emit(event, data = {}) {
    this._history.push({ event, data, timestamp: Date.now() });
    if (this._history.length > 50) this._history.shift();
    const set = subscribers.get(event);
    if (set) {
      set.forEach((cb) => {
        try {
          cb(data);
        } catch {
          // Ignore individual listener errors
        }
      });
    }
  },

  setTier(tier, score) {
    this.state.tier = tier;
    if (typeof score === 'number') this.state.score = score;
    this.state.isHyperActive = tier === 'HYPER_CONSCIOUS';
  },

  setSection(section, emotion = {}) {
    this.state.activeSection = section;
    if (emotion.atmosphere !== undefined) this.state.sectionAtmosphere = emotion.atmosphere;
    if (emotion.warmth !== undefined) this.state.sectionWarmth = emotion.warmth;
    if (emotion.glow !== undefined) this.state.sectionGlow = emotion.glow;
    if (emotion.silence !== undefined) this.state.sectionSilence = emotion.silence;
  },

  setWeather(condition) {
    this.state.weatherCondition = condition;
    this.state.isRaining = condition === 'Rain' || condition === 'Thunderstorm';
  },
};

export default ns;
