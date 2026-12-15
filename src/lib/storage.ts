const TOKEN_KEY = 'cms.token'
const SITE_KEY = 'cms.siteId'

/**
 * Token lives in sessionStorage: it survives reloads but not the browser
 * session, and it is never logged anywhere.
 */
export const tokenStore = {
  get: () => sessionStorage.getItem(TOKEN_KEY),
  set: (t: string) => sessionStorage.setItem(TOKEN_KEY, t),
  clear: () => sessionStorage.removeItem(TOKEN_KEY),
}

export const sitePrefStore = {
  get: () => localStorage.getItem(SITE_KEY),
  set: (id: string) => localStorage.setItem(SITE_KEY, id),
}
