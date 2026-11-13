import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getSession } from '@/lib/auth'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const farmerId = searchParams.get('farmerId')
    const seasonId = searchParams.get('seasonId')
    const clusterId = searchParams.get('clusterId')

    const where: any = {}
    if (farmerId) where.farmerId = farmerId
    if (seasonId) where.seasonId = seasonId
    if (clusterId) where.farmer = { clusterId }

    const cropPlans = await prisma.farmerCropPlan.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        farmer: { include: { user: true, cluster: true } },
        crop: true,
        season: true,
        enteredBy: true,
      },
    })

    return NextResponse.json({ success: true, cropPlans })
  } catch (error) {
    console.error('Fetch crop plans error:', error)
    return NextResponse.json({ error: 'Failed to fetch crop plans' }, { status: 500 })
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
      cropId,
      acres,
      expectedYieldKg,
      status = 'PROPOSED',
      wasSuggested = false,
      followedSuggestion = false,
      plantedAt,
      expectedHarvestDate,
    } = body

    if (!farmerId || !seasonId || !cropId || !acres) {
      return NextResponse.json(
        { error: 'Farmer, season, crop, and acres are required' },
        { status: 400 }
      )
    }

    // Auto-compute expected yield if not provided
    let computedYield = expectedYieldKg ? parseFloat(expectedYieldKg) : null
    if (!computedYield) {
      const crop = await prisma.crop.findUnique({ where: { id: cropId } })
      if (crop?.typicalYieldPerAcre) {
        computedYield = parseFloat(acres) * crop.typicalYieldPerAcre
      }
    }

    // Auto-compute expected harvest date if plantedAt provided
    let computedHarvestDate = expectedHarvestDate ? new Date(expectedHarvestDate) : null
    if (!computedHarvestDate && plantedAt) {
      const crop = await prisma.crop.findUnique({ where: { id: cropId } })
      if (crop?.typicalGrowingDays) {
        const pDate = new Date(plantedAt)
        pDate.setDate(pDate.getDate() + crop.typicalGrowingDays)
        computedHarvestDate = pDate
      }
    }

    const plan = await prisma.farmerCropPlan.create({
      data: {
        farmerId,
        seasonId,
        cropId,
        acres: parseFloat(acres),
        expectedYieldKg: computedYield,
        status,
        enteredById: user.id,
        wasSuggested: Boolean(wasSuggested),
        followedSuggestion: Boolean(followedSuggestion),
        plantedAt: plantedAt ? new Date(plantedAt) : null,
        expectedHarvestDate: computedHarvestDate,
      },
      include: {
        farmer: { include: { user: true } },
        crop: true,
        season: true,
      },
    })

    return NextResponse.json({ success: true, cropPlan: plan })
  } catch (error: any) {
    console.error('Create crop plan error:', error)
    return NextResponse.json({ error: error.message || 'Failed to create crop plan' }, { status: 500 })
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json()
    const { id, status, actualYieldKg, plantedAt, harvestedAt } = body

    if (!id) {
      return NextResponse.json({ error: 'ID is required' }, { status: 400 })
    }

    const updated = await prisma.farmerCropPlan.update({
      where: { id },
      data: {
        status: status || undefined,
        actualYieldKg: actualYieldKg ? parseFloat(actualYieldKg) : undefined,
        plantedAt: plantedAt ? new Date(plantedAt) : undefined,
        harvestedAt: harvestedAt ? new Date(harvestedAt) : undefined,
      },
      include: {
        farmer: { include: { user: true } },
        crop: true,
      },
    })

    return NextResponse.json({ success: true, cropPlan: updated })
  } catch (error: any) {
    console.error('Update crop plan error:', error)
    return NextResponse.json({ error: error.message || 'Failed to update crop plan' }, { status: 500 })
  }
}

