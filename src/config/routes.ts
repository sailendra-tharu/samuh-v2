export const routes = {
  dashboard: '/dashboard',
  login: '/',
  members: '/members',
  savings: '/savings',
  loans: '/loans',
  investment: '/investment',
  profitAndLoss: '/profit-and-loss',
} as const

export type AppRoute = (typeof routes)[keyof typeof routes]
