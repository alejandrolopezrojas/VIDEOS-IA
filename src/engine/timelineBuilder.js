import { boundedDuration, makeElement } from "./sceneUtils.js";
import { evidenciaPaper } from "../scenes/evidenciaPaper.js";
import { diagramaAditivo } from "../scenes/diagramaAditivo.js";
import { graficaBenchmark } from "../scenes/graficaBenchmark.js";
import { visorDemo } from "../scenes/visorDemo.js";
import { pausaMeme } from "../scenes/pausaMeme.js";
import { tarjetaCapituloCierre } from "../scenes/tarjetaCapituloCierre.js";

const SCENES = {
  EVIDENCIA_PAPER: evidenciaPaper,
  DIAGRAMA_ADITIVO: diagramaAditivo,
  GRAFICA_BENCHMARK: graficaBenchmark,
  VISOR_DEMO: visorDemo,
  PAUSA_MEME: pausaMeme,
  TARJETA_CAPITULO_CIERRE: tarjetaCapituloCierre
};
const SOUND_FILES = { paper: "paper.wav", pop: "pop.wav", thud: "thud.wav", whoosh: "whoosh.wav" };

function validateEpisode(episode) {
  if (!episode || !Array.isArray(episode.escenas) || episode.escenas.length === 0) {
    throw new Error("Episode JSON must contain a non-empty 'escenas' array.");
  }
  episode.escenas.forEach((scene, index) => {
    const path = `escenas[${index}]`;
    if (!scene || !SCENES[scene.tipo]) throw new Error(`${path}.tipo is missing or unsupported.`);
    boundedDuration(scene.duracion_segundos, `${path}.duracion_segundos`);
    if (!Number.isFinite(Number(scene.duracion_segundos))) throw new Error(`${path}.duracion_segundos must be numeric.`);
    if (scene.tipo === "EVIDENCIA_PAPER" && !scene.imagen) throw new Error(`${path}.imagen is required for EVIDENCIA_PAPER.`);
    if (scene.tipo === "DIAGRAMA_ADITIVO" && (!Array.isArray(scene.nodos) || scene.nodos.length < 2 || scene.nodos.length > 5)) {
      throw new Error(`${path}.nodos must contain between 2 and 5 nodes.`);
    }
    if (scene.tipo === "GRAFICA_BENCHMARK" && !["barras_horizontales", "barras_verticales", "contador_metrica"].includes(scene.variante)) {
      throw new Error(`${path}.variante is not a supported GRAFICA_BENCHMARK variant.`);
    }
    if (scene.tipo === "GRAFICA_BENCHMARK" && scene.variante === "contador_metrica" && !Number.isFinite(Number(scene.valor))) {
      throw new Error(`${path}.valor must be numeric for contador_metrica.`);
    }
    if (scene.tipo === "GRAFICA_BENCHMARK" && scene.variante !== "contador_metrica" &&
        (!Array.isArray(scene.items) || scene.items.length === 0 ||
         scene.items.some(item => !item.etiqueta || !Number.isFinite(Number(item.valor)) || Number(item.valor) < 0))) {
      throw new Error(`${path}.items must contain labeled items with non-negative numeric values.`);
    }
    if (scene.tipo === "VISOR_DEMO" && !["video", "terminal", "split"].includes(scene.modo)) {
      throw new Error(`${path}.modo is not a supported VISOR_DEMO mode.`);
    }
    if (scene.tipo === "VISOR_DEMO" && scene.modo === "video" && !scene.video_src && !scene.imagen_src) {
      throw new Error(`${path} needs video_src or imagen_src in video mode.`);
    }
    if (scene.tipo === "VISOR_DEMO" && scene.modo === "terminal" && (!Array.isArray(scene.lineas) || scene.lineas.length === 0)) {
      throw new Error(`${path}.lineas must contain at least one terminal line.`);
    }
    if (scene.tipo === "VISOR_DEMO" && scene.modo === "split" &&
        (!(scene.video_antes || scene.imagen_antes) || !(scene.video_despues || scene.imagen_despues))) {
      throw new Error(`${path} split mode needs before and after media sources.`);
    }
    if (scene.tipo === "PAUSA_MEME" && !scene.video_src && !scene.imagen) {
      throw new Error(`${path} needs video_src or imagen.`);
    }
    if (scene.tipo === "TARJETA_CAPITULO_CIERRE" && !["capitulo", "cierre"].includes(scene.modo)) {
      throw new Error(`${path}.modo must be "capitulo" or "cierre".`);
    }
    for (const sound of scene.sfx || []) {
      if (!SOUND_FILES[sound.tipo]) throw new Error(`${path}.sfx contains unsupported sound "${sound.tipo}".`);
      if (!Number.isFinite(Number(sound.at_second)) || Number(sound.at_second) < 0 || Number(sound.at_second) > Number(scene.duracion_segundos)) {
        throw new Error(`${path}.sfx at_second must be between zero and the scene duration.`);
      }
    }
  });
}

async function addAudioClip(src, start, duration, track, volume) {
  try {
    const response = await fetch(src, { method: "HEAD" });
    if (!response.ok) {
      console.warn(`Optional audio asset not found; skipping ${src}.`);
      return;
    }
  } catch (error) {
    console.warn(`Could not check optional audio asset ${src}; skipping it.`, error);
    return;
  }
  const audio = makeElement("audio");
  audio.src = src;
  audio.preload = "auto";
  audio.volume = Math.max(0, Math.min(1, Number(volume)));
  audio.setAttribute("data-start", String(start));
  if (Number.isFinite(duration)) audio.setAttribute("data-duration", String(duration));
  audio.setAttribute("data-track-index", String(track));
  document.body.append(audio);
}

export async function buildEpisode(episode) {
  validateEpisode(episode);
  const stage = document.getElementById("stage");
  if (!stage) throw new Error("Composition requires an element with id='stage'.");
  const timeline = gsap.timeline({ paused: true });
  const sceneStarts = [];
  let cursor = 0;

  for (const [index, sceneData] of episode.escenas.entries()) {
    const duration = Number(sceneData.duracion_segundos);
    sceneStarts.push(cursor);
    const sceneTimeline = SCENES[sceneData.tipo](stage, sceneData, duration, cursor);
    timeline.add(sceneTimeline, cursor);
    if (sceneData.audio_src) {
      await addAudioClip(sceneData.audio_src, cursor, duration, 1, sceneData.audio_volumen ?? 1);
    }
    for (const sound of sceneData.sfx || []) {
      await addAudioClip(`../assets/sfx/${SOUND_FILES[sound.tipo]}`, cursor + Number(sound.at_second), NaN, 2, sound.volumen ?? 0.75);
    }
    cursor += duration;
    if (sceneTimeline.duration() > duration + 0.001) {
      throw new Error(`Scene ${index + 1} has animation beyond its ${duration}s duration.`);
    }
  }

  if (episode.musica_src) {
    await addAudioClip(episode.musica_src, 0, cursor, 0, episode.musica_volumen ?? 0.12);
  }

  if (episode.debug_overlay === true) {
    const grid = makeElement("div", "debug-grid");
    const overlay = makeElement("div", "debug-overlay");
    stage.append(grid, overlay);
    timeline.eventCallback("onUpdate", () => {
      const seconds = timeline.time();
      let activeIndex = sceneStarts.findIndex((start, index) => seconds >= start && seconds < start + Number(episode.escenas[index].duracion_segundos));
      if (activeIndex < 0) activeIndex = episode.escenas.length - 1;
      overlay.textContent = `SCENE ${String(activeIndex + 1).padStart(2, "0")} · ${seconds.toFixed(2)}s / ${cursor.toFixed(2)}s · x,y grid: 100px`;
    });
  }

  return { timeline, duration: cursor };
}
