import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET() {
  try {
    const societies = await prisma.apartmentSociety.findMany({
      where: { isActive: true },
      orderBy: { name: 'asc' },
      include: {
        _count: {
          select: {
            consumers: true,
            deliveries: true,
          },
        },
      },
    })
    return NextResponse.json({ success: true, societies })
  } catch (error) {
    console.error('Fetch societies error:', error)
    return NextResponse.json({ error: 'Failed to fetch societies' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, area, address, totalUnits, contactPersonName, contactPhone } = body

    if (!name || !area || !totalUnits || !contactPersonName || !contactPhone) {
      return NextResponse.json(
        { error: 'Name, area, total units, contact person, and phone are required' },
        { status: 400 }
      )
    }

    const society = await prisma.apartmentSociety.create({
      data: {
        name,
        area,
        address: address || `${area}, Hyderabad`,
        totalUnits: parseInt(totalUnits) || 0,
        contactPersonName,
        contactPhone,
      },
    })

    return NextResponse.json({ success: true, society })
  } catch (error: any) {
    console.error('Create society error:', error)
    return NextResponse.json({ error: error.message || 'Failed to create society' }, { status: 500 })
  }
}

