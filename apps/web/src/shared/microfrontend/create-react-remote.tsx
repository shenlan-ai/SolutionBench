import type { ReactNode } from "react";

import type { RemoteProvider } from "./remote-provider";
import { clearRemotePage, publishRemotePage } from "./remote-root";
import type { MicroAppProps } from "./types";

function requireElement(dom: Element | ShadowRoot | Document): Element {
  if (typeof Element === "undefined" || !(dom instanceof Element)) {
    throw new Error("Remote entry requires an Element mount container");
  }
  return dom;
}

export function createReactRemote(renderPage: () => ReactNode) {
  let activeContainer: Element | undefined;
  let activeProps: MicroAppProps | undefined;

  function publish(props: MicroAppProps) {
    activeProps = props;
    publishRemotePage(props, renderPage());
  }

  function mount(container: Element, props: MicroAppProps) {
    activeContainer = container;
    publish(props);
  }

  function update(container: Element, props: MicroAppProps) {
    if (activeContainer !== container) return;
    publish(props);
  }

  function unmount(container: Element) {
    if (activeContainer !== container) return;
    if (activeProps) clearRemotePage(activeProps);
    activeContainer = undefined;
    activeProps = undefined;
  }

  const provider: RemoteProvider = {
    render({ dom, props }) {
      activeContainer = requireElement(dom);
      mount(activeContainer, props as MicroAppProps);
    },
    update(props) {
      if (activeContainer) update(activeContainer, props);
    },
    destroy({ dom }) {
      const container = requireElement(dom);
      unmount(container);
    }
  };

  return { mount, update, unmount, provider };
}
