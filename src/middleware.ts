import createMiddleware from 'next-intl/middleware'
import { NextRequest, NextResponse } from 'next/server'
import { locales, defaultLocale } from '@/i18n/config'

const intlMiddleware = createMiddleware({
  locales,
  defaultLocale,
  localePrefix: 'always',
})

export default function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Run next-intl middleware first for locale detection/routing
  const response = intlMiddleware(request)

  // Check if the path is a dashboard route that requires auth
  const isDashboardRoute = locales.some(
    (locale) => pathname.startsWith(`/${locale}/dashboard`)
  )

  // Allow auth routes without authentication
  const isAuthRoute = locales.some(
    (locale) => pathname.startsWith(`/${locale}/auth`)
  )

  if (isDashboardRoute && !isAuthRoute) {
    const token = request.cookies.get('auth-token')?.value

    if (!token) {
      // Extract locale from the path
      const locale = locales.find((l) => pathname.startsWith(`/${l}`)) || defaultLocale
      const loginUrl = new URL(`/${locale}/auth/login`, request.url)
      return NextResponse.redirect(loginUrl)
    }
  }

  return response
}

export const config = {
  matcher: ['/(te|en)/:path*', '/'],
}
