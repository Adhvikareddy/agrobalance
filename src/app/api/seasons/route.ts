import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET() {
  try {
    const seasons = await prisma.season.findMany({
      orderBy: { startDate: 'desc' },
      include: {
        _count: {
          select: {
            cropPlans: true,
            needs: true,
            harvestLots: true,
          },
        },
      },
    })
    return NextResponse.json({ success: true, seasons })
  } catch (error) {
    console.error('Fetch seasons error:', error)
    return NextResponse.json({ error: 'Failed to fetch seasons' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, startDate, endDate, status = 'PLANNING' } = body

    if (!name || !startDate || !endDate) {
      return NextResponse.json(
        { error: 'Name, start date, and end date are required' },
        { status: 400 }
      )
    }

    const season = await prisma.season.create({
      data: {
        name,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        status,
      },
    })

    return NextResponse.json({ success: true, season })
  } catch (error: any) {
    console.error('Create season error:', error)
    return NextResponse.json({ error: error.message || 'Failed to create season' }, { status: 500 })
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json()
    const { id, status } = body

    if (!id || !status) {
      return NextResponse.json({ error: 'ID and status are required' }, { status: 400 })
    }

    const season = await prisma.season.update({
      where: { id },
      data: { status },
    })

    return NextResponse.json({ success: true, season })
  } catch (error: any) {
    console.error('Update season error:', error)
    return NextResponse.json({ error: error.message || 'Failed to update season' }, { status: 500 })
  }
}

