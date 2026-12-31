import { Routes } from '@angular/router';
import { DEPARTMENTS, DepartmentInfo } from './core/catalog/taxonomy';
import { PublicLayoutComponent } from './layouts/public-layout/public-layout.component';

const department = () =>
  import('./features/department/pages/department-page.component').then((m) => m.DepartmentPageComponent);
const brands = () => import('./features/brands/pages/brands-page.component').then((m) => m.BrandsPageComponent);
const listing = () =>
  import('./features/listing/pages/product-listing-page.component').then((m) => m.ProductListingPageComponent);

// Each department has the same three pages (hub, listing, artists A–Z), so
// their routes are generated from one shape.
function departmentRoutes({ id, label, path }: DepartmentInfo): Routes {
  const root = path.slice(1);
  return [
    { path: root, loadComponent: department, data: { department: id }, title: `${label} | Musa` },
    { path: `${root}/items`, loadComponent: listing, data: { department: id }, title: $localize`:@@title.departmentItems:${label}:department: · All pieces | Musa` },
    { path: `${root}/artists`, loadComponent: brands, data: { department: id }, title: $localize`:@@title.departmentArtists:${label}:department: · Artists | Musa` }
  ];
}

export const routes: Routes = [
  {
    path: '',
    component: PublicLayoutComponent,
    children: [
      {
        path: '',
        title: $localize`:@@title.home:Musa | Art and design`,
        loadComponent: () => import('./features/home/pages/home-page.component').then((m) => m.HomePageComponent)
      },
      ...DEPARTMENTS.flatMap(departmentRoutes),
      { path: 'search', loadComponent: listing, data: { department: null }, title: $localize`:@@title.search:All pieces | Musa` },
      {
        path: 'bag',
        title: $localize`:@@title.bag:Shopping bag | Musa`,
        loadComponent: () => import('./features/bag/pages/bag-page.component').then((m) => m.BagPageComponent)
      },
      {
        path: 'checkout',
        title: $localize`:@@title.checkout:Your details | Musa`,
        loadComponent: () => import('./features/checkout/pages/checkout-page.component').then((m) => m.CheckoutPageComponent)
      },
      {
        path: 'orders/:id/:signature',
        title: $localize`:@@title.order:Your order | Musa`,
        loadComponent: () => import('./features/order/pages/order-page.component').then((m) => m.OrderPageComponent)
      },
      {
        path: 'wishlist',
        title: $localize`:@@title.wishlist:Wishlist | Musa`,
        loadComponent: () => import('./features/wishlist/pages/wishlist-page.component').then((m) => m.WishlistPageComponent)
      },
      {
        // The page titles itself once the piece is in.
        path: 'product/:id',
        title: 'Musa',
        loadComponent: () => import('./features/product/pages/product-page.component').then((m) => m.ProductPageComponent)
      },
      {
        path: '**',
        title: $localize`:@@title.notFound:Page not found | Musa`,
        loadComponent: () => import('./features/not-found/pages/not-found-page.component').then((m) => m.NotFoundPageComponent)
      }
    ]
  }
];
