import { useCallback, useEffect, useRef } from "react";

import { useMicroAppRuntime } from "./shared/microfrontend/navigation";

export type DraftSaveHandler = () => Promise<void>;

export function useTaskDraftGuard(active: boolean, resourceName?: string) {
  const runtime = useMicroAppRuntime();
  const runtimeRef = useRef(runtime);
  const dirtyRef = useRef(false);
  const saveHandlerRef = useRef<DraftSaveHandler | undefined>(undefined);

  runtimeRef.current = runtime;

  const setDirty = useCallback((value: boolean) => {
    dirtyRef.current = value;
    runtimeRef.current.onDirtyChange?.(value);
  }, []);

  const registerSave = useCallback((handler: DraftSaveHandler | undefined) => {
    saveHandlerRef.current = handler;
    runtimeRef.current.registerDraftSave?.(handler);
  }, []);

  useEffect(() => {
    runtimeRef.current.setDraftResourceName?.(active ? resourceName : undefined);
  }, [active, resourceName]);

  useEffect(() => {
    if (active) return;
    dirtyRef.current = false;
    saveHandlerRef.current = undefined;
    runtimeRef.current.onDirtyChange?.(false);
    runtimeRef.current.registerDraftSave?.(undefined);
    runtimeRef.current.setDraftResourceName?.(undefined);
  }, [active]);

  useEffect(
    () => () => {
      runtimeRef.current.onDirtyChange?.(false);
      runtimeRef.current.registerDraftSave?.(undefined);
      runtimeRef.current.setDraftResourceName?.(undefined);
    },
    []
  );

  return { setDirty, registerSave };
}
