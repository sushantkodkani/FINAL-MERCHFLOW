# E-Commerce backend

Spring Boot REST API for the Angular retail operations frontend. The server listens on port `9999`; MySQL connection settings are supplied through environment variables.

## Requirements

- JDK 21 (set `JAVA_HOME` and add `%JAVA_HOME%\bin` to `PATH`)
- MySQL 8+, running locally on port 3306

## Configure and run on Windows PowerShell

From the repository root, set credentials for the MySQL account that can access `ecommerce_db`:

```powershell
$env:DB_URL = "jdbc:mysql://localhost:3306/ecommerce_db?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC"
$env:DB_USERNAME = "root"
$env:DB_PASSWORD = "<your-local-mysql-password>"
$env:TAX_RATE = "0.08"
Set-Location .\ecommerce-backend\ecommerce-backend
.\mvnw.cmd spring-boot:run
```

Keep that PowerShell window open while running the Angular app. The API uses Hibernate `ddl-auto=update`; the SQL schema and sample records are in the repository `database` folder.

## Check the connection

Open [http://localhost:9999/api/health](http://localhost:9999/api/health). A healthy response contains:

```json
{"application":"UP","database":"UP"}
```

Then try [http://localhost:9999/api/categories](http://localhost:9999/api/categories). Swagger UI is at [http://localhost:9999/swagger-ui/index.html](http://localhost:9999/swagger-ui/index.html).
The create-order receipt reads the configured tax fraction from `GET /api/orders/tax-rate`; final order tax and totals are still recalculated by the backend.

## Product images

Product images are stored outside MySQL in the local `uploads/products` directory (override with `PRODUCT_UPLOAD_DIR`). The existing `products` table receives a nullable `image_url` column; no media table or additional persistent entity is used. Hibernate `ddl-auto=update` adds the column during startup. The SQL schema also includes an idempotent `ALTER TABLE` for existing installations.

- Upload an image with `POST /api/products/images` as `multipart/form-data`, using the field name `image`. JPEG, PNG, GIF, and WebP files up to 5 MB are accepted. The response is `{ "imageUrl": "/uploads/products/<generated-file>" }`.
- Save the returned `imageUrl` on create/update through `POST /api/products` or `PUT /api/products/{id}`. Direct HTTP(S) image URLs are also supported.
- Uploaded files are served from `/uploads/products/`. Back up this directory along with the database if product images must be retained.
- Order item responses include the product's current `imageUrl` for packing/fulfilment views.

If PowerShell says the Maven wrapper needs `JAVA_HOME`, install/configure JDK 21 first. If the health endpoint reports the database down, check that MySQL is running and that `DB_USERNAME` and `DB_PASSWORD` match your local account.

The Angular dev server origins `http://localhost:4200` and `http://127.0.0.1:4200` are enabled for API CORS.
