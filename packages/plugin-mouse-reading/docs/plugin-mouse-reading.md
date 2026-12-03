# plugin-mouse-reading

This plugin provides a single mouse-tracking trial for reading experiments. 
The plugin renders a plain text on a HTML canvas element. The trial starts with a small circular start button. 
When clicked, the start button disappears and text appears next to it (a single line or multiple lines). 
The text is blurred and only the parts in the vicinity of mouse cursor (so called aperture) are rendered normally. 
The size, shape and blur parameters can be adjusted in settings. 
On the right end of the last line of text is a small circular stop button. Clicking the stop button ends the trial.

## Parameters

In addition to the [parameters available in all plugins](https://www.jspsych.org/latest/overview/plugins#parameters-available-in-all-plugins), this plugin accepts the following parameters. Parameters with a default value of undefined must be specified. Other parameters can be left unspecified if the default value is acceptable.

| Parameter | Type | Default Value | Description |
| --- | --- | --- | --- |
| `canvas_size` | array of int | `[240, 500]` | Size of the canvas element in pixels. First value is height, second value is width. |
| `text_lines` | array of string | *undefined* | Presented text. Each string in the array becomes a separate line of text. |
| `aperture_width` | int | `60` | Diameter of the circular aperture, or width of the elliptical/rectangular/rounded rectangular aperture (unblurred view). If `aperture_blur` is specified, `aperture_width` corresponds to the distance to the midpoint (50% sharp view, 50% blurred view). The fully (100%) sharp view is smaller by 2x `aperture_blur` (`aperture_blur` on both sides), and the 0%-sharp view is larger by 2x `aperture_blur`. |
| `aperture_height` | int | `null` | Height of the elliptical/rectangular/rounded rectangular aperture (unblurred view). The default (`null`) uses the value of `aperture_width`, resulting in a square shape. |
| `aperture_corner_radius` | int | `null` | Radius of the corners of the rounded rectangular aperture in pixels. The default (`null`) means half of the height or width, whichever is smaller. |
| `aperture_shape` | string | `"circular"` | Shape of the aperture. One of `"circular"`, `"rectangular"`, `"roundrectangular"`, `"elliptical"`. |
| `aperture_blur` | int | `0` | Size of the gaussian gradient in pixels. The distance from full sharp view to full blurred view is 2 * `aperture_blur`. |
| `font_family` | string | `"monospace"` | Font family for the text. It is combined with the other font properties as `${font_weight} ${font_size} ${font_family}` into a single [CSS font property](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/font). |
| `font_size` | string | `"24px"` | Font size for the text. It is combined with the other font properties into a single CSS font property (see `font_family`). |
| `font_weight` | string | `"normal"` | Font weight for the text. It is combined with the other font properties into a single CSS font property (see `font_family`). |
| `font_colour` | string | `"black"` | Font colour for the text, e.g. `"black"`, `"#4A90E2"` or `"rgb(74,144,226)"`. |
| `line_height` | int | `32` | Vertical distance between text baselines in pixels. Negative values are possible and result in reversed line order (the first line is at the bottom, the following lines above it). |
| `text_rendering` | string | `"auto"` | Text rendering option, one of `"auto"`, `"optimizeSpeed"`, `"optimizeLegibility"`, `"geometricPrecision"`. |
| `text_blur` | int | `6` | Blur extent of the stimulus text in pixels. |
| `text_offset` | array of int | `[20, 30]` | Coordinates of the text baseline in the format `[offsetX, offsetY]`. |
| `button_offset` | array of int | `[10, 10]` | Offset of the button centers, with 2 or 4 elements. `[offsetX, offsetY]` shares the values between the start and stop buttons; `[startOffsetX, startOffsetY, stopOffsetX, stopOffsetY]` specifies each button separately. The offsets are relative to the text baseline (`text_offset`). Positive X-values shift the button away from the text (left for the start button, right for the stop button). Positive Y-values shift it up. |
| `button_size` | int | `20` | Button diameter in pixels. |
| `cursor_distance` | int | `20` | Distance from the button center in pixels at which the cursor becomes visible. |
| `show_segmentation` | boolean | `false` | Debugging option to display word boundaries in the sharp view. |
| `store_image_data` | boolean | `false` | If `true`, image data in PNG format are returned for later analysis. |
| `canvas_colour` | string | `"white"` | Canvas colour. |
| `aperture_colour` | string | `null` | The canvas or background colour shown within the aperture. The default (`null`) uses `canvas_colour`, so the aperture differs only in the blur level, not in colour. |
| `pixel_ratio` | float | `null` | Device pixel ratio used for rendering, to take advantage of HiDPI displays. The default (`null`) uses the display's ratio and gives sharp text on every screen. Setting it to `1` gives identical rendering for every participant, which matters if you need exact reproducibility. |
| `show_cursor` | string | `"never"` | Show the cursor during reading. The default hides the cursor (`"never"`). Alternatively, you can always show it (`"always"`) or show it only while the mouse button is pressed (`"mouse"`). |

## Data Generated

In addition to the [default data collected by all plugins](https://www.jspsych.org/latest/overview/plugins#data-collected-by-all-plugins), this plugin collects the following data for each trial.

| Name | Type | Value |
| --- | --- | --- |
| `start_time` | numeric | The time when the start button was clicked, in milliseconds. |
| `reading_time` | numeric | The time between the clicks on the start and stop buttons, in milliseconds. Zero means the stop button was clicked immediately after the start button. |
| `mouse_data` | object | Array of mouse samples `{x, y, t}`. Times `t` are in milliseconds, relative to the click on the start button. Coordinates are in CSS pixels relative to the canvas. |
| `word_boxes` | object | Array (one entry per text line) of arrays (one entry per word) of word boxes with `word`, `left`, `right`, `width`, `height`, `baseline`, `top` and `bottom`. The coordinates are relative to the canvas, i.e. the same as in the mouse data. |
| `start_button` | array of numeric | Start button coordinates `[x, y]`. |
| `stop_button` | array of numeric | Stop button coordinates `[x, y]`. |
| `pixel_ratio` | numeric | Device pixel ratio used for rendering. Mouse data, word boxes and button coordinates are always in CSS pixels, independent of this value. |
| `image_data` | string | Optional Data URL with the PNG of the rendered text (only if `store_image_data` is `true`). The image is in device pixels, i.e. its size is `canvas_size` multiplied by `pixel_ratio`. |

## Install

Using the CDN-hosted JavaScript file:

```js
<script src="https://unpkg.com/@jspsych-contrib/plugin-mouse-reading"></script>
```

Using the JavaScript file downloaded from a GitHub release dist archive:

```js
<script src="jspsych/plugin-mouse-reading.js"></script>
```

Using NPM:

```
npm install @jspsych-contrib/plugin-mouse-reading
```

```js
import MouseReading from "@jspsych-contrib/plugin-mouse-reading";
```


## Examples

```javascript
var trial = {
  type: jsPsychMouseReading,
  text_lines: ["The quick brown fox"],
  
  aperture_shape: "roundrectangular",
  aperture_width: 60,
  aperture_height: 30,
  aperture_blur: 2, 

  text_offset: [50, 50],
  button_offset: [30, 10],
  button_size: 20,
  
  font_family: "Times New Roman",
  font_size: "28px",
  font_colour: "black",
  canvas_colour: "#EEEEEE",
};
```
