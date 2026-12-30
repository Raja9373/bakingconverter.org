export interface PopularSearchLink {
  label: string;
  path: string;
  category: 'volume' | 'weight' | 'oven' | 'pan';
}

export const POPULAR_SEARCHES: PopularSearchLink[] = [
  { label: '1 cup flour in grams', path: '/convert/1-cup-all-purpose-flour-in-grams', category: 'volume' },
  { label: '1 cup sugar in grams', path: '/convert/1-cup-granulated-sugar-in-grams', category: 'volume' },
  { label: '1 cup butter in grams', path: '/convert/1-cup-butter-in-grams', category: 'volume' },
  { label: '1/2 cup brown sugar in grams', path: '/convert/1-2-cup-brown-sugar-in-grams', category: 'volume' },
  { label: '100g flour in cups', path: '/convert/100-grams-all-purpose-flour-in-cups', category: 'weight' },
  { label: '200g sugar in cups', path: '/convert/200-grams-granulated-sugar-in-cups', category: 'weight' },
  { label: '350°F to °C', path: '/oven-temp/350f-to-c', category: 'oven' },
  { label: '180°C to °F', path: '/oven-temp/180c-to-f', category: 'oven' },
  { label: 'Gas Mark 4 to °C', path: '/oven-temp/gas-mark-4-to-c', category: 'oven' },
  { label: '8-inch round to 9-inch round', path: '/pan-converter/8-inch-round-to-9-inch-round', category: 'pan' },
  { label: '8×8 to 9×13 pan', path: '/pan-converter/8-inch-square-to-9x13', category: 'pan' },
];
