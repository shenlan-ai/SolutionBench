/* eslint-disable react-refresh/only-export-components */
import { SlDialog } from "@shenlan/ui";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type AnchorHTMLAttributes,
  type MouseEvent,
  type ReactNode
} from "react";

import { t } from "../../i18n";
import { Button, formatError, InlineError } from "../../ui";
import {
  buildRoutePath,
  normalizePathname,
  resolveSidebarRoute
} from "./routes";
import type { NavigateOptions, NavigateTarget } from "./types";

export const HOST_LOCATION_EVENT = "solutionbench:locationchange";

type LocationSnapshot = {
  pathname: string;
  search: string;
  hash: string;
};

export type HostDraftGuardState = {
  dirty: boolean;
  resourceName?: string;
  save?: () => Promise<void>;
};

type PendingDraftNavigation = LocationSnapshot & {
  replace: boolean;
};

type HostNavigationValue = LocationSnapshot & {
  navigate: (to: NavigateTarget, options?: NavigateOptions) => void;
  draftGuard?: HostDraftGuardState;
  draftNavigationPending: boolean;
  setDraftGuard: (state?: HostDraftGuardState) => void;
  stayOnCurrentRoute: () => void;
  discardDraftAndNavigate: () => void;
  saveDraftAndNavigate: () => Promise<void>;
};

const HostNavigationContext = createContext<HostNavigationValue | null>(null);

function readLocation(): LocationSnapshot {
  if (typeof window === "undefined") {
    return { pathname: "/overview", search: "", hash: "" };
  }
  return {
    pathname: normalizePathname(window.location.pathname),
    search: window.location.search,
    hash: window.location.hash
  };
}

function currentPath(to: NavigateTarget): string {
  if (typeof to === "string") return normalizePathname(to);
  return buildRoutePath(to.to, to.params);
}

function locationHref(location: LocationSnapshot): string {
  return `${location.pathname}${location.search}${location.hash}`;
}

function sameLocation(left: LocationSnapshot, right: LocationSnapshot): boolean {
  return (
    normalizePathname(left.pathname) === normalizePathname(right.pathname) &&
    left.search === right.search &&
    left.hash === right.hash
  );
}

export function HostNavigationProvider({ children }: { children: ReactNode }) {
  const [location, setLocation] = useState<LocationSnapshot>(readLocation);
  const locationRef = useRef(location);
  const [draftGuard, setDraftGuardState] = useState<HostDraftGuardState>();
  const [pendingNavigation, setPendingNavigation] = useState<PendingDraftNavigation>();
  const draftGuardRef = useRef<HostDraftGuardState | undefined>(undefined);
  const pendingNavigationRef = useRef<PendingDraftNavigation | undefined>(undefined);

  useEffect(() => {
    const initial = resolveSidebarRoute(location.pathname);
    if (!initial.redirected) return;
    const current = readLocation();
    window.history.replaceState(null, "", locationHref({ ...current, pathname: initial.pathname }));
    const next = readLocation();
    locationRef.current = next;
    setLocation(next);
  }, [location.pathname]);

  useEffect(() => {
    const sync = () => {
      const next = readLocation();
      locationRef.current = next;
      setLocation(next);
    };
    const handlePopState = (event: PopStateEvent) => {
      if ((event as PopStateEvent & { garfish?: boolean }).garfish) return;
      const destination = readLocation();
      if (!draftGuardRef.current?.dirty) {
        sync();
        return;
      }
      window.history.pushState(null, "", locationHref(locationRef.current));
      const pending = { ...destination, replace: true };
      pendingNavigationRef.current = pending;
      setPendingNavigation(pending);
    };
    window.addEventListener("popstate", handlePopState);
    window.addEventListener(HOST_LOCATION_EVENT, sync);
    return () => {
      window.removeEventListener("popstate", handlePopState);
      window.removeEventListener(HOST_LOCATION_EVENT, sync);
    };
  }, []);

  useEffect(() => {
    if (!draftGuard?.dirty) return;
    const beforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", beforeUnload);
    return () => window.removeEventListener("beforeunload", beforeUnload);
  }, [draftGuard?.dirty]);

  const commitNavigation = useCallback((target: PendingDraftNavigation) => {
    if (sameLocation(locationRef.current, target)) return;
    window.history[target.replace ? "replaceState" : "pushState"](null, "", locationHref(target));
    window.dispatchEvent(new Event(HOST_LOCATION_EVENT));
  }, []);

  const setDraftGuard = useCallback((state?: HostDraftGuardState) => {
    draftGuardRef.current = state;
    setDraftGuardState(state);
  }, []);

  const navigate = useCallback(
    (to: NavigateTarget, options?: NavigateOptions) => {
      const target: PendingDraftNavigation = {
        pathname: currentPath(to),
        search: "",
        hash: "",
        replace: options?.replace ?? (typeof to === "object" && to.replace) ?? false
      };
      if (sameLocation(locationRef.current, target)) return;

      if (draftGuardRef.current?.dirty) {
        pendingNavigationRef.current = target;
        setPendingNavigation(target);
        return;
      }
      commitNavigation(target);
    },
    [commitNavigation]
  );

  const clearPendingNavigation = useCallback(() => {
    pendingNavigationRef.current = undefined;
    setPendingNavigation(undefined);
  }, []);

  const stayOnCurrentRoute = useCallback(() => {
    clearPendingNavigation();
  }, [clearPendingNavigation]);

  const discardDraftAndNavigate = useCallback(() => {
    const target = pendingNavigationRef.current;
    setDraftGuard(undefined);
    clearPendingNavigation();
    if (target) commitNavigation(target);
  }, [clearPendingNavigation, commitNavigation, setDraftGuard]);

  const saveDraftAndNavigate = useCallback(async () => {
    const guard = draftGuardRef.current;
    const target = pendingNavigationRef.current;
    if (!guard?.save || !target) {
      throw new Error(t("当前表单没有可用的保存操作"));
    }
    await guard.save();
    setDraftGuard(undefined);
    clearPendingNavigation();
    commitNavigation(target);
  }, [clearPendingNavigation, commitNavigation, setDraftGuard]);

  const value = useMemo<HostNavigationValue>(
    () => ({
      ...location,
      navigate,
      draftGuard,
      draftNavigationPending: Boolean(pendingNavigation),
      setDraftGuard,
      stayOnCurrentRoute,
      discardDraftAndNavigate,
      saveDraftAndNavigate
    }),
    [
      discardDraftAndNavigate,
      draftGuard,
      location,
      navigate,
      pendingNavigation,
      saveDraftAndNavigate,
      setDraftGuard,
      stayOnCurrentRoute
    ]
  );

  return (
    <HostNavigationContext.Provider value={value}>
      {children}
    </HostNavigationContext.Provider>
  );
}

export function useHostNavigation() {
  const context = useContext(HostNavigationContext);
  if (!context) {
    throw new Error("useHostNavigation must be used inside HostNavigationProvider");
  }
  return context;
}

export function HostLink({
  to,
  params,
  replace,
  onClick,
  target,
  ...props
}: AnchorHTMLAttributes<HTMLAnchorElement> & {
  to: string;
  params?: Record<string, string | number>;
  replace?: boolean;
}) {
  const { navigate } = useHostNavigation();
  const href = buildRoutePath(to, params);
  const activate = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    if (event.defaultPrevented || event.button !== 0 || target === "_blank") return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    navigate({ to, params, replace });
  };
  return <a {...props} href={href} target={target} onClick={activate} />;
}

export function HostDraftGuard() {
  const {
    draftGuard,
    draftNavigationPending,
    saveDraftAndNavigate,
    stayOnCurrentRoute,
    discardDraftAndNavigate
  } = useHostNavigation();
  const dialogRef = useRef<HTMLElement>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!draftNavigationPending) {
      setError("");
      return;
    }
    let frame = window.requestAnimationFrame(() => {
      dialogRef.current?.setAttribute("role", "alertdialog");
      frame = window.requestAnimationFrame(() => {
        dialogRef.current
          ?.querySelector<HTMLButtonElement>('[data-slot="dialog-actions"] button:not([disabled])')
          ?.focus({ preventScroll: true });
      });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [draftNavigationPending]);

  const saveAndLeave = async () => {
    if (saving) return;
    setSaving(true);
    setError("");
    try {
      await saveDraftAndNavigate();
    } catch (reason) {
      setError(formatError(reason));
    } finally {
      setSaving(false);
    }
  };

  return (
    <SlDialog
      ref={dialogRef}
      open={draftNavigationPending}
      onOpenChange={(open) => {
        if (!open && !saving) stayOnCurrentRoute();
      }}
      title={t("有未保存的修改")}
      description={t("对「{name}」的修改尚未保存。离开后，这些修改将丢失。", {
        name: draftGuard?.resourceName || t("当前 Task")
      })}
      size="md"
      closeOnBackdrop={!saving}
      className="task-draft-confirmation"
      actions={
        <>
          <Button variant="quiet" disabled={saving} onClick={stayOnCurrentRoute}>
            {t("继续编辑")}
          </Button>
          <Button
            variant="quiet"
            disabled={saving}
            onClick={discardDraftAndNavigate}
          >
            {t("放弃修改")}
          </Button>
          <Button
            variant="primary"
            pending={saving}
            disabled={saving || !draftGuard?.save}
            onClick={() => void saveAndLeave()}
          >
            {t("保存并离开")}
          </Button>
        </>
      }
    >
      <div className="task-draft-body" aria-busy={saving}>
        {error ? <InlineError>{error}</InlineError> : null}
      </div>
    </SlDialog>
  );
}
