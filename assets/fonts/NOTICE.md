# Embedded fonts

The SVGs embed Latin-subset WOFF2 files from
[Fontsource](https://fontsource.org/) (sourced from Google Fonts):

- **Space Grotesk** (weights 500, 700) — SIL Open Font License 1.1
- **Instrument Serif** (italic 400) — SIL Open Font License 1.1
- **JetBrains Mono** (weights 400, 500) — SIL Open Font License 1.1

License texts are kept alongside the font files in this directory. The fonts
are embedded as base64 data URIs so the SVGs render identically on GitHub via
Camo, without requesting external font files at runtime.
