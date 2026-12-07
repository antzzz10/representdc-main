**MATERIAL — Pause can still restart rotation after a mouse drag.** In [src/Home.jsx](src/Home.jsx:312), press Pause while rotation is running, drag outside the button, drag back in, and release. Focus stops rotation on press, but leaving the button clears the recorded Pause intent. The release can still produce a click, which falls back to toggling the now-stopped state and starts rotation again. This sequence was not among the reported browser checks.

I found no additional layout issue in the focused code review. The snapshot is not a Git repository, so Git status could not be verified. The drag sequence is a code-traced finding; I did not rerun it in a browser.

DO NOT SHIP