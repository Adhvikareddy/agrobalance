import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET() {
  try {
    const crops = await prisma.crop.findMany({
      where: { isActive: true },
      orderBy: { nameEn: 'asc' },
    })
    return NextResponse.json({ success: true, crops })
  } catch (error) {
    console.error('Fetch crops error:', error)
    return NextResponse.json({ error: 'Failed to fetch crops' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { nameEn, nameTe, category, typicalYieldPerAcre, typicalGrowingDays } = body

    if (!nameEn || !nameTe || !category) {
      return NextResponse.json(
        { error: 'English name, Telugu name, and category are required' },
        { status: 400 }
      )
    }

    const crop = await prisma.crop.create({
      data: {
        nameEn,
        nameTe,
        category,
        typicalYieldPerAcre: typicalYieldPerAcre ? parseFloat(typicalYieldPerAcre) : null,
        typicalGrowingDays: typicalGrowingDays ? parseInt(typicalGrowingDays) : null,
      },
    })

    return NextResponse.json({ success: true, crop })
  } catch (error: any) {
    console.error('Create crop error:', error)
    return NextResponse.json({ error: error.message || 'Failed to create crop' }, { status: 500 })
  }
}

