// Mobile nav toggle
const navToggle = document.querySelector('.nav-toggle');
const menu = document.getElementById('primary-menu');
if (navToggle && menu) {
  navToggle.addEventListener('click', () => {
    const expanded = navToggle.getAttribute('aria-expanded') === 'true';
    navToggle.setAttribute('aria-expanded', String(!expanded));
    menu.classList.toggle('open');
    document.body.classList.toggle('nav-open', !expanded);
  });
}

// Smooth scroll for internal links
document.addEventListener('click', (e) => {
  const target = e.target.closest('a[href^="#"]');
  if (!target) return;
  const id = target.getAttribute('href');
  if (id.length > 1) {
    const el = document.querySelector(id);
    if (el) {
      e.preventDefault();
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      if (menu && menu.classList.contains('open')) {
        menu.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
        document.body.classList.remove('nav-open');
      }
    }
  }
});

// Testimonials carousel
(function(){
  const track = document.querySelector('.carousel-track');
  const slides = Array.from(document.querySelectorAll('.slide'));
  const prev = document.querySelector('.carousel-btn.prev');
  const next = document.querySelector('.carousel-btn.next');
  if (!track || slides.length === 0) return;
  let index = 0;

  function update(){
    const target = slides[index];
    if (!target) return;
    const left = target.offsetLeft; // accurate even with gaps/padding
    track.scrollTo({ left, behavior: 'smooth' });
  }
  function go(dir){
    index = (index + dir + slides.length) % slides.length;
    update();
  }
  prev && prev.addEventListener('click', () => go(-1));
  next && next.addEventListener('click', () => go(1));

  let timer = setInterval(() => go(1), 5000);
  track.addEventListener('mouseenter', () => clearInterval(timer));
  track.addEventListener('mouseleave', () => timer = setInterval(() => go(1), 5000));
  window.addEventListener('resize', update);
})();

// Appointment form (frontend validation only)
(function(){
  const form = document.getElementById('appointment-form');
  if (!form) return;
  const status = form.querySelector('.form-status');
  const btn = form.querySelector('button[type="submit"]');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    status.textContent = '';

    const data = Object.fromEntries(new FormData(form).entries());
    const required = ['name','email','phone'];
    const missing = required.filter(k => !String(data[k]||'').trim());
    if (missing.length){
      status.textContent = 'Συμπληρώστε τα υποχρεωτικά πεδία.';
      status.style.color = '#b91c1c';
      return;
    }
    btn.disabled = true; btn.textContent = 'Αποστολή...';
    try {
      // No backend provided. You can wire this to an API or Formspree.
      await new Promise(r => setTimeout(r, 800));
      status.textContent = 'Ευχαριστούμε! Θα επικοινωνήσουμε σύντομα.';
      status.style.color = '#065f46';
      form.reset();
    } catch(err){
      status.textContent = 'Παρουσιάστηκε σφάλμα. Προσπαθήστε ξανά.';
      status.style.color = '#b91c1c';
    } finally {
      btn.disabled = false; btn.textContent = 'Κλείσε Ραντεβού Τώρα';
    }
  });
})();

// Footer year
document.getElementById('year').textContent = new Date().getFullYear();

// Sticky header shadow on scroll
const header = document.querySelector('.site-header');
if (header) {
  const onScroll = () => {
    if (window.scrollY > 8) header.classList.add('scrolled');
    else header.classList.remove('scrolled');
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

// Highlight active nav link on section visibility
(function(){
  if (!menu) return;
  const links = Array.from(menu.querySelectorAll('a[href^="#"]'));
  const map = new Map();
  links.forEach(a => {
    const id = a.getAttribute('href');
    const el = document.querySelector(id);
    if (el) map.set(el, a);
  });
  if (map.size === 0) return;
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      const a = map.get(entry.target);
      if (!a) return;
      if (entry.isIntersecting) {
        links.forEach(l => l.classList.remove('active'));
        a.classList.add('active');
      }
    });
  }, { rootMargin: '-40% 0px -50% 0px', threshold: 0.01 });
  map.forEach((_, el) => io.observe(el));
})();

// Inject real contact details and map based on provided data
(function(){
  const PHONE = '2104673111';
  const EMAIL = 'aedritsas@gmail.com';
  const ADDRESS = 'Λεωφόρος Σαλαμίνος 64';

  const onReady = () => {
    // SAFETY: disable previous broad text replacement logic
    // (we keep the function but return early to avoid side effects)
    return;
    // Update tel links with placeholders
    document.querySelectorAll('a[href^="tel:["]').forEach(a => {
      a.href = `tel:${PHONE}`;
      a.textContent = PHONE;
    });
    // Update mailto links with placeholders
    document.querySelectorAll('a[href^="mailto:["]').forEach(a => {
      a.href = `mailto:${EMAIL}`;
      a.textContent = EMAIL;
    });
    // Replace visible placeholder tokens in text nodes
    const replaceText = (selector, token, value) => {
      document.querySelectorAll(selector).forEach(el => {
        if (el.childNodes && el.childNodes.length) {
          el.childNodes.forEach(n => {
            if (n.nodeType === Node.TEXT_NODE && n.nodeValue && n.nodeValue.includes(token)) {
              n.nodeValue = n.nodeValue.replace(token, value);
            }
          });
        }
        if (el.textContent && el.textContent.includes(token)) {
          el.textContent = el.textContent.replace(new RegExp(token,'g'), value);
        }
      });
    };
    replaceText('body *', '[τηλέφωνο]', PHONE);
    replaceText('body *', '[email]', EMAIL);
    replaceText('body *', '[Διεύθυνση]', ADDRESS);
    replaceText('body *', '[Οδός, Αριθμός, Περιοχή, Πόλη]', ADDRESS);

    // Update location text in header if it contains placeholder
    const loc = document.querySelector('.header-cta .location span');
    if (loc) {
      const txt = loc.textContent || '';
      if (txt.includes('[')) loc.textContent = ADDRESS;
    }

    // Update JSON-LD schema
    const ld = document.querySelector('script[type="application/ld+json"]');
    if (ld) {
      try {
        const data = JSON.parse(ld.textContent);
        data.telephone = PHONE;
        data.email = EMAIL;
        if (data.address && typeof data.address === 'object') {
          data.address.streetAddress = ADDRESS;
        }
        ld.textContent = JSON.stringify(data, null, 2);
      } catch(e) { /* noop */ }
    }

    // Update map to clinic address
    const mapIframe = document.querySelector('.footer-map iframe');
    if (mapIframe) {
      // Respect exact embed if provided (contains 'maps/embed?pb=')
      if (!/maps\/embed\?pb=/.test(mapIframe.src)) {
        const q = encodeURIComponent(`${ADDRESS}, Ελλάδα`);
        mapIframe.src = `https://www.google.com/maps?q=${q}&output=embed`;
      }
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', onReady);
  } else {
    onReady();
  }
})();

// Re-inject contact details safely (targeted updates only)
(function(){
  const PHONE = '2104673111';
  const EMAIL = 'aedritsas@gmail.com';
  const ADDRESS = 'Λεωφόρος Σαλαμίνος 64';

  const apply = () => {
    document.querySelectorAll('a[href^="tel:["]').forEach(a => { a.href = `tel:${PHONE}`; a.textContent = PHONE; });
    document.querySelectorAll('a[href^="mailto:["]').forEach(a => { a.href = `mailto:${EMAIL}`; a.textContent = EMAIL; });
    const loc = document.querySelector('.header-cta .location span');
    if (loc && /\[.*\]/.test(loc.textContent||'')) loc.textContent = ADDRESS;
    document.querySelectorAll('.contact-list li').forEach(li => {
      const t = li.textContent||'';
      if (t.includes('Διεύθυνση') || t.includes('Οδός')) li.textContent = `Διεύθυνση: ${ADDRESS}`;
      if (t.includes('[email]')) li.innerHTML = `Email: <a href="mailto:${EMAIL}">${EMAIL}</a>`;
      if (t.includes('[τηλέφωνο]')) li.innerHTML = `Τηλέφωνο: <a href="tel:${PHONE}">${PHONE}</a>`;
    });
    const ld = document.querySelector('script[type="application/ld+json"]');
    if (ld) { try { const data = JSON.parse(ld.textContent); data.telephone = PHONE; data.email = EMAIL; if (data.address) data.address.streetAddress = ADDRESS; ld.textContent = JSON.stringify(data,null,2); } catch(e){} }
    const mapIframe = document.querySelector('.footer-map iframe');
    if (mapIframe) { const q = encodeURIComponent(`${ADDRESS}, Ελλάδα`); mapIframe.src = `https://www.google.com/maps?q=${q}&output=embed`; }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', apply); else apply();
})();
