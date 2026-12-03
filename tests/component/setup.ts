import "@testing-library/jest-dom/vitest";

import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

// Testing Library only unmounts between tests by itself when afterEach is a
// global, and this project doesn't enable Vitest's globals.
afterEach(() => {
  cleanup();
});
