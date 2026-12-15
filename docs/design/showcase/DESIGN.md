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

Scope: only `showcase/`. This is the owner's requested dark Apple-like product introduction. The main application keeps its separate root DESIGN.md contract. The actual rendered artifact, rather than a promotional claim, carries the page: one reflective specimen, real application screens and recorded operation.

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

The unframed hero is bounded by viewport height and reveals the next section. The product sequence uses a native sticky surface only above850px width and699px height. Mobile uses manual state tabs. The desktop sequence height is`calc(100svh + 920px)`; its image max-height is`calc(100svh - 334px)` so tabs and captions fit. These are route behavior values, not global application spacing tokens.

## Elevation & Depth

Page sections are flat; no card shadows. Volume comes from real Three.js geometry and procedural reflections. The sticky header uses a translucent near-black backdrop with14px blur to preserve legibility over scrolling content. White controls and fine dividers establish hierarchy.

## Shapes

Controls, product images and study stills use small4px corners; the film uses5px. The circular playback disc and selected flowing FOLIO silhouette are distinct assets rather than a generic rounded-card system.

## Components

### Navigation and actions

Compact neutral links, white primary action and Lucide icons. Primary hover becomes white; focus is a2px pale-blue outline with5px offset. Header links collapse below851px, and the GitHub icon hides on mobile. The motion button exposes pressed state and disables itself under system reduced motion.

### Product story

Three actual application images crossfade over400ms. Desktop native scroll selects Discover, Preview and Collect; tabs also accept click, arrows, Home and End. The active tab receives the ink color and a fine underline. Image/caption state and accessible tab relationships update together.

### Study marquee

Study widths are286px normally,330px at1800px,250px at850px,216px at600px. A complete loop unit first fills the viewport, then repeats. Opposing tracks take46seconds per loop with linear easing. Visible copies remain clickable while hidden from the accessibility tree and duplicate Tab stops. Hover or focus pauses both tracks; resize reconstructs the loop width. Reduced motion provides static horizontal overflow.

### Hero and film

The live reflective scene follows pointer orientation with restrained rotation, capped rendering resolution and offscreen/background pause. An actual rendered JPG survives WebGL failure. The film starts on explicit click, then uses native controls; an error exposes a download recovery. Initial/live system reduced-motion preferences are honored. No simulated loading percentage or scroll interception.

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
