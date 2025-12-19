export enum Role {
  USER = 'user',
  MODEL = 'model'
}

export interface Message {
  role: Role;
  text: string;
  isError?: boolean;
}

export interface DesignOption {
  id: string;
  name: string;
  prompt: string;
}

export const PREDEFINED_STYLES: DesignOption[] = [
  { id: 'mid-century', name: 'Mid-Century', prompt: 'Mid-Century Modern style, teak wood, organic curves' },
  { id: 'scandinavian', name: 'Scandinavian', prompt: 'Scandinavian minimalism, light wood, hygge' },
  { id: 'japandi', name: 'Japandi', prompt: 'Japandi style, blend of Japanese and Scandinavian, functional minimalism' },
  { id: 'industrial', name: 'Industrial', prompt: 'Industrial loft, exposed brick, metal, raw materials' },
  { id: 'mediterranean', name: 'Mediterranean', prompt: 'Mediterranean style, stucco walls, terracotta, airy' },
  { id: 'art-deco', name: 'Art Deco', prompt: 'Art Deco, bold geometry, metallic accents, luxury' },
  { id: 'farmhouse', name: 'Farmhouse', prompt: 'Modern Farmhouse, rustic wood, white shiplap, cozy' },
  { id: 'minimalist', name: 'Minimalist', prompt: 'Ultra-minimalist, clean lines, no clutter, spacious' },
  { id: 'cyberpunk', name: 'Cyberpunk', prompt: 'Cyberpunk, neon lights, dark moody, futuristic' }
];

export const COLOR_TONES: DesignOption[] = [
  { id: 'warm-earth', name: 'Warm Earth', prompt: 'warm earthy tones, terracotta, beige, and soft browns' },
  { id: 'sage-oak', name: 'Sage & Oak', prompt: 'sage green accents with natural oak wood' },
  { id: 'monochrome', name: 'Monochrome', prompt: 'monochrome grayscale, black, white and charcoal' },
  { id: 'cool-blues', name: 'Cool Blues', prompt: 'oceanic blues, cool grays and crisp white' },
  { id: 'desert', name: 'Desert Sunset', prompt: 'warm oranges, soft pinks and sand colors' },
  { id: 'emerald', name: 'Emerald & Gold', prompt: 'deep emerald greens with luxury gold accents' }
];
