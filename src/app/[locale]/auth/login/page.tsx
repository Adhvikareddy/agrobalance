'use client'

import { useState, use } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { useTranslations } from 'next-intl'
import Link from 'next/link'

export default function LoginPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = use(params)
  const t = useTranslations('auth')
  const router = useRouter()
  const pathname = usePathname()

  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, password }),
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.error || t('loginFailed'))
        setLoading(false)
        return
      }

      // Redirect to dashboard on success
      router.push(`/${locale}/dashboard`)
    } catch {
      setError(t('loginFailed'))
      setLoading(false)
    }
  }

  const otherLocale = locale === 'en' ? 'te' : 'en'
  const otherLocaleName = locale === 'en' ? 'తెలుగు' : 'English'

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center px-4">
      {/* Logo / Brand */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-20 h-20 bg-green-700 rounded-full mb-4">
          <svg
            className="w-10 h-10 text-white"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        </div>
        <h1 className="text-3xl font-bold text-green-800">AgroBalance</h1>
        <p className="text-lg text-gray-600 mt-1">
          {t('subtitle')}
        </p>
      </div>

      {/* Login Form */}
      <div className="w-full max-w-md">
        <div className="card">
          <h2 className="text-2xl font-bold text-gray-900 text-center mb-6">
            {t('loginTitle')}
          </h2>

          {error && (
            <div className="bg-red-50 border-2 border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4 text-base font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="phone" className="label-field">
                {t('phone')}
              </label>
              <input
                id="phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder={t('phonePlaceholder')}
                className="input-field"
                required
                autoComplete="tel"
              />
            </div>

            <div>
              <label htmlFor="password" className="label-field">
                {t('password')}
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t('passwordPlaceholder')}
                className="input-field"
                required
                autoComplete="current-password"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full"
            >
              {loading ? t('loggingIn') : t('login')}
            </button>
          </form>
        </div>

        {/* Language Switcher */}
        <div className="text-center mt-6">
          <Link
            href={pathname.replace(`/${locale}`, `/${otherLocale}`)}
            className="text-lg font-semibold text-green-700 hover:text-green-800 underline"
          >
            {otherLocaleName}
          </Link>
        </div>
      </div>
    </div>
  )
}
