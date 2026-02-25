### UI/UX Implementation Plan

### 1. Layout Architecture

**Split-Screen Dashboard:**
- **Left Panel (320px, sticky):** Upload zone + applicant input form (PDF upload, CIBIL score, loan type, loan amount, existing EMI)
- **Right Panel (fluid):** Report dashboard with all 7 sections, metrics grid, and compliance footer

### 2. Design System

- **Colors:** Blue primary (`hsl(221, 83%, 53%)`), semantic risk colors (emerald/green, amber/orange, red), neutral slate grays
- **Typography:** Inter font family, tight tracking for headers, tabular nums for financial figures
- **Spacing:** 8px grid system via Tailwind
- **Borders:** Subtle rounded borders (0.5rem radius) with soft shadows
- **Components:** Custom-built using Tailwind + CVA utilities (shadcn-style)

### 3. User Flow States

1. **Idle/Welcome:** 4-step how-it-works cards, centered hero layout
2. **Processing:** Animated 3-step progress indicator (Reading PDF → AI Extraction → Risk Analysis)
3. **Complete:** Full 7-section report rendered with print support
4. **Error:** Inline error messages with red alert styling

### 4. Report Sections (7-Part)

1. **Applicant Overview** — 5 metric cards in a responsive grid
2. **Transaction Risk Summary** — Sortable table with RED/ORANGE/GREEN badges
3. **Red Flags Identified** — Alert-style cards with warning icons
4. **Positive Signals** — Success-style cards with check icons
5. **Behavioral Analysis** — AI-generated narrative in a styled card
6. **Recommendation** — Color-coded decision card (Approve/Conditional/Reject)
7. **Suggested Credit Limit** — Gradient card with calculated amount and reasoning

### 5. Responsiveness

- Mobile: Single-column stacked layout
- Tablet: Side panel collapses above report
- Desktop: Full split-screen with sticky sidebar

### 6. Accessibility & Compliance

- Color-coding always paired with text labels
- Print-friendly layout via `window.print()`
- No PII stored — zero-footprint architecture
- Non-discrimination compliance footer in report
