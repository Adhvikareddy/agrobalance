import React from 'react'
import VerifyTagClient from './VerifyTagClient'

export default async function VerifyTagPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>
  searchParams: Promise<{ code?: string }>
}) {
  const { locale } = await params
  const resolvedSearchParams = await searchParams
  return (
    <VerifyTagClient
      initialCode={resolvedSearchParams?.code || ''}
      locale={locale}
    />
  )
}

