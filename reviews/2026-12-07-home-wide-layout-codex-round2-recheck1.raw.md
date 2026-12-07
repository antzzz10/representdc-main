**MATERIAL — The pause button can restart rotation when clicked.** In [Home.jsx](src/Home.jsx:298), a click that brings focus into the carousel sets `playing` to false; the subsequent button click at line 326 toggles it back to true. In browsers where clicking the button gives it focus, a reader clicking Pause can see rotation resume after moving the pointer away. This follows from the event handlers; I could not verify it in a browser in the supplied snapshot.

The three requested rechecks otherwise passed by code inspection and focused tests:

- **News:** [Home.jsx](src/Home.jsx:96) shows the wide-layout count only with a fresh summary and its date; the fallback has no count.
- **Measures:** [homeLatest.js](src/lib/homeLatest.js:118) normalizes the specified number variants, excludes conflicting stages, and caps the list by `progress.moving`.
- **Keyboard carousel behavior:** Focus entering stops rotation, leaving does not restart it, and the pause/play button is first among the carousel controls. The pointer interaction above remains broken.

Both focused test files passed: **28 tests**. The carousel tests inspect source patterns rather than exercising browser events. The supplied directory has no Git metadata, so the deployed comparison was the provided `CHANGES.diff`.

DO NOT SHIP