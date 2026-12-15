# Ledgerly: Expense Tracker

A personal expense tracker built with **Next.js 14 (App Router)**, **TypeScript** and **Tailwind CSS**. Data is saved to `localStorage`, so nothing leaves your browser.

## Features
- **Add, edit and delete expenses** with date, amount, category and description. Deleting can be undone.
- **Form validation:** amount required, greater than 0, at most 2 decimals, at most $1M; date required, not in the future, 2000 or later; category required; description 2–100 characters.
- **Dashboard:** total spending, this month compared with last month, daily average, top category, a monthly bar chart (hover for details, or switch to a table), a category breakdown (this month / 6 months / all time) and recent expenses.
- **Expense list:** search, multi-select category filter, date presets (this month, last month, last 30 days, this year) or a custom range, sorting, a running total and "show more" paging.
- **CSV export** of the list as currently filtered (opens correctly in Excel and is protected against formula injection).
- **Sample data loader** so you can try the app straight away. **Clear all** can also be undone.
- Responsive layout (sidebar on desktop, bottom nav on mobile), loading skeletons, toasts, and an error screen if saved data is corrupted.

## Run it
```bash
npm install
npm run dev        # http://localhost:3000
```
Production build: `npm run build && npm start`.

## Project layout
```
src/
  app/            layout, providers, Dashboard (/) and Expenses (/expenses) pages
  components/     dashboard/, expenses/, layout/, ui/
  context/        ExpenseContext (state + persistence), ToastContext, ExpenseModalContext
  hooks/          useExpenseFilters
  lib/            analytics, csv, dates, format, storage, validation, sampleData, categories
  types/          Expense types
```
Amounts are stored as integer cents and dates as local `YYYY-MM-DD` strings, which avoids rounding and timezone errors.

## Deploy to GitHub Pages
The app builds to static files (`output: "export"`), so it runs on GitHub Pages with no server.
1. Push to the `main` branch of a GitHub repository.
2. In the repository, open **Settings → Pages** and set **Source** to **GitHub Actions**.
3. The `Deploy to GitHub Pages` workflow builds and publishes the site to `https://<username>.github.io/<repo>/`.
