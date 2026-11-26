import { NgModule, provideBrowserGlobalErrorListeners } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BrowserModule } from '@angular/platform-browser';
import { HttpClientModule } from '@angular/common/http';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AppRoutingModule } from './app-routing-module';
import { App } from './app';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { DataPageComponent } from './components/data-page/data-page.component';
import { CreateOrderComponent } from './components/create-order/create-order.component';
import { OrderDetailsComponent } from './components/order-details/order-details.component';
import { StatusBadgeComponent } from './components/status-badge/status-badge.component';
import { ConfirmationDialogComponent } from './components/confirmation-dialog/confirmation-dialog.component';
import { ProductImageComponent } from './components/product-image/product-image.component';
import { ProfileComponent } from './components/profile/profile.component';

@NgModule({
  declarations: [App, DashboardComponent, DataPageComponent, CreateOrderComponent, OrderDetailsComponent, StatusBadgeComponent, ConfirmationDialogComponent, ProductImageComponent, ProfileComponent],
  imports: [
    BrowserModule,
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    HttpClientModule,
    AppRoutingModule,
  ],
  providers: [
    provideBrowserGlobalErrorListeners(),
  ],
  bootstrap: [App],
})
export class AppModule {}
