import { Department, ProductCategory, ProductEdit } from '../models/catalog.model';

export interface DepartmentInfo {
  readonly id: Department;
  readonly label: string;
  readonly path: string;
}

export const DEPARTMENTS: ReadonlyArray<DepartmentInfo> = [
  { id: 'art', label: $localize`:@@dept.art:Art`, path: '/art' },
  { id: 'editions', label: $localize`:@@dept.editions:Editions`, path: '/editions' },
  { id: 'home', label: $localize`:@@dept.home:Home`, path: '/home-design' }
];

export interface CategoryInfo {
  readonly id: ProductCategory;
  readonly label: string;
  readonly department: Department;
  // The category's name in Musa, where it lives.
  readonly musa: string;
  readonly description: string;
}

export const CATEGORIES: ReadonlyArray<CategoryInfo> = [
  {
    id: 'painting',
    label: $localize`:@@category.painting:Painting`,
    department: 'art',
    musa: 'Pintura',
    description: $localize`:@@category.painting.description:Oils, acrylics and watercolors. Each one is an original: there is no other.`
  },
  {
    id: 'sculpture',
    label: $localize`:@@category.sculpture:Sculpture`,
    department: 'art',
    musa: 'Escultura',
    description: $localize`:@@category.sculpture.description:Bronze, wood and stone, as a single piece or in very short editions.`
  },
  {
    id: 'photography',
    label: $localize`:@@category.photography:Photography`,
    department: 'art',
    musa: 'Fotografía',
    description: $localize`:@@category.photography.description:Pigment prints in limited editions, framed and ready to hang.`
  },
  {
    id: 'prints',
    label: $localize`:@@category.prints:Prints`,
    department: 'editions',
    musa: 'Grabado y Serigrafía',
    description: $localize`:@@category.prints.description:Linocuts, screen prints, woodcuts and lithographs in numbered editions.`
  },
  {
    id: 'illustration',
    label: $localize`:@@category.illustration:Illustration`,
    department: 'editions',
    musa: 'Ilustración y Láminas',
    description: $localize`:@@category.illustration.description:Illustrated prints on cotton paper: an easy way to start a wall.`
  },
  {
    id: 'ceramics',
    label: $localize`:@@category.ceramics:Ceramics`,
    department: 'home',
    musa: 'Cerámica',
    description: $localize`:@@category.ceramics.description:Clay and stoneware shaped by hand, each piece slightly different.`
  },
  {
    id: 'homeware',
    label: $localize`:@@category.homeware:Home & design`,
    department: 'home',
    musa: 'Hogar y Diseño',
    description: $localize`:@@category.homeware.description:Textiles and mirrors made by hand, to live with every day.`
  }
];

// Gifts are the pieces up to this price, in US dollars.
export const GIFT_LIMIT = 150;

export interface EditInfo {
  readonly id: ProductEdit;
  readonly label: string;
  readonly description: string;
}

export const EDITS: ReadonlyArray<EditInfo> = [
  {
    id: 'unique',
    label: $localize`:@@edit.unique:One of a kind`,
    description: $localize`:@@edit.unique.description:Originals: there is only one of each. When it sells, it is gone.`
  },
  {
    id: 'gifts',
    label: $localize`:@@edit.gifts:Gifts up to USD 150`,
    description: $localize`:@@edit.gifts.description:Pieces that are easy to give, all of them made by hand or in small runs.`
  }
];

export function departmentInfo(id: Department): DepartmentInfo {
  return DEPARTMENTS.find((department) => department.id === id) ?? DEPARTMENTS[0];
}

export function categoryInfo(id: ProductCategory): CategoryInfo {
  return CATEGORIES.find((category) => category.id === id) ?? CATEGORIES[0];
}

export function categoryLabel(id: ProductCategory): string {
  return categoryInfo(id).label;
}

export function isCategory(value: unknown): value is ProductCategory {
  return CATEGORIES.some((category) => category.id === value);
}

export function editInfo(id: ProductEdit): EditInfo {
  return EDITS.find((edit) => edit.id === id) ?? EDITS[0];
}

export function isEdit(value: unknown): value is ProductEdit {
  return EDITS.some((edit) => edit.id === value);
}
