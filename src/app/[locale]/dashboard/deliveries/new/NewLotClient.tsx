'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import FormField from '@/components/ui/FormField'

interface Option {
  id: string
  name: string
}

export default function NewLotClient({
  farmers,
  crops,
  seasons,
  societies,
  locale,
}: {
  farmers: Option[]
  crops: Option[]
  seasons: Option[]
  societies: Option[]
  locale: string
}) {
  const router = useRouter()

  const [farmerId, setFarmerId] = useState(farmers[0]?.id || '')
  const [cropId, setCropId] = useState(crops[0]?.id || '')
  const [seasonId, setSeasonId] = useState(seasons[0]?.id || '')
  const [quantityKg, setQuantityKg] = useState('50')
  const [pickedAt, setPickedAt] = useState(new Date().toISOString().slice(0, 16))
  const [societyId, setSocietyId] = useState(societies[0]?.id || '')
  const [deliveryDate, setDeliveryDate] = useState(new Date().toISOString().slice(0, 10))
  const [notes, setNotes] = useState('Fresh picked morning lot')

  const [generatedTag, setGeneratedTag] = useState<string | null>(null)
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null)

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleCreateLot = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const res = await fetch('/api/deliveries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          farmerId,
          cropId,
          seasonId,
          quantityKg,
          pickedAt,
          societyId: societyId || null,
          deliveryDate,
          notes,
        }),
      })

      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Failed to record lot')
        setLoading(false)
        return
      }

      setGeneratedTag(data.lot.tagCode)
      setQrDataUrl(data.qrDataUrl)
      setLoading(false)
    } catch {
      setError('Connection error')
      setLoading(false)
    }
  }

  return (
    <div className="card max-w-3xl mx-auto space-y-6">
      <div className="border-b pb-4">
        <h2 className="text-2xl font-bold text-gray-900">
          {locale === 'te' ? 'తాజా పంట లాట్ నమోదు & QR ట్యాగ్ జెనరేట్' : 'Record Fresh Harvest Lot & Generate QR Tag'}
        </h2>
        <p className="text-gray-600 mt-1">
          {locale === 'te'
            ? 'ఉత్పత్తులు ప్యాక్ చేయబడవు. పునర్వినియోగ క్రేట్ లేదా లాట్ ట్యాగ్‌పై ఈ QR కోడ్ అతికించబడుతుంది.'
            : 'Produce is delivered unpacked. QR code attaches to the reusable crate or lot tag.'}
        </p>
      </div>

      {error && <div className="bg-red-50 text-red-700 p-4 rounded-xl font-medium">{error}</div>}

      {generatedTag && qrDataUrl ? (
        <div className="bg-green-50 border-2 border-green-400 p-6 rounded-2xl text-center space-y-4">
          <div className="inline-block bg-white p-4 rounded-2xl shadow-sm border border-green-200">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={qrDataUrl} alt="Lot QR Tag" className="w-56 h-56 mx-auto" />
          </div>

          <div>
            <span className="text-xs uppercase font-bold text-gray-500 block">QR Lot Tag Code</span>
            <p className="text-3xl font-black font-mono text-green-900 mt-1">{generatedTag}</p>
          </div>

          <p className="text-sm text-green-800 font-semibold max-w-md mx-auto">
            {locale === 'te'
              ? 'ఈ QR కోడ్ పునర్వినియోగ క్రేట్‌పై ఉంచబడుతుంది. వినియోగదారులు దీనిని స్కాన్ చేసి పొలం మరియు కోసిన సమయాన్ని చూడవచ్చు.'
              : 'This QR tag links directly to the farm source and harvest timestamp. Traceable by apartment consumers upon delivery.'}
          </p>

          <div className="flex justify-center gap-4 pt-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="btn-secondary"
            >
              🖨️ {locale === 'te' ? 'ప్రింట్ చేయండి' : 'Print QR Tag'}
            </button>
            <button
              type="button"
              onClick={() => {
                setGeneratedTag(null)
                setQrDataUrl(null)
                router.push(`/${locale}/dashboard/deliveries`)
              }}
              className="btn-primary"
            >
              {locale === 'te' ? 'డెలివరీల జాబితాకు వెళ్ళండి' : 'Go to Deliveries'}
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleCreateLot} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              label={locale === 'te' ? 'రైతు' : 'Harvesting Farmer'}
              name="farmerId"
              value={farmerId}
              onChange={(e) => setFarmerId(e.target.value)}
              options={farmers.map((f) => ({ value: f.id, label: f.name }))}
              required
            />
            <FormField
              label={locale === 'te' ? 'పంట' : 'Harvested Crop'}
              name="cropId"
              value={cropId}
              onChange={(e) => setCropId(e.target.value)}
              options={crops.map((c) => ({ value: c.id, label: c.name }))}
              required
            />
            <FormField
              label={locale === 'te' ? 'సీజన్' : 'Season'}
              name="seasonId"
              value={seasonId}
              onChange={(e) => setSeasonId(e.target.value)}
              options={seasons.map((s) => ({ value: s.id, label: s.name }))}
              required
            />
            <FormField
              label={locale === 'te' ? 'కోసిన పరిమాణం (కేజీ)' : 'Harvested Quantity (kg)'}
              name="quantityKg"
              type="number"
              value={quantityKg}
              onChange={(e) => setQuantityKg(e.target.value)}
              required
            />
          </div>

          <FormField
            label={locale === 'te' ? 'కోసిన తేదీ & సమయం' : 'Picking Date & Time'}
            name="pickedAt"
            type="datetime-local"
            value={pickedAt}
            onChange={(e) => setPickedAt(e.target.value)}
            required
          />

          {/* Delivery dispatch destination */}
          <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 space-y-3">
            <h3 className="font-bold text-gray-900 text-base">
              {locale === 'te' ? 'డెలివరీ గమ్యస్థానం (గేటెడ్ సొసైటీ)' : 'Destination Delivery & Consumer Alert'}
            </h3>
            <p className="text-xs text-gray-600">
              Selecting a society will notify all registered residents with the arrival date!
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                label={locale === 'te' ? 'అపార్ట్‌మెంట్ సొసైటీ' : 'Destination Society'}
                name="societyId"
                value={societyId}
                onChange={(e) => setSocietyId(e.target.value)}
                options={societies.map((s) => ({ value: s.id, label: s.name }))}
              />
              <FormField
                label={locale === 'te' ? 'డెలివరీ తేదీ' : 'Delivery Date to Society'}
                name="deliveryDate"
                type="date"
                value={deliveryDate}
                onChange={(e) => setDeliveryDate(e.target.value)}
              />
            </div>
          </div>

          <FormField
            label={locale === 'te' ? 'లాట్ గమనికలు' : 'Lot Notes'}
            name="notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />

          <div className="flex justify-end gap-4 pt-4 border-t">
            <button
              type="button"
              onClick={() => router.back()}
              className="btn-secondary"
            >
              {locale === 'te' ? 'రద్దు' : 'Cancel'}
            </button>
            <button
              type="submit"
              disabled={loading}
              className="btn-primary"
            >
              {loading ? 'Creating...' : locale === 'te' ? 'లాట్ సేవ్ చేసి QR ట్యాగ్ సృష్టించండి' : 'Save Lot & Generate QR Tag'}
            </button>
          </div>
        </form>
      )}
    </div>
  )
}

