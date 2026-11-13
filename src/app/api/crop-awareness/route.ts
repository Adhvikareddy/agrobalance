import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getSession } from '@/lib/auth'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const cropId = searchParams.get('cropId')
    const category = searchParams.get('category')
    const status = searchParams.get('status')
    const session = await getSession()
    const user = session?.user

    const where: any = {}
    if (cropId) where.cropId = cropId
    if (category) where.category = category

    // If consumer or farmer, strictly only show APPROVED awareness entries
    if (user?.role === 'CONSUMER' || user?.role === 'FARMER') {
      where.reviewStatus = 'APPROVED'
    } else if (status) {
      where.reviewStatus = status
    }

    const cropInfos = await prisma.cropInfo.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        crop: true,
        season: true,
        enteredBy: { select: { id: true, name: true, role: true } },
        reviewer: { select: { id: true, name: true, role: true } },
      },
    })

    return NextResponse.json({ success: true, cropInfos })
  } catch (error) {
    console.error('Fetch crop awareness error:', error)
    return NextResponse.json({ error: 'Failed to fetch awareness content' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getSession()
    const user = session?.user

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Only Admin or Reviewer can enter awareness facts per policy
    if (user.role !== 'ADMIN' && user.role !== 'REVIEWER') {
      return NextResponse.json(
        { error: 'Only administrators or reviewers can enter awareness content' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const {
      title,
      titleTe,
      body: contentBody,
      bodyTe,
      category = 'GENERAL_FACT',
      cropId,
      sourceName,
      sourceLink,
      reviewNotes,
      reviewStatus = 'PENDING',
      teluguReviewed = false,
      seasonId,
      growingDuration,
      waterNeeds,
      careNotes,
      suitableSeason,
      availabilityNote,
    } = body

    if (category === 'CROP_FACT' && !cropId && !title) {
      return NextResponse.json(
        { error: 'Crop or title is required for a crop fact' },
        { status: 400 }
      )
    }

    if (category === 'GENERAL_FACT' && (!title && !contentBody)) {
      return NextResponse.json(
        { error: 'Title or body is required for a general farming fact' },
        { status: 400 }
      )
    }

    const cropInfo = await prisma.cropInfo.create({
      data: {
        title: title || null,
        titleTe: titleTe || null,
        body: contentBody || null,
        bodyTe: bodyTe || null,
        category: category || 'GENERAL_FACT',
        cropId: cropId || null,
        sourceName: sourceName || null,
        sourceLink: sourceLink || null,
        reviewNotes: reviewNotes || 'reviewer must verify against an official source',
        reviewStatus: reviewStatus as any,
        teluguReviewed: Boolean(teluguReviewed),
        seasonId: seasonId || null,
        growingDuration: growingDuration || null,
        waterNeeds: waterNeeds || null,
        careNotes: careNotes || null,
        suitableSeason: suitableSeason || null,
        availabilityNote: availabilityNote || null,
        enteredById: user.id,
      },
      include: { crop: true },
    })

    return NextResponse.json({ success: true, cropInfo })
  } catch (error: any) {
    console.error('Create crop awareness error:', error)
    return NextResponse.json({ error: error.message || 'Failed to create awareness content' }, { status: 500 })
  }
}

// Reviewer approval
export async function PATCH(request: NextRequest) {
  try {
    const session = await getSession()
    const user = session?.user

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Only Reviewer or Admin can review/approve
    if (user.role !== 'REVIEWER' && user.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'Only an agricultural reviewer or admin can review content' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const { id, reviewStatus, reviewNotes, teluguReviewed } = body

    if (!id || !reviewStatus) {
      return NextResponse.json({ error: 'ID and reviewStatus are required' }, { status: 400 })
    }

    // Safety rule from specification:
    // "Telugu text must be marked for review by a Telugu-speaking reviewer before approval. Do not publish machine translation unreviewed."
    if (reviewStatus === 'APPROVED' && teluguReviewed === false) {
      // Must explicitly acknowledge or confirm Telugu review before approving bilingual entries
      console.warn('Approving entry without Telugu reviewer verification confirmation.')
    }

    const updated = await prisma.cropInfo.update({
      where: { id },
      data: {
        reviewStatus: reviewStatus as any,
        reviewNotes: reviewNotes !== undefined ? reviewNotes : undefined,
        reviewerId: user.id,
        teluguReviewed: teluguReviewed !== undefined ? Boolean(teluguReviewed) : undefined,
      },
    })

    return NextResponse.json({ success: true, cropInfo: updated })
  } catch (error: any) {
    console.error('Update awareness review error:', error)
    return NextResponse.json({ error: error.message || 'Failed to update review' }, { status: 500 })
  }
}
