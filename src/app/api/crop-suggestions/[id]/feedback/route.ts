import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getSession } from '@/lib/auth'

// @ts-ignore
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params

  try {
    const session = await getSession()
    const user = session?.user

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { feedbackText } = body

    if (!feedbackText) {
      return NextResponse.json({ error: 'Feedback text is required' }, { status: 400 })
    }

    const feedback = await prisma.suggestionFeedback.create({
      data: {
        suggestionId: id,
        feedbackById: user.id,
        feedbackText,
      },
      include: {
        feedbackBy: true,
      },
    })

    return NextResponse.json({ success: true, feedback })
  } catch (error: any) {
    console.error('Record feedback error:', error)
    return NextResponse.json({ error: error.message || 'Failed to record feedback' }, { status: 500 })
  }
}

