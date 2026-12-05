# TicketApiVue — AI Support Ticket Dashboard (Vue 3 + Vite + Docker)

A decoupled **Vue 3 Composition API** frontend SPA for the [**TicketApi**](https://github.com/LKiraAhmed/TicketApi) Laravel 12 SOLID backend, featuring Sanctum Bearer authentication, route guards, AI-assisted ticket creation, live filtering, resolution ratings, and Docker deployment.

---

## Architecture

```text
src/
├── services/
│   ├── api.js            # Centralized Axios instance with Bearer & 401 interceptors
│   ├── authService.js    # Register, Login, Profile & Logout API layer
│   └── ticketService.js  # Ticket CRUD & AI response API layer
├── composables/
│   ├── useAuth.js        # Reactive authentication state & error extraction
│   └── useTickets.js     # Reactive ticket list, filters & mutations
├── router/
│   └── index.js          # Vue Router 4 with requiresAuth / guestOnly navigation guards
└── views/
    ├── AuthView.vue      # Sign-in & agent registration UI
    └── TicketApiPage.vue # Support ticket creation, AI resolution display & ratings
```

---

## Getting Started

### Local Development
```bash
git clone https://github.com/LKiraAhmed/TicketApiVue.git
cd TicketApiVue
cp .env.example .env
npm install
npm run dev
```

### Docker
```bash
docker compose up --build
```

### Production Build
```bash
npm run build
```
