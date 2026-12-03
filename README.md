<div align="center">

# 🧊 M Ehtasham ul Haq — 3D Portfolio

**Android Developer** (Kotlin · Jetpack Compose · Compose Multiplatform · Generative AI) & **Web Developer**

[![Live](https://img.shields.io/badge/Live-muhammadehtashamulhaq.github.io-3DDC84?style=for-the-badge&logo=googlechrome&logoColor=white)](https://muhammadehtashamulhaq.github.io)
![Three.js](https://img.shields.io/badge/Three.js-000000?style=for-the-badge&logo=threedotjs&logoColor=white)
![GSAP](https://img.shields.io/badge/GSAP-88CE02?style=for-the-badge&logo=greensock&logoColor=black)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)

</div>

## ✨ Features

### 3D & animation
- **Three.js scene** — a glowing "AI core" blob with a custom GLSL noise shader (Android green → purple), wireframe shell, orbiting rings with satellites, floating metallic shapes and a 3,000-particle spiral galaxy
- **Mouse parallax** and **hover-reactive core** (the blob pulses when you point at it)
- **Scroll-driven camera** — the 3D object drifts, shrinks and spins as you scroll
- **GSAP + ScrollTrigger** — 3D flip-in reveals, staggered hero title, timeline progress line, scroll-velocity skew on the marquee
- **3D tilt cards** with a moving spotlight and depth layers
- **Magnetic buttons**, custom cursor and a 3D cube preloader

### Content & UX
- Downloadable CV (`assets/Ehtasham-ul-Haq-CV.pdf`)
- Experience timeline, skills, filterable Google Play app showcase (AI · Media · Utility)
- Dark / light mode remembered per browser
- Contact form that opens the visitor's email app
- Fully responsive (lighter 3D on mobile), hides the nav on scroll-down
- SEO meta, Open Graph and schema.org `Person` data
- Respects `prefers-reduced-motion`; falls back gracefully without WebGL

## 📁 Structure
```
.
├── index.html        # markup and content
├── css/style.css     # theme, glassmorphism, layout, responsive rules
├── js/main.js        # GSAP animations, tilt, cursor, filters, theme, form
├── js/scene.js       # Three.js 3D scene (ES module)
├── assets/           # CV (PDF)
└── .vscode/          # recommended VS Code extensions and settings
```

## 🚀 Run locally
No build step needed. Because `scene.js` is an ES module, open it through a local server:

- **VS Code:** install the recommended *Live Server* extension → right-click `index.html` → **Open with Live Server**
- **Terminal:** `npx serve .` then open the printed URL

## 🌐 Deploy
Pushed to `main` → served automatically by **GitHub Pages** at https://muhammadehtashamulhaq.github.io

## 📄 License
MIT © M Ehtasham ul Haq
