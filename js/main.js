/* =========================================================
   UI, animations and interactions (GSAP + vanilla JS)
   ========================================================= */
(() => {
  const root = document.documentElement;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hasGSAP = typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined";
  if (!hasGSAP) document.body.classList.add("no-gsap");
  else gsap.registerPlugin(ScrollTrigger);

  /* ---------- Theme (remembered per browser) ---------- */
  try {
    const saved = localStorage.getItem("theme");
    if (saved) root.dataset.theme = saved;
    else if (matchMedia("(prefers-color-scheme: light)").matches) root.dataset.theme = "light";
  } catch (e) {}
  document.getElementById("themeToggle").addEventListener("click", () => {
    root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
    try { localStorage.setItem("theme", root.dataset.theme); } catch (e) {}
    window.dispatchEvent(new CustomEvent("themechange", { detail: root.dataset.theme }));
  });

  /* ---------- Preloader + hero intro ---------- */
  const loader = document.getElementById("loader");
  document.body.classList.add("loading");
  const intro = () => {
    loader.classList.add("done");
    document.getElementById("nav").classList.add("nav-in");
    document.body.classList.remove("loading");
    if (!hasGSAP || reduceMotion) return;
    const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
    tl.from(".hero-title .word", { yPercent: 115, rotateX: -60, duration: 1.3, stagger: .12, clearProps: "transform" })
      .from(".hero-in", { y: 30, opacity: 0, duration: 1, stagger: .1, clearProps: "transform,opacity" }, "-=0.9")
      .from(".float-card", { scale: 0, opacity: 0, duration: 1, stagger: .15, ease: "back.out(1.8)", clearProps: "transform,opacity" }, "-=0.8");
  };
  let introDone = false;
  const runIntro = () => { if (!introDone) { introDone = true; intro(); } };
  window.addEventListener("scene-ready", () => setTimeout(runIntro, 250));
  window.addEventListener("load", () => setTimeout(runIntro, 1800)); // fallback if WebGL is slow or unavailable

  /* ---------- Mobile menu ---------- */
  const links = document.getElementById("links");
  document.getElementById("menuBtn").addEventListener("click", () => links.classList.toggle("open"));
  links.querySelectorAll("a").forEach(a => a.addEventListener("click", () => links.classList.remove("open")));

  /* ---------- Typing effect ---------- */
  const words = ["Android apps in Kotlin.", "UIs with Jetpack Compose.", "cross-platform apps with CMP.", "Generative AI agents.", "3D websites."];
  const typed = document.getElementById("typed");
  let w = 0, c = 0, deleting = false;
  (function type() {
    const word = words[w];
    typed.textContent = word.slice(0, c);
    if (!deleting && c < word.length) c++;
    else if (deleting && c > 0) c--;
    else { deleting = !deleting; if (!deleting) w = (w + 1) % words.length; }
    setTimeout(type, deleting ? 35 : c === word.length ? 1700 : 75);
  })();

  /* ---------- Scroll reveal ---------- */
  if (hasGSAP && !reduceMotion) {
    gsap.utils.toArray(".reveal").forEach(el => {
      gsap.from(el, {
        y: 70, opacity: 0, rotateX: -18, transformPerspective: 900, transformOrigin: "50% 100%",
        duration: 1.1, ease: "power3.out", clearProps: "transform,opacity",
        scrollTrigger: { trigger: el, start: "top 88%", once: true }
      });
    });
    // Timeline progress line
    gsap.to("#tlFill", { height: "100%", ease: "none",
      scrollTrigger: { trigger: ".timeline", start: "top 70%", end: "bottom 60%", scrub: true } });
    // Marquee skews with scroll velocity
    const track = document.querySelector(".marquee");
    ScrollTrigger.create({
      onUpdate: self => gsap.to(track, { skewX: gsap.utils.clamp(-8, 8, self.getVelocity() / -300), duration: .4, overwrite: true })
    });
  }

  /* ---------- Animated counters ---------- */
  const counted = new WeakSet();
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.querySelectorAll("[data-count]").forEach(el => {
      if (counted.has(el)) return;
      counted.add(el);
      const end = +el.dataset.count, suffix = el.dataset.suffix || "";
      const obj = { v: 0 };
      if (hasGSAP) gsap.to(obj, { v: end, duration: 1.6, ease: "power2.out", onUpdate: () => (el.textContent = Math.round(obj.v) + suffix) });
      else el.textContent = end + suffix;
    });
  }), { threshold: .3 });
  document.querySelectorAll(".stats").forEach(el => io.observe(el));

  /* ---------- 3D tilt cards with spotlight ---------- */
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (finePointer && !reduceMotion) {
    document.querySelectorAll(".tilt").forEach(card => {
      const max = +(card.dataset.tiltMax || 10);
      card.addEventListener("mousemove", e => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        card.style.transform = `perspective(900px) rotateX(${(0.5 - py) * max}deg) rotateY(${(px - 0.5) * max}deg) translateZ(6px)`;
        card.style.setProperty("--mx", `${px * 100}%`);
        card.style.setProperty("--my", `${py * 100}%`);
      });
      card.addEventListener("mouseenter", () => { card.style.transition = "transform .15s ease-out, border-color .3s, box-shadow .3s"; });
      card.addEventListener("mouseleave", () => {
        card.style.transition = "transform .6s cubic-bezier(.2,.8,.2,1), border-color .3s, box-shadow .3s";
        card.style.transform = "";
      });
    });

    /* Magnetic buttons */
    document.querySelectorAll(".magnetic").forEach(btn => {
      btn.addEventListener("mousemove", e => {
        const r = btn.getBoundingClientRect();
        btn.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .25}px, ${(e.clientY - r.top - r.height / 2) * .35}px)`;
      });
      btn.addEventListener("mouseleave", () => { btn.style.transform = ""; });
    });

    /* Custom cursor */
    const cursor = document.getElementById("cursor"), dot = document.getElementById("cursorDot");
    let mx = innerWidth / 2, my = innerHeight / 2, cx = mx, cy = my;
    addEventListener("mousemove", e => { mx = e.clientX; my = e.clientY; dot.style.transform = `translate(${mx - 3}px, ${my - 3}px)`; });
    (function follow() {
      cx += (mx - cx) * .18; cy += (my - cy) * .18;
      cursor.style.transform = `translate(${cx}px, ${cy}px) translate(-50%, -50%)`;
      requestAnimationFrame(follow);
    })();
    document.querySelectorAll("a, button, .tilt, input, textarea").forEach(el => {
      el.addEventListener("mouseenter", () => cursor.classList.add("hover"));
      el.addEventListener("mouseleave", () => cursor.classList.remove("hover"));
    });
  }

  /* ---------- Project filters ---------- */
  document.querySelectorAll(".filter").forEach(btn => btn.addEventListener("click", () => {
    document.querySelectorAll(".filter").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    const f = btn.dataset.filter;
    const cards = [...document.querySelectorAll(".project")];
    cards.forEach(p => p.classList.toggle("hide", f !== "all" && !p.dataset.cat.split(" ").includes(f)));
    if (hasGSAP && !reduceMotion) {
      gsap.fromTo(cards.filter(p => !p.classList.contains("hide")),
        { opacity: 0, y: 30, rotateY: -25 }, { opacity: 1, y: 0, rotateY: 0, duration: .7, stagger: .07, ease: "power3.out", clearProps: "transform,opacity" });
    }
    if (hasGSAP) ScrollTrigger.refresh();
  }));

  /* ---------- Scroll progress, active link, hide nav, back-to-top ---------- */
  const progress = document.getElementById("progress");
  const toTop = document.getElementById("toTop");
  const nav = document.getElementById("nav");
  const sections = [...document.querySelectorAll("section[id]")];
  let lastY = 0;
  addEventListener("scroll", () => {
    const h = document.documentElement, y = h.scrollTop;
    progress.style.width = (y / (h.scrollHeight - h.clientHeight)) * 100 + "%";
    toTop.classList.toggle("show", y > 700);
    nav.classList.toggle("hidden", y > lastY && y > 300 && !links.classList.contains("open"));
    lastY = y;
    let current = "";
    sections.forEach(s => { if (y >= s.offsetTop - 160) current = s.id; });
    links.querySelectorAll("a").forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#" + current));
  }, { passive: true });
  toTop.addEventListener("click", () => scrollTo({ top: 0 }));

  /* ---------- Contact form → visitor's email app ---------- */
  document.getElementById("contactForm").addEventListener("submit", e => {
    e.preventDefault();
    const d = new FormData(e.target);
    const subject = encodeURIComponent("Project inquiry from " + d.get("name"));
    const body = encodeURIComponent(d.get("message") + "\n\n— " + d.get("name") + " (" + d.get("email") + ")");
    location.href = `mailto:eulhaq621@gmail.com?subject=${subject}&body=${body}`;
  });

  document.getElementById("year").textContent = new Date().getFullYear();
})();
