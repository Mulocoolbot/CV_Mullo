import "@testing-library/jest-dom/vitest";
import { beforeEach, vi } from "vitest";

let mockPathname = "/";

export function setMockPathname(nextPath: string) {
  mockPathname = nextPath;
}

vi.mock("next/navigation", () => ({
  usePathname: () => mockPathname,
  useRouter: () => ({
    push: vi.fn((path: string) => {
      mockPathname = path;
    }),
    replace: vi.fn((path: string) => {
      mockPathname = path;
    }),
    back: vi.fn(),
    prefetch: vi.fn(),
  }),
}));

beforeEach(() => {
  mockPathname = "/";
});

class MockResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

Object.defineProperty(globalThis, "ResizeObserver", {
  writable: true,
  configurable: true,
  value: MockResizeObserver,
});

Object.defineProperty(window, "matchMedia", {
  writable: true,
  configurable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  }),
});
