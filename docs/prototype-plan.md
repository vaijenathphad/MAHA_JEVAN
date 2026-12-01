# MAHA-JEEVAN Prototype Implementation Plan

## 1. Overview
**MAHA-JEEVAN** (*Maharashtra Livestock & Farmer Relief Management Platform*) is an interactive, frontend-only Vue.js 3 + TypeScript enterprise government command-center prototype.
- **Core Mission**: *"One Integrated Platform. Every Relief Operation. Accountable Delivery."*
- **Architecture**: Strictly frontend-only (Vue 3 `<script setup lang="ts">`, TypeScript strict, Vite, Pinia, Vue Router, Tailwind CSS, Lucide Icons, Apache ECharts, local JSON seed files, and `localStorage` persistence). No backend, database, or real external integrations.
- **Disclaimer**: All data, 12-digit animal tags, masked identity references, GPS telemetry, notifications, and mock payments are synthetic and for demonstration purposes only.

## 2. Application Architecture & Pages
| Route | Module | Primary Roles |
|---|---|---|
| `/` | Entry Experience (Command Centre / Farmer Portal launch) | All |
| `/overview` | Role-Specific Overview Dashboard | All |
| `/command-centre` | Executive State Command Centre (Module A) | State Commissioner, Div. Commissioner, Collector, Admin |
| `/geography` | Maharashtra Geographical Monitoring (Module B) | State, Divisional, District, Taluka Officials |
| `/district-monitoring` | District Collector & Divisional Monitoring (Modules M & N) | Collector, Div. Commissioner, DAHO, Tahsildar |
| `/farmer-portal` | Mobile-First Farmer Portal (Module C) | Farmer |
| `/applications` | Farmer Eligibility & Application Review (Module D) | Talathi, Gram Sevak, Tahsildar, DAHO |
| `/farmers` | Farmers & Households Directory | Talathi, Gram Sevak, Camp Staff, Officials |
| `/livestock` | Livestock Registry & Veterinary Services (Module E) | Vet/LDO, Taluka Vet, Camp Operator/Supervisor |
| `/camps` | Relief Camp Management & Lifecycle (Module F) | Camp Operator/Supervisor, Tahsildar, DAHO, Collector |
| `/attendance` | Attendance & Animal Welfare (Module G) | Camp Operator, Camp Supervisor, Vet/LDO |
| `/fodder` | Fodder Inventory & Distribution (Module H) | Fodder Supplier, Camp Operator/Supervisor, DAHO |
| `/water` | Water & JalDoot Tanker Management (Module I) | Water Supplier, Tanker Driver, Camp Supervisor, Collector |
| `/grievances` | Grievance Management & SLA Tracking (Module J) | Farmer, Camp Supervisor, Tahsildar, Collector |
| `/inspections` | Field Inspection & Flying Squad (Module K) | Flying Squad/Inspector, DAHO, Collector, State |
| `/claims` | Claims & Finance (Module L) | Camp Operator, Finance Verifier, Sanction Officer, Payment Operator |
| `/reports` | Reports & Analytics (Cross-Module Charts & Export) | Officials, Auditor, Finance |
| `/notifications` | Notification Center | All Authenticated Demo Roles |
| `/audit` | Audit Trail & Evidence Lineage (Module P1) | Auditor, State Commissioner, Admin |
| `/admin` | Administration & Policy Configuration (Module O) | System/Policy Administrator |
| `/public-directory` | Public Camp Directory (Module P2) | Public Viewer & All |

## 3. Navigation & Layout
- **Desktop**: Collapsible left sidebar (role-filtered with full demo toggle), top header (MAHA-JEEVAN identity, Role Switcher, Geographical Scope, Notifications bell, Language Selector EN/MR/HI, Theme Switcher Light/Dark, Demo Profile & Reset/Export/Import menu), breadcrumbs, page header with contextual actions, and slide-over detail drawers.
- **Mobile (360px+)**: Responsive navigation drawer, touch-friendly targets, mobile-first Farmer Portal cards.

## 4. Synthetic Demo Scenario & Seed Data (`src/data/`)
Two fictionalized Maharashtra districts (**Marathwada Demo District: Dharashiv-Demo** & **Vidarbha Demo District: Amravati-Demo**) with multiple talukas, villages, and 5 relief camps:
- **Low-stock camp**: *Tuljapur Gau-Seva Relief Camp* (fodder < 3 days remaining)
- **Delayed tanker**: *JalDoot Tanker MH-25-DEMO-402* (delayed en route to Tuljapur)
- **Disputed fodder delivery**: Farmer *Rameshwar Patil* reported partial delivery / poor quality
- **Inspection discrepancy**: Flying Squad independent physical count (142) vs system count (158)
- **Overdue grievance**: Water & fodder quality complaint past SLA
- **Claims**: One `OPERATIONAL_VERIFIED` pending sanction, one `PAID` (MOCK PAYMENT), one `PAYMENT_FAILED`

## 5. Guided Demo Walkthrough
8-step interactive floating walkthrough banner that guides presenters through:
1. State Command Centre
2. District Shortage Alert
3. Low-Stock Relief Camp
4. Farmer Fodder Dispute
5. JalDoot Tanker Tracking Simulation
6. Independent Inspection Discrepancy
7. Claim Verification & Mock Payment
8. State Summary & Audit Trail

## 6. Implementation Sequence
1. Project scaffold (Vite, Vue 3, TS, Tailwind, Pinia, Vue Router, Lucide, ECharts, Vitest)
2. Design system tokens, i18n (`en`, `mr`, `hi`), TypeScript types, and 19 JSON seed datasets
3. Persistence layer (`localStorage` + JSON export/import/reset) & 12 Pinia stores
4. Application shell, Role Switcher (22 personas), Entry screen, Walkthrough
5. All 16 functional modules & interactive workflows
6. Unit tests, typecheck, production build, and `README.md` / `docs/demo-script.md`
