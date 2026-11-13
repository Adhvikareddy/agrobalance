import React from 'react'
import prisma from '@/lib/prisma'
import DeliveriesClient from './DeliveriesClient'

export default async function DeliveriesPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  const [lots, labelSetting] = await Promise.all([
    prisma.harvestLot.findMany({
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
    }),
    prisma.systemSetting.findUnique({
      where: { key: 'default_label' },
    }),
  ])

  const produceLabel = labelSetting?.value || 'fresh, locally grown, traceable'

  const formattedLots = lots.map((l) => ({
    id: l.id,
    tagCode: l.tagCode,
    quantityKg: l.quantityKg,
    pickedAt: l.pickedAt.toISOString(),
    crop: {
      nameEn: l.crop.nameEn,
      nameTe: l.crop.nameTe,
    },
    farmer: {
      user: { name: l.farmer.user.name },
      cluster: { name: l.farmer.cluster.name },
    },
    deliveries: l.deliveries.map((d) => ({
      id: d.id,
      deliveryDate: d.deliveryDate.toISOString(),
      quantityKg: d.quantityKg,
      society: {
        name: d.society.name,
        area: d.society.area,
      },
      receipts: d.receipts.map((r) => ({
        id: r.id,
        quantityKg: r.quantityKg,
        consumer: { user: { name: r.consumer.user.name } },
      })),
    })),
  }))

  return (
    <DeliveriesClient
      initialLots={formattedLots}
      produceLabel={produceLabel}
      locale={locale}
    />
  )
}

