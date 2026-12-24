/* What the browser remembers between visits. It may be damaged or refused, so nothing here ever fails. The keys keep the old name of the project, or people would lose their patterns. */
export const store = {
  get(key, or) {
    try { return JSON.parse(localStorage.getItem('kolo.' + key)) ?? or; } catch { return or; }
  },
  set(key, v) {
    try {
      localStorage.setItem('kolo.' + key, JSON.stringify(v));
      return true;
    } catch { return false; }
  },
};
