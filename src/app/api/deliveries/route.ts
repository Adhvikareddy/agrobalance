import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getSession } from '@/lib/auth'
import QRCode from 'qrcode'

export async function GET() {
  try {
    const lots = await prisma.harvestLot.findMany({
      orderBy: { pickedAt: 'desc' },
      include: {
        crop: true,
        farmer: {
          include: {
            user: true,
            cluster: true,
          },
        },
        deliveries: {
          include: {
            society: true,
            receipts: {
              include: {
                consumer: { include: { user: true } },
              },
            },
          },
        },
      },
    })

    return NextResponse.json({ success: true, lots })
  } catch (error) {
    console.error('Fetch deliveries error:', error)
    return NextResponse.json({ error: 'Failed to fetch deliveries' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getSession()
    const user = session?.user

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const {
      farmerId,
      cropId,
      seasonId,
      quantityKg,
      pickedAt,
      societyId,
      deliveryDate,
      notes,
    } = body

    if (!farmerId || !cropId || !seasonId || !quantityKg) {
      return NextResponse.json(
        { error: 'Farmer, crop, season, and quantity are required' },
        { status: 400 }
      )
    }

    // Generate unique lot tag code
    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '')
    const randomSuffix = Math.floor(1000 + Math.random() * 9000)
    const tagCode = `AGRI-${dateStr}-${randomSuffix}`

    // Create HarvestLot
    const lot = await prisma.harvestLot.create({
      data: {
        tagCode,
        farmerId,
        cropId,
        seasonId,
        quantityKg: parseFloat(quantityKg),
        pickedAt: pickedAt ? new Date(pickedAt) : new Date(),
        notes: notes || null,
      },
      include: {
        crop: true,
        farmer: { include: { user: true, cluster: true } },
      },
    })

    // If destination society is selected, record the Delivery
    let delivery = null
    if (societyId) {
      delivery = await prisma.delivery.create({
        data: {
          harvestLotId: lot.id,
          societyId,
          deliveryDate: deliveryDate ? new Date(deliveryDate) : new Date(),
          quantityKg: parseFloat(quantityKg),
          recordedById: user.id,
          notes: notes || null,
        },
        include: {
          society: true,
        },
      })

      // Send Harvest Alert notification to all consumers in this society
      const consumers = await prisma.consumer.findMany({
        where: { societyId },
        select: { userId: true },
      })

      const dDateStr = new Date(delivery.deliveryDate).toLocaleDateString()
      for (const c of consumers) {
        await prisma.notification.create({
          data: {
            recipientId: c.userId,
            type: 'HARVEST_ALERT',
            harvestLotId: lot.id,
            title: `Fresh Harvest Alert: ${lot.crop.nameEn}`,
            titleTe: `తాజా పంట కోత హెచ్చరిక: ${lot.crop.nameTe}`,
            message: `A fresh lot of ${lot.crop.nameEn} (${lot.quantityKg} kg) was picked and will reach your society on ${dDateStr}. Tag: ${tagCode}`,
            messageTe: `${lot.crop.nameTe} (${lot.quantityKg} కేజీలు) తాజాగా కోయబడింది మరియు ${dDateStr}న మీ సొసైటీకి చేరుతుంది. ట్యాగ్: ${tagCode}`,
          },
        })
      }
    }

    // Generate QR Code data URL
    const qrDataUrl = await QRCode.toDataURL(tagCode)

    return NextResponse.json({
      success: true,
      lot,
      delivery,
      qrDataUrl,
    })
  } catch (error: any) {
    console.error('Create harvest lot / delivery error:', error)
    return NextResponse.json({ error: error.message || 'Failed to record delivery' }, { status: 500 })
  }
}

