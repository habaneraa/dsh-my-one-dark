# Sources, attribution, and redistribution

This is a private local plugin (`private: true`, `license: UNLICENSED`). It is not an assertion of ownership of the supplied reference files, palette, or upstream One Dark design. No fonts or other binary assets are bundled. The icon is original SVG artwork created for this package.

## User-supplied references

- `/home/ff/dev/codex-enhance/assets/OneDark-Pro-Darker.codex-theme-v1`
- `/home/ff/dev/codex-enhance/assets/theme.js` (VERSION 12)

Text snapshots are in `reference/`. Their redistribution license was not supplied. Keep the package private unless you verify permission for these resources and the relevant upstream theme.

## Upstream One Dark Pro surface palette

Source: https://github.com/Binaryify/OneDark-Pro/blob/master/themes/OneDark-Pro-darker.json (Binaryify / OneDark-Pro). Relevant workbench color entries retrieved on 2026-10-21 are retained in [the surface excerpt](./reference/one-dark-pro-darker-surfaces.json); this is not a complete upstream theme or license snapshot. This local adaptation uses the upstream sidebar/tab/widget, input, and request background colors in addition to the supplied Codex references.

## DSH conventions

The bundle manifest, lazy client-factory format, and theme service calls follow the installed DSH 0.2.1-rc.2 documentation/template and actual ThemeRuntime contract. DSH is not modified or redistributed with this plugin.

## Community appearance reference

Repository: https://github.com/LX-HMKK/DSH-appearance

Installed reference inspected: `@hmkk/dsh-appearance` 0.1.0. Its integration approach was studied: `ctx.theme.overrideTokens`, separate Host/Client entries, inherited static-neutral card primitives, and locale metadata. Its adapted presets, font controls, settings UI, and source identifiers were NOT copied. The runtime and build code in this package are new. The full community license is retained here conservatively for the referenced patterns:

> MIT License
>
> Copyright (c) 2026 LX-HMKK
>
> Permission is hereby granted, free of charge, to any person obtaining a copy
> of this software and associated documentation files (the "Software"), to deal
> in the Software without restriction, including without limitation the rights
> to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
> copies of the Software, and to permit persons to whom the Software is
> furnished to do so, subject to the following conditions:
>
> The above copyright notice and this permission notice shall be included in all
> copies or substantial portions of the Software.
>
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
> IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
> FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
> AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
> LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
> OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
> SOFTWARE.
