import { addHeading, makeElement, makeScene, makeTimeline, revealAt, setImage } from "../engine/sceneUtils.js";

export function evidenciaPaper(stage, data, duration) {
  const scene = makeScene(stage, data.tipo);
  addHeading(scene, data);
  const frame = makeElement("div", "paper-frame");
  frame.style.left = `${data.posicion?.x ?? 360}px`;
  frame.style.top = `${data.posicion?.y ?? 260}px`;
  frame.style.width = `${data.posicion?.ancho ?? 1200}px`;
  frame.style.height = `${data.posicion?.alto ?? 650}px`;
  const image = makeElement("img");
  setImage(image, data.imagen, data.titulo || "Paper evidence");
  frame.append(image);
  scene.append(frame);
  const tl = makeTimeline(scene, duration);

  if (data.camara === "zoom_in") {
    const motionStart = Math.min(0.2, duration * 0.1);
    tl.fromTo(frame, { scale: 1 }, { scale: 1.07, duration: duration * 0.8, ease: "none" }, motionStart);
  } else if (data.camara === "pan_izquierda" || data.camara === "pan_derecha") {
    const direction = data.camara === "pan_izquierda" ? -34 : 34;
    const motionStart = Math.min(0.2, duration * 0.1);
    tl.fromTo(frame, { x: -direction / 2 }, { x: direction / 2, duration: duration * 0.8, ease: "none" }, motionStart);
  }

  for (const highlight of data.resaltados || []) {
    const mark = makeElement("div", "highlight");
    mark.style.left = `${highlight.x}px`;
    mark.style.top = `${highlight.y}px`;
    mark.style.width = `${highlight.ancho}px`;
    mark.style.height = `${highlight.alto}px`;
    if (highlight.color) {
      mark.style.borderColor = highlight.color;
      mark.style.backgroundColor = highlight.color;
      mark.style.opacity = "0.35";
    }
    scene.append(mark);
    const markDuration = Math.min(0.45, duration * 0.35);
    tl.to(mark, { scaleX: 1, duration: markDuration, ease: "power2.out" }, revealAt(highlight.segundo, duration, markDuration));

    if (highlight.flecha) {
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      svg.setAttribute("viewBox", "0 0 1920 1080");
      svg.classList.add("diagram-link");
      path.setAttribute("d", `M ${highlight.flecha.x1} ${highlight.flecha.y1} L ${highlight.flecha.x2} ${highlight.flecha.y2}`);
      path.setAttribute("fill", "none");
      path.setAttribute("stroke", highlight.color || "#A855F7");
      path.setAttribute("stroke-width", "4");
      path.setAttribute("stroke-linecap", "round");
      path.setAttribute("stroke-dasharray", "900");
      path.setAttribute("stroke-dashoffset", "900");
      svg.append(path);
      scene.append(svg);
      const arrowDuration = Math.min(0.55, duration * 0.35);
      tl.to(path, { strokeDashoffset: 0, duration: arrowDuration, ease: "power2.out" }, revealAt(highlight.segundo, duration, arrowDuration));
    }
  }

  if (data.sticker?.texto) {
    const sticker = makeElement("div", "sticker", data.sticker.texto);
    sticker.style.left = `${data.sticker.x ?? 1390}px`;
    sticker.style.top = `${data.sticker.y ?? 210}px`;
    sticker.style.backgroundColor = data.sticker.color || "var(--yellow)";
    sticker.style.transform = `rotate(${data.sticker.rotacion ?? 4}deg) scale(0)`;
    scene.append(sticker);
    const stickerDuration = Math.min(0.48, duration * 0.35);
    tl.to(sticker, { scale: 1, duration: stickerDuration, ease: "back.out(1.35)" }, revealAt(data.sticker.segundo, duration, stickerDuration));
  }
  return tl;
}
