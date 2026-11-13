import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getSession } from '@/lib/auth'

export async function GET() {
  try {
    const session = await getSession()
    const user = session?.user

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    let consumer = await prisma.consumer.findUnique({
      where: { userId: user.id },
    })

    if (!consumer) {
      // If admin or test user without consumer record, find first consumer
      consumer = await prisma.consumer.findFirst()
      if (!consumer) {
        return NextResponse.json({ success: true, needs: [] })
      }
    }

    const needs = await prisma.consumerNeed.findMany({
      where: { consumerId: consumer.id, isActive: true },
      include: {
        crop: true,
        season: true,
      },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json({ success: true, needs })
  } catch (error) {
    console.error('Fetch consumer needs error:', error)
    return NextResponse.json({ error: 'Failed to fetch needs' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getSession()
    const user = session?.user

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    let consumer = await prisma.consumer.findUnique({
      where: { userId: user.id },
    })

    if (!consumer) {
      // Create consumer profile if not present
      const firstSociety = await prisma.apartmentSociety.findFirst()
      if (!firstSociety) {
        return NextResponse.json({ error: 'No apartment society found' }, { status: 400 })
      }
      consumer = await prisma.consumer.create({
        data: {
          userId: user.id,
          societyId: firstSociety.id,
        },
      })
    }

    const body = await request.json()
    const { cropId, seasonId, quantityKgPerWeek, notes } = body

    if (!cropId || !seasonId) {
      return NextResponse.json({ error: 'Crop and season are required' }, { status: 400 })
    }

    const need = await prisma.consumerNeed.create({
      data: {
        consumerId: consumer.id,
        seasonId,
        cropId,
        quantityKgPerWeek: quantityKgPerWeek ? parseFloat(quantityKgPerWeek) : null,
        notes: notes || null,
        isActive: true,
      },
      include: {
        crop: true,
      },
    })

    return NextResponse.json({ success: true, need })
  } catch (error: any) {
    console.error('Create consumer need error:', error)
    return NextResponse.json({ error: error.message || 'Failed to save need' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json({ error: 'ID is required' }, { status: 400 })
    }

    await prisma.consumerNeed.delete({
      where: { id },
    })

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error('Delete need error:', error)
    return NextResponse.json({ error: error.message || 'Failed to remove need' }, { status: 500 })
  }
}

