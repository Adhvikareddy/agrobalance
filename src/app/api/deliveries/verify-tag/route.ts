import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const code = searchParams.get('code')

    if (!code) {
      return NextResponse.json({ error: 'Tag code is required' }, { status: 400 })
    }

    const lot = await prisma.harvestLot.findUnique({
      where: { tagCode: code },
      include: {
        crop: true,
        season: true,
        farmer: {
          include: {
            user: true,
            cluster: true,
          },
        },
        deliveries: {
          include: {
            society: true,
            recordedBy: { select: { name: true } },
          },
        },
      },
    })

    if (!lot) {
      return NextResponse.json({ error: 'Lot tag not found' }, { status: 404 })
    }

    // Get configurable produce label
    const labelSetting = await prisma.systemSetting.findUnique({
      where: { key: 'default_label' },
    })
    const produceLabel = labelSetting?.value || 'fresh, locally grown, traceable'

    // Respect farmer recorded consent
    const farmerName = lot.farmer.consentName
      ? lot.farmer.user.name
      : 'Local Smallholder Farmer (Privacy Protected)'

    const locationName = lot.farmer.consentLocation
      ? `${lot.farmer.village}, ${lot.farmer.cluster.name}`
      : `${lot.farmer.cluster.mandal} Mandal Cluster`

    return NextResponse.json({
      success: true,
      tagCode: lot.tagCode,
      cropNameEn: lot.crop.nameEn,
      cropNameTe: lot.crop.nameTe,
      category: lot.crop.category,
      quantityKg: lot.quantityKg,
      pickedAt: lot.pickedAt,
      produceLabel,
      origin: {
        farmerName,
        clusterName: lot.farmer.cluster.name,
        mandal: lot.farmer.cluster.mandal,
        location: locationName,
        soilType: lot.farmer.soilType || 'Local Soil',
        waterAvailability: lot.farmer.waterAvailability || 'Local Water',
      },
      deliveries: lot.deliveries.map((d) => ({
        societyName: d.society.name,
        area: d.society.area,
        deliveryDate: d.deliveryDate,
      })),
    })
  } catch (error) {
    console.error('Verify tag error:', error)
    return NextResponse.json({ error: 'Failed to verify lot tag' }, { status: 500 })
  }
}

