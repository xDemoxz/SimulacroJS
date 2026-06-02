# ProjectFlow — Internal Project Manager

A Single Page Application (SPA) for managing internal company projects, built with Vanilla JavaScript + Vite and a simulated REST API via json-server.

---

## Description

ProjectFlow allows a software company to manage its internal projects with role-based access control. Managers have full CRUD capabilities, while Collaborators can view their assigned projects and update statuses.

---

## Technologies

- **Vite** — build tool and dev server
- **Vanilla JavaScript (ES Modules)** — no frameworks
- **json-server 0.17** — mock REST API
- **CSS Custom Properties** — theming (dark/light mode)
- **Google Fonts** — Syne + DM Sans
- **localStorage** — session persistence

---

## Installation

```bash
# Clone or unzip the project
cd project-manager

# Install dependencies
npm install
```

---

## Running the Project

You need two terminals:

**Terminal 1 — JSON Server (API)**
```bash
npm run server
# Runs on http://localhost:3000
```

**Terminal 2 — Vite Dev Server**
```bash
npm run dev
# Runs on http://localhost:5173
```

Or run both with one command:
```bash
npm run start
```

---

## Running JSON Server

```bash
npm run server
```

The API will be available at `http://localhost:3000` with the following endpoints:

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /users | List all users |
| GET | /projects | List all projects |
| POST | /projects | Create a project |
| PATCH | /projects/:id | Update a project |
| DELETE | /projects/:id | Delete a project |

---

## Test Users

| Role | Email | Password |
|------|-------|----------|
| Manager | manager@test.com | 123456 |
| Collaborator | user@test.com | 123456 |
| Collaborator | maria@test.com | 123456 |

---

## Project Structure

```
project-manager/
├── db.json                  # json-server database
├── index.html               # Entry HTML
├── package.json
├── vite.config.js
└── src/
    ├── main.js              # App entry point
    ├── styles/
    │   └── main.css         # All styles (CSS variables, components)
    ├── services/
    │   ├── api.js           # All fetch/REST calls
    │   └── auth.js          # Session management (localStorage)
    ├── utils/
    │   ├── router.js        # SPA client-side router
    │   ├── toast.js         # Toast notification system
    │   ├── theme.js         # Dark/light mode toggle
    │   └── helpers.js       # Formatting utilities
    └── modules/
        ├── layout.js        # Shared topbar + sidebar layout
        ├── login.js         # Login page
        ├── dashboard.js     # Dashboard with stats
        ├── projects.js      # Projects list + CRUD
        └── projectDetail.js # Project detail view
```

---

## Role Permissions

| Feature | Manager | Collaborator |
|---------|---------|--------------|
| View all projects | ✅ | ❌ |
| View assigned projects | ✅ | ✅ |
| Create projects | ✅ | ❌ |
| Edit projects | ✅ | ❌ |
| Delete projects | ✅ | ❌ |
| Update own project status | ✅ | ✅ |
| View project details | ✅ | ✅ (own only) |
| Access admin views | ✅ | ❌ |

---

## Technical Decisions

- **Vanilla JS + ES Modules**: Meets the requirement without frameworks. Each module has a single responsibility.
- **Hash-free SPA Router**: Uses `history.pushState` for clean URLs. Route guards redirect unauthenticated users to `/login` and prevent collaborators from accessing manager views.
- **localStorage for sessions**: Persists across browser restarts. Session stores the full user object (id, name, email, role). Cleared on logout.
- **json-server 0.17**: Used instead of v1 for broader Node.js compatibility and simpler setup.
- **CSS Custom Properties**: Single-file theming with dark/light mode toggle. No preprocessor needed.
- **Modular services**: `api.js` centralizes all HTTP calls; `auth.js` centralizes session logic. Modules import only what they need.
- **Optimistic UI updates**: After successful API calls, local arrays are updated immediately without re-fetching, keeping the UI snappy.
