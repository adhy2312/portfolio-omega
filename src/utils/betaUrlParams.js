/**
 * Lightweight URL query parameter & UI event helpers.
 */
export function getBetaUrlParam(key) {
  if (typeof window === 'undefined') return null;
  try {
    return new URLSearchParams(window.location.search).get(key);
  } catch {
    return null;
  }
}

export function updateBetaUrlParam(key, value) {
  if (typeof window === 'undefined') return;
  try {
    const url = new URL(window.location.href);
    if (value === null || value === undefined || value === '') {
      url.searchParams.delete(key);
    } else {
      url.searchParams.set(key, String(value));
    }
    window.history.replaceState({}, '', url.toString());
  } catch {
    // Ignore history API errors in restricted environments
  }
}

export function dispatchAgenticAction(action, payload = {}) {
  if (typeof window === 'undefined') return;
  if (action === 'HIGHLIGHT_SKILL' && payload.skill) {
    window.dispatchEvent(new CustomEvent('beta:skill-highlight', { detail: { skill: payload.skill } }));
  } else if (action === 'SET_CAREER_VIEW') {
    window.dispatchEvent(new CustomEvent('beta:career-view', { detail: payload }));
  } else if (action === 'PREFILL_INQUIRY') {
    window.dispatchEvent(new CustomEvent('beta:prefill-inquiry', { detail: payload }));
  } else if (action === 'TOGGLE_LAB_FX') {
    window.dispatchEvent(new CustomEvent('beta:lab-fx', { detail: payload }));
  }
}

export function runBetaAgenticIntent(query = '') {
  const q = String(query).toLowerCase();
  if (q.includes('react') || q.includes('esp32') || q.includes('kicad')) {
    const skill = q.includes('esp32') ? 'ESP32' : q.includes('kicad') ? 'KiCad' : 'React';
    dispatchAgenticAction('HIGHLIGHT_SKILL', { skill });
    return { matched: true, summary: `Highlighted ${skill} projects` };
  }
  return { matched: false, summary: '' };
}
