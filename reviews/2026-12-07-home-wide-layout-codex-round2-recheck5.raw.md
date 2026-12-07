**MATERIAL — A canceled mouse press can block a later Play activation.** In [src/Home.jsx](src/Home.jsx:316), press Pause, drag off the button, and release outside it. No click or pointer cancellation is required to fire, so the recorded Pause intent remains. If the reader then activates the now-visible Play control through assistive technology that sends a click without a preceding keydown or pointerdown, the stale intent is consumed and the carousel stays stopped. The reader’s request to start is ignored.

**NOTE — Touch or pen can cancel a mouse hover hold.** In [src/Home.jsx](src/Home.jsx:302), enter only sets the hold for a mouse, but leave clears it for *any* pointer. On a touchscreen computer, a mouse can remain over the row while a touch on non-focusable row content ends; that touch’s pointerleave clears the mouse hold, allowing rotation under the stationary mouse.

These are event-logic findings; I did not repeat the external browser checks. The supplied snapshot is not a Git repository, so its Git state could not be verified.

DO NOT SHIP