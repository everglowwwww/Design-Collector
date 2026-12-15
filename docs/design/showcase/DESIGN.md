---
name: Design Collector — Product Introduction
description: A compact black and silver product story, led by actual interaction studies.
colors:
  ground: "#08090b"
  ink: "#eff0f2"
  secondary: "#a2a5ae"
  quiet: "#898e98"
  line: "#25272d"
  action: "#eceef1"
  action-ink: "#15171b"
typography:
  display:
    fontFamily: '-apple-system, BlinkMacSystemFont, Inter, "PingFang SC", "Microsoft YaHei", sans-serif'
    fontSize: "44px"
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: "0"
  headline:
    fontSize: "28px"
    fontWeight: 500
    lineHeight: 1.35
  supporting:
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.65
  action:
    fontSize: "12px"
    fontWeight: 550
    lineHeight: 1.5
rounded:
  control: "4px"
spacing:
  group: "12px"
  item: "16px"
  section-gutter: "32px"
components:
  button-primary:
    backgroundColor: "{colors.action}"
    textColor: "{colors.action-ink}"
    rounded: "{rounded.control}"
    padding: "7px 15px"
    typography: "{typography.action}"
---

# Design System: Design Collector Product Introduction

## Overview

**Creative North Star: "The collected work takes the stage"**

Scope: only `showcase/`. This is the owner's requested dark Apple-like product introduction, with the subsequently selected Raycast-style full-bleed refracted-light Hero. The main application keeps its separate root DESIGN.md contract. The actual rendered artifact carries the page: one procedural light field, real application screens and recorded operation.

**Key Characteristics:**

- Black and silver page surfaces; individual studies retain their own colors.
- Compact English headings paired with short Chinese supporting lines.
- Native scrolling and direct access to the working application.

## Colors

Primary actions use the pale action surface with dark text. Ground, ink, secondary and quiet neutrals establish hierarchy; the line token separates the film boundary. Study imagery supplies expressive color.

**The Work Supplies Color Rule.** Keep colored effects inside the actual specimens; page controls remain neutral.

## Typography

The Apple system stack is intentional and explicitly matches the owner's brief; self-hosted Inter is a fallback. Chinese uses the platform Chinese families. Do not replace this choice solely because a generic detector prefers another face.

Display uses the frontmatter role, reducing to30px at600px. Section headings reduce to24px; the closing heading is25px on mobile. Supporting Chinese lines are14px desktop and13px mobile. Functional metadata and links stay at least11px. Noninteractive hero smallprint is10px on mobile. Tracking remains zero.

**The Compact Brand Rule.** Product recognition comes from Design Collector and the work, rather than oversized typography or long explanatory paragraphs.

## Layout

Navigation is60px desktop and56px mobile. Its container maxes at1280px; ordinary section content maxes at1160px including32px side gutters. Mobile gutters are22px, reducing to18px below350px.

The unframed hero fills the viewport beneath the navigation: `calc(100svh - 60px)` desktop and `calc(100svh - 56px)` mobile. No following section is visible at entry. The next section follows normal native scroll; there is no pinned multi-screen track. Its demonstration cycles automatically on desktop and mobile, with manual state tabs. Desktop image height is capped at `min(650px,max(260px,calc(100svh - 440px)))` so the feature controls remain near the image. Mobile returns to natural aspect ratio. These are route values, not global application spacing tokens.

## Elevation & Depth

Page sections are flat; no card shadows. The selected Hero uses procedural red ridges, cool refracted edges and grain, with a naturally darkened reading area. The sticky header uses a translucent near-black backdrop with14px blur to preserve legibility over scrolling content. White controls and fine dividers establish hierarchy.

## Shapes

Controls, product images and study stills use small4px corners; the film uses5px. The circular playback disc and selected flowing FOLIO silhouette are distinct assets rather than a generic rounded-card system.

## Components

### Navigation and actions

Compact neutral links, white primary action and Lucide icons. Primary hover becomes white; focus is a2px pale-blue outline with5px offset. Header links collapse below851px, and the GitHub icon hides on mobile. The motion button exposes pressed state and disables itself under system reduced motion.

### Product story

Three actual application images cycle at3.5seconds while visible. Each state enters with a500ms fade and650ms,18px upward settle; the progress line shows time to the next feature. Tabs accept click, arrows, Home and End. Manual selection restarts timing; keyboard focus holds the current state. Dedicated feature and global pause actions remain available. State/caption and accessible tab relationships update together without repetitive automatic live-region announcements.

Fine-pointer input tilts the actual media by a few degrees, with a gentle return and small action-button traction. Coarse pointers, explicit pause and reduced motion disable and reset it. Native-scroll progress opens the product crop, settles the film window and scales the closing mark. Pointer and scroll effects own different transform properties or layers; cancel only the properties being reset. The earlier three Hero alternatives are historical studies under previews, excluded from dist; the owner selected the Raycast-like refracted light direction afterward.

### Study marquee

Study widths start at286px normally,330px at1800px,250px at850px,216px at600px. On exceptionally wide layouts the desktop width grows to preserve at least one complete card between equal identities at the seam. Each row contains ten different studies; the two rows use disjoint sets. One offscreen loop copy creates continuous motion at34px/second. Visible copies remain clickable while hidden from the accessibility tree and duplicate Tab stops. Pointer hover continues motion as requested by the owner; explicit global pause remains available for reading or keyboard navigation. Reduced motion provides static horizontal overflow.

### Hero and film

The live light field fills the Hero from edge to edge, beneath the centered product title, short bilingual text and action. Preserve44px desktop／30px mobile type. Slow light motion, slight pointer displacement and native-scroll progress share the same local shader; grain is spatially stable. Capped rendering resolution and offscreen/background pause remain. A naturally dark central zone and bright supporting text preserve contrast over the moving ridges. An actual rendered JPG survives WebGL failure. The muted, inline film plays when at least a quarter of the player is visible and pauses offscreen or in the background. It loops, keeps native controls and respects a native manual pause. Browser autoplay rejection exposes manual play; media failure exposes download recovery. Reduced motion suppresses automatic playback but permits deliberate manual playback. No simulated loading percentage or scroll interception.

## Do's and Don'ts

### Do

- Do use real application captures and clearly distinguish local project storage from browser drafts.
- Do retain the selected FOLIO asset and Design Collector name.
- Do keep focus, selection and scrollbar colors in the page palette.
- Do keep development context in docs; ship only runtime assets.

### Don't

- Don't use the library application's violet shell as the intro-page palette.
- Don't add oversized Chinese slogans, invented metrics, testimonials or floating section cards.
- Don't promote this route's composition into rules for the functional application.

Documentation completed inline by the main agent after a separate documenter did not finish within the bounded handoff. Source of truth: showcase.css, showcase.mjs, hero-scene.mjs and index.html. No unresolved design defects are canonized; the deliberate system stack and10px noninteractive smallprint are scoped exceptions, not functional-text precedents.
