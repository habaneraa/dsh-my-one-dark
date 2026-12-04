/** Coalesce mode changes outside the synchronous theme/change dispatch.
 * Otherwise a nested publish can present snapshot B before an outer stale A reaches ui-layout.
 */
export function installColorLayer(ctx, source, pairs) {
  let alive = true;
  let mounted = false;
  let queued = false;
  let removeLayer;
  const sync = snapshot => {
    if (!alive) return;
    if (snapshot.active.colorScheme === 'dark') {
      if (mounted) return;
      removeLayer = ctx.theme.overrideTokens(source, pairs);
      mounted = true;
    } else if (removeLayer) {
      // A theme/change listener can throw after DSH removes the layer. Keep the
      // disposer for light-mode retries, but reinstall on the next dark switch.
      mounted = false;
      removeLayer();
      removeLayer = undefined;
    }
  };
  const schedule = () => {
    if (!alive || queued) return;
    queued = true;
    queueMicrotask(() => {
      queued = false;
      if (alive) sync(ctx.theme.getTheme());
    });
  };
  const unlisten = ctx.on('theme/change', schedule);
  try {
    sync(ctx.theme.getTheme());
  } catch (error) {
    alive = false;
    unlisten();
    throw error;
  }
  return () => {
    if (!alive) return;
    alive = false;
    unlisten();
    const remove = removeLayer;
    removeLayer = undefined;
    remove?.();
  };
}

/** Own only a stylesheet, never application nodes or another plugin's styles. */
export function installStyles(document, source, css) {
  if (!document?.head) throw new Error(source + ': document.head is unavailable');
  const style = document.createElement('style');
  style.setAttribute('data-dsh-theme', source);
  style.textContent = css;
  document.head.appendChild(style);
  return () => style.remove();
}

export function applyTheme(ctx, document, source, pairs, css) {
  ctx.effect(() => installColorLayer(ctx, source, pairs), source + ': dark color layer');
  ctx.effect(() => installStyles(document, source, css), source + ': scoped theme stylesheet');
}
