---
name: Design Collector — Product Introduction
description: A compact dark product story with burgundy framing, warm-red selection and cool-cyan feedback.
colors:
  ground: "#08090b"
  ink: "#eff0f2"
  secondary: "#a2a5ae"
  quiet: "#898e98"
  line: "#25272d"
  action: "#eceef1"
  action-ink: "#15171b"
  accent: "#eb768e"
  accent-ink: "#f3b1be"
  cold: "#9bd0df"
  stage-start: "#1e141b"
  stage-end: "#101216"
  stage-line: "#3c2832"
  tab-ground: "#100e12"
  tab-selected: "#26161f"
  tab-selected-line: "#73414f"
  tab-selected-ink: "#ffeaf0"
  filter-selected: "#39202b"
  filter-selected-line: "#73404e"
  nav-action: "#f2e9ed"
  nav-action-ink: "#1a1117"
  closing-action: "#f3dee8"
  closing-action-ink: "#24141f"
typography:
  display:
    fontFamily: '-apple-system, BlinkMacSystemFont, Inter, "PingFang SC", "Microsoft YaHei", sans-serif'
    fontSize: "44px"
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: "0"
  headline:
    fontSize: "32px"
    fontWeight: 500
    lineHeight: 1.25
    letterSpacing: "-.015em"
  supporting:
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.7
  action:
    fontSize: "12px"
    fontWeight: 550
    lineHeight: 1.5
  code:
    fontFamily: 'ui-monospace, SFMono-Regular, Consolas, monospace'
    fontSize: "12px"
    lineHeight: 1.8
rounded:
  control: "4px"
  storage-tab: "5px"
  story-tab: "6px"
  filter-group: "7px"
  study-film: "8px"
  demo: "10px"
  storage: "11px"
  stage-closing: "12px"
spacing:
  tab-gap: "8px"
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
  button-header:
    backgroundColor: "{colors.nav-action}"
    textColor: "{colors.nav-action-ink}"
    rounded: "{rounded.control}"
    padding: "7px 15px"
    typography: "{typography.action}"
  story-tab-selected:
    backgroundColor: "{colors.tab-selected}"
    textColor: "{colors.tab-selected-ink}"
    rounded: "{rounded.story-tab}"
    padding: "8px 15px"
  study-filter-selected:
    backgroundColor: "{colors.filter-selected}"
    textColor: "{colors.tab-selected-ink}"
    rounded: "{rounded.control}"
    padding: "7px 14px"
---

# Design System: Design Collector Product Introduction

## Overview

**Creative North Star: "The collected work takes the stage"**

Scope: only `showcase/`. The approved Raycast-style full-bleed refracted-light Hero now supplies the dark/red/cool-cyan mood of the complete product introduction. Real application screens, categorized studies, an operable example and recorded operation carry the story. The main application keeps its separate root DESIGN.md contract.

History: the initial 2026-12-15 direction used black/silver page chrome and neutral controls; three local Hero alternatives were later superseded by the selected red/cyan light field. On 2026-12-16 the owner explicitly approved preserving that Hero and extending its mood throughout the page. That authorization supersedes the former neutral-only controls and flat, small-corner-only framing descriptions. Earlier preview alternatives remain historical and excluded from dist.

**Key Characteristics:**

- Near-black ground, burgundy product frames, warm-red selection and cool-cyan feedback; studies retain their own colors.
- Compact English headings paired with short Chinese supporting lines.
- Native scrolling, accessible compact controls and direct access to the working application.

## Colors

Ground, ink, secondary and quiet retain the near-black base hierarchy. Warm accent `#eb768e` marks product progress and icons; `#f3b1be` marks selected story icons. The cool-cyan palette anchor is `#9bd0df`; actual feedback and local focus treatments use the nearby literal colors in CSS, including copied text `#b0e3e9`, storage hints `#9dced7`, FAQ focus `#a9dbe6` and Signal Rail focus `#a5dfef`. These are not interchangeable aliases.

Product framing combines `linear-gradient(135deg,#1e141b,#101216 66%)` with a `#3c2832` border. Story tabs select burgundy `#26161f` with `#73414f` borders and pale `#ffeaf0` text. Study filters select `#39202b` with `#73404e` borders. The demo and file illustration use existing burgundy-to-cool-dark gradients; links, dividers and metadata continue the warm tint.

The Hero retains its pale primary action (`#eceef1` / `#15171b`). The header action uses `#f2e9ed` / `#1a1117` with `#f2dde3` border; the closing action uses `#f3dee8` / `#24141f`. White hover remains where declared; later header/closing background overrides remain authoritative. Selection (`#c6d0df` / `#101216`), scrollbar (`#484b54` / ground) and the shared focus outline (`#b9c7dc`) retain their existing values.

Token-bearing frontmatter records observed values, not replacement CSS. `showcase.css` followed by `sections.css`, plus the injected `railCSS`, determine the actual cascade; warm/cyan declarations do not recolor every control automatically.

## Typography

The Apple system stack is intentional and explicitly matches the owner's brief; self-hosted Inter is a fallback. Chinese uses the platform Chinese families. Do not replace this choice solely because a generic detector prefers another face.

Display remains 44px/1.2 at weight 500, reducing to 30px at 600px. Overview/collection headings are 32px/1.25 with `-.015em` tracking, reducing to 26px at 600px. Workflow/storage/film/FAQ headings are 32px, then 28px at 850px and 27px at 600px. Closing is 30px desktop and 27px mobile. The old blanket 24px section / 25px closing mobile description is superseded by these section-specific values.

Main supporting lines are 14px desktop / 13px mobile, generally 1.7 line height; film support is 13px/1.8, storage panel copy 12px/1.9 and FAQ answers 12px/1.95. Functional labels, metadata and links remain at least 11px in the current implementation. Noninteractive Hero smallprint is 10px on mobile. Body tracking is zero; section-heading tracking is the explicit exception. The compact code sample uses the frontmatter monospace role, reducing to 11px on mobile.

**The Compact Brand Rule.** Product recognition comes from Design Collector and the work, rather than oversized typography or long explanatory paragraphs.

## Layout

Navigation is 60px desktop and 56px at 600px. Its container maxes at 1280px; ordinary section content maxes at 1160px including 32px side gutters. Mobile section gutters are 22px at 600px, reducing to 18px at 350px. These are inclusive CSS max-width breakpoints.

The unframed Hero remains `calc(100svh - 60px)` desktop / `calc(100svh - 56px)` mobile, with existing minimum heights 560px / 520px. It fills the first viewport at the reviewed sizes; short viewports retain those minimums. The next section follows native scroll, with no pinned multi-screen track.

The product stage has a 40px metadata bar, 12px inner side/bottom padding and a 16:9 image window. Its current cap is `min(600px,max(280px,calc(100svh - 390px)))`, replacing the old 650/260/440 formula. Because `sections.css` loads last, this cap also applies at 601–850px; it becomes `none` at 600px. Mobile stage padding becomes 6px with a 32px metadata bar. Controls sit below the stage, followed by three compact proof columns.

Featured studies use three equal columns and 24px gaps, narrowing to 16px at 850px, then one column at 600px. Workflow, storage, film and FAQ use paired text/media layouts: `.8fr 1.2fr` / `1.05fr .95fr` / `.65fr 1.35fr` / `.65fr 1.35fr`, with 80/96/64/64px desktop gaps. At 1050px the gaps shrink; film stacks at 850px, workflow/storage/FAQ stack at 600px. Featured images change from 3:2 to aspect ratio 1.7 on mobile. Footer has brand plus three resource columns on desktop; at 850px brand spans the row, leaving three resource columns, retained on mobile. Footer bottom metadata stacks at 600px.

Section padding is specific to content (for example product 100px/68px, workflow 100px/96px desktop); it is not one universal spacing scale. Closing reuses the Hero poster inside a bounded frame. At 850px and below it uses `calc(100% - 44px)` width.

## Elevation & Depth

Sections retain the continuous dark ground, while actual product/demo/file/film frames use tonal gradients, fine burgundy borders and diffuse shadows. Current shadows are product stage `0 24px 70px #0006`, demo `0 18px 55px #0005`, file `0 18px 40px #0005`, film `0 20px 60px #0006`, and mobile menu `0 14px 35px #0008`. The former no-card-shadows statement no longer describes this extension.

The unchanged Hero uses procedural red ridges, cool refracted edges and stable grain with a naturally dark reading area. The sticky near-black header retains 14px backdrop blur. Closing uses the local Hero poster at .28 opacity beneath a dark overlay, without another live scene.

## Shapes

The observed range is now 3–12px: small actions/study marquees 4px; product image window 5px (3px mobile); story tabs 6px; grouped filters/file preview 7px; featured images/film/mobile menu 8px; demo desk 10px; storage visual 11px; product stage and closing 12px (8px mobile). Storage tabs use 5px. Borders are generally 1px; playback discs and featured open-link badges are circular. The selected flowing FOLIO silhouette remains unchanged. These are component-specific shapes, replacing the former universal small-corner description.

## Components

### Navigation and actions

Compact warm-tinted links, pale actions and Lucide icons continue the Hero palette. Shared links/buttons/video use a 2px pale-blue focus outline with 5px offset; FAQ and Signal Rail have their own cyan outlines. Section navigation uses `aria-current="location"`, warm text and a thin red underline. This is distinct from tab selection.

At 850px and below a menu button reveals the burgundy navigation panel using `aria-controls="product-nav"` and `aria-expanded`. Selecting a link, clicking outside, pressing Escape or crossing back to desktop closes it; Escape returns focus to the trigger. The GitHub icon hides at 600px. The global motion button exposes `aria-pressed` and disables under system reduced motion.

### Product story

Three actual application images cycle at 3.5 seconds while visible. Each state enters with a 500ms fade and 650ms, 18px upward settle; the warm progress line shows time to the next feature. The compact icon/English/Chinese controls are `role="tab"` buttons inside a tablist, using `aria-selected`, roving `tabindex` and `aria-controls="product-panel"`; the panel's `aria-labelledby` follows the selected tab. Tabs accept click, arrows, Home and End. Manual selection restarts timing; keyboard focus holds the state. Dedicated feature and global pause actions remain available. State/caption and tab relationships update together without repetitive automatic live-region announcements.

Fine-pointer input tilts actual media by a few degrees, with a gentle return and small action-button traction. Coarse pointers, explicit pause and reduced motion disable and reset it. Native-scroll progress opens the product crop, moves the film **content and metadata together**, and scales the closing mark. Pointer and scroll effects own different transform properties or layers; cancellation remains property-specific.

### Categorized studies

Motion, Typography and Interfaces select three real screenshots each (nine total), with live material links rather than nine simultaneous canvases. Filters use tablist/tab/tabpanel roles, `aria-selected`, roving `tabindex`, arrows/Home/End and an updated panel label; a polite status reports the selected group. Featured hover/focus gently enlarges and brightens the image and reveals its circular open badge; that badge is always visible on mobile. Reduced motion removes the transform transition. Sources and origins remain attached to actual study captures.

### Working example and copy

Signal Rail is a real three-button interaction, not a video or code-only mockup. Its buttons use `aria-pressed`, click and left/right arrows; the selected rail expands from flex 1 to 2.2 with burgundy `#9d304b`, pale `#fff4f5` text and `#ce627b` border. At 420px the ratio becomes 1.6 and minimum height 145px instead of 172px. Reduced motion removes transitions while keeping selection functional.

The copy control copies the complete `railSource` HTML/CSS/JS, not just the visible snippet. It disables while copying, uses cyan `.is-copied` feedback and a `role="status"` message, then resets after 2400ms. Clipboard failure attempts the existing text-area fallback; failure exposes retry guidance. Copy does not save into project JSON; paste into the application's Add material → HTML flow.

### Storage, FAQ and resources

The `collection.json` illustration is paired with Local project / Online demo tabs. They use `aria-selected`, roving focus, arrows/Home/End and a single relabeled tabpanel. Local mode describes project JSON and manual backup/migration; online mode describes drafts in the current browser and export/import. Cool hint text reinforces the current explanation without claiming cloud sync.

Five native `details` / `summary` FAQ entries share `name="collector-faq"`; open summaries turn warm-pink and rotate the plus icon. Keyboard activation and visible cyan focus remain native. Answers preserve actual boundaries: single-component CSS-version JSX/TSX with supported dependencies/Usage, no arbitrary npm, Tailwind compilation or multi-file IDE; links alone await runnable code; online drafts have no account cloud sync; local use needs HTTP/Node.js 22+ and first-run network, not a purchased server. Reuse follows each source license and attribution. Saving never commits or pushes Git.

The split film pairs short copy/download with the 42-second recording and persistence caption. The complete footer groups Explore, Resources and Project links, credits, cover download and return-to-top; it supplies actual destinations rather than placeholder marketing proof.

### Study marquee

Study widths start at286px normally,330px at1800px,250px at850px,216px at600px. On exceptionally wide layouts the desktop width grows to preserve at least one complete card between equal identities at the seam. Each row contains ten different studies; the two rows use disjoint sets. One offscreen loop copy creates continuous motion at34px/second. Visible copies remain clickable while hidden from the accessibility tree and duplicate Tab stops. Pointer hover continues motion as requested by the owner; explicit global pause remains available for reading or keyboard navigation. Reduced motion provides static horizontal overflow.

### Hero and film

The live light field fills the Hero edge to edge beneath the centered title, short bilingual text and action; preserve 44px desktop / 30px mobile type. Slow light motion, slight pointer displacement and native-scroll progress share the existing local shader. Capped resolution and offscreen/background pause remain. A rendered JPG survives WebGL failure.

The muted inline film plays when at least a quarter of the player is visible and pauses offscreen/background. It loops, keeps native controls and captions, and respects native manual pause. Autoplay rejection exposes manual play; media failure exposes MP4 download recovery. Initial/live reduced motion suppresses automatic playback but permits deliberate manual film playback. Global pause still applies. No simulated loading percentage or scroll interception.

## Do's and Don'ts

### Do

- Do use real application captures and clearly distinguish local project storage from browser drafts.
- Do retain the selected FOLIO asset and Design Collector name.
- Do extend the approved Hero mood with the actual warm selection, burgundy framing and cool feedback values in CSS.
- Do retain tab selection, menu expansion, copy status and visible keyboard focus semantics.
- Do keep development context in docs; ship only runtime assets.

### Don't

- Don't use the library application's violet shell as the intro-page palette.
- Don't add oversized Chinese slogans, invented metrics or testimonials.
- Don't describe browser drafts as account cloud sync, links as automatically runnable source, or copying as saving a material.
- Don't promote this route's composition into rules for the functional application.

Scoped documentation merged 2026-12-16 from `showcase/{index.html,showcase.css,sections.css,showcase.mjs,product-sections.mjs,rail-demo.mjs}`, PRODUCT.md, the current surface extension and docs/SHOWCASE_V6.md. Existing renders reviewed: `.impeccable/review/{desktop.png,mobile.png,user-1148.png,narrow-320.png}`. CSS overrides are authoritative when an older description or capture differs. This records implemented patterns without adding design rules; the system stack and 10px noninteractive smallprint remain scoped exceptions, not functional-text precedents. Implementation/test QA and the separate finish review are separate evidence; this documentation pass does not claim a new runtime or release verification.
