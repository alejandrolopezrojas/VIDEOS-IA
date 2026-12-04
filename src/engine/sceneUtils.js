export function makeElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = String(text);
  return element;
}

export function makeScene(stage, type) {
  const scene = makeElement("section", `scene scene-${type.toLowerCase()}`);
  scene.setAttribute("aria-label", type.replaceAll("_", " "));
  stage.append(scene);
  return scene;
}

export function addHeading(scene, sceneData) {
  const safe = makeElement("div", "safe-area");
  if (sceneData.kicker) safe.append(makeElement("div", "eyebrow", sceneData.kicker));
  if (sceneData.titulo) safe.append(makeElement("h1", "scene-title", sceneData.titulo));
  if (sceneData.subtitulo) safe.append(makeElement("p", "scene-subtitle", sceneData.subtitulo));
  scene.append(safe);
  return safe;
}

export function revealAt(second, duration, amount = 0.45) {
  return Math.max(0, Math.min(Number(second) || 0, Math.max(0, duration - amount)));
}

export function boundedDuration(value, path) {
  const duration = Number(value);
  if (!Number.isFinite(duration) || duration <= 0) {
    throw new Error(`${path} must be a positive number of seconds.`);
  }
  return duration;
}

export function makeTimeline(scene, duration) {
  const tl = gsap.timeline({ paused: true });
  const fade = Math.min(0.42, duration / 4);
  tl.fromTo(scene, { opacity: 0 }, { opacity: 1, duration: fade, ease: "power2.out" }, 0);
  tl.to(scene, { opacity: 0, duration: fade, ease: "power1.in" }, Math.max(fade, duration - fade));
  return tl;
}

export function makeHeader(scene, title) {
  const header = makeElement("div", "demo-header");
  header.append(makeElement("span", "demo-dot"));
  header.append(makeElement("span", "", title || "LIVE DEMO"));
  return header;
}

export function setImage(image, src, alt = "") {
  image.src = src;
  image.alt = alt;
  image.draggable = false;
  image.onerror = () => {
    image.removeAttribute("src");
    image.alt = "Image asset unavailable";
  };
}
