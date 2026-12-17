(() => {
  "use strict";

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const SVG = 'xmlns="http://www.w3.org/2000/svg"';

  /* ---------- Utilidades de dibujo ---------- */
  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const entre = (r, a, b) => a + r() * (b - a);
  const n1 = (v) => Math.round(v * 10) / 10;
  function semilla(txt) {
    let h = 2166136261;
    for (const c of txt) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function oscuro(hex) {
    const n = parseInt(hex.slice(1), 16);
    const l = (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
    return l < 0.45;
  }
  let cuentaId = 0;

  /* Pintura de muestra (se usa cuando la pieza todavía no tiene foto) */
  function pintura(m, ancho, alto, seed, attrs = "") {
    const W = ancho * 4, H = alto * 4, r = rng(seed), p = m.paleta;
    let s = `<svg ${SVG} ${attrs} viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice"><rect width="${W}" height="${H}" fill="${p[0]}"/>`;

    if (m.estilo === "paisaje") {
      const sx = W * entre(r, 0.28, 0.72), sy = H * entre(r, 0.2, 0.32), sr = Math.min(W, H) * 0.13;
      s += `<circle cx="${n1(sx)}" cy="${n1(sy)}" r="${n1(sr * 1.9)}" fill="${p[1]}" opacity=".25"/><circle cx="${n1(sx)}" cy="${n1(sy)}" r="${n1(sr)}" fill="${p[1]}"/>`;
      const capas = p.length - 2;
      for (let i = 0; i < capas; i++) {
        const base = H * (0.42 + (i * 0.52) / capas);
        const pts = Array.from({ length: 9 }, (_, k) => ({ x: (k * W) / 8, y: base + entre(r, -1, 1) * H * 0.055 }));
        let d = `M0 ${H} L0 ${n1(pts[0].y)}`;
        for (let k = 1; k < pts.length; k++) {
          const a = pts[k - 1], b = pts[k];
          d += ` Q${n1(a.x)} ${n1(a.y)} ${n1((a.x + b.x) / 2)} ${n1((a.y + b.y) / 2)}`;
        }
        d += ` L${W} ${n1(pts[8].y)} L${W} ${H} Z`;
        s += `<path d="${d}" fill="${p[2 + i]}"/>`;
      }
    } else if (m.estilo === "floral") {
      const n = 6 + Math.floor(r() * 4);
      const flores = Array.from({ length: n }, (_, i) => ({
        cx: W * entre(r, 0.14, 0.86), cy: H * entre(r, 0.12, 0.62), rad: Math.min(W, H) * entre(r, 0.09, 0.17), color: p[2 + (i % 2)],
      }));
      for (const f of flores) {
        s += `<path d="M${n1(f.cx)} ${n1(f.cy)} Q${n1(f.cx + entre(r, -0.12, 0.12) * W)} ${n1((f.cy + H) / 2)} ${n1(W * entre(r, 0.38, 0.62))} ${n1(H * 1.03)}" fill="none" stroke="${p[1]}" stroke-width="${n1(W * 0.014)}" stroke-linecap="round"/>`;
      }
      for (const f of flores) {
        const np = 5 + Math.floor(r() * 4), giro = r() * 60;
        for (let j = 0; j < np; j++) {
          s += `<ellipse cx="${n1(f.cx)}" cy="${n1(f.cy - f.rad * 0.58)}" rx="${n1(f.rad * 0.34)}" ry="${n1(f.rad * 0.6)}" fill="${f.color}" opacity=".93" transform="rotate(${n1(giro + (j * 360) / np)} ${n1(f.cx)} ${n1(f.cy)})"/>`;
        }
        s += `<circle cx="${n1(f.cx)}" cy="${n1(f.cy)}" r="${n1(f.rad * 0.24)}" fill="${p[4]}"/>`;
      }
    } else {
      for (let i = 0; i < 7; i++) {
        const cx = W * r(), cy = H * r();
        s += `<ellipse cx="${n1(cx)}" cy="${n1(cy)}" rx="${n1(W * entre(r, 0.16, 0.46))}" ry="${n1(H * entre(r, 0.08, 0.3))}" fill="${p[1 + (i % (p.length - 1))]}" opacity="${n1(entre(r, 0.55, 0.92))}" transform="rotate(${n1(entre(r, -60, 60))} ${n1(cx)} ${n1(cy)})"/>`;
      }
      for (let i = 0; i < 4; i++) {
        s += `<path d="M${n1(W * entre(r, -0.1, 0.4))} ${n1(H * r())} Q${n1(W * r())} ${n1(H * r())} ${n1(W * entre(r, 0.6, 1.1))} ${n1(H * r())}" fill="none" stroke="${p[1 + ((i + 2) % (p.length - 1))]}" stroke-width="${n1(Math.min(W, H) * entre(r, 0.02, 0.07))}" stroke-linecap="round" opacity=".9"/>`;
      }
      for (let i = 0; i < 26; i++) {
        s += `<circle cx="${n1(W * r())}" cy="${n1(H * r())}" r="${n1(Math.min(W, H) * entre(r, 0.004, 0.012))}" fill="${p[0]}" opacity=".85"/>`;
      }
    }
    return s + "</svg>";
  }

  /* Motivos pintados para bolsos y sombreros */
  function motivo(tipo, x, y, w, h, r, osc) {
    let s = "";
    const verdes = osc ? ["#7fae6b", "#a8c98f", "#4f9a78"] : ["#3d6b4f", "#6f9a5e", "#254a3a"];
    if (tipo === "flores") {
      const colores = ["#d9553a", "#e9a13b", "#f1b9ad", "#c2416b"];
      for (let i = 0; i < 6; i++) {
        const cx = x + w * ((i % 3) + 0.5) / 3 + entre(r, -0.08, 0.08) * w;
        const cy = y + h * (Math.floor(i / 3) + 0.5) / 2 + entre(r, -0.1, 0.1) * h;
        const rad = Math.min(w, h) * entre(r, 0.13, 0.2), np = 5 + Math.floor(r() * 3), giro = r() * 60;
        for (let k = 0; k < 2; k++) {
          const a = entre(r, 0, 360);
          s += `<path d="M0 0 Q${n1(rad * 0.5)} ${n1(-rad * 0.9)} 0 ${n1(-rad * 1.7)} Q${n1(-rad * 0.5)} ${n1(-rad * 0.9)} 0 0Z" fill="${verdes[k]}" transform="translate(${n1(cx)} ${n1(cy)}) rotate(${n1(a)})"/>`;
        }
        for (let j = 0; j < np; j++) {
          s += `<ellipse cx="${n1(cx)}" cy="${n1(cy - rad * 0.58)}" rx="${n1(rad * 0.34)}" ry="${n1(rad * 0.6)}" fill="${colores[i % colores.length]}" transform="rotate(${n1(giro + (j * 360) / np)} ${n1(cx)} ${n1(cy)})"/>`;
        }
        s += `<circle cx="${n1(cx)}" cy="${n1(cy)}" r="${n1(rad * 0.24)}" fill="#f6d77a"/>`;
      }
    } else if (tipo === "hojas") {
      for (let i = 0; i < 11; i++) {
        const cx = x + w * r(), cy = y + h * r(), L = Math.min(w, h) * entre(r, 0.4, 0.75), a = entre(r, -70, 70);
        s += `<g transform="translate(${n1(cx)} ${n1(cy)}) rotate(${n1(a)})"><path d="M0 ${n1(L / 2)} Q${n1(L * 0.36)} 0 0 ${n1(-L / 2)} Q${n1(-L * 0.36)} 0 0 ${n1(L / 2)}Z" fill="${verdes[i % 3]}"/><path d="M0 ${n1(L / 2)} V${n1(-L / 2)}" stroke="rgba(255,255,255,.35)" stroke-width="1.2"/></g>`;
      }
    } else if (tipo === "olas") {
      const azules = osc ? ["#7fc1c9", "#bfe3e6", "#4aa3b5"] : ["#1f4e6b", "#2f8f9d", "#7fc1c9"];
      const filas = 5, paso = w / 6;
      for (let i = 0; i < filas; i++) {
        const yy = y + (h * (i + 0.6)) / filas, amp = entre(r, 5, 9);
        let d = `M${n1(x - paso)} ${n1(yy)} q${n1(paso / 2)} ${n1(-amp * 2)} ${n1(paso)} 0`;
        for (let k = 0; k < 8; k++) d += ` t${n1(paso)} 0`;
        s += `<path d="${d}" fill="none" stroke="${azules[i % 3]}" stroke-width="${n1(entre(r, 3.5, 6.5))}" stroke-linecap="round"/>`;
      }
    } else {
      const colores = ["#bf4a2a", "#d59b25", "#2f8f9d", osc ? "#f1e3c8" : "#1f4e4a"];
      for (let i = 0; i < 5; i++) {
        const cx = x + w * r(), cy = y + h * r();
        s += `<ellipse cx="${n1(cx)}" cy="${n1(cy)}" rx="${n1(w * entre(r, 0.14, 0.3))}" ry="${n1(h * entre(r, 0.1, 0.22))}" fill="${colores[i % 4]}" opacity=".9" transform="rotate(${n1(entre(r, -50, 50))} ${n1(cx)} ${n1(cy)})"/>`;
      }
      for (let i = 0; i < 3; i++) {
        s += `<path d="M${n1(x + w * entre(r, 0, 0.3))} ${n1(y + h * r())} Q${n1(x + w * r())} ${n1(y + h * r())} ${n1(x + w * entre(r, 0.7, 1))} ${n1(y + h * r())}" fill="none" stroke="${colores[(i + 1) % 4]}" stroke-width="${n1(entre(r, 4, 8))}" stroke-linecap="round"/>`;
      }
    }
    return s;
  }

  /* Dibujo de bolso o sombrero pintado */
  function producto(tipo, base, mot, seed) {
    const r = rng(seed), id = "rec" + ++cuentaId, osc = oscuro(base);
    const borde = osc ? "rgba(255,255,255,.3)" : "rgba(30,26,21,.32)";
    let s = `<svg ${SVG} viewBox="0 0 300 300">`;
    if (tipo === "bolso") {
      const cuerpo = "M62 112 H238 L250 262 Q250 274 238 274 H62 Q50 274 50 262 Z";
      const asa = (d, sombra) => `<path d="${d}" fill="none" stroke="${borde}" stroke-width="13" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${base}" stroke-width="10.5" stroke-linecap="round"/>${sombra ? `<path d="${d}" fill="none" stroke="rgba(0,0,0,.2)" stroke-width="10.5" stroke-linecap="round"/>` : ""}`;
      s += `<defs><clipPath id="${id}"><path d="${cuerpo}"/></clipPath></defs>`;
      s += asa("M114 116 C114 56 186 56 186 116", true);
      s += `<path d="${cuerpo}" fill="${base}" stroke="${borde}" stroke-width="1.5"/>`;
      s += `<g clip-path="url(#${id})">${motivo(mot, 66, 140, 168, 120, r, osc)}</g>`;
      s += `<path d="M64 127 H236" stroke="${borde}" stroke-width="1.2" stroke-dasharray="4 4"/>`;
      s += asa("M98 122 C98 30 202 30 202 122", false);
      s += `<rect x="90" y="113" width="16" height="16" rx="2" fill="${base}" stroke="${borde}"/><rect x="194" y="113" width="16" height="16" rx="2" fill="${base}" stroke="${borde}"/>`;
    } else {
      const copa = "M92 203 C96 122 120 100 150 100 C180 100 204 122 208 203 Q150 226 92 203 Z";
      s += `<defs><clipPath id="${id}"><path d="${copa}"/></clipPath></defs>`;
      s += `<ellipse cx="150" cy="207" rx="136" ry="40" fill="${base}" stroke="${borde}" stroke-width="1.5"/>`;
      s += `<ellipse cx="150" cy="210" rx="104" ry="25" fill="rgba(0,0,0,.1)"/>`;
      s += `<path d="${copa}" fill="${base}" stroke="${borde}" stroke-width="1.5"/>`;
      s += `<g clip-path="url(#${id})">${motivo(mot, 96, 108, 108, 82, r, osc)}<path d="M88 186 Q150 210 212 186 V230 H88 Z" fill="${osc ? "#d59b25" : "#2b1d1a"}"/></g>`;
      s += `<path d="${copa}" fill="none" stroke="${borde}" stroke-width="1.5"/>`;
    }
    return s + "</svg>";
  }

  /* ---------- Datos derivados ---------- */
  const NOMBRES = { cuadro: "Cuadro", funda: "Funda de celular pintada", bolso: "Bolso pintado", sombrero: "Sombrero pintado" };
  const medidas = (o) => o.medidas || (o.ancho ? `${o.ancho} × ${o.alto} cm` : "");
  const proporcion = (o) => o.prop || (o.ancho ? o.ancho / o.alto : 1);
  function imagenDe(o, grande = false) {
    if (o.imagen) return `<img src="${esc(grande ? o.imagen : o.mini || o.imagen)}" alt="${esc(o.titulo)}" loading="lazy" decoding="async">`;
    if (o.tipo === "cuadro") return pintura(o.muestra, o.ancho, o.alto, semilla(o.id));
    return producto(o.tipo, o.muestra.base, o.muestra.motivo, semilla(o.id));
  }
  /* Cuadros que se pueden probar en la pared: los marcados con pared: true (o las muestras sin foto) */
  const cuadros = OBRAS.filter((o) => o.tipo === "cuadro" && (o.pared || !o.imagen));

  /* ---------- Tema claro / oscuro ----------
     Sin elección propia, la página sigue al teléfono o computadora (o al tema de Claude, si se ve dentro de Claude).
     El botón fija «claro» u «oscuro» y lo recuerda en este navegador. */
  const raiz = document.documentElement;
  const sistemaOscuro = matchMedia("(prefers-color-scheme: dark)");
  const temaOscuro = () =>
    raiz.dataset.modo ? raiz.dataset.modo === "oscuro" : raiz.dataset.theme ? raiz.dataset.theme === "dark" : sistemaOscuro.matches;
  function marcarTema() {
    const osc = temaOscuro();
    raiz.dataset.tono = osc ? "oscuro" : "claro";
    const texto = osc ? "Cambiar a tema claro" : "Cambiar a tema oscuro";
    $("#btnTema").setAttribute("aria-label", texto);
    $("#btnTema").title = texto;
  }
  $("#btnTema").addEventListener("click", () => {
    raiz.dataset.modo = temaOscuro() ? "claro" : "oscuro";
    try { localStorage.setItem("modo", raiz.dataset.modo); } catch {}
    marcarTema();
  });
  sistemaOscuro.addEventListener("change", marcarTema);
  new MutationObserver(marcarTema).observe(raiz, { attributes: true, attributeFilter: ["data-theme"] });
  marcarTema();

  /* ---------- Pinceladas ----------
     Cada palabra con data-pincel="color" recibe debajo un trazo de pincel único (bordes irregulares y vetas).
     El titular de portada lo pinta un pincel con trazos diagonales en zigzag (pintarTitular, más abajo). */
  function trazoSVG(seed) {
    const r = rng(seed), W = 200, pasos = 16, arriba = [], abajo = [];
    for (let i = 0; i <= pasos; i++) {
      const t = i / pasos, x = 6 + t * (W - 12), grueso = 0.55 + 0.45 * Math.sin(t * Math.PI);
      arriba.push([x, 20 - 13 * grueso + entre(r, -1.4, 1.4)]);
      abajo.push([x, 20 + 12 * grueso + entre(r, -1.4, 1.4)]);
    }
    const punto = ([x, y]) => `${n1(x)} ${n1(y)}`;
    let d = `M${punto(arriba[0])}`;
    arriba.slice(1).forEach((p) => (d += ` L${punto(p)}`));
    for (let k = 1; k <= 4; k++) d += ` L${n1(W - 6 + entre(r, 0, 6))} ${n1(arriba[pasos][1] + (abajo[pasos][1] - arriba[pasos][1]) * (k / 5))}`; // punta derecha deshilachada
    abajo.slice().reverse().forEach((p) => (d += ` L${punto(p)}`));
    for (let k = 4; k >= 1; k--) d += ` L${n1(entre(r, 0, 6))} ${n1(arriba[0][1] + (abajo[0][1] - arriba[0][1]) * (k / 5))}`;   // punta izquierda
    let vetas = "";
    for (let k = 0; k < 4; k++) {
      const y = entre(r, 12, 28), x0 = entre(r, 10, 70), x1 = entre(r, 120, 190);
      vetas += `<path d="M${n1(x0)} ${n1(y)} Q${n1((x0 + x1) / 2)} ${n1(y + entre(r, -2, 2))} ${n1(x1)} ${n1(y)}" fill="none" stroke="rgba(0,0,0,.14)" stroke-width="${n1(entre(r, .6, 1.6))}"/>`;
    }
    return `<svg class="trazo" viewBox="0 0 200 40" preserveAspectRatio="none" aria-hidden="true"><path d="${d} Z" fill="currentColor"/>${vetas}</svg>`;
  }
  // (en el titular de portada no: ahí toda la frase va pintada con pinceladas diagonales)
  $$("[data-pincel]").filter((el) => !el.closest(".titular")).forEach((el, i) => el.insertAdjacentHTML("beforeend", trazoSVG(31 + i * 17)));

  const BROCHA = `<svg class="brocha" viewBox="0 0 40 160" aria-hidden="true">
    <rect x="13" y="0" width="14" height="92" rx="7" fill="#7a4a2c"/><rect x="16" y="6" width="3" height="80" rx="1.5" fill="#fff" opacity=".28"/>
    <path d="M11 88h18l2 26H9z" fill="#c8c3d2"/><path d="M12 92h3v20h-4z" fill="#fff" opacity=".35"/>
    <path d="M9 113h22c2 18-2 34-11 47-9-13-13-29-11-47z" fill="#3a2a1f"/>
    <path d="M10.5 131c1 10 4.5 19 9.5 29 5-10 8.5-19 9.5-29-6.5 3-12.5 3-19 0z" fill="currentColor"/></svg>`;

  /* Pinta la frase de portada con pinceladas diagonales que suben y bajan, de izquierda a derecha.
     Cada pincelada deja color detrás de la frase (panel de trazos) y a la vez descubre las letras:
     las letras llevan una capa de máscara por pincelada, que entra deslizándose a lo largo de su diagonal,
     así el trazo parece crecer desde una punta. El pincel sigue el zigzag y cambia de color en cada trazo. */
  const COLORES_TRAZO = ["girasol", "turquesa", "magenta", "cobalto", "mandarina"];
  function geometriaTitular(h1, caja) {
    const rc = caja.getBoundingClientRect(), rh = h1.getBoundingClientRect();
    const letra = parseFloat(getComputedStyle(h1).fontSize);
    const W = Math.ceil(Math.max(...$$(".linea", caja).map((l) => l.getBoundingClientRect().right)) - rc.left + letra * 0.35);
    const H = Math.ceil(rc.height);
    const r = rng(2024);
    const inclinacion = H * 0.42;                                 // cuánto se corre a la derecha cada trazo de abajo arriba
    const ancho = Math.min(Math.max(H * 0.3, 24), 64);            // grosor del pincel
    const paso = ancho * 0.62;                                    // los trazos se montan un poco, sin huecos
    const trazos = [];
    let anterior = "";
    for (let i = 0, xb = -inclinacion; xb < W; i++, xb += paso * entre(r, 0.8, 1.2)) {
      const x = xb, sube = i % 2 === 0;
      const grueso = ancho * entre(r, 0.85, 1.3), incl = inclinacion * entre(r, 0.88, 1.12);   // ningún trazo igual a otro
      const enX = (y, base) => n1(base + ((H - y) / H) * incl);
      const cerda = (base, grosor, abajo, arriba, opacidad) =>
        `<polygon points="${enX(abajo, base)},${n1(abajo)} ${enX(abajo, base + grosor)},${n1(abajo)} ${enX(arriba, base + grosor)},${n1(arriba)} ${enX(arriba, base)},${n1(arriba)}" opacity="${n1(opacidad)}"/>`;
      let dibujo = "", color = "";
      for (let j = 0, cerdas = 6; j < cerdas; j++) {             // cada cerda con su largo y su intensidad: bordes deshilachados
        const x0 = x + (j * grueso) / cerdas, grosor = (grueso / cerdas) * 1.35;
        // para descubrir las letras el trazo cubre todo el alto; el de color termina antes, con puntas irregulares
        dibujo += cerda(x0, grosor, H * (1 + entre(r, 0, 0.1)), -H * entre(r, 0, 0.1), entre(r, 0.72, 1));
        color += cerda(x0, grosor, H * (1 - entre(r, 0, 0.13)), H * entre(r, 0, 0.13), entre(r, 0.55, 1));
      }
      // a veces el pintor sigue con el mismo color: se forman zonas de color en vez de franjas parejas
      let tono = anterior && r() < 0.4 ? anterior : "";
      while (!tono || (tono === anterior && r() >= 0.4)) tono = COLORES_TRAZO[Math.floor(r() * COLORES_TRAZO.length)];
      anterior = tono;
      const dx = n1(incl * 1.25), dy = n1(H * 1.25);            // antes de pintarse, el trazo espera fuera, sobre su diagonal
      const centro = x + grueso / 2, pie = [centro, H], cima = [centro + incl, 0];
      trazos.push({ dibujo, colorDibujo: color, color: tono, fuera: sube ? [-dx, dy] : [dx, -dy], puntas: sube ? [pie, cima] : [cima, pie] });
    }
    return { W, H, ox: rc.left - rh.left, oy: rc.top - rh.top, trazos };
  }
  const panelTrazos = (g) =>
    `<svg class="titular-color" aria-hidden="true" width="${g.W}" height="${g.H}" viewBox="0 0 ${g.W} ${g.H}" style="left:${n1(g.ox)}px;top:${n1(g.oy)}px;width:${g.W}px;height:${g.H}px">` +
    g.trazos.map((t) => `<g style="fill: var(--${t.color})">${t.colorDibujo}</g>`).join("") + "</svg>";

  async function pintarTitular() {
    const h1 = $(".titular"), caja = $(".titular-texto");
    if (!h1 || !caja) return;
    // medir solo cuando las dos letras ya cargaron (si no, la frase cambia de ancho después)
    const tam = parseFloat(getComputedStyle(h1).fontSize);
    const letras = Promise.all([document.fonts.load(`800 ${tam}px "Bricolage Grotesque"`), document.fonts.load(`${tam}px "Caveat Brush"`)])
      .then(() => document.fonts.ready);
    try { await Promise.race([letras, new Promise((ok) => setTimeout(ok, 2500))]); } catch {}
    let g = geometriaTitular(h1, caja);
    h1.insertAdjacentHTML("afterbegin", panelTrazos(g));
    let panel = h1.firstElementChild;

    if (raiz.classList.contains("con-pincel")) {
      const n = g.trazos.length, curva = "cubic-bezier(.45, .05, .35, 1)";
      const duracion = Math.min(3000, Math.max(1600, n * 100)), tramo = duracion / n, espera = 250;
      const tiempo = { duration: duracion, delay: espera, fill: "forwards" };

      // letras: una capa de máscara por pincelada
      const capas = g.trazos.map((t) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${g.W}" height="${g.H}" viewBox="0 0 ${g.W} ${g.H}">${t.dibujo}</svg>`)}")`);
      const posiciones = (k) => g.trazos.map((t, i) => (i < k ? "0px 0px" : `${t.fuera[0]}px ${t.fuera[1]}px`)).join(", ");
      const estilo = (prop, valor) => { caja.style.setProperty(prop, valor); caja.style.setProperty("-webkit-" + prop, valor); };
      estilo("mask-image", capas.join(", "));
      estilo("mask-repeat", "no-repeat");
      estilo("mask-size", `${g.W}px ${g.H}px`);
      estilo("mask-position", posiciones(0));
      h1.classList.add("pintando");
      const pintura = caja.animate(
        Array.from({ length: n + 1 }, (_, k) => ({ offset: k / n, easing: curva, maskPosition: posiciones(k), webkitMaskPosition: posiciones(k) })),
        tiempo
      );

      // color: cada trazo del panel entra por su diagonal al mismo tiempo que su capa de máscara
      [...panel.children].forEach((trazo, i) => {
        const [fx, fy] = g.trazos[i].fuera;
        trazo.animate([{ transform: `translate(${fx}px, ${fy}px)` }, { transform: "translate(0px, 0px)" }],
          { duration: tramo, delay: espera + i * tramo, easing: curva, fill: "both" });
      });

      // el pincel: recorre el zigzag y moja la punta del color de cada trazo
      h1.insertAdjacentHTML("beforeend", BROCHA);
      const pincel = h1.lastElementChild;
      const recorrido = [g.trazos[0].puntas[0], ...g.trazos.map((t) => t.puntas[1])];
      pincel.animate(recorrido.map(([x, y], k) => ({ offset: k / n, easing: curva, left: `${n1(x + g.ox)}px`, top: `${n1(y + g.oy)}px` })), tiempo);
      pincel.animate([{ opacity: 0 }, { opacity: 1, offset: 0.04 }, { opacity: 1, offset: 0.94 }, { opacity: 0 }], tiempo);
      pincel.animate(g.trazos.map((t, k) => ({ offset: k / n, color: `var(--${t.color})` })).concat({ offset: 1, color: `var(--${g.trazos[n - 1].color})` }),
        { ...tiempo, easing: "steps(1, end)" });

      await pintura.finished.catch(() => {});
      ["mask-image", "mask-position", "mask-size", "mask-repeat"].forEach((p) => { caja.style.removeProperty(p); caja.style.removeProperty("-webkit-" + p); });
      pintura.cancel();
      pincel.remove();
    }
    h1.classList.remove("pintando");
    h1.classList.add("pintado");

    // si la frase cambia de tamaño (girar el teléfono, agrandar la ventana, una letra que tarda en cargar),
    // el panel de color se vuelve a ajustar a ella
    let reajuste;
    const reajustar = () => {
      clearTimeout(reajuste);
      reajuste = setTimeout(() => {
        const nueva = geometriaTitular(h1, caja);
        if (nueva.W === g.W && nueva.H === g.H && nueva.ox === g.ox && nueva.oy === g.oy) return;
        g = nueva;
        panel.outerHTML = panelTrazos(g);
        panel = h1.querySelector(".titular-color");
      }, 120);
    };
    const vigia = new ResizeObserver(reajustar);
    [caja, ...$$(".linea", caja)].forEach((el) => vigia.observe(el));
  }
  pintarTitular();

  /* ---------- Contacto ---------- */
  const perfilIG = `https://www.instagram.com/${SITIO.instagram}/`;
  const enlaceContacto = (msg) =>
    SITIO.whatsapp ? `https://wa.me/${SITIO.whatsapp}?text=${encodeURIComponent(msg)}` : `https://ig.me/m/${SITIO.instagram}`;
  const canal = SITIO.whatsapp ? "WhatsApp" : "Instagram";
  $$("[data-ig-perfil]").forEach((a) => (a.href = perfilIG));
  $$("[data-ig-usuario]").forEach((e) => (e.textContent = SITIO.instagram));
  $$("[data-ubicacion]").forEach((e) => (e.textContent = SITIO.ubicacion));

  let avisoT;
  function aviso(txt) {
    const el = $("#aviso");
    el.textContent = txt;
    el.classList.add("visible");
    clearTimeout(avisoT);
    avisoT = setTimeout(() => el.classList.remove("visible"), 2600);
  }
  async function copiar(txt) {
    try {
      await navigator.clipboard.writeText(txt);
    } catch {
      const t = Object.assign(document.createElement("textarea"), { value: txt });
      document.body.append(t); t.select(); document.execCommand("copy"); t.remove();
    }
    aviso("Mensaje copiado");
  }

  /* ---------- Portada: de la foto a la pintura ---------- */
  const sinMovimiento = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Efecto de pintura automático (filtro Kuwahara): convierte la foto en manchas de color tipo pincelada.
     Se usa cuando el par de la portada no trae la foto de un cuadro real. */
  function kuwahara(s, w, h, R) {
    const out = new Uint8ClampedArray(s.length), L = new Float32Array(w * h);
    for (let i = 0, p = 0; i < L.length; i++, p += 4) L[i] = 0.299 * s[p] + 0.587 * s[p + 1] + 0.114 * s[p + 2];
    const n = (R + 1) * (R + 1), cuadrantes = [[-R, -R], [0, -R], [-R, 0], [0, 0]];
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        let mejor = Infinity, r = 0, g = 0, b = 0;
        for (const [ox, oy] of cuadrantes) {
          let sr = 0, sg = 0, sb = 0, sl = 0, sl2 = 0;
          for (let dy = 0; dy <= R; dy++) {
            const yy = Math.min(h - 1, Math.max(0, y + oy + dy)) * w;
            for (let dx = 0; dx <= R; dx++) {
              const q = yy + Math.min(w - 1, Math.max(0, x + ox + dx)), p = q * 4, l = L[q];
              sr += s[p]; sg += s[p + 1]; sb += s[p + 2]; sl += l; sl2 += l * l;
            }
          }
          const varianza = sl2 / n - (sl / n) ** 2;
          if (varianza < mejor) { mejor = varianza; r = sr / n; g = sg / n; b = sb / n; }
        }
        const p = (y * w + x) * 4;
        out[p] = Math.round(r / 10) * 10; out[p + 1] = Math.round(g / 10) * 10; out[p + 2] = Math.round(b / 10) * 10; out[p + 3] = 255;
      }
    }
    return out;
  }
  /* El cálculo corre en segundo plano para no trabar la página mientras carga */
  function kuwaharaEnSegundoPlano(s, w, h, R) {
    return new Promise((ok) => {
      try {
        const codigo = `onmessage = (e) => { const out = (${kuwahara})(e.data.s, e.data.w, e.data.h, e.data.R); postMessage(out, [out.buffer]); };`;
        const obrero = new Worker(URL.createObjectURL(new Blob([codigo], { type: "text/javascript" })));
        obrero.onmessage = (e) => { obrero.terminate(); ok(e.data); };
        obrero.onerror = () => { obrero.terminate(); ok(kuwahara(s, w, h, R)); };
        obrero.postMessage({ s, w, h, R });
      } catch {
        ok(kuwahara(s, w, h, R));
      }
    });
  }
  async function efectoPintura(img, anchoMax = innerWidth < 700 ? 640 : 960, R = innerWidth < 700 ? 4 : 5) {
    const k = Math.min(1, anchoMax / img.naturalWidth);
    const w = Math.round(img.naturalWidth * k), h = Math.round(img.naturalHeight * k);
    const lienzo = Object.assign(document.createElement("canvas"), { width: w, height: h });
    const ctx = lienzo.getContext("2d", { willReadFrequently: true });
    ctx.filter = "saturate(1.4) contrast(1.08)";
    ctx.drawImage(img, 0, 0, w, h);
    const datos = ctx.getImageData(0, 0, w, h); // falla si la imagen viene de otro sitio sin permiso (CORS)
    datos.data.set(await kuwaharaEnSegundoPlano(datos.data, w, h, R));
    ctx.putImageData(datos, 0, 0);
    return new Promise((ok) => lienzo.toBlob((blob) => ok(URL.createObjectURL(blob)), "image/jpeg", 0.92));
  }

  (async function portada() {
    const seccion = $("#inicio"), base = $("#capaBase"), sobre = $("#capaSobre");
    const cargar = (url, cors) => new Promise((ok, mal) => {
      const i = new Image();
      if (cors) i.crossOrigin = "anonymous";
      i.onload = () => ok(i); i.onerror = mal; i.src = url;
      setTimeout(mal, 10000); // si el servidor de la imagen no responde, se sigue sin ella
    });
    const pasos = [];
    for (const par of typeof PORTADAS === "undefined" ? [] : PORTADAS) {
      if (par.imagen) { // un cuadro tal cual
        try { await cargar(par.imagen, false); pasos.push({ url: par.imagen, tipo: "obra" }); } catch {}
        continue;
      }
      let img, conPermiso = true;
      try { img = await cargar(par.foto, true); }
      catch { conPermiso = false; try { img = await cargar(par.foto, false); } catch { continue; } }
      pasos.push({ url: par.foto, tipo: "foto" });
      if (par.pintura) {
        try { await cargar(par.pintura, false); pasos.push({ url: par.pintura, tipo: "pintura" }); } catch { pasos.pop(); }
      } else {
        let pintada = null;
        if (conPermiso) { try { pintada = await efectoPintura(img); } catch {} }
        pasos.push({ url: pintada || par.foto, tipo: "pintura", filtro: !pintada });
      }
    }
    if (pasos.length < 2) return; // sin imágenes: queda el fondo de acuarela

    const poner = (capa, paso) => {
      capa.style.backgroundImage = `url("${paso.url}")`;
      capa.classList.toggle("filtro", !!paso.filtro);
      capa.classList.toggle("pintura", paso.tipo === "pintura");
    };
    const marcar = (tipo) => $$("#rotulo [data-r]").forEach((e) => e.classList.toggle("activo", e.dataset.r === tipo));
    let i = 0;
    poner(base, pasos[0]);
    poner(sobre, pasos[1]);
    marcar(pasos[1].tipo);
    $("#rotulo").hidden = !pasos.some((p) => p.tipo === "foto"); // el rótulo «Foto → Pintura» solo si hay fotos reales
    seccion.classList.add("con-portada");
    if (sinMovimiento) { sobre.style.setProperty("--p", "50%"); return; }

    const DURACION = 7000, PAUSA = 500;
    let avance = 0, ultimo = null, visible = true;
    new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(seccion);
    sobre.style.setProperty("--p", "-15%");
    requestAnimationFrame(function cuadro(ts) {
      requestAnimationFrame(cuadro);
      const dt = ultimo === null ? 0 : Math.min(ts - ultimo, 50);
      ultimo = ts;
      if (!visible) return;
      avance += dt;
      if (avance <= DURACION) {
        const t = avance / DURACION, suave = -(Math.cos(Math.PI * t) - 1) / 2;
        sobre.style.setProperty("--p", n1(-15 + suave * 130) + "%");
      } else if (avance > DURACION + PAUSA) {
        i = (i + 1) % pasos.length;
        const siguiente = pasos[(i + 1) % pasos.length];
        poner(base, pasos[i]);
        sobre.style.setProperty("--p", "-15%");
        poner(sobre, siguiente);
        marcar(siguiente.tipo);
        avance = 0;
      }
    });
  })();

  /* ---------- Galería en carpetas ----------
     Las carpetas se crean solas con los temas de OBRAS (de la más llena a la menos, «Otros» al final) más una con todo.
     Cada carpeta se abre como una página propia en la dirección #carpeta-<tema>, así funcionan el botón «atrás»
     del navegador y los enlaces directos. Al pasar de una página a otra, un telón de pinceladas pinta la pantalla. */
  const rejilla = $("#rejilla");
  const temaDe = (o) => o.tema || NOMBRES[o.tipo];
  const tarjetaPieza = (o) => {
    const sello = o.estado && o.estado !== "Disponible" ? `<span class="sello ${o.estado === "Vendido" ? "vendido" : ""}">${esc(o.estado)}</span>` : "";
    return `<button class="pieza" data-id="${o.id}">
      <span class="pieza-img" style="aspect-ratio:${proporcion(o)}">${sello}${imagenDe(o)}</span>
      <span class="pieza-info"><strong>${esc(o.titulo)}</strong><span>${esc([temaDe(o), medidas(o)].filter(Boolean).join(" · "))}</span></span>
    </button>`;
  };
  const enlaceCarpeta = (texto) => texto.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const piezas = (n) => `${n} ${n === 1 ? "pieza" : "piezas"}`;
  const COLORES_CARPETA = ["magenta", "turquesa", "girasol", "cobalto", "mandarina"];

  const cuenta = {};
  OBRAS.forEach((o) => (cuenta[temaDe(o)] = (cuenta[temaDe(o)] || 0) + 1));
  const temas = Object.keys(cuenta).sort((a, b) => (a === "Otros") - (b === "Otros") || cuenta[b] - cuenta[a]);
  const CARPETAS = temas.map((t, i) => ({ nombre: t, id: enlaceCarpeta(t), color: COLORES_CARPETA[i % 5], obras: OBRAS.filter((o) => temaDe(o) === t) }));
  CARPETAS.push({ nombre: "Todas las piezas", id: "todo", color: COLORES_CARPETA[temas.length % 5], obras: OBRAS });

  // tres cuadros asomándose por carpeta (en «Todas», uno de cada una de las primeras carpetas)
  function pilaDe(c) {
    const o = c.id === "todo" ? CARPETAS.slice(0, 3).map((x) => x.obras[0]) : c.obras;
    const elegidas = o.length <= 3 ? o : [o[0], o[Math.floor(o.length / 2)], o[o.length - 1]];
    const lugares = { 1: ["pos-b"], 2: ["pos-a", "pos-c"], 3: ["pos-a", "pos-b", "pos-c"] }[elegidas.length];
    return elegidas.map((x, i) => `<img class="${lugares[i]}" src="${esc(x.mini || x.imagen)}" alt="" loading="lazy" decoding="async">`).join("");
  }
  $("#carpetas").innerHTML = CARPETAS.map((c) => `
    <a class="carpeta-tarjeta" href="#carpeta-${c.id}" style="--c: var(--${c.color}); --c-texto: var(--sobre-${c.color})"
       aria-label="Abrir la carpeta ${esc(c.nombre)}, ${piezas(c.obras.length)}">
      <span class="carpeta-pila" aria-hidden="true">${pilaDe(c)}</span>
      <span class="carpeta-frente"><strong>${esc(c.nombre)}</strong><span>${piezas(c.obras.length)} · Abrir →</span></span>
    </a>`).join("");

  /* Telón de pinceladas: cubre la pantalla con trazos diagonales (sobre todo del color de la carpeta),
     muestra el nombre del destino, cambia la página por debajo y los trazos se van siguiendo su camino. */
  const telon = $("#telon"), telonNombre = $("#telonNombre");
  const esperar = (ms) => new Promise((ok) => setTimeout(ok, ms));
  async function transicion(color, nombre, cambio) {
    if (sinMovimiento) { cambio(); return; }
    const W = innerWidth, H = innerHeight, r = rng((Math.random() * 1e9) | 0);
    const incl = H * 0.35, ancho = Math.max(W / 7, 110), paso = ancho * 0.6, curva = "cubic-bezier(.45, .05, .35, 1)";
    const enX = (y, base) => n1(base + ((H - y) / H) * incl);
    const banda = (x0, grosor, abajo, arriba) => `${enX(abajo, x0)},${n1(abajo)} ${enX(abajo, x0 + grosor)},${n1(abajo)} ${enX(arriba, x0 + grosor)},${n1(arriba)} ${enX(arriba, x0)},${n1(arriba)}`;
    const trazos = [];
    for (let i = 0, x = -incl - ancho * 0.5; x < W + ancho * 0.2; i++, x += paso * entre(r, 0.85, 1.15)) {
      const tono = r() < 0.55 ? color : COLORES_CARPETA[Math.floor(r() * 5)];
      const grosor = ancho * entre(r, 0.9, 1.2);
      let vetas = "";                                            // vetas claras y oscuras: textura de pincel
      for (let k = 0; k < 4; k++) {
        const xv = x + grosor * entre(r, 0.05, 0.85);
        vetas += `<polygon points="${banda(xv, grosor * entre(r, 0.03, 0.09), H * entre(r, 0.95, 1.12), H * entre(r, -0.12, 0.08))}" fill="${r() < 0.5 ? "rgba(255,255,255,.16)" : "rgba(0,0,0,.12)"}"/>`;
      }
      const sube = i % 2 === 0, fx = incl * 1.35, fy = H * 1.35;
      trazos.push({
        svg: `<g style="fill: var(--${tono})"><polygon points="${banda(x, grosor, H * 1.14, -H * 0.14)}"/>${vetas}</g>`,
        entra: sube ? [-fx, fy] : [fx, -fy],                    // llega por su diagonal…
        sale: sube ? [fx, -fy] : [-fx, fy],                     // …y se va siguiendo su camino
      });
    }
    telon.querySelector("svg")?.remove();
    telon.insertAdjacentHTML("afterbegin", `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">${trazos.map((t) => t.svg).join("")}</svg>`);
    telonNombre.textContent = nombre;
    telon.classList.add("activo");
    const grupos = [...telon.querySelector("svg").children], n = grupos.length, escalon = 320 / n;
    const mover = (g, de, a, i) => g.animate([{ transform: `translate(${n1(de[0])}px, ${n1(de[1])}px)` }, { transform: `translate(${n1(a[0])}px, ${n1(a[1])}px)` }],
      { duration: 430, delay: i * escalon, easing: curva, fill: "both" }).finished;
    await Promise.all(grupos.map((g, i) => mover(g, trazos[i].entra, [0, 0], i)));
    cambio();                                                    // la página cambia mientras la pantalla está pintada
    await telonNombre.animate([{ opacity: 0, transform: "scale(.7)" }, { opacity: 1, transform: "scale(1)" }],
      { duration: 260, easing: "cubic-bezier(.3, 1.5, .5, 1)", fill: "forwards" }).finished;
    await esperar(260);
    telonNombre.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: "forwards" });
    await Promise.all(grupos.map((g, i) => mover(g, [0, 0], trazos[i].sale, i)));
    telon.classList.remove("activo");
  }

  /* Vista de una carpeta */
  const vista = $("#carpeta");
  let carpetaAbierta = null, tarjetaDeOrigen = null, cola = Promise.resolve();
  function llenarCarpeta(c) {
    vista.style.setProperty("--c", `var(--${c.color})`);
    $("#carpetaTitulo").innerHTML = `<em data-pincel="${c.color}">${esc(c.nombre)}</em>`;
    $("#carpetaTitulo em").insertAdjacentHTML("beforeend", trazoSVG(semilla(c.id)));
    $("#carpetaCuenta").textContent = `${piezas(c.obras.length)} ${c.obras.length === 1 ? "pintada" : "pintadas"} a mano. Toca una para ver sus detalles o pedir una igual.`;
    $("#carpetaRuta").textContent = `Galería / ${c.nombre}`;
    rejilla.innerHTML = c.obras.map(tarjetaPieza).join("");
    $("#otrasCarpetas").innerHTML = CARPETAS.filter((x) => x !== c)
      .map((x) => `<a class="chip" href="#carpeta-${x.id}">${esc(x.nombre)} <small>${x.obras.length}</small></a>`).join("");
    vista.scrollTop = 0;
  }
  function mostrarVista(abrirla) {
    if (abrirla) raiz.style.setProperty("--alto-barra", `${Math.max(0, $(".barra").getBoundingClientRect().bottom)}px`);
    vista.hidden = !abrirla;
    raiz.style.overflow = abrirla ? "hidden" : "";             // mientras la carpeta está abierta, la página de atrás no se mueve
  }
  function seguirDireccion(alCargar = false) {
    const m = location.hash.match(/^#carpeta-([a-z0-9-]+)$/);
    const destino = m && CARPETAS.find((c) => c.id === m[1]);
    cola = cola.then(async () => {
      if (destino && destino !== carpetaAbierta) {
        const abrirla = () => { llenarCarpeta(destino); mostrarVista(true); carpetaAbierta = destino; };
        if (alCargar) abrirla(); else await transicion(destino.color, destino.nombre, abrirla);
        $("#btnVolver").focus({ preventScroll: true });
      } else if (!destino && carpetaAbierta) {
        const lugar = (location.hash.length > 1 && document.getElementById(location.hash.slice(1))) || $("#galeria");
        await transicion(carpetaAbierta.color, "Galería", () => {
          mostrarVista(false);
          carpetaAbierta = null;
          lugar.scrollIntoView({ behavior: "instant" });
        });
        if (lugar.id === "galeria" && tarjetaDeOrigen) tarjetaDeOrigen.focus({ preventScroll: true });
      }
    }).catch(() => {});
  }
  $("#carpetas").addEventListener("click", (e) => { const t = e.target.closest(".carpeta-tarjeta"); if (t) tarjetaDeOrigen = t; });
  addEventListener("hashchange", () => seguirDireccion());
  addEventListener("keydown", (e) => { if (e.key === "Escape" && carpetaAbierta && !detalle.open) location.hash = "galeria"; });
  addEventListener("resize", () => { if (carpetaAbierta) raiz.style.setProperty("--alto-barra", `${Math.max(0, $(".barra").getBoundingClientRect().bottom)}px`); });

  /* ---------- Detalle ---------- */
  const detalle = $("#detalle");
  let abierta = null;
  function abrir(o) {
    abierta = o;
    const prop = proporcion(o);
    $("#dImg").innerHTML = `<div class="marco" style="--prop:${prop}; aspect-ratio:${prop}">${imagenDe(o, true)}</div>`;
    $("#dTipo").textContent = NOMBRES[o.tipo];
    $("#dTitulo").textContent = o.titulo;
    $("#dDesc").textContent = o.descripcion || "Pintado a mano por encargo. Puedes pedir uno igual o con tu propia idea, en el tamaño que prefieras.";
    const datos = [["Tema", o.tema], ["Técnica", o.tecnica], ["Medidas", medidas(o) || "A tu medida"], ["Año", o.anio], ["Estado", o.estado], ["Precio", o.precio || "Consultar"]];
    $("#dDatos").innerHTML = datos.filter(([, v]) => v).map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join("");
    $("#dPared").hidden = !cuadros.includes(o);
    $("#dPreguntar").href = enlaceContacto(mensajePieza(o));
    detalle.showModal();
  }
  rejilla.addEventListener("click", (e) => {
    const b = e.target.closest(".pieza");
    if (b) abrir(OBRAS.find((o) => o.id === b.dataset.id));
  });
  $("#dCerrar").addEventListener("click", () => detalle.close());
  detalle.addEventListener("click", (e) => { if (e.target === detalle) detalle.close(); });
  /* «Preguntar por esta pieza» es un enlace normal al chat; al tocarlo además se copia el mensaje */
  const mensajePieza = (o) => {
    const m = medidas(o);
    return `Hola ${SITIO.nombre}, me interesa «${o.titulo}»${m ? ` (${m})` : ""}. ¿Me das precio y tiempo de entrega?`;
  };
  $("#dPreguntar").addEventListener("click", async () => {
    await copiar(mensajePieza(abierta));
    aviso(`Mensaje copiado. Pégalo en ${canal}.`);
  });
  $("#dPared").addEventListener("click", () => {
    elegirObra(abierta);
    detalle.close();
    if (carpetaAbierta) location.hash = "tamanos";               // cierra la carpeta (con el telón) y baja a la pared
    else $("#tamanos").scrollIntoView();
  });

  /* ---------- Pared a escala ---------- */
  const COLORES_PARED = [["Blanco cálido", "#efe8dc"], ["Gris perla", "#cdd0cc"], ["Salvia", "#b7c2ad"], ["Terracota", "#d6a084"], ["Azul noche", "#2f3b52"]];
  const pared = { ancho: 50, alto: 70, color: COLORES_PARED[0][1], obra: cuadros[0] };

  function renderPared() {
    const S = 1.5, piso = 390, cx = 300, cy = 165;
    const w = pared.ancho * S, h = pared.alto * S, x = cx - w / 2, y = cy - h / 2;
    const tinta = oscuro(pared.color) ? "#f5efe4" : "#1e1a15";
    const o = pared.obra;
    const pos = `x="${x}" y="${y}" width="${w}" height="${h}"`;
    const arte = o.imagen
      ? `<image href="${esc(o.imagen)}" ${pos} preserveAspectRatio="xMidYMid slice"/>`
      : pintura(o.muestra, pared.ancho, pared.alto, semilla(o.id), pos);
    const cota = `stroke="${tinta}" stroke-width="1" opacity=".55"`;
    const txt = `fill="${tinta}" font-family="DM Sans, sans-serif" font-size="11" font-weight="500"`;
    $("#escena").innerHTML = `<svg ${SVG} viewBox="0 0 600 420" role="img" aria-label="Lienzo de ${pared.ancho} por ${pared.alto} centímetros a escala en una pared">
      <defs><filter id="sombraLienzo" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="5"/></filter></defs>
      <rect width="600" height="390" fill="${pared.color}"/>
      <rect y="384" width="600" height="6" fill="rgba(255,255,255,.55)"/>
      <rect y="390" width="600" height="30" fill="#a98462"/>
      <rect x="${x + 4}" y="${y + 7}" width="${w}" height="${h}" fill="rgba(0,0,0,.3)" filter="url(#sombraLienzo)"/>
      ${arte}
      <rect ${pos} fill="none" stroke="rgba(0,0,0,.28)"/>
      <path d="M${x} ${y - 10} H${x + w} M${x} ${y - 14} v8 M${x + w} ${y - 14} v8" ${cota}/>
      <text x="${cx}" y="${y - 16}" text-anchor="middle" ${txt}>${pared.ancho} cm</text>
      <path d="M${x + w + 10} ${y} V${y + h} M${x + w + 6} ${y} h8 M${x + w + 6} ${y + h} h8" ${cota}/>
      <text x="${x + w + 18}" y="${cy + 4}" ${txt}>${pared.alto} cm</text>
      <g>
        <rect x="165" y="263" width="270" height="92" rx="16" fill="#2b625c"/>
        <rect x="150" y="296" width="34" height="78" rx="14" fill="#1f4e4a"/>
        <rect x="416" y="296" width="34" height="78" rx="14" fill="#1f4e4a"/>
        <rect x="178" y="322" width="244" height="46" rx="10" fill="#37807a"/>
        <rect x="166" y="372" width="8" height="18" fill="#3a2a1e"/><rect x="426" y="372" width="8" height="18" fill="#3a2a1e"/>
      </g>
      <g fill="${tinta}" opacity=".3">
        <circle cx="528" cy="158" r="15"/>
        <rect x="508" y="178" width="40" height="114" rx="18"/>
        <rect x="511" y="278" width="16" height="112" rx="7"/><rect x="529" y="278" width="16" height="112" rx="7"/>
      </g>
      <text x="528" y="134" text-anchor="middle" ${txt} opacity=".7">1.65 m</text>
    </svg>`;

    const lo = Math.min(pared.ancho, pared.alto), hi = Math.max(pared.ancho, pared.alto);
    const t = TAMANOS.find((t) => t.ancho === lo && t.alto === hi);
    $("#lecturaNum").textContent = `${pared.ancho} × ${pared.alto} cm`;
    $("#lecturaNombre").textContent = t ? t.nombre : "A medida";
    $("#lecturaNota").textContent = t ? t.nota : "Tamaño especial de esta obra.";
    $$("#opTamanos .chip").forEach((c) => c.classList.toggle("activo", +c.dataset.a === lo && +c.dataset.b === hi));
    $$("#opColores .muestra").forEach((c) => c.classList.toggle("activo", c.dataset.color === pared.color));
    $$("#opObras .miniatura").forEach((c) => c.classList.toggle("activo", c.dataset.id === o.id));
  }

  $("#opTamanos").innerHTML = TAMANOS.map((t) => `<button class="chip" data-a="${t.ancho}" data-b="${t.alto}">${t.ancho}×${t.alto}</button>`).join("");
  $("#opTamanos").addEventListener("click", (e) => {
    const c = e.target.closest(".chip");
    if (!c) return;
    const horizontal = pared.ancho > pared.alto;
    pared.ancho = horizontal ? +c.dataset.b : +c.dataset.a;
    pared.alto = horizontal ? +c.dataset.a : +c.dataset.b;
    renderPared();
  });
  $("#btnGirar").addEventListener("click", () => {
    [pared.ancho, pared.alto] = [pared.alto, pared.ancho];
    renderPared();
  });
  $("#opColores").innerHTML = COLORES_PARED.map(([n, c]) => `<button class="muestra" data-color="${c}" style="background:${c}" title="${n}" aria-label="Pared ${n}"></button>`).join("");
  $("#opColores").addEventListener("click", (e) => {
    const c = e.target.closest(".muestra");
    if (c) { pared.color = c.dataset.color; renderPared(); }
  });
  $("#opObras").innerHTML = cuadros.map((o) => `<button class="miniatura" data-id="${o.id}" title="${esc(o.titulo)}" aria-label="${esc(o.titulo)}">${imagenDe(o)}</button>`).join("");
  $("#opObras").addEventListener("click", (e) => {
    const c = e.target.closest(".miniatura");
    if (!c) return;
    elegirObra(cuadros.find((o) => o.id === c.dataset.id));
  });
  /* Pone una obra en la pared: con sus medidas si las tiene; si no, conserva el tamaño elegido y lo orienta como la foto */
  function elegirObra(o) {
    pared.obra = o;
    if (o.ancho) {
      pared.ancho = o.ancho; pared.alto = o.alto;
    } else if (o.prop) {
      const lo = Math.min(pared.ancho, pared.alto), hi = Math.max(pared.ancho, pared.alto);
      if (o.prop > 1.1) { pared.ancho = hi; pared.alto = lo; }
      else if (o.prop < 0.9) { pared.ancho = lo; pared.alto = hi; }
    }
    renderPared();
  }
  $("#ficha").innerHTML = FICHA.map((f) => `<div><h3>${esc(f.titulo)}</h3><p>${esc(f.texto)}</p>${f.confirmar ? "<small>por confirmar</small>" : ""}</div>`).join("");
  renderPared();

  /* ---------- Taller: bolsos y sombreros ----------
     Diseñador en cinco pasos: la pieza (colgada en una percha), la tela, el diseño (sellos), la paleta de pintura
     y un nombre opcional. Cada pieza se dibuja en tres capas (fondo, pintura y detalles): al cambiar algo,
     la pieza se mece en su gancho y la capa de pintura se vuelve a pintar con el pincel. */
  const mezclar = (hex, otro, t) => {
    const a = parseInt(hex.slice(1), 16), b = parseInt(otro.slice(1), 16);
    const c = (s) => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
    return "#" + ((1 << 24) + (c(16) << 16) + (c(8) << 8) + c(0)).toString(16).slice(1);
  };
  const ESTILOS = [
    { id: "tote", nombre: "Tote", familia: "bolso" },
    { id: "bandolera", nombre: "Bandolera", familia: "bolso" },
    { id: "mochila", nombre: "Mochila", familia: "bolso" },
    { id: "palma", nombre: "Sombrero de palma", corto: "Palma", familia: "sombrero" },
    { id: "pescador", nombre: "Sombrero pescador", corto: "Pescador", familia: "sombrero" },
    { id: "gorra", nombre: "Gorra", familia: "sombrero" },
  ];
  const TELAS = {
    bolso: [["lona natural", "#eadfc8"], ["blanco", "#f6f3ee"], ["negro", "#26251f"], ["arena", "#d8c3a0"], ["denim", "#4a6a8a"], ["rosa palo", "#e8b4b8"], ["oliva", "#6b7a4a"], ["terracota", "#b5563c"]],
    sombrero: [["palma natural", "#e3c58f"], ["blanco", "#f3ecdd"], ["café", "#8a5a3b"], ["negro", "#26251f"], ["rosa", "#f0b3c0"], ["celeste", "#a8d8ea"], ["menta", "#a8e6cf"], ["mostaza", "#d9a52b"]],
  };
  const MOTIVOS = [["flores", "Flores"], ["hojas", "Hojas tropicales"], ["guacamaya", "Plumas de guacamaya"], ["mariposas", "Mariposas"],
    ["corazones", "Corazones"], ["estrellas", "Estrellas"], ["montanas", "Montañas"], ["olas", "Olas"], ["lunares", "Lunares"], ["rayas", "Rayas"],
    ["abstracto", "Abstracto"], ["liso", "Liso"]];
  const PALETAS = [
    ["tropical", "Tropical", ["#e8364f", "#f9a826", "#ffd23f", "#2bb673", "#1fb5ad"]],
    ["atardecer", "Atardecer", ["#ef476f", "#ff6b35", "#ffd166", "#8338ec", "#f7c59f"]],
    ["mar", "Mar", ["#134074", "#1fb5ad", "#8fd3e8", "#0b7a99", "#f4f1de"]],
    ["pastel", "Pastel", ["#f7a1b5", "#a2d2ff", "#fde2a7", "#b8e0d2", "#cdb4db"]],
    ["catracha", "Catracha", ["#0b5fb0", "#d7263d", "#ffc914", "#5ac8fa", "#fdfdfd"]],
    ["neon", "Neón", ["#ff2e88", "#00f5d4", "#fee440", "#9b5de5", "#00bbf9"]],
  ];

  /* Diseños: cada uno se dibuja dentro de una zona (x, y, ancho, alto) con los colores de la paleta */
  const puntosEnRejilla = (n, x, y, w, h, r) => {
    const cols = Math.max(1, Math.round(Math.sqrt((n * w) / h))), filas = Math.ceil(n / cols), cw = w / cols, ch = h / filas, lista = [];
    for (let f = 0; f < filas; f++) for (let c = 0; c < cols; c++)
      lista.push([x + cw * (c + 0.5) + entre(r, -0.2, 0.2) * cw, y + ch * (f + 0.5) + entre(r, -0.2, 0.2) * ch, Math.min(cw, ch)]);
    return lista;
  };
  const estrellaD = (cx, cy, R, rr, puntas, giro) => {
    let d = "";
    for (let i = 0; i < puntas * 2; i++) {
      const a = giro + (i * Math.PI) / puntas, rad = i % 2 ? rr : R;
      d += `${i ? "L" : "M"}${n1(cx + Math.cos(a) * rad)} ${n1(cy + Math.sin(a) * rad)}`;
    }
    return d + "Z";
  };
  const corazonD = (s) => `M0 ${n1(s * 0.4)} C${n1(-s * 1.15)} ${n1(-s * 0.3)} ${n1(-s * 0.5)} ${n1(-s * 1.1)} 0 ${n1(-s * 0.42)} C${n1(s * 0.5)} ${n1(-s * 1.1)} ${n1(s * 1.15)} ${n1(-s * 0.3)} 0 ${n1(s * 0.4)}Z`;
  const hojaD = (L) => `M0 ${n1(L / 2)} Q${n1(L * 0.36)} 0 0 ${n1(-L / 2)} Q${n1(-L * 0.36)} 0 0 ${n1(L / 2)}Z`;
  const cuantos = (w, h, area, min, max) => Math.min(max, Math.max(min, Math.round((w * h) / area)));

  function dibujoMotivo(tipo, x, y, w, h, r, pal) {
    const k = Math.min(w, h) / 100, P = (i) => pal[((i % pal.length) + pal.length) % pal.length];
    let s = "";
    if (tipo === "flores") {
      puntosEnRejilla(cuantos(w, h, 3400, 3, 7), x, y, w, h, r).forEach(([cx, cy, cel], i) => {
        const rad = cel * entre(r, 0.3, 0.42), np = 5 + Math.floor(r() * 3), giro = r() * 60;
        for (let j = 0; j < 2; j++)
          s += `<path d="M0 0 Q${n1(rad * 0.5)} ${n1(-rad * 0.9)} 0 ${n1(-rad * 1.7)} Q${n1(-rad * 0.5)} ${n1(-rad * 0.9)} 0 0Z" fill="${P(3)}" transform="translate(${n1(cx)} ${n1(cy)}) rotate(${n1(entre(r, 0, 360))})"/>`;
        for (let j = 0; j < np; j++)
          s += `<ellipse cx="${n1(cx)}" cy="${n1(cy - rad * 0.58)}" rx="${n1(rad * 0.34)}" ry="${n1(rad * 0.6)}" fill="${P(i % 3)}" transform="rotate(${n1(giro + (j * 360) / np)} ${n1(cx)} ${n1(cy)})"/>`;
        s += `<circle cx="${n1(cx)}" cy="${n1(cy)}" r="${n1(rad * 0.24)}" fill="${P(i % 3 === 2 ? 0 : 2)}"/>`;
      });
    } else if (tipo === "hojas") {
      for (let i = 0; i < 11; i++) {
        const cx = x + w * r(), cy = y + h * r(), L = Math.min(w, h) * entre(r, 0.38, 0.7);
        s += `<g transform="translate(${n1(cx)} ${n1(cy)}) rotate(${n1(entre(r, -70, 70))})"><path d="${hojaD(L)}" fill="${[P(3), P(4), P(0)][i % 3]}"/><path d="M0 ${n1(L / 2)} V${n1(-L / 2)}" stroke="rgba(255,255,255,.45)" stroke-width="${n1(1.2 * k)}"/></g>`;
      }
    } else if (tipo === "guacamaya") {             // el ave nacional de Honduras: abanico de plumas rojas, amarillas y azules
      const plumas = ["#d7263d", "#ffc914", "#1f6fd1", "#d7263d", "#2bb673", "#d7263d"], bx = x + w / 2, by = y + h * 1.02;
      for (let fila = 0; fila < 2; fila++) for (let i = 0; i < 9; i++) {
        const a = -78 + (i * 156) / 8 + entre(r, -5, 5), L = h * (fila ? 0.62 : 0.98) * entre(r, 0.88, 1.05), ancho = L * 0.2;
        s += `<g transform="translate(${n1(bx)} ${n1(by)}) rotate(${n1(a)})"><path d="M0 0 Q${n1(ancho)} ${n1(-L * 0.55)} 0 ${n1(-L)} Q${n1(-ancho)} ${n1(-L * 0.55)} 0 0Z" fill="${plumas[(i + fila * 2) % plumas.length]}"/><path d="M0 0 V${n1(-L * 0.92)}" stroke="rgba(0,0,0,.25)" stroke-width="${n1(1.1 * k)}"/></g>`;
      }
    } else if (tipo === "mariposas") {
      const ala = (cx, cy, rx, ry, giro, color) => `<ellipse cx="${n1(cx)}" cy="${n1(cy)}" rx="${n1(rx)}" ry="${n1(ry)}" fill="${color}" transform="rotate(${giro} ${n1(cx)} ${n1(cy)})"/>`;
      puntosEnRejilla(cuantos(w, h, 5200, 2, 5), x, y, w, h, r).forEach(([cx, cy, cel], i) => {
        const t = cel * entre(r, 0.2, 0.28);
        s += `<g transform="translate(${n1(cx)} ${n1(cy)}) rotate(${n1(entre(r, -25, 25))})">` +
          ala(-t * 0.8, -t * 0.4, t * 0.85, t * 0.62, -25, P(i)) + ala(t * 0.8, -t * 0.4, t * 0.85, t * 0.62, 25, P(i)) +
          ala(-t * 0.6, t * 0.45, t * 0.55, t * 0.42, 25, P(i + 2)) + ala(t * 0.6, t * 0.45, t * 0.55, t * 0.42, -25, P(i + 2)) +
          `<circle cx="${n1(-t * 0.85)}" cy="${n1(-t * 0.45)}" r="${n1(t * 0.18)}" fill="rgba(255,255,255,.75)"/><circle cx="${n1(t * 0.85)}" cy="${n1(-t * 0.45)}" r="${n1(t * 0.18)}" fill="rgba(255,255,255,.75)"/>` +
          `<rect x="${n1(-t * 0.09)}" y="${n1(-t * 0.75)}" width="${n1(t * 0.18)}" height="${n1(t * 1.45)}" rx="${n1(t * 0.09)}" fill="#2a2233"/>` +
          `<path d="M0 ${n1(-t * 0.7)} Q${n1(-t * 0.3)} ${n1(-t * 1.15)} ${n1(-t * 0.45)} ${n1(-t * 1.2)} M0 ${n1(-t * 0.7)} Q${n1(t * 0.3)} ${n1(-t * 1.15)} ${n1(t * 0.45)} ${n1(-t * 1.2)}" stroke="#2a2233" stroke-width="${n1(1.2 * k)}" fill="none"/></g>`;
      });
    } else if (tipo === "corazones") {
      puntosEnRejilla(cuantos(w, h, 1300, 5, 14), x, y, w, h, r).forEach(([cx, cy, cel], i) => {
        s += `<path d="${corazonD(cel * entre(r, 0.28, 0.4))}" fill="${P(i)}" transform="translate(${n1(cx)} ${n1(cy)}) rotate(${n1(entre(r, -25, 25))})"/>`;
      });
    } else if (tipo === "estrellas") {
      puntosEnRejilla(cuantos(w, h, 1300, 5, 14), x, y, w, h, r).forEach(([cx, cy, cel], i) => {
        const R = cel * entre(r, 0.26, 0.38);
        s += `<path d="${estrellaD(cx, cy, R, R * 0.45, 5, entre(r, 0, 1.2))}" fill="${P(i)}"/>`;
      });
      for (let i = 0; i < 8; i++) {
        const R = 7 * k * entre(r, 0.6, 1.2);
        s += `<path d="${estrellaD(x + w * r(), y + h * r(), R, R * 0.28, 4, 0)}" fill="${P(i + 2)}"/>`;
      }
    } else if (tipo === "montanas") {              // cerros y sol, como los paisajes de Honduras
      s += `<circle cx="${n1(x + w * 0.72)}" cy="${n1(y + h * 0.3)}" r="${n1(Math.min(w, h) * 0.17)}" fill="${P(2)}"/>`;
      [P(4), P(1), P(0)].forEach((color, i) => {
        const base = y + h * (0.48 + i * 0.17), paso = w / 5;
        let d = `M${n1(x)} ${n1(y + h)} L${n1(x)} ${n1(base)}`;
        for (let j = 1; j <= 5; j++) d += ` L${n1(x + paso * (j - 0.5))} ${n1(base - h * entre(r, 0.1, 0.24))} L${n1(x + paso * j)} ${n1(base + h * entre(r, -0.02, 0.05))}`;
        s += `<path d="${d} L${n1(x + w)} ${n1(y + h)} Z" fill="${color}"/>`;
      });
    } else if (tipo === "olas") {
      const paso = w / 6;
      for (let i = 0; i < 6; i++) {
        const yy = y + (h * (i + 0.6)) / 6, amp = h * 0.035 * entre(r, 0.8, 1.3);
        let d = `M${n1(x - paso)} ${n1(yy)} q${n1(paso / 2)} ${n1(-amp * 2)} ${n1(paso)} 0`;
        for (let j = 0; j < 8; j++) d += ` t${n1(paso)} 0`;
        s += `<path d="${d}" fill="none" stroke="${[P(0), P(1), P(4), P(3)][i % 4]}" stroke-width="${n1(entre(r, 3.5, 6.5) * k)}" stroke-linecap="round"/>`;
      }
    } else if (tipo === "lunares") {
      const d = Math.min(w, h) / 4.2;
      for (let fila = 0, yy = y + d / 2; yy < y + h + d; fila++, yy += d)
        for (let xx = x + (fila % 2 ? d : d / 2); xx < x + w + d; xx += d)
          s += `<circle cx="${n1(xx)}" cy="${n1(yy)}" r="${n1(d * 0.27)}" fill="${fila % 2 ? P(2) : P(0)}"/>`;
    } else if (tipo === "rayas") {
      const d = Math.min(w, h) / 4.5;
      for (let i = -6, n = Math.ceil((w + h) / d) + 2; i < n; i++)
        s += `<path d="M${n1(x + i * d)} ${n1(y + h + 4)} L${n1(x + i * d + h * 0.6)} ${n1(y - 4)}" stroke="${P(i)}" stroke-width="${n1(d * 0.45)}"/>`;
    } else if (tipo === "abstracto") {
      for (let i = 0; i < 6; i++) {
        const cx = x + w * r(), cy = y + h * r();
        s += `<ellipse cx="${n1(cx)}" cy="${n1(cy)}" rx="${n1(w * entre(r, 0.14, 0.3))}" ry="${n1(h * entre(r, 0.1, 0.22))}" fill="${P(i)}" opacity=".92" transform="rotate(${n1(entre(r, -50, 50))} ${n1(cx)} ${n1(cy)})"/>`;
      }
      for (let i = 0; i < 3; i++)
        s += `<path d="M${n1(x + w * entre(r, 0, 0.3))} ${n1(y + h * r())} Q${n1(x + w * r())} ${n1(y + h * r())} ${n1(x + w * entre(r, 0.7, 1))} ${n1(y + h * r())}" fill="none" stroke="${P(i + 3)}" stroke-width="${n1(entre(r, 4, 8) * k)}" stroke-linecap="round"/>`;
    }
    return s;   // «liso»: sin diseño
  }

  /* Las seis piezas: forma (para la tela y el recorte de la pintura), lo que va detrás, los detalles de adelante,
     la zona donde se pinta y dónde va el nombre */
  function partesPrenda(estilo, base, pal) {
    const osc = oscuro(base), borde = osc ? "rgba(255,255,255,.3)" : "rgba(30,26,21,.32)";
    const tono = mezclar(base, "#000000", 0.2), puntada = osc ? "rgba(255,255,255,.42)" : "rgba(30,26,21,.36)";
    const asa = (d, ancho, color = base) => `<path d="${d}" fill="none" stroke="${borde}" stroke-width="${ancho + 2.5}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${color}" stroke-width="${ancho}" stroke-linecap="round"/>`;
    const costura = (d) => `<path d="${d}" fill="none" stroke="${puntada}" stroke-width="1.3" stroke-dasharray="4 4"/>`;
    const dorado = "#c9a227";
    const comun = { borde, debajo: "", acentos: "" };
    if (estilo === "tote") return { ...comun,
      atras: asa("M114 116 C114 56 186 56 186 116", 10.5, tono),
      cuerpo: ["M62 112 H238 L250 262 Q250 274 238 274 H62 Q50 274 50 262 Z"], zona: [52, 128, 196, 144],
      frente: () => costura("M64 127 H236") + asa("M98 122 C98 30 202 30 202 122", 10.5) +
        `<rect x="90" y="113" width="16" height="16" rx="2" fill="${base}" stroke="${borde}"/><rect x="194" y="113" width="16" height="16" rx="2" fill="${base}" stroke="${borde}"/>`,
      etiqueta: { x: 150, y: 256, t: 24, ancho: 170 } };
    if (estilo === "bandolera") return { ...comun,
      atras: asa("M74 124 C58 6 242 6 226 124", 9, tono),
      cuerpo: ["M84 112 H216 Q238 112 238 134 V228 Q238 250 216 250 H84 Q62 250 62 228 V134 Q62 112 84 112 Z"], zona: [62, 112, 176, 138],
      frente: () => `<path d="M62 186 Q150 222 238 186" fill="none" stroke="rgba(0,0,0,.16)" stroke-width="7" transform="translate(0 4)"/>` +
        `<path d="M62 186 Q150 222 238 186" fill="none" stroke="${borde}" stroke-width="1.5"/>` + costura("M74 180 Q150 212 226 180") +
        `<rect x="137" y="196" width="26" height="19" rx="4" fill="${dorado}" stroke="rgba(0,0,0,.3)"/><rect x="144" y="201" width="12" height="9" rx="2" fill="none" stroke="rgba(0,0,0,.35)"/>` +
        `<circle cx="74" cy="124" r="6" fill="none" stroke="${dorado}" stroke-width="3"/><circle cx="226" cy="124" r="6" fill="none" stroke="${dorado}" stroke-width="3"/>`,
      etiqueta: { x: 150, y: 166, t: 22, ancho: 150 } };
    if (estilo === "mochila") return { ...comun,
      atras: asa("M88 104 C58 146 60 222 80 262", 11, tono) + asa("M212 104 C242 146 240 222 220 262", 11, tono),
      cuerpo: ["M80 98 Q80 66 150 66 Q220 66 220 98 V258 Q220 274 204 274 H96 Q80 274 80 258 Z"], zona: [80, 66, 140, 208],
      frente: () => asa("M132 70 C132 44 168 44 168 70", 7) +
        `<path d="M90 106 Q150 86 210 106" fill="none" stroke="#a7a3b0" stroke-width="3" stroke-dasharray="3 2"/><rect x="186" y="96" width="7" height="14" rx="2" fill="#a7a3b0"/>` +
        `<rect x="100" y="188" width="100" height="74" rx="14" fill="rgba(0,0,0,.1)" stroke="${borde}" stroke-width="1.5"/>` +
        `<rect x="106" y="194" width="88" height="62" rx="10" fill="none" stroke="${puntada}" stroke-width="1.2" stroke-dasharray="4 4"/>`,
      etiqueta: { x: 150, y: 234, t: 20, ancho: 84 } };
    if (estilo === "palma") return { ...comun,
      atras: "",
      debajo: `<ellipse cx="150" cy="207" rx="136" ry="40" fill="${base}" stroke="${borde}" stroke-width="1.5"/>` +
        `<ellipse cx="150" cy="207" rx="118" ry="32" fill="none" stroke="rgba(0,0,0,.07)" stroke-width="3"/><ellipse cx="150" cy="207" rx="100" ry="26" fill="none" stroke="rgba(0,0,0,.06)" stroke-width="3"/>` +
        `<ellipse cx="150" cy="210" rx="104" ry="25" fill="rgba(0,0,0,.1)"/>`,
      cuerpo: ["M92 203 C96 122 120 100 150 100 C180 100 204 122 208 203 Q150 226 92 203 Z"], zona: [92, 100, 116, 92],
      acentos: (r) => Array.from({ length: 15 }, (_, i) => {         // ala pintada con puntitos de la paleta
        const a = Math.PI * (0.05 + (0.9 * i) / 14);
        return `<circle cx="${n1(150 + 124 * Math.cos(a))}" cy="${n1(207 + 33 * Math.sin(a))}" r="${n1(entre(r, 2.8, 4))}" fill="${pal[i % pal.length]}"/>`;
      }).join(""),
      frente: (clip) => `<g clip-path="url(#${clip})"><path d="M88 184 Q150 208 212 184 V232 H88 Z" fill="${osc ? "#d59b25" : "#2b1d1a"}"/></g>` +
        `<path d="M92 203 C96 122 120 100 150 100 C180 100 204 122 208 203" fill="none" stroke="${borde}" stroke-width="1.5"/>`,
      etiqueta: { x: 150, y: 212, t: 14, ancho: 96, banda: true } };
    if (estilo === "pescador") return { ...comun,
      atras: "",
      cuerpo: ["M92 212 L104 124 Q150 102 196 124 L208 212 Z", "M92 206 Q150 228 208 206 L262 252 Q150 296 38 252 Z"], zona: [38, 100, 224, 196],
      frente: () => `<path d="M92 208 Q150 230 208 208" fill="none" stroke="rgba(0,0,0,.22)" stroke-width="3"/>` +
        costura("M62 246 Q150 282 238 246") + costura("M74 236 Q150 268 226 236") +
        `<path d="M104 124 Q150 102 196 124" fill="none" stroke="${borde}" stroke-width="1.5"/>` + costura("M108 134 Q150 114 192 134") +
        `<circle cx="116" cy="162" r="3.5" fill="rgba(0,0,0,.35)"/><circle cx="184" cy="162" r="3.5" fill="rgba(0,0,0,.35)"/>`,
      etiqueta: { x: 150, y: 266, t: 20, ancho: 150 } };
    return { ...comun,                             // gorra
      atras: "",
      cuerpo: ["M68 204 Q66 96 150 90 Q234 96 232 204 Q150 214 68 204 Z"], zona: [66, 88, 168, 124],
      frente: () => `<path d="M150 92 V206 M150 92 Q110 120 101 204 M150 92 Q190 120 199 204" fill="none" stroke="rgba(0,0,0,.16)" stroke-width="1.5"/>` +
        `<path d="M58 200 Q150 222 242 200 Q252 228 150 246 Q48 228 58 200 Z" fill="${base}" stroke="${borde}" stroke-width="1.5"/>` +
        `<path d="M58 200 Q150 222 242 200 Q252 228 150 246 Q48 228 58 200 Z" fill="rgba(0,0,0,.12)"/>` +
        costura("M68 210 Q150 232 232 210") + costura("M76 222 Q150 240 224 222") +
        `<circle cx="150" cy="91" r="7" fill="${base}" stroke="${borde}"/><circle cx="124" cy="128" r="3" fill="rgba(0,0,0,.3)"/><circle cx="176" cy="128" r="3" fill="rgba(0,0,0,.3)"/>`,
      etiqueta: { x: 150, y: 176, t: 21, ancho: 120 } };
  }
  function textoNombre(e, p) {
    const n = (e.nombre || "").trim();
    if (!n) return "";
    const { x, y, t, ancho, banda } = p.etiqueta, osc = oscuro(e.base);
    const relleno = banda ? (osc ? "#1b1830" : "#f7f4ee") : osc ? "#ffffff" : "#1b1830", halo = banda ? "none" : e.base;
    const ajuste = n.length * t * 0.46 > ancho ? ` textLength="${ancho}" lengthAdjust="spacingAndGlyphs"` : "";
    return `<text x="${x}" y="${y}" text-anchor="middle" font-family="'Caveat Brush', cursive" font-size="${t}" fill="${relleno}" stroke="${halo}" stroke-width="${n1(t * 0.22)}" stroke-linejoin="round" paint-order="stroke"${ajuste}>${esc(n)}</text>`;
  }
  let idPrenda = 0;
  function prendaSVG(e, enCapas = true) {
    const p = partesPrenda(e.estilo, e.base, e.pal), id = "prenda" + ++idPrenda, r = rng(e.seed);
    const recorte = (nombre) => `<clipPath id="${nombre}">${p.cuerpo.map((d) => `<path d="${d}"/>`).join("")}</clipPath>`;
    const fondo = p.debajo + p.atras + p.cuerpo.map((d) => `<path d="${d}" fill="${e.base}" stroke="${p.borde}" stroke-width="1.5"/>`).join("");
    const [zx, zy, zw, zh] = p.zona;
    const pintura = `<g clip-path="url(#${id})">${dibujoMotivo(e.motivo, zx, zy, zw, zh, r, e.pal)}</g>` + (p.acentos && e.motivo !== "liso" ? p.acentos(r) : "");
    if (!enCapas) return `<svg viewBox="0 0 300 300" aria-hidden="true"><defs>${recorte(id)}</defs>${fondo}${pintura}${p.frente(id)}${textoNombre(e, p)}</svg>`;
    return `<svg class="capa-fondo" viewBox="0 0 300 300" aria-hidden="true">${fondo}</svg>` +
      `<svg class="capa-pintura" viewBox="0 0 300 300" aria-hidden="true"><defs>${recorte(id)}</defs>${pintura}</svg>` +
      `<svg class="capa-frente" viewBox="0 0 300 300" aria-hidden="true"><defs>${recorte(id + "f")}</defs>${p.frente(id + "f")}${textoNombre(e, p)}</svg>`;
  }
  const paletaSVG = (cols) =>
    `<svg viewBox="0 0 80 60" aria-hidden="true"><path fill-rule="evenodd" d="M10 30 C10 12 30 4 48 6 C66 8 76 18 74 30 C72 40 62 40 58 46 C54 54 44 56 32 54 C18 52 10 44 10 30 Z M51 35 a6 4.6 0 1 0 12 0 a6 4.6 0 1 0 -12 0 Z" fill="#e8cfa0" stroke="rgba(0,0,0,.28)" stroke-width="1"/>` +
    [[22, 22], [36, 15], [52, 15], [65, 24], [25, 40]].map(([cx, cy], i) => `<ellipse cx="${cx}" cy="${cy}" rx="6.6" ry="5.6" fill="${cols[i]}" stroke="rgba(0,0,0,.15)" stroke-width=".6" transform="rotate(${i * 23} ${cx} ${cy})"/>`).join("") + "</svg>";
  const DIENTES = (() => {   // borde de tijera de zigzag para las muestras de tela
    const n = 8, z = 6, p = (i) => ((i * 100) / n).toFixed(2), puntos = [];
    for (let i = 0; i <= n; i++) puntos.push(`${p(i)}% ${i % 2 ? 0 : z}%`);
    for (let i = 1; i <= n; i++) puntos.push(`${i % 2 ? 100 : 100 - z}% ${p(i)}%`);
    for (let i = n - 1; i >= 0; i--) puntos.push(`${p(i)}% ${i % 2 ? 100 : 100 - z}%`);
    for (let i = n - 1; i >= 1; i--) puntos.push(`${i % 2 ? 0 : z}% ${p(i)}%`);
    return `polygon(${puntos.join(", ")})`;
  })();

  /* Estado del diseñador y cómo se dibuja cada paso */
  const dz = { estilo: "tote", tela: { bolso: 0, sombrero: 0 }, motivo: "flores", paleta: "tropical", nombre: "", seed: 7 };
  const estiloDe = (id) => ESTILOS.find((e) => e.id === id);
  const familia = () => estiloDe(dz.estilo).familia;
  const telaActual = () => TELAS[familia()][dz.tela[familia()]];
  const paletaDe = (id) => PALETAS.find((p) => p[0] === id);
  const motivoDe = (id) => MOTIVOS.find((m) => m[0] === id);
  const datosPrenda = (extra = {}) => ({ estilo: dz.estilo, base: telaActual()[1], motivo: dz.motivo, pal: paletaDe(dz.paleta)[2], nombre: dz.nombre, seed: dz.seed, ...extra });

  function pintarVista(animar) {
    const vista = $("#vistaPrenda"), e = estiloDe(dz.estilo), tela = telaActual();
    vista.innerHTML = prendaSVG(datosPrenda());
    $("#tallerVista").style.setProperty("--fondo-vista", paletaDe(dz.paleta)[2][1]);
    $("#vistaFicha").textContent = `${e.nombre} · ${tela[0]} · ${motivoDe(dz.motivo)[1].toLowerCase()}` + (dz.motivo === "liso" ? "" : ` · ${paletaDe(dz.paleta)[1].toLowerCase()}`);
    if (animar && !sinMovimiento) {
      vista.animate([{ rotate: "0deg" }, { rotate: "-5deg" }, { rotate: "3.5deg" }, { rotate: "-1.5deg" }, { rotate: "0deg" }], { duration: 950, easing: "ease-out" });
      vista.querySelector(".capa-pintura").animate(
        [{ maskPosition: "100% 0", webkitMaskPosition: "100% 0" }, { maskPosition: "0% 0", webkitMaskPosition: "0% 0" }],
        { duration: 750, easing: "cubic-bezier(.45, .05, .35, 1)" });
    }
  }
  function pintarPasos() {
    const opcion = (clase, valor, elegido, adentro, extra = "") =>
      `<button type="button" class="${clase}" role="radio" aria-checked="${elegido}" data-valor="${valor}"${extra}>${adentro}</button>`;
    const percha = (fam, titulo) => `<div class="percha-fila"><span class="percha-nombre">${titulo}</span><div class="percha-barra">` +
      ESTILOS.filter((e) => e.familia === fam).map((e) => opcion("colgante", e.id, e.id === dz.estilo,
        prendaSVG(datosPrenda({ estilo: e.id, base: TELAS[fam][dz.tela[fam]][1], nombre: "", seed: 3 }), false) + `<span class="colgante-nombre">${e.corto || e.nombre}</span>`,
        ` aria-label="${e.nombre}"`)).join("") + "</div></div>";
    $("#percha").innerHTML = percha("bolso", "Bolsos") + percha("sombrero", "Sombreros");
    $("#telas").innerHTML = TELAS[familia()].map(([nombre, color], i) =>
      opcion("tela", i, i === dz.tela[familia()], `<span class="tela-muestra" style="--tela:${color}"></span><span>${nombre}</span>`)).join("");
    const pal = paletaDe(dz.paleta)[2], base = telaActual()[1];
    $("#sellos").innerHTML = MOTIVOS.map(([id, nombre]) => opcion("estampa", id, id === dz.motivo,
      `<span class="estampa-dibujo"><svg viewBox="0 0 60 60" aria-hidden="true"><rect width="60" height="60" fill="${base}"/>${dibujoMotivo(id, 2, 2, 56, 56, rng(semilla(id)), pal)}</svg></span><span>${nombre}</span>`)).join("");
    $("#paletas").innerHTML = PALETAS.map(([id, nombre, cols]) => opcion("paleta-pintor", id, id === dz.paleta, `${paletaSVG(cols)}<span>${nombre}</span>`)).join("");
  }
  function cambiar(animar = true) { pintarPasos(); pintarVista(animar); }

  $("#telas").style.setProperty("--dientes", DIENTES);
  const alElegir = (lista, accion) => $(lista).addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-valor]");
    if (!b) return;
    const valor = b.dataset.valor;
    accion(valor);
    cambiar();
    const nuevo = $(`${lista} [data-valor="${valor}"]`);       // el foco vuelve al botón elegido (se redibujó)
    nuevo?.focus({ preventScroll: true });
    return nuevo;
  });
  alElegir("#percha", (v) => (dz.estilo = v));
  alElegir("#telas", (v) => (dz.tela[familia()] = +v));
  alElegir("#paletas", (v) => (dz.paleta = v));
  $("#sellos").addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-valor]");
    if (!b) return;
    dz.motivo = b.dataset.valor;
    cambiar();
    const sello = $(`#sellos [data-valor="${dz.motivo}"]`);
    sello?.focus({ preventScroll: true });
    if (!sinMovimiento) sello?.querySelector(".estampa-dibujo").animate(           // ¡pum!, como un sello de goma
      [{ transform: "translateY(-12px) scale(1.12)" }, { transform: "translateY(3px) scale(.92)", offset: 0.55 }, { transform: "translateY(2px) scale(1)" }],
      { duration: 360, easing: "cubic-bezier(.3, .7, .4, 1)" });
  });
  $("#tNombre").addEventListener("input", (ev) => { dz.nombre = ev.target.value.slice(0, 14); pintarVista(false); });
  $("#btnOtra").addEventListener("click", () => { dz.seed += 1; pintarVista(true); });
  $("#btnSorpresa").addEventListener("click", async () => {      // varias vueltas rápidas, como una tómbola, y se queda en una
    const azar = (lista) => lista[Math.floor(Math.random() * lista.length)];
    const vueltas = sinMovimiento ? 1 : 7;
    for (let i = 0; i < vueltas; i++) {
      dz.estilo = azar(ESTILOS).id;
      dz.tela[familia()] = Math.floor(Math.random() * TELAS[familia()].length);
      dz.motivo = azar(MOTIVOS.slice(0, -1))[0];
      dz.paleta = azar(PALETAS)[0];
      dz.seed = (Math.random() * 1e6) | 0;
      if (i < vueltas - 1) { pintarVista(false); await esperar(95); }
    }
    cambiar();
  });
  $("#btnPedirDiseno").addEventListener("click", () => {
    const e = estiloDe(dz.estilo), tela = telaActual(), nombre = dz.nombre.trim();
    $("#fTipo").value = e.familia === "bolso" ? "Bolso pintado" : "Sombrero pintado";
    $("#fIdea").value = `${e.nombre} de color ${tela[0]}, ` +
      (dz.motivo === "liso" ? "sin diseño" : `con diseño de ${motivoDe(dz.motivo)[1].toLowerCase()} en paleta ${paletaDe(dz.paleta)[1]}`) +
      (nombre ? `, con «${nombre}» pintado` : "") + ". Como el del diseñador de la página.";
    actualizarMensaje();
    $("#encargos").scrollIntoView();
  });
  cambiar(false);

  /* alto de la barra de arriba: lo usan la vista de carpeta y la vista fija del taller */
  const medirBarra = () => raiz.style.setProperty("--alto-barra", `${Math.max(0, $(".barra").getBoundingClientRect().bottom)}px`);
  medirBarra();
  addEventListener("resize", medirBarra);

  /* ---------- Encargos ---------- */
  $("#fTamano").innerHTML =
    TAMANOS.map((t) => `<option>${t.ancho} × ${t.alto} cm</option>`).join("") + "<option>Otro tamaño / no estoy seguro</option>";
  $("#fTamano").selectedIndex = 2;
  /* Botes de pintura: la persona elige hasta 4 colores para su pieza; van al mensaje («Colores: …») */
  const BOTES = [["Rojo", "#d7263d"], ["Naranja", "#f46036"], ["Amarillo", "#f9c80e"], ["Verde", "#2e933c"], ["Turquesa", "#1fb5ad"], ["Azul", "#2e5eaa"],
    ["Morado", "#7a4fb5"], ["Rosa", "#f28ab2"], ["Café", "#8a5a3b"], ["Dorado", "#c9a227"], ["Negro", "#1b1b1b"], ["Blanco", "#fbfbf7"]];
  const elegidos = [];
  $("#botesFila").innerHTML = BOTES.map(([nombre, color]) =>
    `<button type="button" class="bote" aria-pressed="false" data-color="${nombre}" style="--pintura: ${color}"><span class="bote-tarro" aria-hidden="true"></span>${nombre}</button>`).join("");
  function pintarPaleta() {
    $$("#botesFila .bote").forEach((b) => b.setAttribute("aria-pressed", elegidos.includes(b.dataset.color)));
    $("#miPaleta").innerHTML = elegidos.map((nombre) => {
      const color = BOTES.find((x) => x[0] === nombre)[1];
      return `<span title="${nombre}" style="color: ${color}">${trazoSVG(semilla(nombre)).replace('class="trazo"', 'class="mancha"')}<span class="solo-lector">${nombre}</span></span>`;
    }).join("");
  }
  $("#botesFila").addEventListener("click", (e) => {
    const b = e.target.closest(".bote");
    if (!b) return;
    const i = elegidos.indexOf(b.dataset.color);
    if (i >= 0) elegidos.splice(i, 1);
    else { elegidos.push(b.dataset.color); if (elegidos.length > 4) elegidos.shift(); }   // con el quinto, se suelta el primero
    pintarPaleta();
    actualizarMensaje();
  });
  const enLista = (palabras) => (Intl.ListFormat ? new Intl.ListFormat("es", { type: "conjunction" }).format(palabras) : palabras.join(", "));

  let mensaje = "";
  function actualizarMensaje() {
    const tipo = $("#fTipo").value, esCuadro = tipo === "Cuadro";
    $("#fTamanoCaja").hidden = !esCuadro;
    const idea = $("#fIdea").value.trim(), nombre = $("#fNombre").value.trim();
    mensaje = `Hola ${SITIO.nombre}, quiero encargar: ${tipo}${esCuadro ? ` (${$("#fTamano").value})` : ""}.`;
    if (idea) mensaje += `\nIdea: ${idea}`;
    if (elegidos.length) mensaje += `\nColores: ${enLista(elegidos.map((c) => c.toLowerCase()))}.`;
    if (nombre) mensaje += `\nSoy ${nombre}.`;
    $("#fMensaje").textContent = mensaje;
    $("#btnEnviar").href = enlaceContacto(mensaje);
  }
  $("#formEncargo").addEventListener("input", actualizarMensaje);
  $("#btnCopiar").addEventListener("click", () => copiar(mensaje));
  $("#btnEnviar").textContent = `Abrir ${canal}`;
  if (SITIO.whatsapp) $("#fAyuda").textContent = "Se abre WhatsApp con el mensaje ya escrito. Nada se envía desde esta página.";
  actualizarMensaje();

  /* ---------- Detalles de taller ---------- */
  const PALETA = ["magenta", "mandarina", "girasol", "verde", "turquesa", "cobalto", "violeta"];
  const tonoDe = (nombre) => getComputedStyle(raiz).getPropertyValue(`--${nombre}`).trim();

  /* Salpicadura: donde se toca o hace clic, cae una gota de pintura de un color del taller que se seca y desaparece */
  function salpicar(x, y) {
    const r = rng((Math.random() * 1e9) | 0), giro = Math.round(entre(r, 0, 360)), n = 16;
    const puntos = Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2, radio = 15 + entre(r, -3, 4) + (r() < 0.3 ? entre(r, 4, 9) : 0);
      return [32 + Math.cos(a) * radio, 32 + Math.sin(a) * radio];
    });
    const medio = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    let d = `M${medio(puntos[n - 1], puntos[0]).map(n1).join(" ")}`;
    puntos.forEach((p, i) => (d += ` Q${p.map(n1).join(" ")} ${medio(p, puntos[(i + 1) % n]).map(n1).join(" ")}`));   // borde blando, como pintura
    let gotas = "";
    for (let k = 0; k < 7; k++) {
      const a = entre(r, 0, Math.PI * 2), dist = entre(r, 22, 30);
      gotas += `<circle cx="${n1(32 + Math.cos(a) * dist)}" cy="${n1(32 + Math.sin(a) * dist)}" r="${n1(entre(r, 1.2, 3.6))}"/>`;
    }
    const mancha = document.createElement("div");
    mancha.className = "salpicadura";
    mancha.style.cssText = `left:${x}px;top:${y}px;color:var(--${PALETA[Math.floor(r() * PALETA.length)]})`;
    mancha.innerHTML = `<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="currentColor"><path d="${d} Z"/>${gotas}</g></svg>`;
    document.body.append(mancha);
    mancha.animate([
      { transform: `rotate(${giro}deg) scale(.15)`, opacity: 1 },
      { transform: `rotate(${giro}deg) scale(1)`, opacity: 0.95, offset: 0.16 },
      { transform: `rotate(${giro}deg) scale(1.05)`, opacity: 0.85, offset: 0.55 },
      { transform: `rotate(${giro}deg) scale(1.1)`, opacity: 0 },
    ], { duration: 950, easing: "cubic-bezier(.2, .8, .3, 1)" }).finished.then(() => mancha.remove(), () => mancha.remove());
  }
  if (!sinMovimiento) addEventListener("pointerdown", (e) => { if (e.button === 0) salpicar(e.clientX, e.clientY); }, { passive: true });

  /* La portada también es lienzo: con el mouse, el cursor va dejando pinceladas (cambian de color mientras pintas)
     que se secan y desaparecen solas. Solo con mouse: en el teléfono el dedo sirve para desplazarse. */
  if (!sinMovimiento && matchMedia("(hover: hover) and (pointer: fine)").matches) {
    const inicio = $(".inicio"), lienzo = document.createElement("canvas");
    lienzo.className = "lienzo-portada";
    lienzo.setAttribute("aria-hidden", "true");
    inicio.append(lienzo);
    const ctx = lienzo.getContext("2d");
    let escala = 1, previo = null, recorrido = 0, cual = 0, color = tonoDe(PALETA[0]), secando = false, ultimo = 0;
    const medir = () => {
      escala = Math.min(devicePixelRatio || 1, 2);
      lienzo.width = Math.round(inicio.clientWidth * escala);
      lienzo.height = Math.round(inicio.clientHeight * escala);
      ctx.setTransform(escala, 0, 0, escala, 0, 0);
      ctx.lineCap = "round";
    };
    medir();
    new ResizeObserver(medir).observe(inicio);
    const secar = () => {                                         // cada cuadro, la pintura se aclara un poco
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = "rgba(0, 0, 0, .016)";                        // se ve un par de segundos y se seca
      ctx.fillRect(0, 0, lienzo.width, lienzo.height);
      ctx.restore();
      if (performance.now() - ultimo < 6000) requestAnimationFrame(secar);
      else { ctx.clearRect(0, 0, lienzo.width, lienzo.height); secando = false; }
    };
    inicio.addEventListener("pointerenter", () => (color = tonoDe(PALETA[cual])));
    inicio.addEventListener("pointerleave", () => (previo = null));
    inicio.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      const caja = inicio.getBoundingClientRect(), x = e.clientX - caja.left, y = e.clientY - caja.top;
      if (previo) {
        const dx = x - previo.x, dy = y - previo.y, dist = Math.hypot(dx, dy);
        if (dist < 2) return;
        recorrido += dist;
        if (recorrido > 480) { recorrido = 0; cual = (cual + 1) % PALETA.length; color = tonoDe(PALETA[cual]); }
        const grosor = Math.max(9, 28 - dist * 0.3), nx = -dy / dist, ny = dx / dist;    // rápido = trazo más fino
        ctx.strokeStyle = color;
        for (let k = -2; k <= 2; k++) {                            // cinco cerdas: centro cargado, bordes secos con rayitas
          const corrido = k * grosor * 0.22;
          ctx.lineCap = k === 0 ? "round" : "butt";
          ctx.lineWidth = grosor * (k === 0 ? 0.6 : 0.24);
          ctx.beginPath();
          ctx.moveTo(previo.x + nx * corrido, previo.y + ny * corrido);
          ctx.lineTo(x + nx * corrido, y + ny * corrido);
          ctx.stroke();
        }
      }
      previo = { x, y };
      ultimo = performance.now();
      if (!secando) { secando = true; requestAnimationFrame(secar); }
    });
    $(".pista-pintar").hidden = false;
  }

  /* Bordes de pincel y goteo: la franja índigo de Tamaños tiene el borde de arriba pintado y gotea por abajo;
     el pie también tiene su borde pintado. Las gotas bajan cuando la franja aparece en pantalla. */
  function bordePincel(seed) {
    const r = rng(seed);
    let d = "M0 16";
    for (let x = 0; x <= 1200; x += entre(r, 14, 34)) d += ` L${n1(x)} ${n1(entre(r, 2, 12))}`;
    return `<svg class="borde-pincel" viewBox="0 0 1200 16" preserveAspectRatio="none" aria-hidden="true"><path d="${d} L1200 ${n1(entre(r, 2, 12))} L1200 16 Z" fill="currentColor"/></svg>`;
  }
  function goteoSVG(seed) {
    const r = rng(seed);
    let borde = "M0 0 H1200";
    for (let x = 1200; x >= 0; x -= entre(r, 16, 40)) borde += ` L${n1(x)} ${n1(entre(r, 3, 9))}`;
    let gotas = "";
    for (let x = entre(r, 20, 80); x < 1180; x += entre(r, 60, 150)) {
      const w = entre(r, 9, 22), largo = entre(r, 22, 74), retraso = n1(entre(r, 0, 0.7));
      gotas += `<path class="gota" style="transition-delay:${retraso}s" d="M${n1(x - w / 2)} 0 C${n1(x - w / 2)} ${n1(largo * 0.6)} ${n1(x - w * 0.62)} ${n1(largo)} ${n1(x)} ${n1(largo)} C${n1(x + w * 0.62)} ${n1(largo)} ${n1(x + w / 2)} ${n1(largo * 0.6)} ${n1(x + w / 2)} 0 Z"/>`;
    }
    return `<svg class="goteo" viewBox="0 0 1200 80" preserveAspectRatio="none" aria-hidden="true"><g fill="currentColor"><path d="${borde} Z"/>${gotas}</g></svg>`;
  }
  $$(".seccion-tinta").forEach((franja, i) => {
    franja.insertAdjacentHTML("beforeend", bordePincel(70 + i) + goteoSVG(90 + i));
    const goteo = franja.querySelector(".goteo");
    if (!sinMovimiento && "IntersectionObserver" in window) {
      goteo.classList.add("preparado");
      const io = new IntersectionObserver(([en]) => { if (en.isIntersecting) { goteo.classList.add("goteando"); io.disconnect(); } }, { threshold: 0.2 });
      io.observe(franja);
    }
  });
  $(".pie").insertAdjacentHTML("afterbegin", bordePincel(55));

  /* ---------- Aparición al hacer scroll ---------- */
  const revelar = $$(".encabezado:not(.carpeta-cabeza), .pared-caja, .ficha, .taller, .encargo, .carpeta-tarjeta");
  if (!sinMovimiento && "IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entradas) => entradas.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("visto"); io.unobserve(en.target); } }),
      { rootMargin: "0px 0px -8% 0px" }
    );
    revelar.forEach((el) => { el.classList.add("aparece"); io.observe(el); });
  }

  seguirDireccion(true);   // si la página se abre con #carpeta-… (un enlace compartido), va directo a esa carpeta
})();
