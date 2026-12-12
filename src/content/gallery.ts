// CLASS PHOTO GALLERIES (Level 03)
// ------------------------------------------------------------------
// To add photos: drop image files (jpg, jpeg, png, webp, gif) into
//   src/assets/gallery/class-1/  → Debate
//   src/assets/gallery/class-2/  → Guest Speaker Session: Dr. Yousri
//   src/assets/gallery/class-3/  → Honors Marketplace
//   src/assets/gallery/class-4/  → Media Literacy (text only, see textOnlyClasses below)
//   src/assets/gallery/class-5/  → Intercultural Potluck
// They appear automatically, sorted by file name (name them 01-..., 02-... to control order).
// Optional captions: add an entry below, keyed by "class-N/file-name".
// While a folder has no photos, empty pixel frames are shown instead.
export const captions: Record<string, string> = {
  // 'class-3/01-basbousa.jpg': 'My basbousa at the Honors Marketplace',
};

/** Classes shown as text only (no photo section): Media Literacy. Remove a number to bring its gallery back. */
export const textOnlyClasses: number[] = [4];

/** How many empty frames to show for a class that has no photos yet. */
export const placeholderCount = 3;

const files = import.meta.glob('../assets/gallery/class-*/*.{jpg,jpeg,png,webp,gif,JPG,JPEG,PNG,WEBP}', {
  eager: true, import: 'default',
}) as Record<string, string>;

export interface Photo { src: string; caption?: string; alt: string }

export function photosFor(classNum: number): Photo[] {
  const prefix = `../assets/gallery/class-${classNum}/`;
  return Object.keys(files)
    .filter((k) => k.startsWith(prefix))
    .sort()
    .map((k) => {
      const name = k.slice(prefix.length);
      const caption = captions[`class-${classNum}/${name}`];
      return { src: files[k], caption, alt: caption ?? `Class ${classNum} photo` };
    });
}
