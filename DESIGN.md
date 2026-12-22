# Design direction: Fajrizky GitHub profile

## Design Read

Reading this as: a personal engineering profile for open-source collaborators and
hiring peers, in an editorial print-catalogue style with a technical archive
voice. Dial: **ENERGY 2 / RHYTHM 2 / MOTION 1**.

## Identity

The profile reads like a small printed folio: warm paper, dense ink, one
vermilion accent, and large Instrument Serif display type. The recurring motif
is the topographic contour line, taken directly from the OpenStreetMap work in
`blok-m-3d`; it appears in the hero as abstract terrain and in the project
plates as an isometric city map. The accent is drawn from the vermilion "Enter"
gate on the Blok M site rebuild and behaves like a printer's second ink: used
only for a terminal period and one focal element per artwork.

## Dials and their reasons

| Dial | Value | Reason |
|---|---|---|
| ENERGY | 2 | Bold serif display and large artwork give personality without turning the README into a landing page. |
| RHYTHM | 2 | Hero, prose, an ink plate, a paper plate, a plain list, and a short stack paragraph alternate deliberately. |
| MOTION | 1 | GitHub READMEs are static surfaces; all artwork is static, and navigation feedback comes from GitHub's native link hover and focus styles. |

## Palette

| Token | Value | Role |
|---|---|---|
| Ink | `#15130F` | Dark background for the dark hero and the ink project plate; text on paper. |
| Paper | `#F4F0E6` | Light background for the light hero and the paper project plate; text on ink. |
| Paper dim | `#EAE3D5` | Ground plane in the Blok M isometric map only. |
| Vermilion on paper | `#C23A21` | Single accent on paper: terminal period and one landmark roof. |
| Vermilion on ink | `#FF7B5C` | Single accent on ink: terminal period and one approve button. |
| Border on ink | `#2A2620` | 1.2px hairline frame on ink artwork. |
| Border on paper | `#D8D1C2` | 1.2px hairline frame on paper artwork. |

No gradients, glows, shadows, or glass surfaces are used. Contrast checks on the
final text pairs: paper on ink 16.30:1, ink on paper 16.30:1, vermilion
`#FF7B5C` on ink 7.28:1, vermilion `#C23A21` on paper 4.71:1.

## Typography

- **Instrument Serif Regular** for the profile name and project plate titles.
  Reason: an editorial serif gives the profile a print-catalogue voice that
  matches the Blok M project's serif intro and does not look like a default
  developer README. It is rendered large enough to remain legible when scaled
  down to a phone width.
- **Instrument Serif Italic** for the one-line practice statement in the hero.
  Reason: italic marks the line as a caption distinct from the name, without
  introducing a second typeface.
- **GitHub system UI sans** for README prose. Reason: GitHub controls markdown
  body typography; keeping all essential copy as markdown text guarantees that
  it reflows, scales, and stays selectable and accessible on every device.
- No uppercase micro-labels, wide-tracked technical labels, or monospace-as-
  decoration are used in the artwork.

## Layout

- Single-column reading order: hero, short introduction, two selected work
  entries, open-source activity, stack paragraph, links. No bento grid, no card
  mosaic, no sidebar, no fake terminal window.
- Essential content lives in real markdown, never in image-only microtext.
- Artwork is supplementary: a full-width hero banner and one full-width plate
  per selected project. Every image has explicit `width` and `height`
  attributes plus `style="max-width:100%;height:auto"`, so it scales without
  layout shift.
- The hero uses two files selected by GitHub's theme anchors
  (`#gh-dark-mode-only` and `#gh-light-mode-only`); project plates carry their
  own solid paper or ink background, so one file works in both themes.

## Shape and icon rules

- Radius scale: `0` for banners, plates, and frames; `3-6px` only for physical
  objects inside illustrations such as phone UI controls; no pill badges,
  capsule chips, or icon circles.
- No generic sparkles, stars, diamonds, arrows, plus marks, or icon libraries.
  The only marks are project-specific drawings: contour lines (map data), a
  phone with an OpenCode permission card, and an isometric Blok M city block.
  The vermilion marker in the hero and the red roof in the city plate are
  content markers, not decorative status dots.

## Copy rules

- British-leaning plain English, short factual sentences, no em dashes, no
  buzzwords, no generic calls to action.
- Numbers are limited to verified facts from the repositories: 1,120
  buildings, 381 streets, 27 green spaces, four locales, plugin commands, and
  tested versions.
- The open-source section is generated from public GitHub pull request data.
  It shows a `Last synced` date on success, states an empty message when no
  qualifying pull requests exist, and leaves the last successful block in
  place when the sync fails while the workflow reports the failure.

## Technical constraints

- GitHub's markdown sanitizer strips `fetchpriority` from raw README HTML, so
  the hero `fetchpriority="high"` attribute cannot be enforced on github.com.
  The hero is not lazy-loaded and is the first image in the document.
- The live open-source block is updated by `scripts/generate-assets.mjs` and
  `.github/workflows/refresh-profile.yml`.
- Font files in `assets/fonts/` are ASCII-subset WOFF2 versions of Instrument
  Serif (SIL Open Font License 1.1); see `assets/fonts/OFL-InstrumentSerif.txt`.

## Decision log (one-line reasons)

- **Palette:** ink, paper, and one vermilion accent mirror print production and
  tie the profile to the Blok M project.
- **Hero layout:** name and one practice line on the left, contour map on the
  right; gives one clear focal point and keeps all microcopy out of the image.
- **Project plates:** two original illustrations, one ink and one paper, show
  the actual projects and give the page rhythm without generic cards.
- **No motion:** static SVG keeps the README calm, lightweight, and immune to
  reduced-motion and pause-control issues.
- **No badges:** project facts belong in prose and links; removing pills and
  icon badges removes decoration that carried no meaning.
