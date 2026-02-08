import data from './placeholder-images.json';

export type ImagePlaceholder = {
  id: string;
  description: string;
  imageUrl: string;
  imageHint: string;
};

export const PlaceHolderImages: ImagePlaceholder[] = data.placeholderImages;

export function getPlaceholderImage(id: string): string {
    const image = PlaceHolderImages.find(img => img.id === id);
    // Fallback to a default image if not found
    return image ? image.imageUrl : 'https://picsum.photos/seed/default/40/40';
}
