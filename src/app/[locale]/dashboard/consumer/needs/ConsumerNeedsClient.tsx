'use client'

import React, { useState } from 'react'
import FormField from '@/components/ui/FormField'
import AudioButton from '@/components/ui/AudioButton'

interface NeedItem {
  id: string
  cropId: string
  quantityKgPerWeek: number | null
  notes: string | null
  crop: {
    id: string
    nameEn: string
    nameTe: string
    category: string
  }
}

interface CropOption {
  id: string
  name: string
  category: string
}

interface ConsumerNeedsClientProps {
  initialNeeds: NeedItem[]
  crops: CropOption[]
  activeSeasonId: string
  societyName: string
  locale: string
}

export default function ConsumerNeedsClient({
  initialNeeds,
  crops,
  activeSeasonId,
  societyName,
  locale,
}: ConsumerNeedsClientProps) {
  const [needs, setNeeds] = useState<NeedItem[]>(initialNeeds)
  const [selectedCropId, setSelectedCropId] = useState(crops[0]?.id || '')
  const [quantity, setQuantity] = useState('2')
  const [notes, setNotes] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleAddNeed = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const res = await fetch('/api/consumer/needs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cropId: selectedCropId,
          seasonId: activeSeasonId,
          quantityKgPerWeek: quantity,
          notes,
        }),
      })

      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Failed to save crop need')
        setLoading(false)
        return
      }

      setNeeds([data.need, ...needs])
      setNotes('')
      setLoading(false)
    } catch {
      setError('Connection error')
      setLoading(false)
    }
  }

  const handleRemoveNeed = async (id: string) => {
    try {
      const res = await fetch(`/api/consumer/needs?id=${id}`, {
        method: 'DELETE',
      })
      if (res.ok) {
        setNeeds(needs.filter((n) => n.id !== id))
      }
    } catch (err) {
      console.error(err)
    }
  }

  const audioText =
    locale === 'te'
      ? `మీరు కోరుకున్న కూరగాయల జాబితా. కనీస కమిట్‌మెంట్ లేదు, స్థిర పరిమాణం లేదు. మీరు ఎప్పుడైనా పంటలను మార్చవచ్చు లేదా తొలగించవచ్చు.`
      : `Your selected produce needs. No minimum commitment, no fixed quantity, and you can change anytime.`

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title">
            {locale === 'te' ? 'నాకు కావలసిన తాజా కూరగాయలు' : 'My Weekly Produce Needs'}
          </h1>
          <p className="text-gray-600 mt-1">
            📍 {locale === 'te' ? 'మీ గేటెడ్ సొసైటీ' : 'Your Community'}:{' '}
            <strong className="text-green-800">{societyName}</strong>
          </p>
        </div>

        <AudioButton
          textToSpeak={audioText}
          lang={locale as 'te' | 'en'}
          label={locale === 'te' ? 'వినండి' : 'Listen'}
        />
      </div>

      {/* Variable Basket Notice per specification:
          "Consumers pick their requirements from the crops listed as available, or buy on the spot. No minimum commitment, no fixed quantity, and they can change anytime. Farmers are notified how much consumers want, and may sell that much, more, or to anyone else." */}
      <div className="card bg-green-50 border-2 border-green-300 p-5">
        <div className="flex items-start gap-3">
          <span className="text-3xl">🧺</span>
          <div className="space-y-1">
            <h3 className="font-bold text-green-950 text-lg">
              {locale === 'te' ? 'స్థిర పరిమాణం లేని వేరియబుల్ బాస్కెట్ సూత్రం' : 'Variable Basket — No Forced Fixed Box'}
            </h3>
            <p className="text-sm text-green-900 leading-relaxed font-medium">
              {locale === 'te'
                ? 'వినియోగదారులు అందుబాటులో ఉన్న పంటల నుండి తమ అవసరాలను ఎంచుకోవచ్చు లేదా అక్కడికక్కడే కొనుగోలు చేయవచ్చు. కనీస కమిట్‌మెంట్ లేదు, స్థిర పరిమాణం లేదు మరియు ఎప్పుడైనా మార్చుకోవచ్చు. రైతులు వినియోగదారులు ఎంత కోరుకుంటున్నారో తెలుసుకుంటారు మరియు పండిన దాని ప్రకారం సరఫరా చేస్తారు.'
                : 'Consumers pick their requirements from crops listed as available, or buy on the spot. No minimum commitment, no fixed quantity, and you can change anytime. Farmers are notified how much consumers want, and may sell that much, more, or to anyone else.'}
            </p>
          </div>
        </div>
      </div>

      {/* Add new crop need */}
      <form onSubmit={handleAddNeed} className="card bg-white space-y-4 border-2">
        <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
          <span>➕</span>
          <span>{locale === 'te' ? 'కూరగాయను ఎంచుకోండి' : 'Add Produce Need'}</span>
        </h2>

        {error && <div className="bg-red-50 text-red-700 p-3 rounded-lg font-medium">{error}</div>}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <FormField
            label={locale === 'te' ? 'పంటను ఎంచుకోండి' : 'Select Crop'}
            name="cropId"
            value={selectedCropId}
            onChange={(e) => setSelectedCropId(e.target.value)}
            options={crops.map((c) => ({ value: c.id, label: c.name }))}
            required
          />
          <FormField
            label={locale === 'te' ? 'ఆశించే పరిమాణం (కేజీ/వారం - ఐచ్ఛికం)' : 'Approx Weekly Need (kg - optional)'}
            name="quantity"
            type="number"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            placeholder="e.g. 2"
          />
          <FormField
            label={locale === 'te' ? 'గమనికలు (ఐచ్ఛికం)' : 'Notes / Preferences'}
            name="notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="e.g. Prefer ripe tomatoes"
          />
        </div>

        <div className="flex justify-end pt-2">
          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? 'Adding...' : locale === 'te' ? 'జాబితాకు జోడించండి' : 'Add to My Needs'}
          </button>
        </div>
      </form>

      {/* Existing Needs List */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold text-gray-900">
          {locale === 'te' ? 'ప్రస్తుతం మీ జాబితాలో ఉన్న పంటలు' : 'My Current Notified Produce Requests'}
        </h2>

        {needs.length === 0 ? (
          <div className="card text-center py-10 text-gray-500 text-lg">
            {locale === 'te'
              ? 'మీ జాబితాలో ఇంకా పంటలు ఏవీ జోడించలేదు. పై ఫారమ్ ద్వారా కావలసిన కూరగాయలను ఎంచుకోండి.'
              : 'You have not selected any crops yet. Use the form above to add your weekly produce requirements.'}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {needs.map((n) => (
              <div key={n.id} className="card border-2 hover:border-green-300 transition-colors space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-xl font-bold text-green-900">
                      {locale === 'te' ? n.crop.nameTe : n.crop.nameEn}
                    </h3>
                    <p className="text-xs text-gray-400 capitalize">
                      {locale === 'te' ? n.crop.nameEn : n.crop.nameTe} • {n.crop.category}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveNeed(n.id)}
                    className="text-red-500 hover:text-red-700 text-lg p-1"
                    title={locale === 'te' ? 'తొలగించు' : 'Remove'}
                  >
                    🗑️
                  </button>
                </div>

                <div className="bg-gray-50 p-3 rounded-lg flex items-center justify-between text-sm">
                  <span className="text-gray-600 font-medium">
                    {locale === 'te' ? 'పరిమాణం' : 'Weekly Quantity'}:
                  </span>
                  <span className="font-bold text-green-800 text-base">
                    {n.quantityKgPerWeek ? `${n.quantityKgPerWeek} kg` : 'Variable / Flexible'}
                  </span>
                </div>

                {n.notes && (
                  <p className="text-xs text-gray-500 italic">“{n.notes}”</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

