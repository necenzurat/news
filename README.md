# News

A distraction-free news reader that aggregates stories from [Kagi News](https://kite.kagi.com). Built with Laravel 13 and Vue 3 as a single-page application.

## Features

- **Multi-category news feed** -- browse stories across different categories
- **Keyboard navigation** -- navigate stories with keyboard shortcuts (press `?` for help)
- **Read state tracking** -- mark stories and entire categories as read
- **Content filtering** -- filter by title keywords, min/max article count
- **Dark mode** -- toggle between light and dark themes
- **Customizable UI** -- adjustable font size, story count, category visibility/ordering
- **Cache warming** -- background command to pre-fetch all categories
- **Authentication** -- registration, login, email verification, and two-factor authentication

## Tech Stack

| Layer     | Technology                              |
|-----------|-----------------------------------------|
| Backend   | PHP 8.4, Laravel 13, Fortify            |
| Frontend  | Vue 3, Inertia.js v3, TypeScript        |
| Styling   | Tailwind CSS v4                         |
| Database  | SQLite (default) or MySQL               |
| Testing   | Pest 4                                  |
| Build     | Vite 8                                  |

## Requirements

- PHP 8.3+
- Composer
- Node.js & npm
- SQLite (default) or MySQL

## Installation

### Quick Setup

```bash
git clone <repo-url> news
cd news
composer run setup
```

This single command installs PHP and JS dependencies, generates an app key, runs migrations, and builds the frontend.

### Manual Setup

1. **Clone and install dependencies**

   ```bash
   git clone <repo-url> news
   cd news
   composer install
   npm install
   ```

2. **Configure environment**

   ```bash
   cp .env.example .env
   php artisan key:generate
   ```

   The default `.env.example` uses SQLite, which requires no extra configuration. For MySQL, uncomment and update the `DB_*` variables in `.env`:

   ```dotenv
   DB_CONNECTION=mysql
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_DATABASE=news
   DB_USERNAME=root
   DB_PASSWORD=
   ```

3. **Create the database**

   For SQLite (default):

   ```bash
   touch database/database.sqlite
   ```

   For MySQL, create the database in your MySQL server first.

4. **Run migrations**

   ```bash
   php artisan migrate
   ```

5. **Build frontend assets**

   ```bash
   npm run build
   ```

## Development

Start all development services (web server, queue worker, log viewer, and Vite) with a single command:

```bash
composer run dev
```

The app will be available at **http://localhost:8000**.

### Warm the News Cache

Pre-fetch all news categories so the first page load is instant:

```bash
php artisan news:warm-cache
```

### Running Tests

```bash
# Full test suite (lint + tests)
composer run test

# Run specific tests
php artisan test --compact --filter=testName
```

### Code Style

```bash
# Fix formatting
vendor/bin/pint

# Check without fixing
vendor/bin/pint --test
```

### Frontend Linting

```bash
npm run lint          # Fix ESLint issues
npm run format        # Fix Prettier issues
npm run types:check   # TypeScript type checking
```

## License

MIT
