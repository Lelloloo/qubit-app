export const FORMAT_MAP = {
  image: ["png", "jpg", "webp", "gif"],
  video: ["mp4", "webm", "avi", "gif", "mp3", "wav"],
  audio: ["mp3", "wav", "aac", "ogg"],
};

export function getAvailableFormats(file) {
  const type = file.type;
  
  if (type.startsWith("image/")) {
    return FORMAT_MAP.image;
  }
  if (type.startsWith("video/")) {
    return FORMAT_MAP.video;
  }
  if (type.startsWith("audio/")) {
    return FORMAT_MAP.audio;
  }
  
  return ["mp3", "mp4", "wav", "gif", "png", "jpg", "webp"];
}

export function getDefaultFormat(file) {
  const available = getAvailableFormats(file);
  return available[0] || "mp3";
}
