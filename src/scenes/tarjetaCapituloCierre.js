import { addHeading, makeElement, makeScene, makeTimeline } from "../engine/sceneUtils.js";

export function tarjetaCapituloCierre(stage, data, duration) {
  const scene = makeScene(stage, data.tipo);
  const tl = makeTimeline(scene, duration);
  if (data.modo === "capitulo") {
    const card = makeElement("div", "chapter-card");
    card.append(makeElement("div", "chapter-number", data.numero || "01"));
    card.append(makeElement("h1", "scene-title", data.titulo));
    if (data.subtitulo) card.append(makeElement("p", "scene-subtitle", data.subtitulo));
    scene.append(card);
    const entranceDuration = Math.min(0.55, duration * 0.4);
    tl.fromTo(card, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: entranceDuration, ease: "power2.out" },
      Math.min(0.1, duration - entranceDuration));
  } else if (data.modo === "cierre") {
    const safe = addHeading(scene, { kicker: data.kicker || "TAKEAWAYS", titulo: data.titulo || "The short version" });
    const points = makeElement("ul", "summary-list");
    (data.resumen || []).forEach((point, index) => {
      const item = makeElement("li", "", point);
      points.append(item);
      const itemDuration = Math.min(0.32, duration * 0.25);
      const start = Math.min(0.75 + index * 0.36, duration - itemDuration);
      tl.fromTo(item, { opacity: 0, x: -16 }, { opacity: 1, x: 0, duration: itemDuration }, start);
    });
    safe.append(points);
    if (data.herramienta) {
      const affiliate = makeElement("aside", "affiliate-card panel");
      affiliate.append(makeElement("div", "eyebrow", "RECOMMENDED TOOL"));
      affiliate.append(makeElement("strong", "", data.herramienta.nombre));
      if (data.herramienta.descripcion) affiliate.append(makeElement("p", "", data.herramienta.descripcion));
      if (data.cta) affiliate.append(makeElement("span", "mono", data.cta));
      safe.append(affiliate);
      const affiliateDuration = Math.min(0.4, duration * 0.3);
      tl.fromTo(affiliate, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: affiliateDuration },
        Math.min(1.2, duration - affiliateDuration));
    }
  } else {
    throw new Error(`TARJETA_CAPITULO_CIERRE mode "${data.modo}" is not supported.`);
  }
  return tl;
}
