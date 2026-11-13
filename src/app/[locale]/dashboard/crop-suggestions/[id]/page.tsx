import React from 'react'
import { notFound } from 'next/navigation'
import prisma from '@/lib/prisma'
import { getSession } from '@/lib/auth'
import SuggestionDetailClient from './SuggestionDetailClient'

export default async function SuggestionDetailPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>
}) {
  const { locale, id } = await params
  const session = await getSession()
  const user = session!.user

  const suggestion = await prisma.cropSuggestion.findUnique({
    where: { id },
    include: {
      farmer: { include: { user: true, cluster: true } },
      season: true,
      intern: { include: { user: true } },
      reviewer: { include: { user: true } },
      feedback: {
        include: { feedbackBy: true },
        orderBy: { createdAt: 'asc' },
      },
    },
  })

  if (!suggestion) {
    notFound()
  }

  // If farmer, must be approved
  if (user.role === 'FARMER' && suggestion.reviewStatus !== 'APPROVED') {
    notFound()
  }

  return (
    <SuggestionDetailClient
      suggestion={suggestion}
      currentRole={user.role}
      locale={locale}
    />
  )
}

