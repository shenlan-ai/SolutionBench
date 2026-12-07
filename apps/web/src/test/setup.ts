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
function findById(root: ParentNode, id: string) {
  for (const element of root.querySelectorAll<HTMLElement>("[id]")) {
    if (element.id === id) return element;
  }
  return null;
}

if (typeof DocumentFragment !== "undefined" && !DocumentFragment.prototype.getElementById) {
  Object.defineProperty(DocumentFragment.prototype, "getElementById", {
    configurable: true,
    value(this: DocumentFragment, id: string) {
      return findById(this, id);
    }
  });
}

if (!("getElementById" in Element.prototype)) {
  Object.defineProperty(Element.prototype, "getElementById", {
    configurable: true,
    value(this: Element, id: string) {
      return findById(this, id);
    }
  });
}

Object.defineProperty(window, "scrollTo", {
  writable: true,
  value: () => {}
});

afterEach(cleanup);
