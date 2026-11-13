import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getSession } from '@/lib/auth'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const farmerId = searchParams.get('farmerId')
    const status = searchParams.get('status')
    const session = await getSession()
    const user = session?.user

    const where: any = {}
    if (farmerId) where.farmerId = farmerId
    if (status) where.reviewStatus = status

    // If a farmer is requesting, only show APPROVED suggestions per strict rule:
    // "A reviewer must approve them before a farmer sees them."
    if (user?.role === 'FARMER') {
      where.reviewStatus = 'APPROVED'
    }

    const suggestions = await prisma.cropSuggestion.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        farmer: {
          include: {
            user: true,
            cluster: true,
          },
        },
        season: true,
        intern: { include: { user: true } },
        reviewer: { include: { user: true } },
        feedback: {
          include: {
            feedbackBy: true,
          },
        },
      },
    })

    return NextResponse.json({ success: true, suggestions })
  } catch (error) {
    console.error('Fetch crop suggestions error:', error)
    return NextResponse.json({ error: 'Failed to fetch suggestions' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getSession()
    const user = session?.user

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const {
      farmerId,
      seasonId,
      suggestedCrops, // array of { cropId, cropName, rank, reason, benefits }
      soilInput,
      waterInput,
      sowingWindow,
      rainfallOutlook,
    } = body

    if (!farmerId || !seasonId || !suggestedCrops || suggestedCrops.length === 0) {
      return NextResponse.json(
        { error: 'Farmer, season, and ranked crop suggestions are required' },
        { status: 400 }
      )
    }

    // Identify intern ID (or fallback if admin)
    let intern = await prisma.intern.findUnique({
      where: { userId: user.id },
    })

    if (!intern) {
      // Find or create default intern profile
      const defaultIntern = await prisma.intern.findFirst()
      if (defaultIntern) {
        intern = defaultIntern
      } else {
        intern = await prisma.intern.create({
          data: {
            userId: user.id,
            university: 'Professor Jayashankar Telangana State Agricultural University',
          },
        })
      }
    }

    const suggestion = await prisma.cropSuggestion.create({
      data: {
        farmerId,
        seasonId,
        internId: intern.id,
        suggestedCrops,
        soilInput: soilInput || 'Standard local soil',
        waterInput: waterInput || 'Borewell / Local irrigation',
        sowingWindow: sowingWindow || 'Current month',
        rainfallOutlook: rainfallOutlook || 'Normal seasonal outlook with El Niño monitoring',
        reviewStatus: 'PENDING',
      },
    })

    return NextResponse.json({ success: true, suggestion })
  } catch (error: any) {
    console.error('Create crop suggestion error:', error)
    return NextResponse.json({ error: error.message || 'Failed to create suggestion' }, { status: 500 })
  }
}

// PATCH for Reviewer approval / rejection
export async function PATCH(request: NextRequest) {
  try {
    const session = await getSession()
    const user = session?.user

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { id, reviewStatus, reviewNotes } = body

    if (!id || !reviewStatus) {
      return NextResponse.json({ error: 'ID and reviewStatus are required' }, { status: 400 })
    }

    // Find reviewer
    let reviewer = await prisma.reviewer.findUnique({
      where: { userId: user.id },
    })

    const updated = await prisma.cropSuggestion.update({
      where: { id },
      data: {
        reviewStatus,
        reviewNotes: reviewNotes || null,
        reviewerId: reviewer?.id || null,
        reviewedAt: new Date(),
      },
    })

    // If approved, notify the farmer
    if (reviewStatus === 'APPROVED') {
      const fullSuggestion = await prisma.cropSuggestion.findUnique({
        where: { id },
        include: { farmer: true },
      })

      if (fullSuggestion) {
        await prisma.notification.create({
          data: {
            recipientId: fullSuggestion.farmer.userId,
            type: 'CROP_INFO',
            title: 'New Approved Crop Suggestions Ready',
            titleTe: 'కొత్తగా ఆమోదించబడిన పంట సూచనలు సిద్ధంగా ఉన్నాయి',
            message: 'Agricultural experts have reviewed and approved crop recommendations for your land. Check your dashboard.',
            messageTe: 'వ్యవసాయ నిపుణులు మీ భూమి కోసం పంట సిఫార్సులను సమీక్షించి ఆమోదించారు. మీ డాష్‌బోర్డ్‌లో చూడండి.',
          },
        })
      }
    }

    return NextResponse.json({ success: true, suggestion: updated })
  } catch (error: any) {
    console.error('Update suggestion review error:', error)
    return NextResponse.json({ error: error.message || 'Failed to update review' }, { status: 500 })
  }
}

