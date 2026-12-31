# ThikkPass V2

[![Open V2 demo](https://img.shields.io/badge/Open%20V2%20demo-GitHub%20Pages-186344?style=for-the-badge)](https://shrirajpethe.github.io/ThikkPassV2/)

Open index.html directly in Chrome. No build or server required. Use invented examples. The page keeps inputs in the tab and has no analytics. Browser extensions and password managers are outside its control. Above 100 UTF-16 units the checker declines to score the input.

The main view combines V1’s simple score, zxcvbn’s advanced rating and the custom combined score. Open Detailed results for all suggestions, timing scenarios and pattern data. Matched text and the color breakdown each require an explicit reveal. Copy writes to the system clipboard only when requested.

All 16 scenes share the same responsive layout. Each load and Shuffle independently choose a shape and a palette, avoiding immediate repeats when session storage is available. Use the arrow beside Shuffle to change only the shape or only the palette. The theme follows the device live until you use the day/night switch. Turn on Follow device theme in the same menu to clear that override. Move anywhere on the page to steer it. The simple score controls particle density. The advanced score controls how closely the particles follow the shape. The combined score fills a 12-part ring and slows the motion as the score rises. Red, amber, blue and green indicate weak, moderate, strong and very strong ratings. Reduced motion keeps the scene static between input changes.

IBM Plex Mono 600 from @fontsource/ibm-plex-mono 6.0.2 is used for revealed characters (see OFL-Plex-Mono.txt). The Inter variable font is bundled from @fontsource-variable/inter 6.0.2 under the SIL Open Font License. See OFL-Inter.txt. LICENSE.txt covers zxcvbn 4.4.2.

<details>
<summary>Developer benchmark</summary>

Run node benchmark.cjs to regenerate results.json and times.csv. The archived 800 timings measure local scoring latency on synthetic inputs only.

</details>

## Verification

With Python Playwright and Chrome installed, run python test.py for local-file smoke tests and layout checks.
