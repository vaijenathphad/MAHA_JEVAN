# MAHA-JEEVAN
## Maharashtra Livestock & Farmer Relief Management Platform
> **Interactive Frontend-Only Prototype (Synthetic Data Only)**  
> *"One Integrated Platform. Every Relief Operation. Accountable Delivery."*

---

## 1. Overview
MAHA-JEEVAN is a runnable, presentation-ready Vue.js 3 + TypeScript frontend prototype demonstrating an integrated drought, livestock, fodder, JalDoot water tanker, field inspection, grievance, and financial claim management platform for Maharashtra.

- **Pure Frontend Architecture**: Vue 3 (`<script setup lang="ts">`), TypeScript (strict), Vite, Pinia, Vue Router, Tailwind CSS, Lucide Icons, Apache ECharts, and Vitest.
- **No Backend / No Database**: Initial synthetic data is loaded from `src/data/*.json` and persisted locally in browser `localStorage`.
- **Browser-Specific Persistence**: `localStorage` is local to your browser profile; this prototype does not provide multi-user synchronization or server-side persistence.

## 2. Launching the Application
```bash
npm install
npm run dev
```
Additional scripts in `package.json`:
- `npm run typecheck` — Run `vue-tsc --noEmit` strict TypeScript verification
- `npm test` — Run Vitest unit tests
- `npm run build` — Run TypeScript check and build production bundle (`dist/`)
- `npm run preview` — Preview the production build locally

## 3. Demo Role Switcher (22 Personas)
Use the **Demo Role** dropdown in the top header to switch instantly between all 22 seeded roles without authentication:
- Farmer, Vet/LDO, Talathi, Gram Sevak, Camp Operator, Camp Supervisor
- Water Tanker Supplier, Tanker Driver, Fodder Supplier, Taluka Vet
- Flying Squad / Inspector, Tahsildar, DAHO, District Collector
- Divisional Commissioner, State Animal Husbandry Commissioner
- Finance Verifier, Sanction Officer, Payment Operator
- System / Policy Administrator, Auditor (Read-Only), Public Viewer

Toggle **Show all demo modules** in the left sidebar at any time to explore every screen regardless of role.

## 4. Guided Demo Walkthrough & Data Controls
Click **Demo Tools** in the top-right header to:
1. **Start Demo Walkthrough**: Launches an 8-step non-blocking presentation banner covering Command Centre → District Shortage → Low-Stock Camp → Farmer Dispute → JalDoot Tanker → Blind Inspection → Claim & Mock Payment → Audit Trail.
2. **Export JSON / Import JSON**: Download the current `localStorage` dataset or import a validated JSON snapshot.
3. **Reset Demo**: Restores the original synthetic seed dataset with a confirmation dialog.

## 5. Simulated Integrations Notice
All external integrations in this prototype are **simulated for demonstration only**:
- Masked farmer IDs (`DEMO-ID-XXXX-...`) and fictional 12-digit animal tags (no real Aadhaar or national database).
- Simulated JalDoot GPS progress and ETA estimates.
- Simulated QR attendance scanning.
- **MOCK PAYMENT / DEMO ONLY** for claim disbursements (no real funds or PFMS connectivity).
