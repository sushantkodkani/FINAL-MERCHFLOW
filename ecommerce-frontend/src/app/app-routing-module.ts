import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { DataPageComponent } from './components/data-page/data-page.component';
import { CreateOrderComponent } from './components/create-order/create-order.component';
import { OrderDetailsComponent } from './components/order-details/order-details.component';
import { ProfileComponent } from './components/profile/profile.component';

const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
  { path: 'dashboard', component: DashboardComponent },
  { path: 'categories', component: DataPageComponent, data: { kind: 'categories' } },
  { path: 'products', component: DataPageComponent, data: { kind: 'products' } },
  { path: 'customers', component: DataPageComponent, data: { kind: 'customers' } },
  { path: 'orders', component: DataPageComponent, data: { kind: 'orders' } },
  { path: 'orders/new', component: CreateOrderComponent },
  { path: 'orders/:id', component: OrderDetailsComponent },
  { path: 'settings', loadChildren: () => import('./components/settings/settings.module').then((module) => module.SettingsModule) },
  { path: 'profile', component: ProfileComponent },
  { path: '**', redirectTo: 'dashboard' },
];

@NgModule({
  imports: [RouterModule.forRoot(routes, { scrollPositionRestoration: 'enabled', anchorScrolling: 'enabled' })],
  exports: [RouterModule]
})
export class AppRoutingModule { }
