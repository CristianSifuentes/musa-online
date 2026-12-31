import { Routes } from '@angular/router';
import { DepartmentInfo, DEPARTMENTS } from './core/data/taxonomy';
import { PublicLayoutComponent } from './core/layout/public-layout/public-layout.component';

const listing = () => import('./features/listing/listing.routes').then((m) => m.LISTING_ROUTES);

// Each department has the same three pages (hub, listing, artists A–Z), so
// their addresses are generated from one shape. The hub goes last: its address
// is the beginning of the other two.
function departmentRoutes({ id, label, path }: DepartmentInfo): Routes {
  const root = path.slice(1);
  return [
    { path: `${root}/items`, loadChildren: listing, data: { department: id }, title: $localize`:@@title.departmentItems:${label}:department: · All pieces | Musa` },
    {
      path: `${root}/artists`,
      loadChildren: () => import('./features/brands/brands.routes').then((m) => m.BRANDS_ROUTES),
      data: { department: id },
      title: $localize`:@@title.departmentArtists:${label}:department: · Artists | Musa`
    },
    {
      path: root,
      loadChildren: () => import('./features/department/department.routes').then((m) => m.DEPARTMENT_ROUTES),
      data: { department: id },
      title: `${label} | Musa`
    }
  ];
}

// One line per address: every feature brings its own pages, loaded on demand.
export const routes: Routes = [
  {
    path: '',
    component: PublicLayoutComponent,
    children: [
      {
        path: '',
        pathMatch: 'full',
        title: $localize`:@@title.home:Musa | Art and design`,
        loadChildren: () => import('./features/home/home.routes').then((m) => m.HOME_ROUTES)
      },
      ...DEPARTMENTS.flatMap(departmentRoutes),
      { path: 'search', loadChildren: listing, data: { department: null }, title: $localize`:@@title.search:All pieces | Musa` },
      {
        path: 'bag',
        title: $localize`:@@title.bag:Shopping bag | Musa`,
        loadChildren: () => import('./features/bag/bag.routes').then((m) => m.BAG_ROUTES)
      },
      {
        path: 'checkout',
        title: $localize`:@@title.checkout:Your details | Musa`,
        loadChildren: () => import('./features/checkout/checkout.routes').then((m) => m.CHECKOUT_ROUTES)
      },
      {
        path: 'orders/:id/:signature',
        title: $localize`:@@title.order:Your order | Musa`,
        loadChildren: () => import('./features/order/order.routes').then((m) => m.ORDER_ROUTES)
      },
      {
        path: 'wishlist',
        title: $localize`:@@title.wishlist:Wishlist | Musa`,
        loadChildren: () => import('./features/wishlist/wishlist.routes').then((m) => m.WISHLIST_ROUTES)
      },
      {
        // The page titles itself once the piece is in.
        path: 'product/:id',
        title: 'Musa',
        loadChildren: () => import('./features/product/product.routes').then((m) => m.PRODUCT_ROUTES)
      },
      {
        path: '**',
        title: $localize`:@@title.notFound:Page not found | Musa`,
        loadChildren: () => import('./features/not-found/not-found.routes').then((m) => m.NOT_FOUND_ROUTES)
      }
    ]
  }
];
