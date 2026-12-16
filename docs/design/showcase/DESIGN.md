---
name: Design Collector — Product Introduction
description: Compact Manrope typography, refracted red/cyan light and real product proof.
colors:
  ground: "#08090b"
  ink: "#eff0f2"
  headline-secondary: "#baa9b2"
  accent: "#eb768e"
  accent-ink: "#f3b1be"
  action: "#eceef1"
  action-ink: "#15171b"
  tab-ground: "#110e13"
  tab-selected: "#301b25"
  tab-selected-line: "#70414e"
  tab-selected-ink: "#ffeaf0"
typography:
  display:
    fontFamily: 'Manrope, Inter, "PingFang SC", sans-serif'
    fontSize: "44px"
    fontWeight: 550
    lineHeight: 1.2
    letterSpacing: "-.035em"
  headline:
    fontFamily: 'Manrope, Inter, "PingFang SC", sans-serif'
    fontSize: "36px"
    fontWeight: 550
    lineHeight: 1.17
    letterSpacing: "-.035em"
  body:
    fontFamily: 'Inter, "PingFang SC", "Microsoft YaHei", sans-serif'
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.65
    letterSpacing: "0"
rounded:
  control: "4px"
  tab-group: "7px"
  stage-closing: "10px"
components:
  button-hero:
    backgroundColor: "{colors.action}"
    textColor: "{colors.action-ink}"
    rounded: "{rounded.control}"
    padding: "7px 17px"
  story-tab-selected:
    backgroundColor: "{colors.tab-selected}"
    textColor: "{colors.tab-selected-ink}"
    rounded: "{rounded.control}"
    padding: "8px 16px"
---

# Design System: Design Collector Product Introduction

## Overview

**Creative North Star: "The collected work takes the stage"**

Scope: only `showcase/`. The approved refracted red/cyan Hero leads a concise product introduction; actual application captures, twenty study previews and the existing workflow film supply the proof. The separate library application, FOLIO geometry, entrance and 80-material collection retain their own contract.

**Key Characteristics:**

- Near-black ground, burgundy media frames and warm selected states; studies retain their own colors.
- Manrope headings, Inter body and short Chinese support with deliberate two-tone line hierarchy.
- Native scrolling, accessible motion controls and three prominent product actions.

## Colors

Warm red drives the timed story underline; pale warm red marks selected icons. The selected-tab fill, border and text are the frontmatter values. The second heading line uses headline-secondary with normal, nonitalic emphasis.

The product frame uses `linear-gradient(135deg,#1e141b,#101216 66%)` and a `#3c2832` border. Header actions use `#f2e9ed` / `#1a1117`; closing uses `#f3dee8` / `#24141f`. Shared focus is `#b9c7dc`; FAQ focus is cyan `#a9dbe6`. The unused cold palette variable is not a design token here.

## Typography

Self-hosted Latin Manrope (200–800) serves h1, h2 and the wordmark; Inter (100–900) serves body and controls. Chinese falls back to the declared platform families. `scripts/build_assets.mjs` packages both WOFF2 files and `vendor/{MANROPE,INTER}-OFL.txt`. Headings and wordmark enable `ss01`; headings balance wrapping.

Hero remains 44px desktop / 30px at 600px, using display weight and tracking. Overview and film use headline; at 1050px they become 32px, then 29px/1.18 at 600px. Collection uses 32px/1.2 and FAQ 32px/1.17 desktop; both use 27px/1.2 mobile; closing uses 34px/1.2, then 29px. Two-line overview/film headings use an upright second line at weight 450. Wordmark is 650 with `-.025em` tracking.

Visible section support and FAQ text are 14px desktop / 13px mobile; controls and resource links are generally 12px, with 11px mobile tabs/header action and study metadata. Hero English support is 17/15px; Chinese support is 14/13px. The changing story caption is screen-reader-only, not another visible small-text row.

## Layout

Current order: Hero → Overview → twenty-study marquee → workflow film → FAQ → closing action → footer. Product actions appear only in header, Hero and closing; study links lead to individual materials. Footer contains the signature plus GitHub, Guide and Credits.

Header is sticky, 60px desktop / 56px at 600px; its container is 1280px. Section width is 1160px including 32px gutters; gutters become 22px at 600px and 18px at 350px. Hero height is `calc(100svh - 60px)` / `calc(100svh - 56px)`, with 560/520px minimums. No Hero bottom row or pinned multi-screen track remains.

Overview aligns its English heading left and short Chinese support right on desktop, stacking at 600px. Its frame has 12px padding, 34px heading gap and a 16:9 image window capped by `min(600px,max(280px,calc(100svh - 350px)))`; mobile uses 6px padding, 25px gap and no height cap. Centered tabs and a separate circular pause follow.

Film and FAQ use `.75fr 1.25fr` columns with 66px gaps, reduced to 38px at 1050px. Film stacks at 850px; its heading/support share a row until stacking at 600px. FAQ changes to `1fr 1.5fr` at 850px, then one column at 600px. Footer stacks at 600px; closing width becomes `calc(100% - 44px)` at 850px.

## Elevation & Depth

Keep the continuous dark ground. Product frame uses `0 24px 70px #0006`, film `0 20px 60px #0006`, mobile menu `0 14px 35px #0008`. Header blur is 14px. Closing reuses the local Hero poster at .28 opacity under a dark overlay; it is not another live scene. Preserve the Hero shader, grain, dark reading area and JPG fallback.

## Shapes

Actions, tabs, study images and desktop product window use the control radius. The tab group and desktop film use 7px; stage/closing use 10px. Mobile stage/closing use 7px, film 5px, product window 3px; mobile menu uses 8px. Pause controls and play discs are circular. Borders are generally 1px; retain the existing FOLIO silhouette.

## Components

- **Actions/navigation:** Hero action is 13px desktop / 12px mobile; header and closing retain their own warm overrides. Shared focus is a 2px outline with 5px offset. Active section navigation uses `aria-current="location"`, distinct from tab selection. At 850px the icon menu uses `aria-controls` / `aria-expanded`; link selection, outside click, Escape or desktop resize closes it, and Escape restores trigger focus.
- **Product story:** Discover / Preview / Collect are icon-plus-English `role="tab"` buttons inside a tablist, with `aria-selected`, roving `tabindex`, a shared `aria-controls="product-panel"` and matching panel `aria-labelledby`. Click, arrows, Home and End select; keyboard focus holds automatic cycling. Visible states advance every 3.5s with .5s opacity and .65s/18px settle. Selection restarts progress. The separate icon-only pause uses an accessible label and `aria-pressed`, swapping Pause/Play SVGs; no visible pause text or Chinese tab subtitles.
- **Marquee:** two opposing rows each contain ten distinct real study captures linked to material details. Base widths are 286px, 330px at 1800px, 250px at 850px, 216px at 600px; wide layouts grow cards using the existing viewport formula. Motion is linear at 34px/s and continues on hover. Loop copies remain clickable but have `aria-hidden="true"`, empty image alt text and no duplicate Tab stops. Reduced motion gives static horizontal overflow.
- **Workflow film:** the existing approximately 42-second recording is the collection/preview/save demonstration. Muted, looping, inline native video includes controls, Chinese captions, manual play fallback and MP4 recovery on media error. It autoplays at 25% visibility, pauses offscreen/background, and preserves deliberate native pause. Reduced motion suppresses autoplay but allows manual playback; global pause still applies.
- **FAQ:** five native `details` / `summary` entries share `name="collector-faq"`; open text warms and the plus rotates 45°. Keep actual import, browser-draft/local JSON, startup and licensing limits in these expandable answers.
- **Motion:** global icon-only pause uses `aria-pressed` and an updated accessible label; global/story pause disable under system reduced motion. Initial/live preference changes, hidden tabs and offscreen states stop relevant animation. Fine-pointer media tilt/action traction and native-scroll crop/film/closing motion retain separate transform ownership; coarse pointers and reduced motion disable pointer effects. No scroll interception.

## Do's and Don'ts

- Do use the existing real screens, twenty-study marquee and workflow film as product proof.
- Do preserve Manrope/Inter, short Chinese support, FOLIO and the three prominent product actions.
- Do retain selected-tab semantics, icon-only pause labels and visible keyboard focus.
- Don't restore the categorized nine-study grid, Signal Rail/copy demo, JSON illustration, Hero bottom row or repeated small product CTAs; these are superseded.
- Don't add explanatory small-text rows, fabricated product claims or account cloud-sync promises.
- Don't apply this route's composition or palette to the main library application.

Updated 2026-12-16 from `showcase/{index.html,showcase.css,sections.css,showcase.mjs,product-sections.mjs}`, `scripts/build_assets.mjs` and the latest PRODUCT.md correction. Existing v7 captures inspected: `.showcase-qa/showcase-v7/sections/full-{1440,1301,1935,390,320}.jpg`. Later CSS overrides govern; unused legacy selectors are not current components. This is a scoped documentation/source comparison, not a new runtime QA or release claim.
