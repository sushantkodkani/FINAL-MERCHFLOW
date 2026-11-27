# Merchflow Retail Operations

Full-stack retail administration workspace with an Angular frontend, Spring Boot REST API, and MySQL database.

## Project layout

- `ecommerce-frontend/` - Angular application
- `ecommerce-backend/ecommerce-backend/` - Spring Boot API (port `9999`)
- `database/` - MySQL schema, sample data, and ER diagram

## Requirements

- Node.js and npm
- Java 17 or newer and Maven (or use the included Maven Wrapper)
- MySQL

## Database configuration

Create the `ecommerce_db` database and load `database/schema.sql`. Re-run `database/schema.sql` on an existing database to apply schema updates, including allowing deleted products to be detached from finalized order history. Optionally load `database/sample-data.sql` for demo records.

Configure the backend with environment variables:

- `DB_URL` (defaults to the local `ecommerce_db` JDBC URL)
- `DB_USERNAME` (defaults to `root`)
- `DB_PASSWORD` (defaults to empty)
- `TAX_RATE` (defaults to `0.08`)

## Run locally

Start the backend from `ecommerce-backend/ecommerce-backend/`:

```powershell
.\mvnw.cmd spring-boot:run
```

Start the frontend from `ecommerce-frontend/`:

```powershell
npm install
npm start
```

The Angular application runs at `http://localhost:4200`. The REST API runs at `http://localhost:9999`; Swagger UI is available at `/swagger-ui/index.html`.