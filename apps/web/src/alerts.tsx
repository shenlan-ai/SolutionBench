/* eslint-disable react-refresh/only-export-components */
import { SlAlertStack, type SlAlertMessage } from "@shenlan/ui";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode
} from "react";
import { createPortal } from "react-dom";

export const DEFAULT_ALERT_DURATION = 5_000;
export const MAX_ALERT_MESSAGES = 5;

export interface AlertInput {
  title: string;
  description?: ReactNode;
  tone?: SlAlertMessage["tone"];
  key?: string;
  duration?: number;
}

interface QueuedAlert {
  key?: string;
  message: SlAlertMessage;
}

interface AlertContextValue {
  notify: (input: AlertInput) => string;
  dismiss: (id: string) => void;
  dismissByKey: (key: string) => void;
}

const AlertContext = createContext<AlertContextValue | null>(null);

export function AlertProvider({ children }: { children: ReactNode }) {
  const [queue, setQueue] = useState<QueuedAlert[]>([]);
  const [portalTarget, setPortalTarget] = useState<HTMLElement | null>(null);
  const nextID = useRef(0);

  const dismiss = useCallback((id: string) => {
    setQueue((current) => current.filter((item) => item.message.id !== id));
  }, []);

  const dismissByKey = useCallback((key: string) => {
    setQueue((current) => current.filter((item) => item.key !== key));
  }, []);

  const notify = useCallback((input: AlertInput) => {
    const id = `alert-${nextID.current++}`;
    const message: SlAlertMessage = {
      id,
      title: input.title,
      description: input.description,
      tone: input.tone ?? "neutral",
      duration: input.duration ?? DEFAULT_ALERT_DURATION,
      material: "liquid-glass",
      entrance: "slide-down",
      motionPreset: "calm",
      dismissible: true
    };

    setQueue((current) => {
      const withoutReplacedKey = input.key
        ? current.filter((item) => item.key !== input.key)
        : current;
      return [{ key: input.key, message }, ...withoutReplacedKey].slice(0, MAX_ALERT_MESSAGES);
    });

    return id;
  }, []);

  const value = useMemo(
    () => ({ notify, dismiss, dismissByKey }),
    [dismiss, dismissByKey, notify]
  );
  const messages = useMemo(() => queue.map((item) => item.message), [queue]);
  const alertStack = messages.length ? (
    <SlAlertStack
      className="workbench-alert-viewport"
      messages={messages}
      onDismiss={dismiss}
    />
  ) : null;

  useEffect(() => {
    const findActiveDialog = () => {
      const dialogs = Array.from(
        document.querySelectorAll<HTMLElement>('[role="dialog"]')
      );
      for (let index = dialogs.length - 1; index >= 0; index -= 1) {
        const dialog = dialogs[index];
        const style = getComputedStyle(dialog);
        if (
          dialog.isConnected &&
          dialog.getAttribute("aria-hidden") !== "true" &&
          !dialog.hasAttribute("inert") &&
          style.display !== "none" &&
          style.visibility !== "hidden"
        ) {
          return dialog;
        }
      }
      return null;
    };
    const syncPortalTarget = () => setPortalTarget(findActiveDialog());
    const observer = new MutationObserver(syncPortalTarget);

    syncPortalTarget();
    observer.observe(document.body, {
      attributeFilter: ["aria-hidden", "aria-modal", "role"],
      attributes: true,
      childList: true,
      subtree: true
    });
    return () => observer.disconnect();
  }, []);

  return (
    <AlertContext.Provider value={value}>
      {children}
      {alertStack && portalTarget ? createPortal(alertStack, portalTarget) : alertStack}
    </AlertContext.Provider>
  );
}

export function useAlerts() {
  const context = useContext(AlertContext);
  if (!context) {
    throw new Error("useAlerts must be used inside AlertProvider.");
  }
  return context;
}
