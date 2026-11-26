# Merchflow retail operations frontend

Angular 22 module-based administration interface for the E-Commerce Product Catalogue and Order Administration System. It uses Bootstrap 5, Bootstrap Icons, reactive forms, Angular Router, and `HttpClient`; no mock server or seeded frontend business data is used.

## Run locally

Requirements: Node.js supported by the installed Angular CLI and npm.

```powershell
cd C:\Users\Lenovo\Downloads\ECommerceProductCatalogue\ecommerce-frontend
npm.cmd install
npm.cmd start
```

Open [http://localhost:4200](http://localhost:4200). If PowerShell blocks `npm.ps1`, use the `npm.cmd` form above; it does not require changing the execution policy.

The API base URL is configured in `src/environments/environment.ts` as `http://localhost:9999/api`. Start Spring Boot on port 9999 before using data pages. The top bar checks `/api/health` and reports whether the backend and database are connected. If the API is unavailable, the pages show an error and do not replace it with sample records.

## Routes

- `/dashboard` — live catalogue/customer/order summary and latest orders
- `/categories` — category list and create/edit/view/delete actions
- `/products` — product catalogue and create/edit/view/delete actions
- `/customers` — customer directory and create/edit/view/delete actions
- `/orders` — order list and status updates
- `/orders/new` — create an order for a customer with products
- `/orders/:id` — order details, item lines, totals and status update
- The dashboard's **Add Product** quick action opens the product form directly.

## API contract currently used

The frontend calls these Spring Boot endpoints:

- `GET /api/categories`, `GET|PUT|DELETE /api/categories/{id}`, `POST /api/categories`
- `GET /api/products`, `GET|PUT|DELETE /api/products/{id}`, `POST /api/products`
- `GET /api/customers`, `GET|PUT|DELETE /api/customers/{id}`, `POST /api/customers`
- `GET /api/orders`, `GET|PUT /api/orders/{id}`, `POST /api/orders`, `GET /api/orders/tax-rate`
- `GET /api/order-items`

Order creation sends `{ "customerId": number, "items": [{ "productId": number, "quantity": number }] }`. The create-order screen loads the configured tax rate from `/api/orders/tax-rate` for its live receipt preview; stock is shown and constrained against available quantities in the UI. Spring Boot remains authoritative for stock validation and final tax/order totals.

The Spring Boot project provides the API routes listed above. CORS allows `http://localhost:4200` and `http://127.0.0.1:4200`.

For Windows backend startup and MySQL environment configuration, see [the backend README](../ecommerce-backend/ecommerce-backend/README.md).

## Build and tests

```powershell
npm.cmd run build
npm.cmd test
```
# Product images

On the Products page, switch between table and catalogue views, then add or edit a product to enter an image URL or upload a JPEG, PNG, GIF, or WebP image (maximum 5 MB). Uploaded images are sent to the Spring Boot `POST /api/products/images` endpoint; the returned URL is saved with the product. Catalogue cards, order creation, order details, and low-stock alerts use a fallback tile if an image is unavailable.

The backend must be running for image uploads. Uploaded image files are stored in the backend's `uploads/products` folder.
