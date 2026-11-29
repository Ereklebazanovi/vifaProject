import foodPhotos from "./galleries/food.json";

export const foodReel = "/gallery/food/reel.mp4";
export const foodReelPoster = "/gallery/food/reel-poster.webp";

// Photos are looked up by their file number (07 -> /gallery/food/07.webp), not by position in the list,
// so removing one photo from the gallery (01 was removed on 2026-11-29) doesn't shift the others.
// A missing number falls back to the first photo instead of throwing: a throw here broke the home page.
export const foodPhoto = (number: number) => {
  const src = `/gallery/food/${String(number).padStart(2, "0")}.webp`;
  const photo = foodPhotos.find(item => item.src === src);
  if (!photo) console.warn(`No gallery photo ${src}`);
  return photo ?? foodPhotos[0];
};
