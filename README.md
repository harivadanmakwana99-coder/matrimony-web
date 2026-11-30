# matrimony-web

Member web app for the Gujarati matrimonial platform. React 19 · TypeScript · Vite · Tailwind CSS v4 · React Router · TanStack Query · i18next (**Gujarati default**, English).

## Quick start

```bash
nvm use            # Node 22
npm install
cp .env.example .env   # set the Firebase *web* config for phone OTP
npm run dev            # http://localhost:5173 (proxies /api → http://localhost:4000)
npm test
```

Run `matrimony-api` alongside it. In dev, Vite proxies `/api`, so the app and API are same-origin and the `SameSite=Strict` refresh cookie works. In production, serve the API on the same site (e.g. `example.com/api` or `api.example.com`).

## Structure

```
src/
├── components/ui/        # Button, TextField, Select, Textarea, CheckboxGroup, TagInput, Switch, Dialog/ConfirmDialog,
│                         # Tabs, Pagination, Skeleton, EmptyState, ErrorState, Badge, ProgressBar, DetailList, Alert, Card…
├── components/layout/    # Public/Auth/App layouts (nav, mobile menu, notification bell, footer links)
├── features/
│   ├── auth/             # AuthProvider (session), guards, login/register/forgot/reset/verify-email pages
│   ├── verification/     # email status + Firebase phone OTP cards
│   ├── profile/          # /complete-profile (verification → 5-step wizard), /profile (own profile, read-only)
│   ├── discovery/        # /search, /profiles/:userId, ProfileCard, access CTA, report dialog
│   ├── requests/         # /requests (received/sent, accept/decline/revoke/cancel)
│   ├── biodata/          # /biodata/:ownerId (approved view, signed PDF URLs fetched on click)
│   ├── notifications/    # bell + /notifications
│   ├── settings/         # /settings (privacy, language, password, sessions, deactivate/delete)
│   ├── content/          # /pages/:slug (plain-text CMS pages)
│   └── dashboard/
├── i18n/                 # locales/{gu,en}.json + runtime overrides from GET /i18n/:locale
├── lib/                  # apiClient (api, apiPage, withQuery, FormData), queryKeys, format, pagination, enums, errors
├── shared/               # COPIED from matrimony-api/src/shared — do not edit here
└── router.tsx
```

## Conventions

- **No secrets in the browser.** The Firebase *web* config is public by design and is used only for phone OTP. Firestore and Storage are never accessed from the client.
- **Access token in memory only.** It is restored on reload from the httpOnly refresh cookie.
- **Route guards are UX only.** The API authorizes every request.
- **All user-facing text goes through i18n.** API errors arrive as stable `code`s and are translated via `errors.<CODE>`. Zod messages are i18n keys (`validation.*`).
- **Store codes, translate on display** (enums → `t('enums.X.Y')`, see `lib/enums.ts`).
- **Signed URLs are fetched on click and never stored** (biodata PDFs). No private data in URLs or localStorage.
