**MATERIAL — Touching Pause can restart rotation.** In [src/Home.jsx](src/Home.jsx:303), `pointerup` clears the press flag before a touch-generated mouse event can focus the button. On browsers with that event order, focus stops rotation, then the click toggles it back on. A reader tapping Pause can therefore get continued rotation. This sequence needs a touch-enabled browser check; the reported Chromium checks covered mouse and scripted focus.

**NOTE — Pause is not first in the row’s tab order.** The “Read the answer” link precedes it in the DOM at [src/Home.jsx](src/Home.jsx:328). The test checks only the order within the controls container, so it does not catch that distinction.

The focused Node suite passed all 10 tests; its carousel checks inspect source text and do not exercise touch event ordering. This snapshot has no Git metadata, so repository status could not be verified.

DO NOT SHIP