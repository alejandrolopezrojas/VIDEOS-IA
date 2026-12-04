import { addHeading, makeElement, makeScene, makeTimeline, revealAt } from "../engine/sceneUtils.js";

export function graficaBenchmark(stage, data, duration) {
  const scene = makeScene(stage, data.tipo);
  addHeading(scene, data);
  const tl = makeTimeline(scene, duration);

  if (data.variante === "contador_metrica") {
    const card = makeElement("div", "metric-card panel");
    card.append(makeElement("div", "eyebrow", data.etiqueta || "KEY METRIC"));
    const value = makeElement("div", "metric-value", "0");
    card.append(value);
    if (data.detalle) card.append(makeElement("p", "scene-subtitle", data.detalle));
    scene.append(card);
    const target = Number(data.valor);
    const counter = { value: 0 };
    const countDuration = Math.min(Math.max(0.8, duration * 0.62), duration * 0.7);
    tl.to(counter, {
      value: target,
      duration: countDuration,
      ease: "power2.out",
      onUpdate: () => { value.textContent = `${Math.round(counter.value).toLocaleString("en-US")}${data.sufijo || ""}`; }
    }, revealAt(data.segundo, duration, countDuration));
    return tl;
  }

  const items = data.items || [];
  const max = Math.max(1, ...items.map(item => Number(item.valor) || 0));
  const vertical = data.variante === "barras_verticales";
  if (vertical) {
    const chartWidth = 1360;
    const barWidth = Math.min(220, chartWidth / Math.max(items.length, 1) - 36);
    const gap = (chartWidth - items.length * barWidth) / Math.max(1, items.length - 1);
    const startX = (1920 - chartWidth) / 2;
    items.forEach((item, index) => {
      const group = makeElement("div", "chart-row");
      group.style.left = `${startX + index * (barWidth + gap)}px`;
      group.style.top = "320px";
      group.style.width = `${barWidth}px`;
      group.style.height = "530px";
      group.style.display = "block";
      const track = makeElement("div", "chart-track");
      track.style.position = "absolute";
      track.style.left = "0";
      track.style.bottom = "54px";
      track.style.width = `${barWidth}px`;
      track.style.height = "390px";
      track.style.display = "flex";
      track.style.alignItems = "end";
      const bar = makeElement("div", "chart-bar");
      bar.style.width = "100%";
      bar.style.height = "0";
      bar.style.background = item.destacado ? "var(--yellow)" : "var(--purple)";
      track.append(bar);
      group.append(track);
      group.append(makeElement("div", "chart-label", item.etiqueta));
      const label = group.querySelector(".chart-label");
      label.style.position = "absolute";
      label.style.bottom = "0";
      label.style.width = `${barWidth}px`;
      label.style.textAlign = "center";
      group.append(makeElement("div", "chart-value", `${item.valor}${data.sufijo || ""}`));
      const value = group.querySelector(".chart-value");
      value.style.position = "absolute";
      value.style.bottom = "448px";
      value.style.width = `${barWidth}px`;
      value.style.textAlign = "center";
      scene.append(group);
      const barDuration = Math.min(0.65, duration * 0.55);
      const start = revealAt(item.segundo, duration, barDuration);
      tl.to(bar, { height: `${Math.max(4, Number(item.valor) / max * 100)}%`, duration: barDuration, ease: "power2.out" }, start);
      tl.fromTo(group, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: Math.min(0.35, duration * 0.3) }, start);
    });
  } else {
    items.forEach((item, index) => {
      const row = makeElement("div", "chart-row");
      row.style.top = `${330 + index * 100}px`;
      const label = makeElement("div", "chart-label", item.etiqueta);
      const track = makeElement("div", "chart-track");
      const bar = makeElement("div", "chart-bar");
      const value = makeElement("div", "chart-value", `${item.valor}${data.sufijo || ""}`);
      bar.style.background = item.destacado ? "var(--yellow)" : "var(--purple)";
      track.append(bar);
      row.append(label, track, value);
      scene.append(row);
      const animationDuration = Math.min(0.7, duration * 0.55);
      const start = revealAt(item.segundo, duration, animationDuration + 0.1);
      tl.fromTo(row, { opacity: 0, x: -20 }, { opacity: 1, x: 0, duration: Math.min(0.35, duration * 0.3) }, start);
      tl.to(bar, { width: `${Math.max(2, Number(item.valor) / max * 100)}%`, duration: animationDuration, ease: "power2.out" }, start + Math.min(0.1, duration * 0.08));
    });
  }
  return tl;
}
