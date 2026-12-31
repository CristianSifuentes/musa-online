import { PieceKind } from '../models/catalog.model';

// What Musa doesn't keep about each piece (decision D40): who made it, how,
// and what exactly the buyer gets. Keyed by product code; the photo is
// assets/pieces/<code>.webp. Pieces, artists and photos are invented.
export interface PieceRecord {
  readonly artist: string;
  readonly technique: string;
  readonly size: string;
  readonly kind: PieceKind;
  readonly editionSize?: number;
}

export const PIECES: Readonly<Record<string, PieceRecord>> = {
  'PINT-101': { artist: 'Inés Arrieta', technique: $localize`:@@technique.oil-on-canvas:Oil on canvas`, size: '100 × 70 cm', kind: 'original' },
  'PINT-102': { artist: 'Inés Arrieta', technique: $localize`:@@technique.oil-on-canvas:Oil on canvas`, size: '80 × 60 cm', kind: 'original' },
  'PINT-103': { artist: 'Tomás Quiroga', technique: $localize`:@@technique.acrylic-on-canvas:Acrylic on canvas`, size: '90 × 90 cm', kind: 'original' },
  'PINT-104': { artist: 'Lucía Berumen', technique: $localize`:@@technique.watercolor-on-paper:Watercolor on paper`, size: '40 × 30 cm', kind: 'original' },
  'ESC-101': { artist: 'Bruno Salcedo', technique: $localize`:@@technique.bronze:Bronze`, size: '32 × 18 × 14 cm', kind: 'edition', editionSize: 5 },
  'ESC-102': { artist: 'Bruno Salcedo', technique: $localize`:@@technique.mesquite-wood:Mesquite wood`, size: '45 × 20 × 20 cm', kind: 'original' },
  'ESC-103': { artist: 'Amara Solís', technique: $localize`:@@technique.volcanic-stone:Volcanic stone`, size: '25 × 25 × 12 cm', kind: 'edition', editionSize: 3 },
  'FOTO-101': { artist: 'Daniel Montero', technique: $localize`:@@technique.pigment-print:Pigment print`, size: '60 × 45 cm', kind: 'edition', editionSize: 15 },
  'FOTO-102': { artist: 'Daniel Montero', technique: $localize`:@@technique.pigment-print:Pigment print`, size: '60 × 45 cm', kind: 'edition', editionSize: 15 },
  'FOTO-103': { artist: 'Renata Olvera', technique: $localize`:@@technique.pigment-print:Pigment print`, size: '50 × 40 cm', kind: 'edition', editionSize: 25 },
  'FOTO-104': { artist: 'Renata Olvera', technique: $localize`:@@technique.pigment-print:Pigment print`, size: '40 × 30 cm', kind: 'edition', editionSize: 25 },
  'CER-101': { artist: 'Amara Solís', technique: $localize`:@@technique.burnished-clay-vessel:Burnished clay vessel`, size: '28 × 22 cm', kind: 'original' },
  'CER-102': { artist: 'Amara Solís', technique: $localize`:@@technique.glazed-stoneware-vase:Glazed stoneware vase`, size: '30 × 14 cm', kind: 'handmade' },
  'CER-103': { artist: 'Lucía Berumen', technique: $localize`:@@technique.stoneware-bowl:Stoneware bowl`, size: '9 × 18 cm', kind: 'handmade' },
  'CER-104': { artist: 'Lucía Berumen', technique: $localize`:@@technique.pair-of-stoneware-cups:Pair of stoneware cups`, size: '8 × 8 cm', kind: 'handmade' },
  'GRAB-101': { artist: 'Tomás Quiroga', technique: $localize`:@@technique.linocut:Linocut`, size: '40 × 30 cm', kind: 'edition', editionSize: 30 },
  'GRAB-102': { artist: 'Tomás Quiroga', technique: $localize`:@@technique.two-color-screen-print:Two-color screen print`, size: '50 × 35 cm', kind: 'edition', editionSize: 50 },
  'GRAB-103': { artist: 'Inés Arrieta', technique: $localize`:@@technique.woodcut:Woodcut`, size: '45 × 30 cm', kind: 'edition', editionSize: 20 },
  'GRAB-104': { artist: 'Daniel Montero', technique: $localize`:@@technique.lithograph:Lithograph`, size: '50 × 35 cm', kind: 'edition', editionSize: 20 },
  'ILUS-101': { artist: 'Renata Olvera', technique: $localize`:@@technique.print-on-cotton-paper:Print on cotton paper`, size: '40 × 30 cm', kind: 'print' },
  'ILUS-102': { artist: 'Renata Olvera', technique: $localize`:@@technique.print-on-cotton-paper:Print on cotton paper`, size: '40 × 30 cm', kind: 'print' },
  'HOG-101': { artist: 'Amara Solís', technique: $localize`:@@technique.handwoven-wool-tapestry:Handwoven wool tapestry`, size: '120 × 80 cm', kind: 'edition', editionSize: 2 },
  'HOG-102': { artist: 'Bruno Salcedo', technique: $localize`:@@technique.wool-blanket:Wool blanket`, size: '180 × 130 cm', kind: 'handmade' },
  'HOG-103': { artist: 'Bruno Salcedo', technique: $localize`:@@technique.mirror-with-a-hammered-copper-frame:Mirror with a hammered copper frame`, size: '60 cm', kind: 'handmade' }
};
