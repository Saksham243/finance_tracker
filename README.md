# Personal Finance & Expense Analytics (React + Vite + Tailwind)

Simple personal finance tracker built with **React**, **Vite**, and **Tailwind**.

## Run locally

```bash
npm install
npm run dev
```

## Routes

- `/dashboard` — overview + charts + currency API widget
- `/transactions` — list with search/filter/sort + edit/delete
- `/transactions/new` — add transaction
- `/transactions/:id/edit` — edit transaction
- `/budget` — set monthly budget + usage
- `/analytics` — detailed charts + recurring list

## Data

Data is stored in `localStorage` (no backend).
