// Theme toggle (remembered per browser)
const root = document.documentElement;
try {
  const saved = localStorage.getItem("theme");
  if (saved) root.dataset.theme = saved;
  else if (window.matchMedia("(prefers-color-scheme: light)").matches) root.dataset.theme = "light";
} catch (e) {}
document.getElementById("themeToggle").addEventListener("click", () => {
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  try { localStorage.setItem("theme", root.dataset.theme); } catch (e) {}
});

// Mobile menu
const links = document.getElementById("links");
document.getElementById("menuBtn").addEventListener("click", () => links.classList.toggle("open"));
links.querySelectorAll("a").forEach(a => a.addEventListener("click", () => links.classList.remove("open")));

// Typing effect
const words = ["Android apps in Kotlin.", "UIs with Jetpack Compose.", "cross-platform apps with CMP.", "Generative AI features.", "responsive websites."];
const typed = document.getElementById("typed");
let w = 0, c = 0, deleting = false;
(function type() {
  const word = words[w];
  typed.textContent = word.slice(0, c);
  if (!deleting && c < word.length) c++;
  else if (deleting && c > 0) c--;
  else { deleting = !deleting; if (!deleting) w = (w + 1) % words.length; }
  setTimeout(type, deleting ? 40 : c === word.length ? 1600 : 80);
})();

// Reveal on scroll + counters
const counted = new WeakSet();
const io = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add("visible");
    e.target.querySelectorAll("[data-count]").forEach(el => {
      if (counted.has(el)) return;
      counted.add(el);
      const end = +el.dataset.count, suffix = el.dataset.suffix || "+";
      let n = 0;
      const step = () => { n++; el.textContent = n + suffix; if (n < end) setTimeout(step, 1000 / end); };
      step();
    });
  });
}, { threshold: 0.15 });
document.querySelectorAll(".reveal").forEach(el => io.observe(el));

// Project filters
document.querySelectorAll(".filter").forEach(btn => btn.addEventListener("click", () => {
  document.querySelectorAll(".filter").forEach(b => b.classList.remove("active"));
  btn.classList.add("active");
  const f = btn.dataset.filter;
  document.querySelectorAll(".project").forEach(p => {
    p.classList.toggle("hide", f !== "all" && !p.dataset.cat.split(" ").includes(f));
  });
}));

// Scroll progress, active nav link, back-to-top
const progress = document.getElementById("progress");
const toTop = document.getElementById("toTop");
const sections = [...document.querySelectorAll("section[id]")];
window.addEventListener("scroll", () => {
  const h = document.documentElement;
  progress.style.width = (h.scrollTop / (h.scrollHeight - h.clientHeight)) * 100 + "%";
  toTop.classList.toggle("show", h.scrollTop > 600);
  let current = "";
  sections.forEach(s => { if (h.scrollTop >= s.offsetTop - 140) current = s.id; });
  links.querySelectorAll("a").forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#" + current));
}, { passive: true });
toTop.addEventListener("click", () => window.scrollTo({ top: 0 }));

// Contact form opens the visitor's email app with the message filled in
document.getElementById("contactForm").addEventListener("submit", e => {
  e.preventDefault();
  const d = new FormData(e.target);
  const subject = encodeURIComponent("Project inquiry from " + d.get("name"));
  const body = encodeURIComponent(d.get("message") + "\n\n— " + d.get("name") + " (" + d.get("email") + ")");
  window.location.href = `mailto:eulhaq621@gmail.com?subject=${subject}&body=${body}`;
});

document.getElementById("year").textContent = new Date().getFullYear();
