// ---------- Mobile menu ----------
const menu = document.getElementById('menu');
function setMenu(open) {
  menu.classList.toggle('open', open);
}
menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

// ---------- Active link + back-to-top ----------
const sections = [...document.querySelectorAll('main section')];
const links = [...menu.querySelectorAll('a')];
const toTop = document.getElementById('to-top');
function onScroll() {
  let current = sections[0].id;
  sections.forEach(s => { if (s.getBoundingClientRect().top < 140) current = s.id; });
  if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) current = 'contact';
  links.forEach(a => a.classList.toggle('active', a.hash === '#' + current));
  toTop.classList.toggle('show', window.scrollY > 500);
}
addEventListener('scroll', onScroll, { passive: true });
onScroll();

// ---------- Scroll reveal (only hides items that are still below the screen) ----------
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(entries => entries.forEach(en => {
    if (en.isIntersecting) { en.target.classList.remove('hidden-below'); io.unobserve(en.target); }
  }), { threshold: 0.08 });
  document.querySelectorAll('.reveal').forEach(el => {
    if (el.getBoundingClientRect().top > innerHeight) { el.classList.add('hidden-below'); io.observe(el); }
  });
}

// ---------- Contact form validation ----------
const form = document.getElementById('contact-form');
const formStatus = document.getElementById('form-status');
function check(field) {
  const value = field.value.trim();
  let msg = '';
  if (!value) msg = 'Please fill in this field.';
  else if (field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) msg = 'Please enter a valid email address.';
  field.setAttribute('aria-invalid', Boolean(msg));
  field.setAttribute('aria-describedby', field.id + '-error');
  document.getElementById(field.id + '-error').textContent = msg;
  return !msg;
}
form.addEventListener('submit', e => {
  e.preventDefault();
  const fields = [...form.querySelectorAll('input, textarea')];
  const bad = fields.filter(f => !check(f));
  if (bad.length) { bad[0].focus(); formStatus.textContent = ''; return; }
  const v = id => document.getElementById(id).value.trim();
  location.href = 'mailto:keertivinothkumar@gmail.com?subject=' + encodeURIComponent(v('subject')) + '&body=' + encodeURIComponent(v('message') + '\n\nFrom: ' + v('name') + ' (' + v('email') + ')');
  formStatus.textContent = 'Opening your email app. Press send there to deliver the message.';
});

// ---------- Interactive effects ----------
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mouse = matchMedia('(hover: hover) and (pointer: fine)').matches;

// Scroll progress bar
const bar = document.getElementById('progress');
addEventListener('scroll', () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  bar.style.transform = 'scaleX(' + (max ? scrollY / max : 0) + ')';
}, { passive: true });

// Typing line in the hero
if (!calm) {
  const words = ['Python', 'Java', 'C++', 'SQL', 'web development'];
  const out = document.getElementById('typed');
  let w = 0, n = words[0].length, deleting = true;
  (function type() {
    out.textContent = words[w].slice(0, n);
    let wait = deleting ? 50 : 100;
    if (!deleting && n === words[w].length) { deleting = true; wait = 1400; }
    else if (deleting && n === 0) { deleting = false; w = (w + 1) % words.length; }
    n += deleting ? (n > 0 ? -1 : 0) : 1;
    setTimeout(type, wait);
  })();
}

// Custom cursor (mouse only)
if (mouse && !calm) {
  const dot = document.getElementById('dot'), ring = document.getElementById('ring');
  let x = 0, y = 0, rx = 0, ry = 0;
  addEventListener('pointermove', e => {
    x = e.clientX; y = e.clientY;
    if (!document.body.classList.contains('has-cursor')) { rx = x; ry = y; document.body.classList.add('has-cursor'); }
    dot.style.transform = `translate(${x}px, ${y}px)`;
    // keep the normal text cursor while typing in the form
    const field = e.target.closest('input, textarea');
    dot.hidden = ring.hidden = Boolean(field);
    document.body.classList.toggle('hovering', Boolean(e.target.closest('a, button, label, .card, .chips li')));
  });
  document.documentElement.addEventListener('pointerleave', () => document.body.classList.remove('has-cursor'));
  (function follow() {
    rx += (x - rx) * 0.18; ry += (y - ry) * 0.18;
    ring.style.transform = `translate(${rx}px, ${ry}px)`;
    requestAnimationFrame(follow);
  })();
}

// Card spotlight follows the pointer
document.querySelectorAll('.card').forEach(c => c.addEventListener('pointermove', e => {
  const r = c.getBoundingClientRect();
  c.style.setProperty('--x', e.clientX - r.left + 'px');
  c.style.setProperty('--y', e.clientY - r.top + 'px');
}));

// Code card tilts towards the pointer
if (mouse && !calm) document.querySelectorAll('.tilt').forEach(t => {
  t.addEventListener('pointermove', e => {
    const r = t.getBoundingClientRect();
    const dx = (e.clientX - r.left) / r.width - 0.5, dy = (e.clientY - r.top) / r.height - 0.5;
    t.style.transform = `perspective(700px) rotateY(${dx * 10}deg) rotateX(${-dy * 10}deg)`;
  });
  t.addEventListener('pointerleave', () => t.style.transform = '');
});

// Stats count up
if (!calm) document.querySelectorAll('.stats dd').forEach(d => {
  const final = d.textContent, target = parseFloat(final);
  const decimals = final.includes('.') ? 1 : 0, suffix = final.replace(/[\d.]/g, '');
  const start = performance.now();
  (function step(now) {
    const p = Math.min(Math.max((now - start) / 1200, 0), 1);
    d.textContent = p < 1 ? (target * p).toFixed(decimals) + suffix : final;
    if (p < 1) requestAnimationFrame(step);
  })(start);
});

// ---------- Profile photo ----------
const input = document.getElementById('photo-input'), img = document.getElementById('photo-img');
const empty = document.getElementById('photo-empty'), removeBtn = document.getElementById('photo-remove');
const status = document.getElementById('photo-status'), zone = document.querySelector('.photo');
function show(src, canRemove) { img.src = src; img.hidden = false; empty.hidden = true; removeBtn.hidden = !canRemove; }
function usePhoto(file) {
  if (!file) return;
  if (!file.type.startsWith('image/')) { status.textContent = 'Please choose an image file.'; return; }
  const reader = new FileReader();
  reader.onload = () => {
    show(reader.result, true); status.textContent = '';
    try { localStorage.setItem('keerti-photo', reader.result); }
    catch { status.textContent = 'Preview only: this photo is too large to remember.'; }
  };
  reader.readAsDataURL(file);
}
// photo.jpg in the folder is what visitors see; a chosen photo is a preview on this browser only
function loadDefault() {
  img.hidden = true; empty.hidden = false; removeBtn.hidden = true;
  const test = new Image(); test.onload = () => show('photo.jpg', false); test.src = 'photo.jpg';
}
input.addEventListener('change', () => { usePhoto(input.files[0]); input.value = ''; });
['dragover', 'drop'].forEach(t => zone.addEventListener(t, e => { e.preventDefault(); zone.classList.toggle('drag', t === 'dragover'); if (t === 'drop') usePhoto(e.dataTransfer.files[0]); }));
zone.addEventListener('dragleave', () => zone.classList.remove('drag'));
removeBtn.addEventListener('click', () => { try { localStorage.removeItem('keerti-photo'); } catch {} loadDefault(); });
let saved; try { saved = localStorage.getItem('keerti-photo'); } catch {}
saved ? show(saved, true) : loadDefault();

// ---------- Close popup menu on outside click ----------
document.addEventListener('click', e => { if (!e.target.closest('nav')) setMenu(false); });

// ---------- Project filters and details popup ----------
const modal = document.getElementById('modal');
document.querySelectorAll('.filters button').forEach(b => b.addEventListener('click', () => {
  document.querySelectorAll('.filters button').forEach(x => x.setAttribute('aria-pressed', x === b));
  document.querySelectorAll('.project').forEach(p => { p.hidden = b.dataset.f !== 'all' && p.dataset.cat !== b.dataset.f; p.classList.remove('hidden-below'); });
}));
document.querySelectorAll('.project .details').forEach(b => b.addEventListener('click', () => {
  const body = document.getElementById('modal-body');
  const card = b.closest('.project');
  body.innerHTML = '';
  const title = card.querySelector('h3').cloneNode(true);
  title.id = 'modal-title';
  body.append(title, card.querySelector('template.more').content.cloneNode(true));
  modal.showModal();
}));
document.getElementById('modal-close').addEventListener('click', () => modal.close());

// ---------- Copy email ----------
document.getElementById('copy-email').addEventListener('click', async () => {
  const toast = document.getElementById('toast');
  try { await navigator.clipboard.writeText('keertivinothkumar@gmail.com'); toast.textContent = 'Email copied'; }
  catch { toast.textContent = 'Could not copy. Select the address instead.'; }
  setTimeout(() => toast.textContent = '', 2000);
});

// ---------- Cursor moves into the popup while it is open ----------
const cur = ['dot', 'ring'].map(id => document.getElementById(id));
document.querySelectorAll('.project .details').forEach(b => b.addEventListener('click', () => modal.append(...cur)));
modal.addEventListener('close', () => document.body.append(...cur));
