'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import AudioButton from '@/components/ui/AudioButton'

interface LotItem {
  id: string
  tagCode: string
  quantityKg: number
  pickedAt: string
  crop: {
    nameEn: string
    nameTe: string
  }
  farmer: {
    user: { name: string }
    cluster: { name: string }
  }
  deliveries: Array<{
    id: string
    deliveryDate: string
    quantityKg: number
    society: { name: string; area: string }
    receipts: Array<{
      id: string
      quantityKg: number
      consumer: { user: { name: string } }
    }>
  }>
}

export default function DeliveriesClient({
  initialLots,
  produceLabel,
  locale,
}: {
  initialLots: LotItem[]
  produceLabel: string
  locale: string
}) {
  const [lots, setLots] = useState<LotItem[]>(initialLots)
  const [selectedDeliveryId, setSelectedDeliveryId] = useState<string | null>(null)
  const [receiptConsumerId, setReceiptConsumerId] = useState('')
  const [receiptQty, setReceiptQty] = useState('2')
  const [receiptLoading, setReceiptLoading] = useState(false)
  const [receiptMsg, setReceiptMsg] = useState('')

  // Consumers list for recording receipt
  const [consumers, setConsumers] = useState<any[]>([])

  const openReceiptModal = (deliveryId: string) => {
    setSelectedDeliveryId(deliveryId)
    setReceiptMsg('')
    fetch('/api/users?role=CONSUMER')
      .then((r) => r.json())
      .then((d) => {
        if (d.success) setConsumers(d.users || [])
      })
      .catch(() => {})
  }

  const handleRecordReceipt = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedDeliveryId || !receiptConsumerId) return

    setReceiptLoading(true)
    try {
      const res = await fetch(`/api/deliveries/${selectedDeliveryId}/receipts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          consumerId: receiptConsumerId,
          quantityKg: receiptQty,
        }),
      })

      if (res.ok) {
        setReceiptMsg(
          locale === 'te'
            ? 'ఇంటి రసీదు (కుటుంబం) విజయవంతంగా నమోదైంది!'
            : 'Household receipt recorded! Added to Families Reached count.'
        )
        // Refresh lots
        fetch('/api/deliveries')
          .then((r) => r.json())
          .then((d) => {
            if (d.success) setLots(d.lots)
          })
      }
    } finally {
      setReceiptLoading(false)
    }
  }

  const audioText =
    locale === 'te'
      ? `డెలివరీలు మరియు పునర్వినియోగ లాట్ QR ట్యాగ్‌ల నిర్వహణ. ఉత్పత్తులు అన్‌ప్యాక్ చేయబడి పంపిణీ చేయబడతాయి. లేబుల్: ${produceLabel}.`
      : `Deliveries and QR lot tag tracking. Produce is delivered fresh and unpacked with reusable crate QR tags.`

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title">
            {locale === 'te' ? 'డెలివరీలు & పునర్వినియోగ QR లాట్ ట్యాగ్‌లు' : 'Deliveries & Traceable QR Lot Tags'}
          </h1>
          <p className="text-gray-600 mt-1">
            {locale === 'te'
              ? 'ప్యాకింగ్ లేకుండా మార్కెట్ శైలిలో డెలివరీ. పునర్వినియోగ క్రేట్ ట్యాగ్ ద్వారా పొలం మరియు కోసిన సమయం ధృవీకరణ.'
              : 'Produce delivered unpacked with QR tags linking to farm and picking timestamp.'}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <AudioButton
            textToSpeak={audioText}
            lang={locale as 'te' | 'en'}
            label={locale === 'te' ? 'వినండి' : 'Listen'}
          />
          <Link
            href={`/${locale}/dashboard/deliveries/new`}
            className="btn-primary"
          >
            <span>🏷️</span> {locale === 'te' ? 'తాజా లాట్ నమోదు & QR జెనరేట్' : 'Record Lot & Generate QR'}
          </Link>
        </div>
      </div>

      {/* Produce Labeling rule */}
      <div className="card bg-green-50 border-2 border-green-300 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <p className="font-bold text-green-950 text-base">
          🏷️ {locale === 'te' ? 'ఉత్పత్తి లేబుల్' : 'Default Configurable Produce Label'}:{' '}
          <span className="font-extrabold text-green-800">“{produceLabel}”</span>
        </p>
        <span className="text-xs text-gray-500">
          Rule: Reusable crate/lot QR tag shows farm & picking time.
        </span>
      </div>

      {/* Lots Table */}
      <div className="table-container">
        <table className="min-w-full divide-y-2 divide-gray-200 text-left text-base">
          <thead className="bg-gray-100 text-gray-800">
            <tr>
              <th className="px-6 py-4 font-bold">{locale === 'te' ? 'QR ట్యాగ్ కోడ్' : 'QR Lot Tag'}</th>
              <th className="px-6 py-4 font-bold">{locale === 'te' ? 'పంట' : 'Crop'}</th>
              <th className="px-6 py-4 font-bold">{locale === 'te' ? 'రైతు / క్లస్టర్' : 'Origin Farm'}</th>
              <th className="px-6 py-4 font-bold">{locale === 'te' ? 'కోసిన సమయం' : 'Picked At'}</th>
              <th className="px-6 py-4 font-bold">{locale === 'te' ? 'పరిమాణం' : 'Quantity'}</th>
              <th className="px-6 py-4 font-bold">{locale === 'te' ? 'డెలివరీ సొసైటీ' : 'Destination'}</th>
              <th className="px-6 py-4 font-bold">{locale === 'te' ? 'చేరిన కుటుంబాలు' : 'Families Reached'}</th>
              <th className="px-6 py-4 font-bold">{locale === 'te' ? 'చర్యలు' : 'Action'}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 bg-white">
            {lots.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-6 py-8 text-center text-gray-500 text-lg">
                  {locale === 'te' ? 'లాట్ ట్యాగ్‌లు ఏవీ నమోదు కాలేదు.' : 'No harvest lots recorded yet.'}
                </td>
              </tr>
            ) : (
              lots.map((lot) => {
                const delivery = lot.deliveries[0]
                const receiptsCount = delivery?.receipts?.length || 0

                return (
                  <tr key={lot.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 font-mono font-bold text-green-900">
                      {lot.tagCode}
                    </td>
                    <td className="px-6 py-4 font-bold text-gray-900">
                      {locale === 'te' ? lot.crop.nameTe : lot.crop.nameEn}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <p className="font-semibold text-gray-800">{lot.farmer.user.name}</p>
                      <p className="text-xs text-gray-400">{lot.farmer.cluster.name}</p>
                    </td>
                    <td className="px-6 py-4 text-xs text-gray-600">
                      {new Date(lot.pickedAt).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 font-bold text-green-800">{lot.quantityKg} kg</td>
                    <td className="px-6 py-4 text-sm">
                      {delivery ? (
                        <div>
                          <p className="font-semibold text-gray-800">{delivery.society.name}</p>
                          <p className="text-xs text-gray-400">{delivery.society.area}</p>
                        </div>
                      ) : (
                        <span className="text-xs text-gray-400">At Hub / Local</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className="badge badge-green font-bold text-sm">
                        {receiptsCount}
                      </span>
                    </td>
                    <td className="px-6 py-4 flex flex-col gap-1.5">
                      <Link
                        href={`/${locale}/dashboard/deliveries/verify?code=${lot.tagCode}`}
                        className="btn-secondary btn-sm text-xs text-center"
                      >
                        🔍 {locale === 'te' ? 'ధృవీకరించు' : 'Verify'}
                      </Link>

                      {delivery && (
                        <button
                          type="button"
                          onClick={() => openReceiptModal(delivery.id)}
                          className="btn-primary btn-sm text-xs py-1 px-2.5"
                        >
                          + {locale === 'te' ? 'కుటుంబ రసీదు' : 'Record Receipt'}
                        </button>
                      )}
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Record Receipt Modal */}
      {selectedDeliveryId && (
        <div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex items-center justify-center p-4">
          <div className="card max-w-lg w-full space-y-4 bg-white">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-xl font-bold text-gray-900">
                {locale === 'te' ? 'ఇంటి రసీదు నమోదు (చేరిన కుటుంబం)' : 'Record Household Receipt'}
              </h3>
              <button
                type="button"
                onClick={() => setSelectedDeliveryId(null)}
                className="text-gray-500 hover:text-gray-700 text-xl font-bold"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-gray-600">
              Rule: &quot;Families reached (count only households that actually received produce, as recorded in the platform)&quot;
            </p>

            {receiptMsg && (
              <div className="bg-green-50 border-2 border-green-300 text-green-900 p-3 rounded-lg font-bold text-sm">
                ✓ {receiptMsg}
              </div>
            )}

            <form onSubmit={handleRecordReceipt} className="space-y-4">
              <div>
                <label className="label-field text-sm">
                  {locale === 'te' ? 'వినియోగదారుడు (గృహం)' : 'Recipient Household (Consumer)'}
                </label>
                <select
                  value={receiptConsumerId}
                  onChange={(e) => setReceiptConsumerId(e.target.value)}
                  className="input-field bg-white"
                  required
                >
                  <option value="">-- Select Consumer --</option>
                  {consumers.map((u) => (
                    <option key={u.id} value={u.consumer?.id || u.id}>
                      {u.name} ({u.consumer?.society?.name || u.phone})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="label-field text-sm">
                  {locale === 'te' ? 'అందుకున్న పరిమాణం (కేజీ)' : 'Received Quantity (kg)'}
                </label>
                <input
                  type="number"
                  value={receiptQty}
                  onChange={(e) => setReceiptQty(e.target.value)}
                  className="input-field"
                  required
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedDeliveryId(null)}
                  className="btn-secondary btn-sm"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={receiptLoading}
                  className="btn-primary btn-sm"
                >
                  {receiptLoading ? 'Saving...' : locale === 'te' ? 'రసీదు నమోదు చేయండి' : 'Record Family Receipt'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

