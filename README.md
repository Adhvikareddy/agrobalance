# AgroBalance

AgroBalance is a bilingual (**English & Telugu**) agricultural coordination, crop-planning, and farm-to-community traceability platform built with Next.js, TypeScript, PostgreSQL, and Prisma.

It connects smallholder village clusters, field coordinators, agriculture interns/reviewers, government partners, and consumers in apartment societies—providing crop supply-vs-demand visibility, QR lot traceability, government scheme eligibility matching, and reviewer-verified agricultural awareness without handling payments or contracts in Phase 1.

---

## Key Features

- **7-Role Access Control & Authentication:** Role-specific workflows for `ADMIN`, `COORDINATOR`, `FARMER`, `CONSUMER`, `INTERN`, `REVIEWER`, and `GOVERNMENT_PARTNER` using phone + password login, `bcryptjs` hashing, and JWT HTTP-only cookies (`src/lib/auth.ts`).
- **Cluster Supply-vs-Demand Indicator (`/api/supply-indicator`):** Aggregates expected yield across planned crops in a village cluster and compares it against linked societies' weekly consumer needs (`ENOUGH_SUPPLY`, `BALANCED`, `HIGH_DEMAND`, `NO_DEMAND`).
- **Intern & Reviewer Crop Suggestions:** Supports intern-proposed crop alternatives with reviewer approval gates and recorded field feedback (`CropSuggestion`, `SuggestionFeedback`).
- **QR Harvest Lot Traceability & Consent Privacy (`/api/deliveries`, `/api/deliveries/verify-tag`):** Generates unique `AGRI-YYYYMMDD-XXXX` lot tags and QR codes (`qrcode`), tracks deliveries and household receipts (`ConsumerReceipt`), and enforces per-farmer privacy consent flags (`consentName`, `consentLocation`, `consentPhoto`).
- **Government Scheme Eligibility Engine (`src/lib/schemes.ts`):** Evaluates farmer landholding, soil type, and water availability against 14 seeded central and state agricultural schemes (e.g., PM-KISAN, Rythu Bandhu / Rythu Bharosa, PMFBY, PMKSY, KCC) and creates bilingual `SCHEME_ALERT` notifications.
- **Reviewer-Gated Crop Awareness & "Did You Know" Farming Facts:** Supports bilingual crop cards and farming facts with editorial statuses (`DRAFT`, `PENDING`, `APPROVED`, `REJECTED`), source links, and a `teluguReviewed` verification gate (`src/app/api/crop-awareness/route.ts`).
- **Bilingual UI & Low-Literacy Accessibility:** Full English (`/en`) and Telugu (`/te`) routes via `next-intl`, plus browser text-to-speech playback (`te-IN` / `en-IN`) via the Web Speech API (`src/components/ui/AudioButton.tsx`).
- **Cluster Weather Integration (`/api/weather`):** Fetches current temperature, humidity, wind speed, and precipitation per cluster using the Open-Meteo API.

---

## Tech Stack

- **Framework:** Next.js 16 (App Router, Turbopack), React 18, TypeScript
- **Styling:** Tailwind CSS
- **Database & ORM:** PostgreSQL + Prisma ORM v5 (`25` relational models in `prisma/schema.prisma`)
- **Localization & Audio:** `next-intl` (English & Telugu), Web Speech API (`speechSynthesis`)
- **Auth & Utilities:** `jsonwebtoken`, `bcryptjs`, `qrcode`

---

## Project Structure

```text
├── messages/                 # English (en.json) & Telugu (te.json) translations
├── prisma/
│   ├── schema.prisma         # 25-model relational schema
│   └── seed.ts               # Pilot cluster, societies, crops, 14 schemes, draft awareness facts
└── src/
    ├── app/
    │   ├── [locale]/         # Localized UI routes (/en, /te)
    │   └── api/              # 21 REST API route handlers
    ├── components/           # Shared layout and UI components (AudioButton, DataTable, etc.)
    ├── i18n/                 # next-intl routing & locale configuration
    └── lib/                  # Auth, Prisma client, scheme matcher, seed datasets
```

---

## Getting Started

### 1. Prerequisites
- Node.js 20+
- PostgreSQL running locally

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment Variables
Copy `.env.example` to `.env` and update `DATABASE_URL` and `JWT_SECRET`:
```bash
cp .env.example .env
```

### 4. Push Schema & Seed Pilot Data
```bash
npx prisma db push
npm run seed
```

### 5. Run the Development Server
```bash
npm run dev
```

Open [http://localhost:3000/en/auth/login](http://localhost:3000/en/auth/login) (English) or [http://localhost:3000/te/auth/login](http://localhost:3000/te/auth/login) (Telugu).

---

## Seeded Pilot Credentials

Running `npm run seed` populates pilot records with these demo credentials:

| Role | Phone | Password |
|---|---|---|
| Admin | `9999999999` | `admin123` |
| Coordinator | `9000000010` | `coord123` |
| Farmer 1 (2.5 acres, Borewell) | `9848011111` | `farmer123` |
| Farmer 2 (4.0 acres, Rainfed) | `9848022222` | `farmer123` |
| Farmer 3 (7.5 acres, Canal) | `9848033333` | `farmer123` |
