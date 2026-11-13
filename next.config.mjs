import createNextIntlPlugin from 'next-intl/plugin'

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts')

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Prevent Next.js from ignoring the lock file; set the project root for Turbopack
  // turbopack: { root: __dirname },
}

export default withNextIntl(nextConfig)
