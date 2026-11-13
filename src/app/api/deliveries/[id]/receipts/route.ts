import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getSession } from '@/lib/auth'

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params

  try {
    const session = await getSession()
    const user = session?.user

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { consumerId, quantityKg } = body

    if (!consumerId || !quantityKg) {
      return NextResponse.json(
        { error: 'consumerId and quantityKg are required' },
        { status: 400 }
      )
    }

    const receipt = await prisma.consumerReceipt.create({
      data: {
        deliveryId: id,
        consumerId,
        quantityKg: parseFloat(quantityKg),
        receivedAt: new Date(),
        recordedById: user.id,
      },
      include: {
        consumer: { include: { user: true } },
      },
    })

    return NextResponse.json({ success: true, receipt })
  } catch (error: any) {
    console.error('Create receipt error:', error)
    return NextResponse.json({ error: error.message || 'Failed to record receipt' }, { status: 500 })
  }
}
