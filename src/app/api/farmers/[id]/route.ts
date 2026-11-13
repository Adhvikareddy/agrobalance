import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params

  try {
    const farmer = await prisma.farmer.findUnique({
      where: { id },
      include: {
        user: true,
        cluster: true,
        coordinator: { include: { user: true } },
        cropPlans: { include: { crop: true, season: true } },
        schemeMatches: { include: { scheme: true } },
      },
    })

    if (!farmer) {
      return NextResponse.json({ error: 'Farmer not found' }, { status: 404 })
    }

    return NextResponse.json({ success: true, farmer })
  } catch (error) {
    console.error('Fetch farmer error:', error)
    return NextResponse.json({ error: 'Failed to fetch farmer' }, { status: 500 })
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params

  try {
    const body = await request.json()
    const {
      village,
      mandal,
      totalLandAcres,
      soilType,
      waterAvailability,
      notes,
      consentName,
      consentPhoto,
      consentLocation,
    } = body

    const updated = await prisma.farmer.update({
      where: { id },
      data: {
        village: village !== undefined ? village : undefined,
        mandal: mandal !== undefined ? mandal : undefined,
        totalLandAcres: totalLandAcres !== undefined ? parseFloat(totalLandAcres) : undefined,
        soilType: soilType !== undefined ? soilType : undefined,
        waterAvailability: waterAvailability !== undefined ? waterAvailability : undefined,
        notes: notes !== undefined ? notes : undefined,
        consentName: consentName !== undefined ? Boolean(consentName) : undefined,
        consentPhoto: consentPhoto !== undefined ? Boolean(consentPhoto) : undefined,
        consentLocation: consentLocation !== undefined ? Boolean(consentLocation) : undefined,
      },
    })

    return NextResponse.json({ success: true, farmer: updated })
  } catch (error: any) {
    console.error('Update farmer error:', error)
    return NextResponse.json({ error: error.message || 'Failed to update farmer' }, { status: 500 })
  }
}
