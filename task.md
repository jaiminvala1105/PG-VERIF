## Design Context

### Users
Students and young professionals in India searching for broker-free, verified Paying Guest (PG) accommodations and compatible flatmates, alongside PG owners managing listings, leads, and tenant complaints, and admins verifying properties. They use the platform to compare real room rents (`₹/mo`), inspect open tenant complaints and SLA status, and match with roommates by budget and lifestyle.

### Brand Personality
Calm, trustworthy, transparent. Editorial restraint that treats rent, verification, and complaint data like an honest public ledger—direct, human, and free of sales hype.

### Aesthetic Direction
- **Theme**: Light mode only on warm-tinted paper (`--color-paper`, `--color-paper-raised`, `--color-paper-sunken`) with dark umber ink (`--color-ink`), desaturated terracotta primary accent (`--color-seal`), moss green for verified/resolved states (`--color-moss`), warm ochre for warnings (`--color-ochre`), and crimson for errors (`--color-crimson`).
- **Typography**: `Fraunces` (500/600/700) for display headings and `Plus Jakarta Sans` (400/500/600/700) for UI/body, with `tabular-nums` for rents, counts, and compatibility scores.
- **Anti-references**: Avoid cluttered broker portals (NoBroker/MagicBricks), generic dark-mode neon SaaS templates, purple-blue gradients, glassmorphism, and nested card-in-card grids.
- **Accessibility**: WCAG AA contrast, visible `--color-seal` focus rings, 44×44px minimum touch targets, skip-to-content link, and full `prefers-reduced-motion` support.

### Design Principles
1. **Transparency over salesmanship**: Surface room rents, open complaint counts, and verification status directly without marketing fluff.
2. **Quiet editorial hierarchy**: Let whitespace, hairline rules (`--color-rule`), and restrained weight (`500`/`600`) guide the eye instead of heavy shadows or saturated blocks.
3. **Resilient by default**: Every view handles loading, offline, empty, error-retry, and long-text edge cases gracefully.
4. **Systemic consistency**: Reuse shared UI primitives (`Button`, `Input`, `Select`, `Badge`, `EmptyState`, `ErrorState`, `StatCard`, `PageHeader`) and OKLCH tokens rather than one-off styles.
