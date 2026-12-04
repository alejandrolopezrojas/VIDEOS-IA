import { addHeading, makeElement, makeScene, makeTimeline, revealAt } from "../engine/sceneUtils.js";

export function diagramaAditivo(stage, data, duration) {
  const scene = makeScene(stage, data.tipo);
  addHeading(scene, data);
  const nodes = data.nodos || [];
  const count = nodes.length;
  const cardWidth = count <= 3 ? 360 : 290;
  const cardHeight = 210;
  const gap = count <= 3 ? 170 : 72;
  const totalWidth = count * cardWidth + (count - 1) * gap;
  const startX = (1920 - totalWidth) / 2;
  const y = data.fila_y ?? 560;
  const positions = nodes.map((node, index) => ({
    x: startX + index * (cardWidth + gap),
    y: y
  }));
  const tl = makeTimeline(scene, duration);

  const connections = data.conexiones || nodes.slice(0, -1).map((_, index) => ({
    desde: index,
    hasta: index + 1,
    segundo: nodes[index + 1]?.segundo ?? 1
  }));
  for (const connection of connections) {
    const from = positions[connection.desde];
    const to = positions[connection.hasta];
    if (!from || !to) continue;
    const line = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    line.setAttribute("viewBox", "0 0 1920 1080");
    line.classList.add("diagram-link");
    path.setAttribute("d", `M ${from.x + cardWidth} ${from.y + cardHeight / 2} L ${to.x} ${to.y + cardHeight / 2}`);
    path.setAttribute("fill", "none");
    path.setAttribute("stroke", connection.color || "#9333EA");
    path.setAttribute("stroke-width", "4");
    path.setAttribute("stroke-dasharray", "600");
    path.setAttribute("stroke-dashoffset", "600");
    line.append(path);
    scene.append(line);
    tl.to(path, { strokeDashoffset: 0, duration: 0.5, ease: "power2.out" }, revealAt(connection.segundo, duration, 0.5));
  }

  nodes.forEach((node, index) => {
    const card = makeElement("div", "node-card");
    card.style.left = `${positions[index].x}px`;
    card.style.top = `${positions[index].y}px`;
    card.style.width = `${cardWidth}px`;
    card.style.height = `${cardHeight}px`;
    card.style.borderColor = node.destacado ? "var(--purple-light)" : "var(--border)";
    card.append(makeElement("strong", "", node.titulo));
    if (node.descripcion) card.append(makeElement("span", "", node.descripcion));
    scene.append(card);
    tl.fromTo(card, { opacity: 0, y: 22, scale: 0.97 }, { opacity: 1, y: 0, scale: 1, duration: 0.48, ease: "power2.out" }, revealAt(node.segundo, duration, 0.48));
    const pulseDuration = Math.min(0.35, duration * 0.08);
    const pulseStart = Math.min(duration * 0.55, duration - pulseDuration * 2);
    tl.to(card, { scale: 1.012, duration: pulseDuration, repeat: 1, yoyo: true, ease: "sine.inOut" },
      Math.max(pulseStart, revealAt(node.segundo, duration, pulseDuration * 2)));
  });
  return tl;
}
