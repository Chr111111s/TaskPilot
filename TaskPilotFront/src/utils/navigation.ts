export function navigate(to: string, options: { replace?: boolean } = {}): void {
  const method = options.replace ? 'replaceState' : 'pushState'
  window.history[method]({}, '', to)
  window.dispatchEvent(new PopStateEvent('popstate'))
}
