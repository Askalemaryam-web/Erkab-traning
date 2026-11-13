# WastLink Ethiopia

WastLink is a PHP and MySQL application for connecting waste customers, collectors, and recycling companies in Ethiopia.

## Run locally with XAMPP

1. Copy the project folder into XAMPP's `htdocs` directory.
2. Start Apache and MySQL in the XAMPP Control Panel.
3. Open `http://localhost/phpmyadmin`, choose **Import**, and import `database/database.sql`.
4. Open the project at `http://localhost/WastLink%20Ethiopia/` (use your actual folder name if it is different).
5. Register a customer, collector, or company account, then use **Sign in** to return to the account.

The local database defaults are `127.0.0.1:3306`, database `wastlink_ethiopia`, user `root`, and an empty password, matching a common fresh XAMPP installation. For any shared or production server, configure `WASTLINK_DB_HOST`, `WASTLINK_DB_PORT`, `WASTLINK_DB_NAME`, `WASTLINK_DB_USER`, and `WASTLINK_DB_PASSWORD` in the PHP/Apache environment, and use a dedicated MySQL account with a strong password.

## Administrator account

Administrator registration is intentionally disabled. First create an account normally, then promote only a trusted account in phpMyAdmin's SQL tab:

```sql
UPDATE users SET role = 'admin' WHERE email = 'trusted-admin@example.com';
```

Replace the example address with the registered administrator's email. Never make this update available through a public form.

## Current backend scope

The current working backend includes PDO database configuration, the database schema, customer/collector/company registration, password-hashed sign-in, session-based authentication, CSRF-protected forms, sign-out, and a protected role-aware dashboard landing page. The schema also defines the initial tables for collection requests, recyclable materials, marketplace listings, and financial transactions.

The request, marketplace, finance, and administration workflows are not implemented yet; they are the next development stages. The database is configured for MySQL 8+ and PHP 8+ with the PDO MySQL extension enabled.
