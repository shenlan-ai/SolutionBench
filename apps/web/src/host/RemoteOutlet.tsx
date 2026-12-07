import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

import { api } from "../api";
import { t, useI18n } from "../i18n";
import { useHostNavigation } from "../shared/microfrontend/HostNavigationProvider";
import { MicroAppRuntimeProvider } from "../shared/microfrontend/navigation";
import { resolveSidebarRoute } from "../shared/microfrontend/routes";
import type { MicroAppProps, SidebarAppId } from "../shared/microfrontend/types";
import { Button, InlineError, LoadingState } from "../ui";
import {
  mountGarfishRemote,
  type MountRemote,
  type RemoteMountHandle
} from "./garfish-runtime";

export type RemoteOutletStatus = {
  state: "loading" | "ready" | "error";
  appId: SidebarAppId;
  error?: unknown;
};

type RemoteOutletProps = {
  mountRemote?: MountRemote;
  retryToken?: number;
  onRetry?: () => void;
  onStatusChange?: (status: RemoteOutletStatus) => void;
};

type DraftState = {
  dirty: boolean;
  resourceName?: string;
  save?: () => Promise<void>;
};

type RemoteContent = {
  runId: number;
  appId: SidebarAppId;
  node: ReactNode;
};

export function RemoteOutlet({
  mountRemote = mountGarfishRemote,
  retryToken = 0,
  onRetry,
  onStatusChange
}: RemoteOutletProps) {
  const { pathname, navigate, setDraftGuard } = useHostNavigation();
  const { language } = useI18n();
  const queryClient = useQueryClient();
  const route = resolveSidebarRoute(pathname);
  const [localRetryToken, setLocalRetryToken] = useState(0);
  const [status, setStatus] = useState<RemoteOutletStatus>({
    state: "loading",
    appId: route.app.appId
  });
  const [remoteContent, setRemoteContent] = useState<RemoteContent | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const handleRef = useRef<RemoteMountHandle | undefined>(undefined);
  const readyRef = useRef(false);
  const runRef = useRef(0);
  const pendingUnmountRef = useRef<Promise<void>>(Promise.resolve());
  const draftRef = useRef<DraftState>({ dirty: false });
  const statusCallbackRef = useRef(onStatusChange);
  const runtimeRef = useRef({ pathname, language, navigate, queryClient });
  const setDraftGuardRef = useRef(setDraftGuard);

  statusCallbackRef.current = onStatusChange;
  runtimeRef.current = { pathname, language, navigate, queryClient };
  setDraftGuardRef.current = setDraftGuard;

  const publishDraft = useCallback((runId: number) => {
    if (runRef.current !== runId) return;
    const draft = draftRef.current;
    setDraftGuardRef.current(draft.dirty ? draft : undefined);
  }, []);

  const buildRuntimeProps = useCallback((runId: number, app = route.app): MicroAppProps => {
    const runtime = runtimeRef.current;
    return {
      appId: app.appId,
      basename: app.routePrefix,
      pathname: runtime.pathname,
      locale: runtime.language,
      api,
      queryClient: runtime.queryClient,
      navigate: runtime.navigate,
      renderRemoteContent: (content) => {
        if (runRef.current !== runId) return;
        setRemoteContent({ runId, appId: app.appId, node: content });
      },
      clearRemoteContent: () => {
        if (runRef.current !== runId) return;
        setRemoteContent((current) => current?.runId === runId ? null : current);
      },
      onDirtyChange: (dirty) => {
        draftRef.current = { ...draftRef.current, dirty };
        publishDraft(runId);
      },
      registerDraftSave: (save) => {
        draftRef.current = { ...draftRef.current, save };
        publishDraft(runId);
      },
      setDraftResourceName: (resourceName) => {
        draftRef.current = { ...draftRef.current, resourceName };
        publishDraft(runId);
      },
      onRemoteError: (error) => {
        if (runRef.current !== runId) return;
        const next = { state: "error" as const, appId: app.appId, error };
        setRemoteContent((current) => current?.runId === runId ? null : current);
        setStatus(next);
        statusCallbackRef.current?.(next);
      }
    };
  }, [publishDraft, route.app]);

  const enqueueUnmount = (handle: RemoteMountHandle) => {
    const previous = pendingUnmountRef.current.catch(() => undefined);
    pendingUnmountRef.current = previous
      .then(() => handle.unmount())
      .catch(() => undefined);
  };

  const retry = () => {
    setLocalRetryToken((value) => value + 1);
    onRetry?.();
  };

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const runId = runRef.current + 1;
    runRef.current = runId;
    readyRef.current = false;
    handleRef.current = undefined;
    setRemoteContent(null);
    draftRef.current = { dirty: false };
    setDraftGuardRef.current(undefined);

    const updateStatus = (next: RemoteOutletStatus) => {
      if (runRef.current !== runId) return;
      setStatus(next);
      statusCallbackRef.current?.(next);
    };

    updateStatus({ state: "loading", appId: route.app.appId });

    const run = async () => {
      await pendingUnmountRef.current;
      if (runRef.current !== runId) return;

      let handle: RemoteMountHandle;
      try {
        handle = mountRemote({
          app: route.app,
          container,
          props: buildRuntimeProps(runId)
        });
      } catch (error) {
        updateStatus({ state: "error", appId: route.app.appId, error });
        return;
      }

      handleRef.current = handle;
      if (runRef.current !== runId) {
        enqueueUnmount(handle);
        return;
      }

      try {
        await handle.ready;
        if (runRef.current !== runId) return;
        readyRef.current = true;
        await handle.update(buildRuntimeProps(runId));
        if (runRef.current !== runId) return;
        updateStatus({ state: "ready", appId: route.app.appId });
      } catch (error) {
        if (runRef.current === runId) {
          setRemoteContent(null);
          updateStatus({ state: "error", appId: route.app.appId, error });
        }
      }
    };

    void run();

    return () => {
      if (runRef.current === runId) runRef.current += 1;
      readyRef.current = false;
      setRemoteContent((current) => current?.runId === runId ? null : current);
      setDraftGuardRef.current(undefined);
      const handle = handleRef.current;
      handleRef.current = undefined;
      if (handle) enqueueUnmount(handle);
    };
  }, [buildRuntimeProps, localRetryToken, mountRemote, retryToken, route.app]);

  useEffect(() => {
    if (!readyRef.current) return;
    const handle = handleRef.current;
    if (!handle) return;
    const runId = runRef.current;
    void handle.update(buildRuntimeProps(runId)).catch((error) => {
      if (runRef.current !== runId) return;
      const next = { state: "error" as const, appId: route.app.appId, error };
      setStatus(next);
      statusCallbackRef.current?.(next);
    });
  }, [buildRuntimeProps, language, navigate, pathname, queryClient, route.app]);

  const visibleStatus =
    status.appId === route.app.appId
      ? status
      : { state: "loading" as const, appId: route.app.appId };
  const visibleContent =
    remoteContent?.runId === runRef.current && remoteContent.appId === route.app.appId
      ? remoteContent
      : null;
  const activeRuntime = buildRuntimeProps(runRef.current, route.app);

  return (
    <div
      className="remote-outlet"
      data-remote-app={route.app.appId}
      data-remote-state={visibleStatus.state}
    >
      <div
        ref={containerRef}
        className="remote-stage"
        aria-busy={visibleStatus.state === "loading"}
      >
        {visibleContent ? (
          <MicroAppRuntimeProvider value={activeRuntime}>
            {visibleContent.node}
          </MicroAppRuntimeProvider>
        ) : null}
      </div>
      {visibleStatus.state === "loading" ? (
        <div className="remote-overlay">
          <LoadingState text={`${t("正在加载")} · ${t(route.app.caption)}`} />
        </div>
      ) : null}
      {visibleStatus.state === "error" ? (
        <div className="remote-overlay remote-error" role="alert">
          <InlineError>{t("页面暂时无法加载，请检查连接后重试。")}</InlineError>
          <Button variant="quiet" onClick={retry}>{t("重试")}</Button>
        </div>
      ) : null}
    </div>
  );
}
