import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET() {
  try {
    const clusters = await prisma.villageCluster.findMany({
      where: { isActive: true },
      orderBy: { name: 'asc' },
      include: {
        _count: {
          select: {
            farmers: true,
            coordinators: true,
          },
        },
      },
    })
    return NextResponse.json({ success: true, clusters })
  } catch (error) {
    console.error('Fetch clusters error:', error)
    return NextResponse.json({ error: 'Failed to fetch clusters' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, mandal, villages, latitude, longitude } = body

    if (!name || !mandal) {
      return NextResponse.json(
        { error: 'Cluster name and mandal are required' },
        { status: 400 }
      )
    }

    const villagesArray = Array.isArray(villages)
      ? villages
      : typeof villages === 'string'
      ? villages.split(',').map((v: string) => v.trim()).filter(Boolean)
      : []

    const cluster = await prisma.villageCluster.create({
      data: {
        name,
        mandal,
        villages: villagesArray,
        latitude: latitude ? parseFloat(latitude) : null,
        longitude: longitude ? parseFloat(longitude) : null,
      },
    })

    return NextResponse.json({ success: true, cluster })
  } catch (error: any) {
    console.error('Create cluster error:', error)
    return NextResponse.json({ error: error.message || 'Failed to create cluster' }, { status: 500 })
  }
}

