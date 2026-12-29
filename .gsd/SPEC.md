# SPEC.md — Project Specification

> **Status**: `FINALIZED`
>
> ⚠️ **Planning Lock**: No code may be written until this spec is marked `FINALIZED`.

## Vision
**PG Verify** is a platform designed to simplify the process of finding and verifying Paying Guest (PG) accommodations. It aims to provide users with trustworthy information, comparison tools, and roommate finder features to ensure a safe and comfortable living experience.

## Goals
1. **Trustworthy Listings** — Provide a platform where PGs can be listed and verified.
2. **Simplified Comparison** — Allow users to compare different PGs based on features, price, and location.
3. **Roommate Matchmaking** — Help users find compatible roommates through personalized profiles and search.
4. **Complaint Management** — Provide a transparent system for users to raise and track issues.
5. **Mobile-First Experience** — Ensure the platform is fully responsive and optimized for mobile users.

## Non-Goals (Out of Scope)
- Direct payment processing (for now).
- Professional property management services beyond verification/listings.
- Long-term lease/rental contracts (focused on PGs).

## Constraints
- **Technical**: Built with React 19, Vite, and Firebase.
- **Styling**: Uses Tailwind CSS 4 and Framer Motion for animations.
- **Mapping**: Dependent on Leaflet for geographical displays.

## Success Criteria
- [ ] Users can successfully list their PGs.
- [ ] Users can search and filter for verified PGs.
- [ ] Users can find and connect with potential roommates.
- [ ] A functional complaint system is in place.
- [ ] **100% Mobile Readiness**: No horizontal scrolling or overlapping elements on mobile devices (320px - 480px).

## Technical Requirements

| Requirement | Priority | Notes |
|-------------|----------|-------|
| Firebase Integration | Must-have | For auth, firestore, and hosting. |
| Responsive UI | Must-have | Desktop and mobile compatibility. |
| Map View | Should-have | Using Leaflet for property location. |
| PDF/Image Export | Nice-to-have | For verification reports or PG details. |

---

*Last updated: 2026-04-13*
