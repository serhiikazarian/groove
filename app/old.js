/* For browsers from before the spring of 2024, such as an iPhone 8 or X, which end at iOS 16.7. Only they load this file. It teaches them what the page is written with: light-dark(), linear(), color-mix(), the unit lh and windows that open over the page (popover). */
{
  const old = !CSS.supports('selector(:popover-open)'),
    dark = matchMedia('(prefers-color-scheme: dark)');
  const sheets = [...document.querySelectorAll('style')].map(e => [e, e.textContent]).filter(([, css]) => css.includes('light-dark('));
  const dress = () => {
    for (const [e, css] of sheets) {
      let t = css;
      if (!CSS.supports('color', 'light-dark(red, red)')) t = t.replace(/light-dark\((#\w+), (#\w+)\)/g, dark.matches ? '$2' : '$1');
      if (!CSS.supports('transition-timing-function', 'linear(0, 1)')) t = t.replace(/\blinear\([^)]*\)/g, 'cubic-bezier(.3, 1.6, .5, 1)');
      if (!CSS.supports('color', 'color-mix(in srgb, red, red)'))
        t = t.replace(/color-mix\(in srgb, (var\([^()]*\))(?:[^()]|\((?:[^()]|\([^()]*\))*\))*\)/g, '$1'); // only the first of the two colours
      if (!CSS.supports('height', '1lh')) t = t.replace('1lh', '16px'); // the digits of a signature
      if (old)
        t =
          t.replace(/:popover-open/g, '.popover-open') +
          '[popover]{z-index:9}#toast{z-index:10}[popover]:not(.popover-open){display:none}:where(.popover-open){display:block}';
      e.textContent = t;
    }
  };
  dress();
  dark.addEventListener('change', dress); // before the page reads its colours anew, for this asks first
  if (old) {
    const isOpen = e => e.classList.contains('popover-open'),
      all = () => [...document.querySelectorAll('.popover-open')],
      auto = e => e.getAttribute('popover') !== 'manual';
    const tell = (e, type, newState) => {
      const event = new Event(type);
      event.newState = newState;
      e.dispatchEvent(event);
    };
    const turn = (e, on) => {
      if (isOpen(e) === on) return;
      const state = on ? 'open' : 'closed';
      if (on && auto(e))
        all()
          .filter(auto)
          .forEach(o => turn(o, false));
      tell(e, 'beforetoggle', state);
      e.classList.toggle('popover-open', on);
      tell(e, 'toggle', state);
    };
    Object.assign(HTMLElement.prototype, {
      showPopover() {
        turn(this, true);
      },
      hidePopover() {
        turn(this, false);
      }
    });
    Object.defineProperty(HTMLElement.prototype, 'popover', {
      configurable: true,
      get() {
        return this.getAttribute('popover');
      },
      set(v) {
        if (v == null) {
          this.classList.remove('popover-open');
          this.removeAttribute('popover');
        } else this.setAttribute('popover', v);
      }
    });
    for (const [of, name] of [
      [Element, 'matches'],
      [Document, 'querySelector']
    ]) {
      const real = of.prototype[name];
      of.prototype[name] = function (q) {
        return real.call(this, q.replace(/:popover-open/g, '.popover-open'));
      };
    }
    document.addEventListener('click', e => {
      const b = e.target.closest('[popovertarget]'),
        w = b && document.getElementById(b.getAttribute('popovertarget'));
      if (w) turn(w, !isOpen(w));
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape')
        all()
          .filter(auto)
          .forEach(o => turn(o, false));
    });
  }
}
