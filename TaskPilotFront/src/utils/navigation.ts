const basePath = import.meta.env.BASE_URL.replace(/\/$/, '')

export function navigate(to: string, options: { replace?: boolean } = {}): void {
  const method = options.replace ? 'replaceState' : 'pushState'
  const path = to.startsWith('/') ? to : `/${to}`
  window.history[method]({}, '', `${basePath}${path}`)
  window.dispatchEvent(new PopStateEvent('popstate'))
}
