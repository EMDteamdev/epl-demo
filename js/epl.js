/* EPL — interactions de la démo. Aucun défilement forcé, aucune bibliothèque. */
(() => {
  const doc = document.documentElement;
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const etroit = () => innerWidth <= 1080;

  /* Apparitions */
  const io = new IntersectionObserver((es) => {
    es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('vu'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -12% 0px' });
  document.querySelectorAll('[data-vu]').forEach((el) => io.observe(el));
  requestAnimationFrame(() => document.querySelectorAll('[data-vu-direct]').forEach((el) => el.classList.add('vu')));

  /* Entête : opaque après le haut, se cache en descendant */
  const ent = document.querySelector('.entete');
  const barre = document.querySelector('.barre');
  const flot = document.querySelector('.flottant');
  let soumVisible = false;
  const soumSec = document.getElementById('soumission');
  if (soumSec && flot) new IntersectionObserver(([e]) => { soumVisible = e.isIntersecting; flot.classList.toggle('on', !soumVisible && scrollY > innerHeight * 0.6); }, { rootMargin: '0px 0px -30% 0px' }).observe(soumSec);
  let dernier = 0;
  const surDefil = () => {
    const y = scrollY;
    ent && ent.classList.toggle('plein', y > 40);
    if (ent && !doc.classList.contains('menu-ouvert')) ent.classList.toggle('cache', y > 500 && y > dernier + 4);
    if (ent && y < dernier - 4) ent.classList.remove('cache');
    barre && barre.classList.toggle('on', y > innerHeight * 0.6);
    if (flot) flot.classList.toggle('on', y > innerHeight * 0.6 && !soumVisible);
    dernier = y;
  };
  addEventListener('scroll', surDefil, { passive: true }); surDefil();

  /* Menu mobile */
  const burger = document.querySelector('.burger');
  if (burger) {
    burger.addEventListener('click', () => {
      const o = doc.classList.toggle('menu-ouvert');
      burger.setAttribute('aria-expanded', o);
      burger.setAttribute('aria-label', o ? 'Fermer le menu' : 'Ouvrir le menu');
    });
    document.querySelectorAll('.tiroir a').forEach((a) => a.addEventListener('click', () => {
      doc.classList.remove('menu-ouvert'); burger.setAttribute('aria-expanded', 'false');
    }));
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && doc.classList.contains('menu-ouvert')) burger.click(); });
  }

  /* Vidéos : lecture seulement quand visibles */
  const vids = [...document.querySelectorAll('video[data-auto]')];
  const vio = new IntersectionObserver((es) => es.forEach((e) => {
    const v = e.target;
    if (e.isIntersecting && !calme) { v.play().catch(() => {}); } else { v.pause(); }
  }), { threshold: 0.15 });
  vids.forEach((v) => {
    if (v.dataset.m && innerWidth <= 720) v.src = v.dataset.m;
    vio.observe(v);
  });

  /* Accueil : légère plongée de la vidéo + parallaxe de la photo réelle */
  const herosV = document.querySelector('.heros video');
  const photo = document.querySelector('.chantier img');
  let tick = false;
  const anim = () => {
    tick = false;
    const h = innerHeight;
    if (herosV) { const p = Math.min(scrollY / h, 1); herosV.style.transform = `scale(${1 + p * 0.12}) translateY(${p * 6}%)`; }
    if (photo) {
      const r = photo.parentElement.getBoundingClientRect();
      if (r.bottom > 0 && r.top < h) { const p = (r.top + r.height / 2 - h / 2) / h; photo.style.transform = `translateY(${p * -6}%)`; }
    }
  };
  if (!calme) addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(anim); } }, { passive: true });

  /* Manifeste : les mots s'allument au défilement */
  const gros = document.querySelector('.manifeste p.gros');
  if (gros) {
    const mots = [...gros.querySelectorAll('.m')];
    const allume = () => {
      const r = gros.getBoundingClientRect();
      const p = Math.min(Math.max((innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.35), 0), 1);
      const n = Math.round(p * mots.length);
      mots.forEach((m, i) => m.classList.toggle('on', i < n));
    };
    if (calme) mots.forEach((m) => m.classList.add('on'));
    else { addEventListener('scroll', allume, { passive: true }); allume(); }
  }

  /* Scène des services : la vidéo suit l'étape lue (ordinateur) */
  const ecran = document.querySelector('.scene-ecran');
  if (ecran) {
    const vs = [...ecran.querySelectorAll('video')];
    const num = ecran.querySelector('.scene-num');
    const traits = [...ecran.querySelectorAll('.scene-barre i')];
    let actif = -1;
    const choisir = (i) => {
      if (i === actif) return; actif = i;
      vs.forEach((v, k) => {
        v.classList.toggle('on', k === i);
        if (k === i && !calme) { v.currentTime = 0; v.play().catch(() => {}); } else v.pause();
      });
      traits.forEach((t, k) => t.classList.toggle('on', k === i));
      if (num) num.innerHTML = `0${i + 1}<span>.</span>`;
    };
    const sio = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting && !etroit()) choisir(+e.target.dataset.i);
    }), { rootMargin: '-45% 0px -45% 0px' });
    document.querySelectorAll('.etape').forEach((el) => sio.observe(el));
    choisir(0);
  }

  /* Compteurs */
  document.querySelectorAll('[data-compte]').forEach((el) => {
    const fin = +el.dataset.compte;
    const cio = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return; cio.disconnect();
      if (calme) { el.textContent = fin; return; }
      const t0 = performance.now(), d = 1600;
      const pas = (t) => { const p = Math.min((t - t0) / d, 1); el.textContent = Math.round(fin * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(pas); };
      requestAnimationFrame(pas);
    }, { threshold: 0.6 });
    cio.observe(el);
  });

  /* Secteurs : onglets accessibles */
  const onglets = [...document.querySelectorAll('.onglet')];
  const ouvrir = (o) => {
    onglets.forEach((x) => {
      const on = x === o;
      x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1;
      const p = document.getElementById(x.getAttribute('aria-controls'));
      p.hidden = !on;
      if (on) p.querySelectorAll('img,video').forEach((m) => { m.style.animation = 'none'; m.offsetHeight; m.style.animation = ''; if (m.play && !calme) m.play().catch(() => {}); });
    });
  };
  onglets.forEach((o, i) => {
    o.addEventListener('click', () => ouvrir(o));
    o.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const n = onglets[(i + (e.key === 'ArrowRight' ? 1 : -1) + onglets.length) % onglets.length];
      n.focus(); ouvrir(n);
    });
  });

  /* Soumission : puces, rail de progression, récapitulatif */
  const form = document.querySelector('form.f');
  const choisir = (nom, val) => {
    if (!form || !val) return;
    let r = [...form.querySelectorAll(`input[name="${nom}"]`)].find((i) => i.value === val);
    if (!r && nom === 'besoin') {
      const lab = document.createElement('label'); lab.className = 'puce';
      lab.innerHTML = '<input type="radio" name="besoin"><span></span>';
      r = lab.querySelector('input'); r.value = val; lab.querySelector('span').textContent = val;
      document.getElementById('puces-besoin').prepend(lab);
    }
    if (r) r.checked = true;
    majForm();
  };
  const majForm = () => {
    if (!form) return;
    const sec = form.querySelector('input[name=secteur]:checked');
    const bes = form.querySelector('input[name=besoin]:checked');
    const ok3 = form.nom.value.trim() && form.tel.value.trim();
    const etats = { 1: !!sec, 2: !!bes, 3: !!ok3 };
    form.querySelectorAll('.rail li').forEach((li) => li.classList.toggle('ok', etats[li.dataset.r]));
    const rc = form.querySelector('[data-recap]');
    const txt = [sec && sec.value, bes && bes.value].filter(Boolean).join(' · ');
    rc.textContent = txt || 'Choisissez un secteur et un besoin';
    rc.classList.toggle('vide', !txt);
  };
  if (form) { form.addEventListener('input', majForm); form.addEventListener('change', majForm); majForm(); }
  document.querySelectorAll('[data-besoin],[data-secteur]').forEach((a) => a.addEventListener('click', () => {
    choisir('secteur', a.dataset.secteur); choisir('besoin', a.dataset.besoin);
    setTimeout(() => form && form.nom.focus({ preventScroll: true }), 700);
  }));
  const q = new URLSearchParams(location.search);
  if (q.get('secteur')) choisir('secteur', q.get('secteur'));
  if (q.get('besoin')) choisir('besoin', q.get('besoin'));

  /* Formulaire : envoi simulé (démo) */
  if (form) {
    const m = form.querySelector('.merci');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      const b = form.querySelector('button[type=submit]');
      b.disabled = true; b.querySelector('span').textContent = 'Envoi en cours…';
      setTimeout(() => {
        b.disabled = false; b.querySelector('span').textContent = 'Envoyer ma demande';
        const prenom = form.nom.value.trim().split(' ')[0];
        const rc = form.querySelector('[data-recap]');
        m.querySelector('[data-merci-recap]').textContent = `Merci ${prenom}. ` + (rc.classList.contains('vide') ? 'EPL vous rappelle au numéro fourni.' : `${rc.textContent} : EPL vous rappelle au numéro fourni.`);
        m.classList.add('on'); m.focus();
        form.reset(); majForm();
      }, 900);
    });
    m.querySelector('[data-nouvelle]').addEventListener('click', () => { m.classList.remove('on'); form.querySelector('.puce input').focus(); });
  }

  /* Gros numéro : chiffres qui montent un à un */
  document.querySelectorAll('.gros-tel').forEach((t) => {
    t.querySelectorAll('.c').forEach((c, i) => { c.style.transitionDelay = `${i * 45}ms`; });
  });

  /* Sommaire des pages intérieures */
  const som = [...document.querySelectorAll('.sommaire a')];
  if (som.length) {
    const sio2 = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      som.forEach((a) => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id));
      const a = som.find((x) => x.classList.contains('on')); a && a.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
    }), { rootMargin: '-40% 0px -55% 0px' });
    som.forEach((a) => { const s = document.querySelector(a.getAttribute('href')); s && sio2.observe(s); });
  }
})();
