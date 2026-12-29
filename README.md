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

The Pages workflow verifies both before deploying; security scanning uses JavaScript and Actions with full extractor opt-in. The observed hosted and independent replay evidence is recorded below.

## Verified deployment (2026-12-29)

The exact original 36-file source commit [be28f3d](https://github.com/brajesh31-dev/refraction-grid-studio/commit/be28f3d0babe581d04ca69b6327ffcfff8f275df) passed [Pages 52514552139](https://github.com/brajesh31-dev/refraction-grid-studio/actions/runs/52514552139): both Node suites, the actual Chromium fixture at eight viewport/motion combinations and verified artifact deployment. [CodeQL 52514552173](https://github.com/brajesh31-dev/refraction-grid-studio/actions/runs/52514552173) passed both analyses and uploaded results; logs confirm 4/4 JavaScript and 2/2 Actions files extracted. The original six-entry sitemap was independently reconciled with all six canonical pages. A separate exact-rational BigInt coordinate oracle checked all 244 settings and 59,780 transformed field samples including row and column polylines, for 142,252 assertions. Maximum numerical difference was approximately 2.22×10⁻¹⁶.

Independent live replay confirmed default 5×5/0 has 25 points, 10 polylines, 17 samples per line and corner SVG coordinates (320,320), with reference and warped fields equal. Native End changed the draft coefficient without changing applied geometry; Apply +30 mapped the corner to (356,356), normalized ratio 1.300, displacement 0.4243, interior source (0.5,0.5) to (264.5,264.5) and preserved center (200,200). Home and density 9×9 followed by Apply −30 produced 81 points, 18 polylines with 17 samples each, corner (284,284), ratio 0.700 and unchanged reference corner (320,320). Undo restored +30; Reset restored neutral/did not leave Undo enabled. All four archive illustrations loaded, and its outward preset entered 7×7/+25 with 49 points, corner (350,350), ratio 1.250 and displacement 0.3536. No desktop document overflow or app-origin error was observed.

A dated GitHub check showed zero open code scanning, dependency vulnerability, malware and secret scanning alerts, only main and no open pull requests or issues. These results verify this synthetic coordinate graphic and its tested interactions, not physical optics, calibration, security guarantees or blanket accessibility conformity.

## Provenance
Official Framer marketplace [Optique](https://www.framer.com/marketplace/templates/optique/) influenced only broad visual hierarchy: image-led studio portfolio, archive and editorial explanation. No design files, actual page compositions, code, text or assets were copied. The original site artwork is independently drawn SVG, with local system type and no external runtime calls. No clients, transactions, licensing grant, release, audio or package registry distribution is included.
