export const ADMIN_COOKIE = 'chapuzon_admin_session'

export function getAdminCredentials() {
  return {
    username: process.env.ADMIN_USERNAME || 'alejandro',
    password: process.env.ADMIN_PASSWORD || 'chapuzon-admin',
    token: process.env.ADMIN_SESSION_TOKEN || 'chapuzon-local-session',
  }
}
