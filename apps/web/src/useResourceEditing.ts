import { useEffect, useRef, useState } from "react";

export function useResourceEditing(identity?: string) {
  const [saving, setSaving] = useState(false);
  const current = useRef(identity);
  current.current = identity;
  useEffect(() => { setSaving(false); }, [identity]);
  return { saving, setSaving, current };
}
