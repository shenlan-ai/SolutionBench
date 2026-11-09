import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

class ObserverMock {
  observe(target?: Element) {
    void target;
  }
  unobserve() {}
  disconnect() {}
}

class ResizeObserverMock extends ObserverMock {
  constructor(private readonly callback: ResizeObserverCallback) {
    super();
  }

  observe(target: Element) {
    this.callback(
      [
        {
          target,
          contentRect: target.getBoundingClientRect(),
          borderBoxSize: [{ inlineSize: target.clientWidth, blockSize: target.clientHeight }],
          contentBoxSize: [{ inlineSize: target.clientWidth, blockSize: target.clientHeight }],
          devicePixelContentBoxSize: []
        } as ResizeObserverEntry
      ],
      this as unknown as ResizeObserver
    );
  }
}

Object.defineProperty(globalThis, "IntersectionObserver", {
  writable: true,
  value: ObserverMock
});
Object.defineProperty(globalThis, "ResizeObserver", {
  writable: true,
  value: ResizeObserverMock
});
Object.defineProperty(window, "scrollTo", {
  writable: true,
  value: () => {}
});

afterEach(cleanup);
