import { Params } from '@angular/router';
import { Department } from '../../../core/catalog/catalog.model';

export interface DepartmentFeature {
  readonly eyebrow: string;
  readonly title: string;
  readonly text: string;
  // The piece whose photo pictures it.
  readonly piece: string;
  // The listing it leads to (and whose pieces it shows).
  readonly queryParams: Params;
}

export interface TrendTile {
  readonly label: string;
  // Listing filters; the tile is pictured by the first matching piece.
  readonly queryParams: Params;
}

// The editorial voice of each department. Structure is shared (one template
// renders all three); pieces, counts and photos come from the catalog.
export interface DepartmentContent {
  readonly campaign: DepartmentFeature;
  readonly trends: ReadonlyArray<TrendTile>;
  readonly editorial: DepartmentFeature;
  readonly artists: readonly [string, string, string];
}

export const DEPARTMENT_CONTENT: Record<Department, DepartmentContent> = {
  art: {
    campaign: {
      eyebrow: $localize`:@@dept.art:Art`,
      title: $localize`:@@dept.art.campaign.title:There is only one`,
      text: $localize`:@@dept.art.campaign.text:Oils, watercolors and carved wood that exist a single time. When one finds its wall, there is no other.`,
      piece: 'PINT-101',
      queryParams: { edit: 'unique' }
    },
    trends: [
      { label: $localize`:@@category.painting:Painting`, queryParams: { category: 'painting' } },
      { label: $localize`:@@category.sculpture:Sculpture`, queryParams: { category: 'sculpture' } },
      { label: $localize`:@@category.photography:Photography`, queryParams: { category: 'photography' } },
      { label: 'Inés Arrieta', queryParams: { artist: 'Inés Arrieta' } }
    ],
    editorial: {
      eyebrow: $localize`:@@category.sculpture:Sculpture`,
      title: $localize`:@@dept.art.editorial.title:Quiet forms`,
      text: $localize`:@@dept.art.editorial.text:Bronze, mesquite and volcanic stone, reduced to what is needed. Pieces to walk around, not just to look at.`,
      piece: 'ESC-101',
      queryParams: { category: 'sculpture' }
    },
    artists: ['Inés Arrieta', 'Bruno Salcedo', 'Daniel Montero']
  },
  editions: {
    campaign: {
      eyebrow: $localize`:@@dept.editions:Editions`,
      title: $localize`:@@dept.editions.campaign.title:Numbered, and few`,
      text: $localize`:@@dept.editions.campaign.text:Linocuts, screen prints, woodcuts and lithographs pulled one by one. Original work, at a price to begin with.`,
      piece: 'GRAB-101',
      queryParams: { category: 'prints' }
    },
    trends: [
      { label: $localize`:@@category.prints:Prints`, queryParams: { category: 'prints' } },
      { label: $localize`:@@category.illustration:Illustration`, queryParams: { category: 'illustration' } },
      { label: $localize`:@@edit.gifts:Gifts up to USD 150`, queryParams: { edit: 'gifts', sort: 'price-asc' } },
      { label: 'Tomás Quiroga', queryParams: { artist: 'Tomás Quiroga' } }
    ],
    editorial: {
      eyebrow: $localize`:@@category.illustration:Illustration`,
      title: $localize`:@@dept.editions.editorial.title:For a first wall`,
      text: $localize`:@@dept.editions.editorial.text:Illustrated prints on cotton paper. Light, colorful and easy to give.`,
      piece: 'ILUS-101',
      queryParams: { category: 'illustration' }
    },
    artists: ['Tomás Quiroga', 'Renata Olvera', 'Inés Arrieta']
  },
  home: {
    campaign: {
      eyebrow: $localize`:@@dept.home:Home`,
      title: $localize`:@@dept.home.campaign.title:Made by hand, used every day`,
      text: $localize`:@@dept.home.campaign.text:Clay, stoneware, wool and copper. Pieces with the small differences that only hands leave.`,
      piece: 'CER-101',
      queryParams: { category: 'ceramics' }
    },
    trends: [
      { label: $localize`:@@category.ceramics:Ceramics`, queryParams: { category: 'ceramics' } },
      { label: $localize`:@@category.homeware:Home & design`, queryParams: { category: 'homeware' } },
      { label: $localize`:@@edit.gifts:Gifts up to USD 150`, queryParams: { edit: 'gifts', sort: 'price-asc' } },
      { label: 'Amara Solís', queryParams: { artist: 'Amara Solís' } }
    ],
    editorial: {
      eyebrow: $localize`:@@category.homeware:Home & design`,
      title: $localize`:@@dept.home.editorial.title:Texture at home`,
      text: $localize`:@@dept.home.editorial.text:A handwoven tapestry, a wool blanket, a hammered copper mirror: three materials that change a room.`,
      piece: 'HOG-101',
      queryParams: { category: 'homeware' }
    },
    artists: ['Amara Solís', 'Lucía Berumen', 'Bruno Salcedo']
  }
};
