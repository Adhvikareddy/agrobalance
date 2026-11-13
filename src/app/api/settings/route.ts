import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET() {
  try {
    const [systemSettings, areaSettings, clusters, societies] = await Promise.all([
      prisma.systemSetting.findMany({ orderBy: { key: 'asc' } }),
      prisma.areaSetting.findMany({ orderBy: { key: 'asc' } }),
      prisma.villageCluster.findMany({ select: { id: true, name: true } }),
      prisma.apartmentSociety.findMany({ select: { id: true, name: true, area: true } }),
    ])

    return NextResponse.json({
      success: true,
      systemSettings,
      areaSettings,
      clusters,
      societies,
    })
  } catch (error) {
    console.error('Fetch settings error:', error)
    return NextResponse.json({ error: 'Failed to fetch settings' }, { status: 500 })
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json()
    const { key, value } = body

    if (!key) {
      return NextResponse.json({ error: 'Key is required' }, { status: 400 })
    }

    const updated = await prisma.systemSetting.upsert({
      where: { key },
      update: { value: String(value ?? '') },
      create: {
        key,
        value: String(value ?? ''),
        description: 'Custom editable setting',
        category: 'general',
      },
    })

    return NextResponse.json({ success: true, setting: updated })
  } catch (error: any) {
    console.error('Update setting error:', error)
    return NextResponse.json({ error: error.message || 'Failed to update setting' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { areaType, areaId, key, value, description } = body

    if (!areaType || !areaId || !key) {
      return NextResponse.json({ error: 'areaType, areaId, and key are required' }, { status: 400 })
    }

    const areaSetting = await prisma.areaSetting.upsert({
      where: {
        areaType_areaId_key: {
          areaType,
          areaId,
          key,
        },
      },
      update: { value: String(value ?? '') },
      create: {
        areaType,
        areaId,
        key,
        value: String(value ?? ''),
        description: description || 'Area override setting',
      },
    })

    return NextResponse.json({ success: true, areaSetting })
  } catch (error: any) {
    console.error('Create area setting error:', error)
    return NextResponse.json({ error: error.message || 'Failed to save area setting' }, { status: 500 })
  }
}

