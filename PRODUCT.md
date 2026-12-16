# Design Collector

## Platform

web

## Purpose

A personal VibeCoding material collection: save a useful interaction once, preview it here, and find it again without searching external catalogs. Also a publicly browsable portfolio demo, not a community or marketplace.

## Confirmed Scope

- On 2026-12-11 the owner rejected the three generated concepts and selected the supplied React Bits catalog/detail screenshots as the visual target.
- Implement material addition, persistence and visualization before UI redesign and content expansion.
- Collection navigation is ownership-based: All, Favorites, Mine. Both saved links and executable materials belong to Mine; format is metadata, not a separate collection. A link without code is pending preview, not an automatically captured effect.
- On 2026-12-14, replace the four default link-only entries with editable independent interaction studies in project JSON. Keep upstream source links and explicit non-original attribution. Known URLs may load these local presets; arbitrary URLs cannot produce runnable source on their own.
- Project JSON (`data/collection.json`) is the portable source of custom materials and favorites. The loopback-only local editor writes it directly; static hosting keeps clearly marked browser drafts until export/import and project publication. Saving does not commit or push Git.
- Support the React Bits manual-copy workflow: install notes, Usage, component JSX/TSX and CSS. Prepackage explicitly supported dependencies; never execute copied installation commands or promise arbitrary npm resolution.
- Public deployment remains a separate step. No paid service, server purchase, account system or automated scraping is requested.
- Preserve the existing 12 materials and particle applications, with provenance. New content must not violate source redistribution restrictions.
- On 2026-12-14 the owner approved the finishing iteration and requested more distinctive effects. Add 12 original runnable studies, a custom archive/card mark and a nonblocking brand entrance while preserving the approved dark compact shell. The owner chose local review before deciding on public publication; do not push or deploy this iteration.
- On 2026-12-14 the owner selected logo exploration 01 / FOLIO and authorized its implementation, a moving-logo entrance, and expansion from 40 to 80 runnable materials. Preserve the selected flowing four-fragment silhouette, not the rejected C/card directions. Add 40 distinct original studies without replacing the six project-JSON materials; retain local-review-only publication scope.
- On 2026-12-14 the owner selected entrance option B: four fragments rotate around one common center with small phase delays, decelerate into the approved silhouette, hold, then dissolve into the library. Replace the assembly-and-docking motion only; preserve all 80 materials, project JSON, logo geometry and shell design. No public deployment is authorized.
- On 2026-12-14 the owner prioritized completion, real import compatibility and local launch over further visual polish. Provide a macOS double-click HTTP launcher, verify representative upstream code against an isolated collection copy, and organize historical tools/designs/reports without deleting user materials or moving public runtime URLs. Keep root README task-focused; current guides live in docs/, prior evidence in docs/archive/, and the original optional Agent Skill in archive/agent-skill/.
- On 2026-12-14 the owner authorized GitHub synchronization; source was pushed to codex/showcase-web. On 2026-12-15 the owner requested production of the proposed portfolio assets and an online showcase, superseding earlier local-only limits for this work. Real screenshots, original-effect footage, an isolated local-editor walkthrough and a standalone case at showcase/ were delivered; the application remains the root experience. The GitHub API account lacks admin access, but the existing repository-owner Chrome session allowed Pages setup using gh-pages at /. Anonymous public access, video playback and a real material preview were verified. The optional Sites review version remains owner-only under workspace policy. Record actual publication status in docs/PUBLISHING.md.

## Visual Commitments

2026-12-16 screenshot-led correction supersedes the preceding showcase extension: remove the categorized featured grid, repeated small app links, entire Hero bottom notes and explanatory clutter. The abstract Signal Rail and JSON storage illustrations were intentional but confusing; remove them and let the real workflow film explain collection/preview/save. Keep honest storage/import limits in expandable FAQ. Use self-hosted Manrope display with Inter body, deliberate line breaks and compact hierarchy; preserve Hero shader,44/30px scale and dark/red/cyan mood. Only three prominent app CTAs remain (header,Hero,close). Main library,80materials,FOLIO and JSON remain protected. See docs/SHOWCASE_V7.md.

2026-12-16: the owner approved the Hero and requested a complete Raycast-referenced product introduction with its dark/red/cyan tone throughout. Preserve the Hero, extend actual product storytelling with categorized studies, a working copyable example, honest local/browser storage guidance, FAQ, mobile navigation and a full resource footer. This is scoped to showcase/, not a redesign of the main application. The existing public-showcase authorization continues.

2026-12-15 follow-up: the owner explicitly selected Raycast's current Hero visual direction in place of the three proposed alternatives. Use a full-viewport local red/cyan refracted-light shader with grain and centered Design Collector text, retaining44/30px type. This supersedes the pending Hero selection; preserve the authorized3.5-second cycle, pointer/scroll refinements, FOLIO and all application data. See docs/SHOWCASE_LIGHTFIELD.md.

The 2026-12-15 product-introduction work applies only to showcase/: call the product Design Collector, use compact Apple-like dark neutral typography, brief bilingual copy and an actual reflective study. Follow-up feedback supersedes the initial sticky story/next-section hint/hover-pause design: fill the complete first viewport, automatically cycle the three product states with manual controls, keep the marquee moving under pointer hover with20 distinct source studies, and play the muted inline film in view with manual fallback. All deliverables stay in this repository, including the visible 展示素材 directory. Preserve the separate library application, FOLIO/B entrance and collection data. See docs/SHOWCASE_V2.md and docs/SHOWCASE_MOTION.md for reference research and final motion decisions.

Dark neutral surfaces, restrained accent, smaller type, compact React Bits-like category navigation, preview-first grid and large interactive detail. No white theme, oversized Chinese headings, marketing hero, fake testimonials, paywalls or sponsor clones. The 2026-12-11 reference screenshots supersede the rejected generated concepts.

## Evidence And Constraints

Existing static HTML/JS project. Local editing starts at localhost:8098 and selects a free port through 8110; the launcher prints and opens the actual URL. The previous 8097 server is static-only. Double-click the root .command or run npm start; file:// is not supported. Keep static deployment possible. User code runs in sandboxed opaque-origin frames, not the host document. React Bits source license at review time restricts redistribution of components themselves; the four presets are independent studies, not an open mirror of that source.

## Open Questions

Cloud sync, remote repository writes, automatic URL capture, arbitrary dependencies, multiple local files and Tailwind compilation are not current capabilities. Public deployment remains separately authorized; do not redistribute third-party component source without checking permission.
