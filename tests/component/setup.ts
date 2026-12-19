import "@testing-library/jest-dom/vitest";

import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

// jsdom does no layout, so it has neither of these; cmdk lists and Radix
// popovers call them.
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
};
Element.prototype.scrollIntoView ??= () => {};

// Testing Library only unmounts between tests by itself when afterEach is a
// global, and this project doesn't enable Vitest's globals.
afterEach(() => {
  cleanup();
});
