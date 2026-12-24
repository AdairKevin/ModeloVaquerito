/* Secciones temáticas y animaciones de este modelo. Los textos están en contenido.json. */
(() => {
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ver = (s) => document.querySelector(s);
  const decir = (voz, texto) => {
    voz.textContent = texto;
    if (!quieto) voz.animate([{ opacity: 0, translate: "0 8px" }, {}], { duration: 350, easing: "cubic-bezier(0.23, 1, 0.32, 1)" });
  };

  /* Pasos: cada toque avanza un paso; al terminar, otro toque vuelve a empezar */
  const pasos = (boton, voz, textos, inicio) => {
    boton = ver(boton);
    if (!boton) return;
    voz = ver(voz);
    let n = 0;
    boton.addEventListener("click", () => {
      n = n === textos.length ? 0 : n + 1;
      boton.dataset.paso = n;
      decir(voz, n ? textos[n - 1] : inicio);
    });
  };

  /* Adornos que flotan en la portada; se detienen cuando ya no se ven */
  const ambiente = (donde, cuantos, sube) => {
    const portada = ver(donde);
    if (!portada || quieto) return;
    const capa = document.createElement("div");
    capa.className = "t-ambiente" + (sube ? " sube" : "");
    capa.setAttribute("aria-hidden", "true");
    const r = (a, b) => a + Math.random() * (b - a);
    for (let i = 0; i < cuantos; i++) {
      const s = document.createElement("span");
      s.style.cssText = `--x:${((i + r(0.1, 0.9)) / cuantos) * 100}%;--s:${r(8, 16)}px;--d:${r(9, 17)}s;--r:${-r(0, 17)}s;--v:${r(-50, 50)}px;--g:${r(200, 700)}deg`;
      capa.append(s);
    }
    portada.append(capa);
    new IntersectionObserver(([e]) => capa.classList.toggle("fuera", !e.isIntersecting)).observe(portada);
  };

  /* Entrada de títulos, listas y fotos. Se anima con Web Animations para no pisar las animaciones del CSS */
  const entradas = (cuadrosTitulo) => {
    if (quieto) return;
    const suave = "cubic-bezier(0.23, 1, 0.32, 1)";
    const vigia = new IntersectionObserver(
      (es) =>
        es.forEach(({ isIntersecting, target }) => {
          if (!isIntersecting) return;
          vigia.unobserve(target);
          if (cuadrosTitulo)
            target.querySelectorAll("h2").forEach((h) => h.animate(cuadrosTitulo, { duration: 900, delay: 120, easing: suave, fill: "backwards" }));
          target.querySelectorAll("ol > li, ul > li, article, figure:not(.carta):not(.slider-track), .t-item").forEach((el, i) => {
            if (el.getAnimations().length) return;
            el.animate([{ opacity: 0, translate: "0 16px" }, {}], { duration: 600, delay: 150 + Math.min(i, 8) * 70, easing: suave, fill: "backwards" });
          });
          target.querySelectorAll('img[loading="lazy"]:not(.a-color)').forEach((img, i) => {
            if (img.closest(".mazo")) return;
            img.animate([{ clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0 0)" }], { duration: 1000, delay: 200 + Math.min(i, 5) * 110, easing: "cubic-bezier(0.77, 0, 0.175, 1)", fill: "backwards" });
          });
          target.querySelectorAll("[data-cuenta]").forEach((el) => {
            const fin = Number(el.dataset.cuenta);
            const t0 = performance.now();
            const paso = (t) => {
              const p = Math.min(1, Math.max(0, t - t0) / 1400);
              el.textContent = Math.round(fin * (1 - (1 - p) ** 3)).toLocaleString("es-MX");
              if (p < 1) requestAnimationFrame(paso);
            };
            requestAnimationFrame(paso);
          });
        }),
      { threshold: 0.12 }
    );
    document.querySelectorAll("main section, .invitacion > section").forEach((s) => vigia.observe(s));
  };

  /* Secciones con dibujo propio: la clase t-vista arranca su animación al verlas */
  const vistas = new IntersectionObserver(
    (es) => es.forEach((e) => e.isIntersecting && (e.target.classList.add("t-vista"), vistas.unobserve(e.target))),
    { threshold: 0.3 }
  );
  document.querySelectorAll(".t-dibujo").forEach((el) => vistas.observe(el));

  const datos = window.INVITACION;

  pasos("#tLazo", "#tLazada", datos.lazo.intentos, datos.lazo.boton);
  ambiente(".cartel", 11);
  entradas([{ opacity: 0, scale: 0.7, rotate: "-5deg" }, { opacity: 1, scale: 1.06, rotate: "2deg", offset: 0.6 }, {}]);
})();
