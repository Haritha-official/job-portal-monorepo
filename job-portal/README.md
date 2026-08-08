# JobPortal — Frontend

React (Vite) frontend for the Job Portal, wired to your Express API at
`http://localhost:8080`.

## Setup

```bash
cd job-portal
npm install
npm run dev
```

The dev server runs at `http://localhost:5173`. Make sure your Express API
is running on `http://localhost:8080` with CORS enabled — the app already
expects that base URL (set once in `src/api/index.js`).

## Project structure

```
src/
├── App.jsx              # router setup
├── main.jsx              # React entry point
├── index.css              # global styles (navy/blue theme)
├── api/
│   └── index.js          # every fetch() call lives here
├── components/
│   ├── Navbar.jsx
│   ├── JobCard.jsx
│   └── StatusBadge.jsx
└── pages/
    ├── JobsPage.jsx        # "/" — listings, search, filters
    ├── JobDetailPage.jsx    # "/jobs/:id"
    ├── CompaniesPage.jsx     # "/companies"
    ├── PostJobPage.jsx        # "/post-job"
    └── ApplicationsPage.jsx    # "/applications"
```

## Notes on implementation choices

- **Search/filter** on the Jobs page is entirely client-side, filtering the
  full `/jobs` result set already in memory (per the brief).
- **Apply flow** hardcodes `user_id: 1`. The detail page checks
  `GET /applications/user/1` to decide whether to show "Already Applied".
- **Post a Job** fetches `/companies` to populate a company dropdown (so you
  pick a company by name rather than typing a raw `company_id`), then submits
  the numeric id.
- **Applications table** updates status optimistically, then calls
  `PUT /applications/:id`; on failure it reverts and shows the error.
- Every page handles three states explicitly: loading, error, and empty
  (`"No jobs found"` etc.) per the spec.

## Next steps if you want to extend this

- Swap the hardcoded `user_id` for real auth once you have it.
- Add pagination if `/jobs` or `/applications` grow large.
- Add a delete button for jobs/companies (the API already supports
  `DELETE /jobs/:id` and `DELETE /companies/:id` — `deleteJob` and
  `deleteCompany` are already exported from `src/api/index.js`, just not
  wired into any page yet).
