const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const isTouch = window.matchMedia("(hover: none)").matches;

/* ── Preloader: sai quando a página carrega (com piso mínimo p/ não "piscar") ── */
(function preloader() {
  const el = document.getElementById("preloader");
  if (!el) return;

  const MIN = reduced ? 0 : 1300; // deixa a barra completar
  const t0 = performance.now();

  function finish() {
    const wait = Math.max(0, MIN - (performance.now() - t0));
    setTimeout(() => {
      el.classList.add("is-done");
      document.body.classList.remove("is-loading");
    }, wait);
  }

  if (document.readyState === "complete") finish();
  else window.addEventListener("load", finish);

  // rede de segurança: nunca prender o usuário atrás do preloader
  setTimeout(() => {
    el.classList.add("is-done");
    document.body.classList.remove("is-loading");
  }, 4000);
})();

/* ── Split de títulos em linhas (para revelar linha a linha) ── */
(function splitLines() {
  const targets = document.querySelectorAll("[data-lines]");
  if (!targets.length) return;

  targets.forEach((el) => {
    // divide o texto em palavras e mede onde o navegador quebra as linhas
    const raw = el.innerHTML.replace(/<br\s*\/?>/gi, "   ");
    const words = raw.split(/\s+/).filter(Boolean);

    el.innerHTML = words
      .map((w) => (w === " " ? "<br>" : `<span class="w">${w}</span>`))
      .join(" ");

    const wordEls = [...el.querySelectorAll(".w")];
    if (!wordEls.length) return;

    // agrupa palavras por posição vertical (= mesma linha)
    const lines = [];
    let top = null;
    wordEls.forEach((w) => {
      const t = w.offsetTop;
      if (top === null || Math.abs(t - top) > 4) {
        lines.push([]);
        top = t;
      }
      lines[lines.length - 1].push(w.textContent);
    });

    el.innerHTML = lines
      .map((words, i) => `<span class="line"><span style="--i:${i}">${words.join(" ")}</span></span>`)
      .join("");
  });
})();

/* ── WhatsApp ── */
const WHATSAPP_NUMBER = "5551991759299"; // 55 (Brasil) + 51 (DDD) + 991759299
const WHATSAPP_MESSAGE = "Olá! Vim pelo site da Prime Place e quero saber mais sobre criação de sites e landing pages.";

document.querySelectorAll(".whatsapp-link").forEach((el) => {
  el.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`;
});

/* ── Menu mobile ── */
const menuToggle = document.getElementById("menuToggle");
const nav = document.getElementById("nav");

menuToggle.addEventListener("click", () => {
  const open = nav.classList.toggle("is-open");
  menuToggle.classList.toggle("is-open", open);
  menuToggle.setAttribute("aria-expanded", String(open));
});
nav.querySelectorAll(".nav__link").forEach((l) =>
  l.addEventListener("click", () => {
    nav.classList.remove("is-open");
    menuToggle.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
  })
);

/* ── Header + barra de progresso do scroll ── */
const header = document.getElementById("header");
const progress = document.getElementById("scrollProgress");
let scrollRaf = null;

function onScroll() {
  header.classList.toggle("is-scrolled", window.scrollY > 10);

  const max = document.documentElement.scrollHeight - window.innerHeight;
  const pct = max > 0 ? window.scrollY / max : 0;
  progress.style.transform = `scaleX(${pct})`;

  scrollRaf = null;
}
onScroll();
window.addEventListener(
  "scroll",
  () => {
    if (scrollRaf === null) scrollRaf = requestAnimationFrame(onScroll);
  },
  { passive: true }
);

/* ── Reveal ── */
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add("is-visible");
        revealObserver.unobserve(e.target);
      }
    });
  },
  { threshold: 0.15 }
);
document.querySelectorAll(".reveal, [data-lines]").forEach((el) => revealObserver.observe(el));

/* ── Linha do processo preenchendo ── */
const processFill = document.getElementById("processFill");
if (processFill) {
  const processObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          processFill.style.width = "100%";
          processObserver.unobserve(e.target);
        }
      });
    },
    { threshold: 0.4 }
  );
  processObserver.observe(processFill.parentElement);
}

/* ── Contagem dos números ── */
function countUp(el) {
  const target = Number(el.dataset.countTarget);
  const prefix = el.dataset.prefix || "";
  const suffix = el.dataset.suffix || "";
  const dur = 1500;
  const t0 = performance.now();

  (function tick(now) {
    const p = Math.min((now - t0) / dur, 1);
    const eased = 1 - Math.pow(1 - p, 3);
    el.textContent = `${prefix}${Math.round(target * eased)}${suffix}`;
    if (p < 1) requestAnimationFrame(tick);
  })(t0);
}

const countObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        countUp(e.target);
        countObserver.unobserve(e.target);
      }
    });
  },
  { threshold: 0.5 }
);
document.querySelectorAll("[data-count-target]").forEach((el) => countObserver.observe(el));

/* ── Ano no rodapé ── */
document.getElementById("year").textContent = new Date().getFullYear();

/* ── Botão flutuante do WhatsApp ── */
const fab = document.getElementById("fab");
const hero = document.querySelector(".hero");
const ctaSection = document.querySelector(".cta");

if (fab && hero) {
  new IntersectionObserver(
    ([e]) => fab.classList.toggle("is-visible", !e.isIntersecting),
    { threshold: 0.15 }
  ).observe(hero);
}
if (fab && ctaSection) {
  new IntersectionObserver(
    ([e]) => fab.classList.toggle("is-hidden-cta", e.isIntersecting),
    { threshold: 0.25 }
  ).observe(ctaSection);
}

/* ── Hero cinematográfico ao rolar (fade + escala sutil) ── */
if (!reduced && hero) {
  const heroInner = hero.querySelector(".hero__inner");
  let heroRaf = null;

  const heroScroll = () => {
    const y = window.scrollY;
    const h = hero.offsetHeight;
    if (y < h) {
      const p = Math.min(y / h, 1);
      heroInner.style.transform = `translateY(${(y * 0.14).toFixed(1)}px) scale(${(1 - p * 0.05).toFixed(4)})`;
      heroInner.style.opacity = String(1 - p * 1.1);
    }
    heroRaf = null;
  };

  window.addEventListener(
    "scroll",
    () => {
      if (heroRaf === null) heroRaf = requestAnimationFrame(heroScroll);
    },
    { passive: true }
  );
}

/* ── Microinterações de mouse (desktop apenas) ── */
if (!reduced && !isTouch) {
  // Spotlight de borda nos cards (padrão Linear)
  document.querySelectorAll("[data-spot]").forEach((el) => {
    let raf = null;
    el.addEventListener("mousemove", (ev) => {
      const r = el.getBoundingClientRect();
      if (raf) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        el.style.setProperty("--mx", `${ev.clientX - r.left}px`);
        el.style.setProperty("--my", `${ev.clientY - r.top}px`);
      });
    });
  });

  // Botões magnéticos
  document.querySelectorAll(".magnetic").forEach((el) => {
    let raf = null;
    el.addEventListener("mousemove", (ev) => {
      const r = el.getBoundingClientRect();
      const x = ev.clientX - r.left - r.width / 2;
      const y = ev.clientY - r.top - r.height / 2;
      if (raf) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        el.style.transform = `translate(${x * 0.15}px, ${y * 0.3}px)`;
      });
    });
    el.addEventListener("mouseleave", () => {
      if (raf) cancelAnimationFrame(raf);
      el.style.transform = "";
    });
  });

  // Tilt 3D sutil
  document.querySelectorAll("[data-tilt]").forEach((el) => {
    let raf = null;
    el.addEventListener("mousemove", (ev) => {
      const r = el.getBoundingClientRect();
      const px = (ev.clientX - r.left) / r.width - 0.5;
      const py = (ev.clientY - r.top) / r.height - 0.5;
      if (raf) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        el.style.transform = `perspective(1000px) rotateX(${(-py * 4).toFixed(2)}deg) rotateY(${(px * 5).toFixed(2)}deg)`;
      });
    });
    el.addEventListener("mouseleave", () => {
      if (raf) cancelAnimationFrame(raf);
      el.style.transform = "";
    });
  });

  // Luz seguindo o cursor no hero
  const spotlight = document.getElementById("spotlight");
  if (hero && spotlight) {
    let raf = null;
    hero.addEventListener("mousemove", (ev) => {
      const r = hero.getBoundingClientRect();
      const x = ev.clientX - r.left;
      const y = ev.clientY - r.top;
      if (raf) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        spotlight.style.left = `${x}px`;
        spotlight.style.top = `${y}px`;
      });
    });
  }
}
