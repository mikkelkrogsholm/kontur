# Embed Kontur in a web page

Copy `kontur.mjs` next to your page. The module contains both WebAssembly engines. It traces PNG, JPEG and WebP files in a browser worker and returns editable SVG text. Your page decides what to do with the result.

## Try the example

Keep `embed.html`, `kontur.mjs` and `examples/botanical.png` together in their supplied layout. From the directory containing the HTML file, start a local HTTP server.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [the example](http://127.0.0.1:8000/embed.html). Browsers can block module imports when you open HTML directly from disk. Serve `.mjs` as JavaScript, for example with the MIME type `text/javascript`.

The example loads a botanical study from the same directory tree. Choose your own image to replace it, change the profile to trace again, then download the SVG. The module makes no network requests. The example keeps selected files in the browser.

## Use the API

```html
<input id="image" type="file" accept="image/png,image/jpeg,image/webp">
<a id="save" download="tracing.svg" hidden>Download SVG</a>
<p id="message" role="status"></p>
<script type="module">
  import { trace } from './kontur.mjs';

  const save = document.querySelector('#save');
  const message = document.querySelector('#message');
  let active;
  document.querySelector('#image').onchange = async event => {
    const [file] = event.target.files;
    if (!file) return;
    active?.abort();
    active = new AbortController();
    const { signal } = active;
    if (!save.hidden) URL.revokeObjectURL(save.href);
    save.hidden = true;
    message.textContent = 'Tracing…';
    try {
      const { svg, stats } = await trace(file, { signal });
      if (signal.aborted) return;
      save.href = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
      save.hidden = false;
      message.textContent = stats.nodes + ' nodes';
    } catch (error) {
      if (!signal.aborted) message.textContent = error.message;
    }
  };
</script>
```

`trace(blob, options)` returns a promise. Pass a browser `File` or `Blob` containing a supported raster image. Kontur checks the file signature and any supplied MIME type. Unsupported formats, including SVG, invalid options and decoding or tracing failures reject the promise.

### Options

All options are optional. Start with `auto` and adjust individual settings as needed.

| Option | Value |
| --- | --- |
| `profile` | `'auto'` (default), `'logo'`, `'compact'`, `'balanced'` (Illustration), or `'detail'` (Most detail) |
| `signal` | An `AbortSignal`. Call its controller’s `abort()` to cancel the trace. |
| `mode` | `'color'` (default) or `'mono'` |
| `limit` | Integer from 2 to 192 for colors or shaded color groups |
| `smooth`, `noise` | Integers from 0 to 100 for smoothing and minimum area in square pixels |
| `threshold`, `invert` | Monochrome threshold from 1 to 255 (integer, default 145) and inversion (boolean, default false) |
| `shades` | Boolean for local shading, set by the profile |
| `corners`, `transparency`, `simplify` | Booleans for retaining sharp corners, preserving partial transparency and simplifying local detail. Each defaults to true. |
| `remove`, `extraSimplify` | Booleans for removing the background and applying extra simplification where available. Each defaults to false. |
| `maxBytes` | Positive safe integer. Try successively simpler profiles to meet a UTF-8 byte target. Omit for a normal trace. |
| `mm` | SVG width from 0.1 to 10,000 millimeters. Omit or use 0 for original pixel dimensions. Height follows the original aspect ratio. |

Each call owns its worker. Cancelling rejects with the signal’s reason, normally an `AbortError`. The module releases its worker and internal object URLs on completion, failure or cancellation. Revoke preview or download URLs created by your page when you replace or remove them.

### Fit to a byte target

```js
const { svg, profile, stats, budget } = await trace(file, {
  maxBytes: 500_000, mm: 120, signal
});
if (budget.met) {
  console.log(profile, stats.bytes, "bytes");
} else {
  console.log("Smallest measured SVG exceeds the target by", budget.overBytes, "bytes");
}
```

The target covers the full serialized SVG including its width and height. One kB in the app is 1,000 bytes. With `maxBytes`, Kontur starts with the ordinary trace, including automatic profile selection. If it already fits, you get that exact SVG. The app checks the current preview first, including any manual settings and color edits.

If the first result is too large, automatic mode tries the remaining profiles in detail order. The order is Most detail, Illustration, Compact and Logo. One extra attempt can run after Most detail with extra simplification. For larger images far over budget, Kontur reserves that attempt for a tighter version of Compact before trying Logo. With an explicit `profile`, Kontur starts there and only considers simpler alternatives. Explicit settings apply throughout. Set `extraSimplify: false` to skip the extra trial. Each call uses the same sampled image for at most five tracing attempts, including complexity retries. The app can compare up to five alternatives with an existing manual trace.

For dense, textured images, the tighter Compact trial uses the measured size of Compact to reduce color groups, increase smoothing and remove smaller areas. The trace keeps its original analysis resolution. Supplying `limit`, `smooth` or `noise` disables this adjustment. When the trial runs, its entry in `budget.attempts` includes `adjustment` with these three values. When selected, the result reports `profile: 'compact'` and `budget.adjustment`. To reproduce that SVG, pass the same options without `maxBytes`, select Compact and apply those values.

The first complete SVG within the target wins. If every successful trace exceeds the target, the smallest measured SVG wins, with ties going to the earlier result. The app keeps the current SVG when no alternative is smaller. A smaller trace can change colors and remove small shapes. Review the result before saving. Check `budget.met` before using it where a hard limit applies. A search with no successful trace rejects. Cancelling stops the whole search.

When requested, `budget` contains `maxBytes`, `met`, `overBytes` (zero on success), `extraSimplify` for the selected settings, and `attempts` in search order. Each attempt reports `profile`, `extraSimplify`, and either `bytes` or `error`. Without `maxBytes`, the result omits `budget` and uses the ordinary profile selection.

### Result

- `svg` is the complete SVG string.
- `width` and `height` are the original pixel dimensions.
- `profile` is the selected preset. Automatic tracing can retry with a simpler profile for complex images.
- `stats.shapes`, `stats.nodes` and `stats.bytes` give the shape count, node count and SVG byte size.
- `stats.traceWidth` and `stats.traceHeight` give the analysis dimensions. Kontur limits the longer side to 2,048 pixels while retaining the original output proportions.
- `stats.precisionBits` is 8 or 16 when Kontur uses original PNG samples. It is `null` when Kontur uses the browser’s canvas pixels instead.

Use a modern browser with ES modules, WebAssembly and Web Workers. If the page has a Content Security Policy, allow the module to load, WebAssembly to compile and `blob:` URLs for workers and images.

## Check the module

Use the [joint panel setup](../tests/adaptive/README.md) with the 0.14 reference and the current checkout. Complete the [40-image procedure](../eksempel/0.14/README.md) using the current test harness. Set `d` to the resulting evidence folder.

```sh
node bundle.cjs --module
cmp build/kontur.mjs docs/kontur.mjs
for engine in chromium firefox webkit
do
  node tests/module.cjs "$engine"
  node tests/module-panel.cjs "$engine" "$d"
done
```

Version 0.15 kept all 40 image measurements and five font controls unchanged against 0.14. The image panel totals 509,974 nodes and 5,928,942 bytes in Chromium. Each engine independently matched its own app for 40 of 40 SVG hashes, profile selections, point and shape counts. Separate browser checks cover cancellation, input validation and cleanup.
