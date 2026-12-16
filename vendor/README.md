# Browser dependency

`three.min.js` is Three.js r128 (0.128.0), the version already used by this
project's particle engine. It is served locally so the three demos do not
depend on a JavaScript CDN at runtime.

- Source: https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js
- Upstream: https://github.com/mrdoob/three.js/tree/r128
- License: MIT; the distribution retains its upstream license header. The full
  upstream r128 license is included in `THREE-LICENSE.txt`.

Demo photographs remain loaded from their original Unsplash URLs.

The build also packages the Latin variable fonts Inter and Manrope from their locked Fontsource packages. Manrope is used for the product introduction's headings; Inter supplies its body. Their generated files and full SIL Open Font License texts ship as `inter-latin-variable.woff2` / `INTER-OFL.txt` and `manrope-latin-variable.woff2` / `MANROPE-OFL.txt`. No remote font service is needed at runtime.
