import { Routes } from '@angular/router';
import { Home } from './pages/home/home';
import { About } from './pages/about/about';
import { Products } from './pages/products/products';
import { ProductDetails } from './pages/product-details/product-details';
import { Error } from './pages/error/error';
import { MainLayout } from './layout/main-layout/main-layout';
import { AdminLayout } from './layout/admin-layout/admin-layout';
import { AdminProducts } from './pages/admin-products/admin-products';
import { AuthPage } from './pages/auth/auth-page';
import { Account } from './pages/account/account';
import { adminGuard, authGuard } from './services/auth-guard';

export const routes: Routes = [
  {
    path: '',
    component: MainLayout,
    children: [
      { path: '', redirectTo: 'home', pathMatch: 'full' },
      { path: 'home', component: Home },
      { path: 'about', component: About },
      { path: 'products', component: Products },
      { path: 'product/:id', component: ProductDetails },
      { path: 'login', component: AuthPage, data: { mode: 'login' } },
      { path: 'register', component: AuthPage, data: { mode: 'register' } },
      { path: 'account', component: Account, canActivate: [authGuard] },
      {
        path: 'admin',
        component: AdminLayout,
        canActivate: [adminGuard],
        children: [
          { path: '', redirectTo: 'products', pathMatch: 'full' },
          { path: 'products', component: AdminProducts },
        ],
      },
    ],
  },
  { path: '**', component: Error },
];
