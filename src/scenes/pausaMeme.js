import { addHeading, makeElement, makeScene, makeTimeline, setImage } from "../engine/sceneUtils.js";

export function pausaMeme(stage, data, duration, start = 0) {
  const scene = makeScene(stage, data.tipo);
  if (data.titulo) {
    const heading = addHeading(scene, { kicker: data.kicker || "A QUICK PAUSE", titulo: data.titulo });
    heading.style.textAlign = "center";
  }
  const media = makeElement("div", "meme-media");
  if (data.video_src) {
    const video = makeElement("video");
    video.src = data.video_src;
    video.muted = true;
    video.playsInline = true;
    video.preload = "auto";
    video.setAttribute("data-start", String(start));
    video.setAttribute("data-duration", String(duration));
    video.setAttribute("data-track-index", "3");
    media.append(video);
  } else if (data.imagen) {
    const image = makeElement("img");
    setImage(image, data.imagen, data.titulo || "Visual interlude");
    media.append(image);
  } else {
    media.append(makeElement("div", "eyebrow", "NO CLIP PROVIDED"));
  }
  scene.append(media);
  const tl = makeTimeline(scene, duration);
  const entranceDuration = Math.min(0.35, duration * 0.35);
  tl.fromTo(media, { opacity: 0, scale: 0.96 }, { opacity: 1, scale: 1, duration: entranceDuration, ease: "back.out(1.1)" },
    Math.min(0.08, duration - entranceDuration));
  return tl;
}
