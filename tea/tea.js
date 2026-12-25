
// Smooth scroll + active nav
document.querySelectorAll('.nav-sections a').forEach(a => {
  a.addEventListener('click', e => {
    e.preventDefault();
    const id = a.getAttribute('href');
    document.querySelector(id).scrollIntoView({ behavior: 'smooth' });
  });
});

// Scroll spy
const sections = document.querySelectorAll('.section, .about-section');
const navLinks = document.querySelectorAll('.nav-sections a');
const backToTop = document.getElementById('backToTop');
window.addEventListener('scroll', () => {
  let current = '';
  sections.forEach(s => {
    if (window.scrollY >= s.offsetTop - 120) current = s.id;
  });
  navLinks.forEach(a => {
    a.classList.toggle('active', a.getAttribute('href') === '#' + current);
  });
  const about = document.querySelector('.about-section');
  if (window.scrollY + window.innerHeight >= document.body.scrollHeight - 100) {
    navLinks.forEach(a => a.classList.remove('active'));
  }
  // Back to top visibility
  backToTop.classList.toggle('visible', window.scrollY > 400);
});
// PWA Service Worker
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('/tea/sw.js');
}

// FAQ accordion (external, CSP-safe)
document.querySelectorAll('[data-faq-toggle]').forEach(function(el){
  function toggle(){ var p = el.parentElement; if(p) p.classList.toggle('open'); }
  el.addEventListener('click', toggle);
  el.addEventListener('keydown', function(e){ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); toggle(); } });
});
