# Refraction Grid Studio

![Original Refraction Grid cover](site/art/cover.svg)

A fictional image-making portfolio and mathematical coordinate-field workbench. All four graphic studies and original SVG art are synthetic; no real optical camera calibration, measurement, lens construction or equipment guidance is implied.

## Contents
- [Live site](https://brajesh31-dev.github.io/refraction-grid-studio/)
- [Field archive](site/work.html)
- [Warp bench](site/bench.html)
- [Model](docs/MODEL.md)
- [Design](docs/DESIGN.md)
- [Accessibility](docs/ACCESSIBILITY.md)
- [Testing](docs/TESTING.md)
- [Security](SECURITY.md)
- [Contributing](CONTRIBUTING.md)

## Exact transformation
For a square of normalized coordinates x,y ∈ [−1,1], the bounded integer coefficient k ranges from −30 to +30. Set f=1+(k/100)(x²+y²)/2; map (x,y) to (xf,yf). This radial toy mapping fixes the origin. The reference remains unchanged while the warped field is drawn from actual transformed coordinates.

The grid has 3, 5, 7 or 9 points per axis. Every row/column uses 17 exact samples, connected through straight SVG segments. It is not a representation of an analytic continuous curve. Corner (1,1) maps to (1+k/100,1+k/100) in normalized coordinates. Displacement magnitude is √2 |k|/100, not physical distance. Source precision is preserved; display receipts round to three or four decimals.

## Interaction
Choose sample density and coefficient. Changes remain a draft until Apply; the resulting reference and warped fields are then recomputed. Undo reverses a prior applied state, capped at 30 states. Reset clears history and returns to 5×5 / 0. Archive presets use an allowlisted URL identifier only; no persistence or personal data is collected.

```mermaid
flowchart LR
 A[Draft settings] --> B[Apply and history]
 B --> C[Normalized source grid]
 C --> D[Reference SVG]
 C --> E[Radial mapping]
 E --> F[Warped SVG and receipt]
```

## Development and checks
Node 24 runs deterministic model checks; there are no runtime dependencies or external assets. The model fixture examines 244 density/coefficient combinations, compares every sampled point with an independent polar oracle and verifies radial monotonicity. Hosted browsers exercise exact SVG coordinates and geometry, native controls, draft isolation, Undo/Reset, archive presets and viewport checks.

```sh
npm test
npm install --no-save --no-package-lock --ignore-scripts --no-audit --no-fund playwright@1.62.1
CHROMIUM_PATH=/path/to/chrome npm run test:browser
```

The Pages workflow verifies both before deploying; security scanning uses JavaScript and Actions with full extractor opt-in. Hosted results must be checked at the actual commit.

## Provenance
Official Framer marketplace [Optique](https://www.framer.com/marketplace/templates/optique/) influenced only broad visual hierarchy: image-led studio portfolio, archive and editorial explanation. No design files, actual page compositions, code, text or assets were copied. The original site artwork is independently drawn SVG, with local system type and no external runtime calls. No clients, transactions, licensing grant, release, audio or package registry distribution is included.
