# plugin-mouse-reading

## Overview

This plugin provides a single mouse-tracking trial for reading experiments. 
The plugin renders a plain text on a HTML canvas element. The trial starts with a small circular start button. 
When clicked, the start button disappears and text appears next to it (a single line or multiple lines). 
The text is blurred and only the parts in the vicinity of mouse cursor (so called aperture) are rendered normally. 
The size, shape and blur parameters can be adjusted in settings. 
On the right end of the last line of text is a small circular stop button. Clicking the stop button ends the trial.

The plugin supports the simulation mode (currently only `data-only`).

## Loading

### In browser

```html
<script src="https://unpkg.com/@jspsych-contrib/plugin-mouse-reading"></script>
```

### Via NPM

```
npm install @jspsych-contrib/plugin-mouse-reading
```

```js
import MouseReading from "@jspsych-contrib/plugin-mouse-reading";
```

## Compatibility

`@jspsych-contrib/plugin-mouse-reading` requires jsPsych v8.0.0 or later.

**Safari browsers are not supported**. 
The text blur depends on `ctx.filter`, 
which is not supported in Safari browsers and blurs nothing. 
The plugin does not check the browser, 
please make your own detection in the beginning of the experiment.

**The plugin aims to support mouse events**, but not touch events. 
The plugin would work on touch devices, but with the text covered with participant's fingertip. 
The plugin does not check whether mouse or touch is used, 
it should be detected in the beginning of the experiment or use explicit instructions.

## Documentation

See [documentation](https://github.com/jspsych/jspsych-contrib/packages/plugin-mouse-reading/README.md)

## Author / Citation

Created by [Jiri Lukavsky](https://github.com/jirilukavsky)

Citation:

Pending