import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { matchSchemeToAllFarmers, rematchAllFarmersAndSchemes } from '@/lib/schemes'

export async function GET() {
  try {
    const schemes = await prisma.governmentScheme.findMany({
      where: { isActive: true },
      orderBy: { createdAt: 'desc' },
      include: {
        matches: {
          include: {
            farmer: {
              include: {
                user: true,
                cluster: true,
              },
            },
          },
        },
      },
    })
    return NextResponse.json({ success: true, schemes })
  } catch (error) {
    console.error('Fetch schemes error:', error)
    return NextResponse.json({ error: 'Failed to fetch schemes' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      name,
      description,
      eligibilityRules,
      dataFields,
      category,
      department,
      benefitSummary,
      conditions,
      howToApply,
    } = body

    if (!name || !description) {
      return NextResponse.json(
        { error: 'Scheme name and description are required' },
        { status: 400 }
      )
    }

    const rulesData = {
      rules: Array.isArray(eligibilityRules) ? eligibilityRules : [],
      category: category || 'Agriculture Welfare',
      department: department || 'Department of Agriculture',
      benefitSummary: benefitSummary || '',
      conditions: Array.isArray(conditions) ? conditions : [],
      howToApply: howToApply || '',
    }

    const scheme = await prisma.governmentScheme.create({
      data: {
        name,
        description,
        eligibilityRules: rulesData as any,
        dataFields: Array.isArray(dataFields) ? dataFields : [],
        isActive: true,
      },
    })

    // Automatically check all existing farmers for eligibility and create FarmerSchemeMatch
    const matchedCount = await matchSchemeToAllFarmers(scheme.id)

    return NextResponse.json({ success: true, scheme, matchedFarmers: matchedCount })
  } catch (error: any) {
    console.error('Create scheme error:', error)
    return NextResponse.json({ error: error.message || 'Failed to create scheme' }, { status: 500 })
  }
}

export async function PUT() {
  try {
    const result = await rematchAllFarmersAndSchemes()
    return NextResponse.json({ success: true, ...result })
  } catch (error: any) {
    console.error('Rematch schemes error:', error)
    return NextResponse.json({ error: error.message || 'Failed to re-match schemes' }, { status: 500 })
  }
}
