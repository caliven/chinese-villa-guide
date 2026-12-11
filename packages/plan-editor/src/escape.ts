/** 轻量 HTML 转义，避免共享壳依赖各项目的 project-meta。 */
export function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, ch => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]!
  ));
}

export function formatMm(value: number) {
  return String(Math.round(value));
}
