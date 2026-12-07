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

// jsdom does not implement DocumentFragment.getElementById, while React Aria
// portals expose a fragment as the root node. dom-accessibility-api expects
// that DOM method when resolving aria-labelledby/aria-describedby references.
if (
  typeof DocumentFragment !== "undefined" &&
  typeof DocumentFragment.prototype.getElementById !== "function"
) {
  Object.defineProperty(DocumentFragment.prototype, "getElementById", {
    configurable: true,
    writable: true,
    value(this: DocumentFragment, id: string) {
      return Array.from(this.querySelectorAll<HTMLElement>("[id]")).find(
        element => element.id === id
      ) ?? null;
    }
  });
}
// React Aria can expose a synthetic root while resolving overlay labels in
// jsdom. Fall back to the owner document when that root cannot resolve IDs.
const originalGetRootNode = Node.prototype.getRootNode;
Node.prototype.getRootNode = function (options?: GetRootNodeOptions) {
  const root = originalGetRootNode.call(this, options);
  return typeof (root as { getElementById?: unknown }).getElementById === "function"
    ? root
    : this.ownerDocument ?? root;
};
afterEach(cleanup);
