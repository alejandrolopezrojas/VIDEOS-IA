import { addHeading, makeElement, makeHeader, makeScene, makeTimeline, revealAt, setImage } from "../engine/sceneUtils.js";

function mediaElement(videoSrc, imageSrc, alt, start, duration, track = 3, mediaStart = 0) {
  if (videoSrc) {
    const video = makeElement("video");
    video.src = videoSrc;
    video.muted = true;
    video.playsInline = true;
    video.preload = "auto";
    video.setAttribute("data-start", String(start));
    video.setAttribute("data-duration", String(duration));
    video.setAttribute("data-track-index", String(track));
    if (mediaStart > 0) video.setAttribute("data-media-start", String(mediaStart));
    return video;
  }
  const image = makeElement("img");
  setImage(image, imageSrc || "", alt);
  return image;
}

export function visorDemo(stage, data, duration, start = 0) {
  const scene = makeScene(stage, data.tipo);
  addHeading(scene, data);
  const tl = makeTimeline(scene, duration);
  const windowFrame = makeElement("div", "demo-window");
  windowFrame.style.left = `${data.x ?? 260}px`;
  windowFrame.style.top = `${data.y ?? 300}px`;
  windowFrame.style.width = `${data.ancho ?? 1400}px`;
  windowFrame.style.height = `${data.alto ?? 650}px`;
  windowFrame.append(makeHeader(scene, data.titulo_visor || "DEMO / SIGNAL"));
  const content = makeElement("div", "demo-content");
  windowFrame.append(content);
  scene.append(windowFrame);
  const entranceDuration = Math.min(0.45, duration * 0.3);
  tl.fromTo(windowFrame, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: entranceDuration }, Math.min(0.12, duration - entranceDuration));

  if (data.modo === "video") {
    const media = mediaElement(data.video_src, data.imagen_src, "Demonstration", start, duration, 3, data.media_start || 0);
    content.append(media);
  } else if (data.modo === "terminal") {
    const terminal = makeElement("div", "terminal-content");
    const lines = data.lineas || [];
    lines.forEach((text, index) => {
      const line = makeElement("div", "terminal-line", text);
      terminal.append(line);
      const lineDuration = Math.min(0.12, duration * 0.3);
      tl.to(line, { opacity: 1, duration: lineDuration }, revealAt(data.linea_segundos?.[index] ?? index * 0.65, duration, lineDuration));
    });
    const cursor = makeElement("span", "terminal-cursor");
    terminal.append(cursor);
    const blinkDuration = Math.min(0.2, duration * 0.1);
    const blinkRepeats = Math.max(0, Math.min(8, Math.floor(duration / 0.55) - 1));
    tl.to(cursor, { opacity: 0.15, duration: blinkDuration, repeat: blinkRepeats, yoyo: true },
      Math.min(0.5, duration - blinkDuration * (blinkRepeats + 1)));
    content.append(terminal);
  } else if (data.modo === "split") {
    const before = makeElement("div", "split-pane");
    const after = makeElement("div", "split-pane");
    [before, after].forEach((pane, index) => {
      pane.style.position = "absolute";
      pane.style.top = "0";
      pane.style.bottom = "0";
      pane.style.width = "50%";
      pane.style.left = index ? "50%" : "0";
      pane.append(mediaElement(
        index ? data.video_despues : data.video_antes,
        index ? data.imagen_despues : data.imagen_antes,
        index ? "After" : "Before",
        start,
        duration,
        3 + index
      ));
      content.append(pane);
    });
    const divider = makeElement("div", "split-divider");
    content.append(divider);
    const beforeLabel = makeElement("div", "split-label", data.etiqueta_antes || "BEFORE");
    beforeLabel.style.left = "18px";
    const afterLabel = makeElement("div", "split-label", data.etiqueta_despues || "AFTER");
    afterLabel.style.right = "18px";
    content.append(beforeLabel, afterLabel);
    const dividerDuration = Math.min(0.45, duration * 0.35);
    tl.to(divider, { scaleY: 1, duration: dividerDuration, ease: "power2.out" }, revealAt(data.divisor_segundo ?? 0.5, duration, dividerDuration));
  } else {
    throw new Error(`VISOR_DEMO mode "${data.modo}" is not supported.`);
  }
  return tl;
}
