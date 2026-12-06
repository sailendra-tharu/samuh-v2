const AUTH_KEY = 'samuh-authenticated'

export function isAuthenticated() {
  return sessionStorage.getItem(AUTH_KEY) === 'true'
}

export function login() {
  sessionStorage.setItem(AUTH_KEY, 'true')
}

export function logout() {
  sessionStorage.removeItem(AUTH_KEY)
}
