// Pocket Granules — site interactions
// 1. Smooth in-page nav (fallback for older Safari)
// 2. IntersectionObserver-based reveal
// 3. "Parts of a whole" accordion: expand-on-click, swap screenshot,
//    move the colored numbered marker to the relevant region.

(() => {
  // -------- smooth scroll -------------------------------------------------
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (ev) => {
      const id = a.getAttribute('href');
      if (!id || id.length < 2) return;
      const target = document.querySelector(id);
      if (!target) return;
      ev.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  // -------- reveal on scroll ---------------------------------------------
  const targets = document.querySelectorAll(
    '.hero-copy, .hero-shot, .overview-head, .card, .parts-head, .acc, .parts-shot, .arch-head, .arch-shot, .motivation, .download'
  );
  targets.forEach((el) => el.classList.add('reveal'));

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const parent = e.target.parentElement;
          const idx = parent ? Array.from(parent.children).indexOf(e.target) : 0;
          e.target.style.transitionDelay = Math.min(idx * 60, 240) + 'ms';
          e.target.classList.add('in');
          io.unobserve(e.target);
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    targets.forEach((el) => io.observe(el));
  } else {
    targets.forEach((el) => el.classList.add('in'));
  }

  // -------- accordion + marker swap --------------------------------------
  const acc = document.getElementById('acc');
  const partsImg = document.getElementById('parts-img');
  const partsVid = document.getElementById('parts-vid');
  const marker = document.getElementById('parts-marker');
  const marker2 = document.getElementById('parts-marker-2');

  const isVideo = (src) => /\.(mp4|webm|mov)(\?.*)?$/i.test(src);

  if (acc && partsImg && marker) {
    const items = acc.querySelectorAll('.acc-item');

    const openItem = (item) => {
      items.forEach((el) => el.classList.toggle('is-open', el === item));

      const shot = item.dataset.shot;
      const x = item.dataset.markerX || '50';
      const y = item.dataset.markerY || '50';
      const num = item.querySelector('.acc-num').textContent.trim();
      const color = getComputedStyle(item).getPropertyValue('--c');

      const partsShot = document.getElementById('parts-shot');

      // per-section frame aspect override (e.g. tall modulation shot keeps full image visible)
      if (partsShot) {
        const aspect = item.dataset.frameAspect;
        partsShot.style.aspectRatio = aspect ? aspect : '';
      }

      // swap shot — image vs video
      if (shot) {
        if (isVideo(shot) && partsVid) {
          if (partsVid.getAttribute('src') !== shot) {
            partsVid.src = shot;
          }
          partsVid.hidden = false;
          partsImg.hidden = true;
          partsImg.style.opacity = 0;
          const playPromise = partsVid.play();
          if (playPromise && typeof playPromise.catch === 'function') {
            playPromise.catch(() => { /* autoplay blocked — silent */ });
          }
        } else {
          if (partsVid) { partsVid.pause(); partsVid.hidden = true; }
          partsImg.hidden = false;
          if (partsImg.getAttribute('src') !== shot) {
            partsImg.style.opacity = 0;
            const next = new Image();
            next.onload = () => {
              partsImg.src = shot;
              requestAnimationFrame(() => { partsImg.style.opacity = 1; });
            };
            next.src = shot;
          } else {
            partsImg.style.opacity = 1;
          }
        }
      }

      // re-position primary marker
      marker.style.setProperty('--c', color);
      marker.style.left = x + '%';
      marker.style.top  = y + '%';
      marker.textContent = num;

      // optional second marker — show only when this item declares one
      if (marker2) {
        const x2 = item.dataset.marker2X;
        const y2 = item.dataset.marker2Y;
        if (x2 != null && y2 != null) {
          marker2.style.setProperty('--c', color);
          marker2.style.left = x2 + '%';
          marker2.style.top  = y2 + '%';
          marker2.textContent = num;
          marker2.hidden = false;
        } else {
          marker2.hidden = true;
        }
      }
    };

    items.forEach((item) => {
      item.querySelector('.acc-head').addEventListener('click', () => openItem(item));
    });
  }
})();
