import { FFmpeg } from "@ffmpeg/ffmpeg";

// 1. Creiamo le nostre funzioni native per aggirare il bug di Next.js/Turbopack
async function toBlobURL(url, mimeType) {
  const resp = await fetch(url);
  const buf = await resp.arrayBuffer();
  const blob = new Blob([buf], { type: mimeType });
  return URL.createObjectURL(blob);
}

async function fetchFile(file) {
  return new Uint8Array(await file.arrayBuffer());
}

let ffmpeg = null;

export async function loadFFmpeg(onLog) {
  if (ffmpeg) return ffmpeg;

  ffmpeg = new FFmpeg();

  if (onLog) {
    ffmpeg.on("log", ({ message }) => onLog(message));
  }

  // Usiamo la versione UMD (più stabile per i bundler moderni)
  const baseURL = "https://unpkg.com/@ffmpeg/core@0.12.6/dist/umd";

  await ffmpeg.load({
    coreURL: await toBlobURL(`${baseURL}/ffmpeg-core.js`, "text/javascript"),
    wasmURL: await toBlobURL(`${baseURL}/ffmpeg-core.wasm`, "application/wasm"),
  });

  return ffmpeg;
}

export async function convertFile(file, outputExtension, onProgress) {
  const instance = await loadFFmpeg();

  const progressHandler = ({ progress }) => {
    if (onProgress) onProgress(progress);
  };
  instance.on("progress", progressHandler);

  const baseName = file.name.substring(0, file.name.lastIndexOf('.')) || file.name;
  const inputName = file.name;
  const outputName = `${baseName}_qubit.${outputExtension}`;

  try {
    await instance.writeFile(inputName, await fetchFile(file));
    await instance.exec(["-i", inputName, outputName]);

    const data = await instance.readFile(outputName);
    const blob = new Blob([data.buffer], { type: "application/octet-stream" });

    await instance.deleteFile(inputName);
    await instance.deleteFile(outputName);

    return {
      url: URL.createObjectURL(blob),
      name: outputName,
    };
  } finally {
    instance.off("progress", progressHandler);
  }
}
