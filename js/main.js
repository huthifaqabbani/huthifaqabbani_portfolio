
/* ---------------- PROJECT DATA (edit this array to swap in real work) ---------------- */
let projects = [];   /* filled from the /projects folders (see loader at the bottom) */
const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

const grad = (i) => {
  const palette = [
    "linear-gradient(150deg,#0A1830,#1a1044 60%,#020817)",
    "linear-gradient(150deg,#0A1830,#123063 60%,#020817)",
    "linear-gradient(150deg,#120a2e,#3b1a63 60%,#020817)",
    "linear-gradient(150deg,#0A1830,#2a1750 55%,#050b1a)",
  ];
  return palette[i % palette.length];
};

const masonry = document.getElementById('masonry');
function buildCards(){
projects.forEach((p, i) => {
  const card = document.createElement('div');
  card.className = 'project-card card-reveal';
  card.style.setProperty('--ar', p.ar);
  card.dataset.category = p.category;
  card.dataset.index = i;
  card.innerHTML = `
    <div class="art" style="background:${grad(i)}">
      ${p.cover ? `<img src="${esc(p.cover)}" alt="${esc(p.title)}" loading="lazy" decoding="async">` : `<span class="mark">${esc(p.mark || p.title)}</span>`}
      <div class="overlay">
        <div class="p-cat">${esc(p.catLabel)}</div>
        <div class="p-title">${esc(p.title)}</div>
      </div>
      <div class="p-arrow"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M7 17 17 7M9 7h8v8"/></svg></div>
    </div>`;
  card.addEventListener('click', () => openModal(i));
  card.addEventListener('mousemove', (e) => {
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    card.style.setProperty('--my', (e.clientY - r.top) + 'px');
  });
  masonry.appendChild(card);
});
}

/* assign a per-column stagger delay based on each card's real rendered column
   (masonry uses CSS columns, so column membership isn't the same as DOM order) */
function assignColumnDelays(){
  const cards = [...document.querySelectorAll('.project-card')];
  if(!cards.length) return;
  const lefts = [...new Set(cards.map(c => Math.round(c.getBoundingClientRect().left)))].sort((a,b) => a-b);
  cards.forEach(card => {
    const left = Math.round(card.getBoundingClientRect().left);
    const colIndex = lefts.indexOf(left);
    card.style.setProperty('--reveal-delay', (colIndex * 170) + 'ms');
    card.dataset.colParity = colIndex % 2;
    card.style.setProperty('--float-delay', (colIndex * 220) + 'ms');
  });
}
let colResizeTimer;
window.addEventListener('resize', () => {
  clearTimeout(colResizeTimer);
  colResizeTimer = setTimeout(assignColumnDelays, 200);
});

/* reveal project cards on scroll, staggered */
const cardIO = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if(entry.isIntersecting){
      const el = entry.target;
      el.classList.add('in');
      const onSettle = (e) => {
        if(e.propertyName !== 'opacity') return;
        el.style.setProperty('--reveal-delay', '0ms');
        el.classList.add(el.dataset.colParity === '0' ? 'float-a' : 'float-b');
        el.removeEventListener('transitionend', onSettle);
      };
      el.addEventListener('transitionend', onSettle);
      cardIO.unobserve(el);
    }
  });
}, {threshold:0.05, rootMargin:'0px 0px -8% 0px'});
function observeCards(){ document.querySelectorAll('.project-card.card-reveal').forEach(el => cardIO.observe(el)); }

/* filters */
document.getElementById('filters').addEventListener('click', (e) => {
  const btn = e.target.closest('.filter-btn');
  if(!btn) return;
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  const f = btn.dataset.filter;
  document.querySelectorAll('.project-card').forEach(card => {
    const match = f === 'all' || card.dataset.category === f;
    card.classList.toggle('hidden-filter', !match);
  });
});

/* view more (placeholder — just a subtle acknowledgement pulse since all are shown) */
document.getElementById('viewMoreBtn').addEventListener('click', () => {
  document.getElementById('work').scrollIntoView({behavior:'smooth'});
});

/* ---------------- MODAL ---------------- */
let currentIndex = 0;
const backdrop = document.getElementById('modalBackdrop');
function openModal(i){
  currentIndex = i;
  renderModal();
  backdrop.classList.add('open');
  document.body.style.overflow = 'hidden';
}
function renderModal(){
  const p = projects[currentIndex];
  const gallery = (p.gallery && p.gallery.length) ? p.gallery : [{mark:p.mark}];
  document.getElementById('modalCat').textContent = p.catLabel;
  document.getElementById('modalTitle').textContent = p.title;
  document.getElementById('modalDesc').textContent = p.desc;

  /* render every gallery image stacked with no gaps, fixed width / natural (varied) height */
  const feedRatios = ['4/5','1/1','3/4','16/9','4/3','9/16'];
  const feed = document.getElementById('modalFeed');
  feed.innerHTML = '';
  gallery.forEach((slide, gi) => {
    const item = document.createElement('div');
    item.className = 'f-slide';
    if (slide.src) {
      item.classList.add('f-photo', 'loading');
      const im = document.createElement('img');
      im.alt = p.title + ' - ' + (gi + 1);
      im.decoding = 'async';
      im.loading = gi < 2 ? 'eager' : 'lazy';
      im.addEventListener('load', () => item.classList.remove('loading'));
      im.addEventListener('error', () => item.classList.remove('loading'));
      im.src = slide.src;
      item.appendChild(im);
      item.insertAdjacentHTML('beforeend', `<span class="f-num">${gi+1} / ${gallery.length}</span>`);
    } else {
      item.style.background = grad(currentIndex * 3 + gi);
      item.style.aspectRatio = feedRatios[gi % feedRatios.length];
      item.innerHTML = `<span class="f-num">${gi+1} / ${gallery.length}</span><span class="f-mark">${esc(slide.mark || p.mark)}</span>`;
    }
    feed.appendChild(item);
  });
  document.getElementById('modalArt').scrollTop = 0;
  document.querySelector('.modal-info').scrollTop = 0;
}
function closeModal(){
  backdrop.classList.remove('open');
  document.body.style.overflow = '';
}
document.getElementById('modalClose').addEventListener('click', closeModal);
backdrop.addEventListener('click', (e) => { if(e.target === backdrop) closeModal(); });
document.getElementById('modalPrev').addEventListener('click', () => { currentIndex = (currentIndex - 1 + projects.length) % projects.length; renderModal(); });
document.getElementById('modalNext').addEventListener('click', () => { currentIndex = (currentIndex + 1) % projects.length; renderModal(); });
window.addEventListener('keydown', (e) => {
  if(!backdrop.classList.contains('open')) return;
  if(e.key === 'Escape') closeModal();
  if(e.key === 'ArrowRight') document.getElementById('modalNext').click();
  if(e.key === 'ArrowLeft') document.getElementById('modalPrev').click();
});


/* ---------------- reveal on scroll ---------------- */
const revealEls = document.querySelectorAll('.reveal, .reveal-stagger');
const io = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if(entry.isIntersecting){ entry.target.classList.add('in'); io.unobserve(entry.target); }
  });
}, {threshold:0.15});
revealEls.forEach(el => io.observe(el));

/* skill meters animate in */
const skillCards = document.querySelectorAll('.skill-card');
const skillIO = new IntersectionObserver((entries) => {
  entries.forEach(entry => { if(entry.isIntersecting){ entry.target.classList.add('in'); skillIO.unobserve(entry.target); } });
}, {threshold:0.25});
skillCards.forEach(el => skillIO.observe(el));

/* skill card cursor light */
skillCards.forEach(card => {
  card.addEventListener('mousemove', (e) => {
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    card.style.setProperty('--my', (e.clientY - r.top) + 'px');
  });
});

/* about card cursor light */
document.querySelectorAll('.about-card').forEach(card => {
  card.addEventListener('mousemove', (e) => {
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    card.style.setProperty('--my', (e.clientY - r.top) + 'px');
  });
});

/* ---------------- logo shrink on scroll ---------------- */
function updateScrolledState(){
  document.body.classList.toggle('scrolled', window.scrollY > 40);
}
window.addEventListener('scroll', updateScrolledState, {passive:true});
updateScrolledState();

/* ---------------- nav scrollspy ---------------- */
const sections = ['home','about','skills','work','contact'].map(id => document.getElementById(id));
const navLinks = document.querySelectorAll('.side-nav .nav-link');
const mLinks = document.querySelectorAll('.mobile-nav-panel .m-link');

function setActiveSection(id){
  navLinks.forEach(l => l.classList.toggle('active', l.dataset.section === id));
  mLinks.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#'+id));
}

const spyIO = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    entry.target.dataset.visRatio = entry.isIntersecting ? entry.intersectionRatio : 0;
  });
  let best = null, bestRatio = 0;
  sections.forEach(s => {
    if(!s) return;
    const r = parseFloat(s.dataset.visRatio || '0');
    if(r > bestRatio){ bestRatio = r; best = s; }
  });
  if(best) setActiveSection(best.id);
}, {threshold:[0,0.1,0.2,0.3,0.4,0.5,0.6,0.7,0.8,0.9,1], rootMargin:'-10% 0px -10% 0px'});
sections.forEach(s => s && spyIO.observe(s));

/* instant feedback on click, ahead of the scroll-driven update */
[...navLinks, ...mLinks].forEach(l => {
  l.addEventListener('click', () => {
    const id = (l.dataset.section) || l.getAttribute('href').slice(1);
    setActiveSection(id);
  });
});

/* ---------------- mobile nav ---------------- */
const mobileToggle = document.getElementById('mobileToggle');
const mobilePanel = document.getElementById('mobilePanel');
mobileToggle.addEventListener('click', () => {
  const open = mobilePanel.classList.toggle('open');
  mobileToggle.setAttribute('aria-expanded', open);
});
mLinks.forEach(l => l.addEventListener('click', () => { mobilePanel.classList.remove('open'); mobileToggle.setAttribute('aria-expanded', false); }));

/* ---------------- custom cursor ---------------- */
const dot = document.getElementById('cursorDot');
const ring = document.getElementById('cursorRing');
const isTouch = window.matchMedia('(pointer: coarse)').matches;
if(!isTouch){
  let mx=0,my=0,rx=0,ry=0;
  window.addEventListener('mousemove', (e) => { mx=e.clientX; my=e.clientY; dot.style.transform=`translate(${mx}px,${my}px) translate(-50%,-50%)`; });
  function animRing(){ rx += (mx-rx)*0.18; ry += (my-ry)*0.18; ring.style.transform=`translate(${rx}px,${ry}px) translate(-50%,-50%)`; requestAnimationFrame(animRing); }
  animRing();
  document.querySelectorAll('a, button, .project-card, .skill-card').forEach(el => {
    el.addEventListener('mouseenter', () => ring.classList.add('hovered'));
    el.addEventListener('mouseleave', () => ring.classList.remove('hovered'));
  });
}

/* ---------------- magnetic buttons ---------------- */
document.querySelectorAll('[data-magnetic]').forEach(btn => {
  btn.addEventListener('mousemove', (e) => {
    const r = btn.getBoundingClientRect();
    const x = (e.clientX - r.left - r.width/2) * 0.25;
    const y = (e.clientY - r.top - r.height/2) * 0.35;
    btn.style.transform = `translate(${x}px, ${y}px)`;
  });
  btn.addEventListener('mouseleave', () => { btn.style.transform = 'translate(0,0)'; });
});

/* ---------------- hero parallax (subtle) ---------------- */
const heroImg = document.querySelector('.hero-image-full img');
window.addEventListener('mousemove', (e) => {
  if(window.innerWidth < 1080 || !heroImg) return;
  const x = (e.clientX / window.innerWidth - 0.5) * 6;
  const y = (e.clientY / window.innerHeight - 0.5) * 6;
  heroImg.style.transform = `scale(1.02) translate(${x}px, ${y}px)`;
});

/* CV download placeholder — informs instead of broken link */
document.getElementById('cvLink').addEventListener('click', (e) => {
  e.preventDefault();
  alert('Add your CV file link here to enable this download.');
});

/* ---------------- LOAD PROJECTS (folders -> cards) ----------------
   1) api/projects.php scans the /projects folders (needs PHP hosting)
   2) if PHP isn't available (static host / opened as a local file) it falls back to projects-data.js */
async function fetchProjects(){
  try {
    const res = await fetch('api/projects.php', { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data)) return data;
    }
  } catch (e) { /* no PHP here - use the fallback below */ }
  return Array.isArray(window.PROJECTS_DATA) ? window.PROJECTS_DATA : [];
}
fetchProjects().then(list => {
  projects = list;
  buildCards();
  assignColumnDelays();
  observeCards();
});
