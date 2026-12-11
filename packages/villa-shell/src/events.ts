/** 同一别墅内尺寸／户型写入后通知各页重建；跨方案切换不串稿。 */

export type ShellEvent =
  | { type: "scheme-changed"; schemeId: string }
  | { type: "dimensions-changed"; schemeId: string }
  | { type: "layout-changed"; schemeId: string }
  | { type: "invalidate"; schemeId: string; reason?: string };

type Listener = (event: ShellEvent) => void;

const listeners = new Set<Listener>();

export function subscribeShell(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function publishShell(event: ShellEvent) {
  for (const listener of listeners) listener(event);
}

/** 尺寸或户型提交后调用：场地／户型／图纸共用脏标记。 */
export function markSchemeDirty(schemeId: string, kind: "dimensions" | "layout" | "all" = "all") {
  if (kind === "dimensions" || kind === "all") {
    publishShell({ type: "dimensions-changed", schemeId });
  }
  if (kind === "layout" || kind === "all") {
    publishShell({ type: "layout-changed", schemeId });
  }
  publishShell({ type: "invalidate", schemeId, reason: kind });
}
