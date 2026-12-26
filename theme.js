const root = document.documentElement;
const page = /music\.html$/.test(location.pathname) ? 'music' : 'home';
// Browsers with cross-document view transitions keep the old page on screen until the
// new one is ready and animate between them (see style.css). Others use the classes below.
const nativeSwap = 'CSSViewTransitionRule' in window;
window.addEventListener('pageswap', event => {
  root.classList.remove('arrived');
  if (event.viewTransition) try { sessionStorage.setItem('leftPage', page); } catch {}
});
window.addEventListener('pagereveal', event => {
  if (!event.viewTransition) return;
  let from;
  try {
    from = sessionStorage.getItem('leftPage');
    sessionStorage.removeItem('leftPage');
  } catch {}
  if (from === page) {
    event.viewTransition.ready.catch(() => {});
    event.viewTransition.skipTransition();
  } else root.classList.add('arrived');
});
// Fetch the other page and its first screen of images ahead of the click, so the swap never waits on the network.
const warmed = new Map();
function warm(href) {
  const url = href.split('#')[0];
  if (location.protocol === 'file:') return Promise.resolve();
  const last = warmed.get(url);
  if (last && Date.now() - last.time < 10000) return last.ready;
  const ready = fetch(url).then(response => response.text()).then(html => {
    if (last) return;
    const images = new DOMParser().parseFromString(html, 'text/html').querySelectorAll('main img');
    for (const image of [...images].slice(0, 6)) new Image().src = new URL(image.getAttribute('src'), url);
  }).catch(() => {});
  warmed.set(url, { time: Date.now(), ready });
  return ready;
}
const swapLink = target => target.closest?.('header a[href="music.html"], header a[href="index.html"]');
for (const type of ['pointerover', 'focusin', 'touchstart']) {
  document.addEventListener(type, event => {
    const link = swapLink(event.target);
    if (link) warm(link.href);
  }, { passive: true });
}
// Fallback: carry the flip across a single Home ↔ Music navigation.
try {
  const target = sessionStorage.getItem('portraitTarget');
  sessionStorage.removeItem('portraitTarget');
  if (target === location.href) root.classList.add('flip-profile');
} catch {}
let leaving = false;
window.addEventListener('pageshow', event => {
  if (event.persisted) {
    leaving = false;
    root.classList.remove('flip-profile', 'leaving');
  }
});
document.addEventListener('click', async event => {
  const link = swapLink(event.target);
  if (!link || nativeSwap || event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  if (link.pathname === location.pathname || (page === 'home' && link.pathname.endsWith('/index.html'))) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !Element.prototype.getAnimations) return;
  if (leaving) return event.preventDefault();
  try { sessionStorage.setItem('portraitTarget', link.href); } catch { return; }
  event.preventDefault();
  leaving = true;
  // Start leaving only once the next page is cached, so the exit runs straight into the entrance.
  await Promise.race([warm(link.href), new Promise(resolve => setTimeout(resolve, 400))]);
  root.classList.add('leaving');
  const exit = document.querySelector('main').getAnimations().find(a => a.animationName === 'page-out');
  if (exit) await exit.finished.catch(() => {});
  location.assign(link.href);
});
const systemTheme = matchMedia('(prefers-color-scheme: dark)');
let choice;
try { choice = localStorage.getItem('theme'); } catch {}
function setTheme() {
  root.dataset.theme = choice || (systemTheme.matches ? 'dark' : 'light');
  document.querySelector('.theme')?.setAttribute('aria-pressed', root.dataset.theme === 'dark');
}
setTheme();
systemTheme.addEventListener('change', setTheme);
function setupName(brand) {
  const english = brand.textContent;
  const korean = document.querySelector('.name [lang="ko"]').textContent;
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const frames = [english];
  for (let i = english.length - 1; i >= 0; i--) frames.push(english.slice(0, i));
  for (let i = 1; i <= korean.length; i++) frames.push(korean.slice(0, i));
  let index = 0, timer;
  function update() {
    clearTimeout(timer);
    const active = brand.matches(':focus-visible') ||
      (matchMedia('(hover: hover)').matches && brand.matches(':hover'));
    const target = active ? frames.length - 1 : 0;
    if (!motion.matches) index = target;
    function step() {
      brand.classList.toggle('typing', index !== target);
      if (index) brand.dataset.typed = frames[index];
      else delete brand.dataset.typed;
      if (index === target) return;
      timer = setTimeout(() => {
        index += Math.sign(target - index);
        step();
      }, index < english.length ? 27 : 75);
    }
    step();
  }
  for (const event of ['pointerenter','pointerleave','focus','blur']) brand.addEventListener(event, update);
  motion.addEventListener('change', update);
}
function trackSections() {
  const nav = document.querySelector('header nav');
  const links = [...nav.querySelectorAll(':scope > a[href^="#"]')];
  const sections = links.map(link => document.getElementById(link.hash.slice(1)));
  links.unshift(nav.querySelector('[aria-current]'));
  const marker = document.createElement('span');
  marker.className = 'nav-marker';
  nav.append(marker);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let current = links[0];
  let frame;

  function update() {
    frame = null;
    const snap = parseFloat(getComputedStyle(root).scrollPaddingTop) +
      parseFloat(getComputedStyle(sections[0]).scrollMarginTop);
    const range = Math.min(180, innerHeight * .25);
    const remaining = root.scrollHeight - innerHeight - scrollY;
    let index = 0, progress = 0;
    for (const section of sections) {
      // The final heading may not reach the header on a tall screen.
      let distance = section.getBoundingClientRect().top - snap;
      if (section === sections.at(-1)) distance = Math.min(distance, remaining);
      if (distance > 1) {
        progress = Math.max(0, 1 - distance / range);
        break;
      }
      index++;
    }
    const active = links[index + Math.round(progress)];
    if (reduced.matches) progress = Math.round(progress);
    const from = links[index], to = links[index + 1] || from;
    const mix = (a,b) => (a + (b-a) * progress) + 'px';
    const x = mix(from.offsetLeft, to.offsetLeft);
    const width = mix(from.offsetWidth, to.offsetWidth);
    if (current !== active) {
      current.removeAttribute('aria-current');
      active.setAttribute('aria-current', active.hash ? 'location' : 'page');
      current = active;
    }
    marker.style.transform = 'translateX(' + x + ')';
    marker.style.width = width;
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(update);
  }
  window.addEventListener('scroll', schedule, {passive:true});
  window.addEventListener('resize', schedule);
  window.addEventListener('pageshow', schedule);
  reduced.addEventListener('change', schedule);
  const observer = new ResizeObserver(schedule);
  observer.observe(nav);
  observer.observe(document.querySelector('main'));
  update();
}

document.addEventListener('DOMContentLoaded', () => {
  if (page === 'home') trackSections();
  setTheme();
  if (!navigator.connection?.saveData) {
    (window.requestIdleCallback || setTimeout)(() => warm(page === 'music' ? 'index.html' : 'music.html'));
  }
  setupName(document.querySelector('.brand'));
  document.querySelector('.theme').addEventListener('click', () => {
    choice = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('theme', choice); } catch {}
    setTheme();
  });
  const cv = document.querySelector('.cv');
  document.addEventListener('click', event => {
    if (!cv.contains(event.target) || event.target.closest('a')) cv.open = false;
  });
  cv.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      cv.open = false;
      cv.querySelector('summary').focus();
    }
  });
});
