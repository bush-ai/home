import focus from './image-focus.json';

// Local pictures are resized at build time. New files in these folders are found automatically.
const files = import.meta.glob('../public/{portraits,creators,project-thumbnails}/*.{jpg,jpeg,png,webp}', { eager: true, import: 'default' });
const pictures = new Map(Object.entries(files).map(([path, image]) => [path.slice('../public/'.length).replace(/\.\w+$/, ''), image]));

/** A picture from public/ by folder and name, without its extension: "portraits/wrecks". */
export const localImage = name => pictures.get(name);

/** The part of a wide portrait to keep in slanted frames, as fractions of its width. The homepage banner can differ. */
export const portraitCrop = (id, banner) => (banner && focus.banner[id]) || focus.portraits[id] || { left: 0.2, width: 0.6 };

/** CSS for a picture's optional focal point. */
export function focusStyle(id) {
  const { position, zoom, origin } = focus.pictures[id] || {};
  return [position && `--p:${position}`, zoom && `--z:${zoom}`, origin && `--o:${origin}`].filter(Boolean).join(';') || undefined;
}
