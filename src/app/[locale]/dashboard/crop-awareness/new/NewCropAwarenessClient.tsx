'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import FormField from '@/components/ui/FormField'

interface Option {
  id: string
  name: string
}

export default function NewCropAwarenessClient({
  crops,
  locale,
}: {
  crops: Option[]
  locale: string
}) {
  const router = useRouter()

  const [cropId, setCropId] = useState(crops[0]?.id || '')
  const [growingDuration, setGrowingDuration] = useState('60–75 days from transplanting')
  const [waterNeeds, setWaterNeeds] = useState('Moderate, regular irrigation every 5–7 days. Avoid waterlogging.')
  const [careNotes, setCareNotes] = useState('Requires staking during flowering and organic pest monitoring.')
  const [suitableSeason, setSuitableSeason] = useState('Rabi & Early Summer')
  const [availabilityNote, setAvailabilityNote] = useState('Harvested fresh this week from Chevella & Moinabad clusters following winter sowing.')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const res = await fetch('/api/crop-awareness', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cropId,
          growingDuration,
          waterNeeds,
          careNotes,
          suitableSeason,
          availabilityNote,
        }),
      })

      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Failed to submit crop awareness content')
        setLoading(false)
        return
      }

      router.push(`/${locale}/dashboard/crop-awareness`)
      router.refresh()
    } catch {
      setError('Connection error')
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="card max-w-3xl mx-auto space-y-6">
      <div className="border-b pb-4">
        <h2 className="text-2xl font-bold text-gray-900">
          {locale === 'te' ? 'పంట అవగాహన సమాచారాన్ని నమోదు చేయండి' : 'Enter Crop Awareness Content'}
        </h2>
        <p className="text-gray-600 mt-1">
          {locale === 'te'
            ? 'ఈ కంటెంట్ వ్యవసాయ నిపుణుడి/సమీక్షకుడి ద్వారా ఆమోదించబడిన తర్వాత మాత్రమే వినియోగదారులకు కనిపిస్తుంది.'
            : 'Submitted facts will be reviewed by an agricultural officer/faculty before consumer publication.'}
        </p>
      </div>

      {error && <div className="bg-red-50 text-red-700 p-4 rounded-xl font-medium">{error}</div>}

      <div className="space-y-4">
        <FormField
          label={locale === 'te' ? 'పంటను ఎంచుకోండి' : 'Select Crop'}
          name="cropId"
          value={cropId}
          onChange={(e) => setCropId(e.target.value)}
          options={crops.map((c) => ({ value: c.id, label: c.name }))}
          required
        />

        <FormField
          label={locale === 'te' ? 'ఇది ఇప్పుడు ఎందుకు అందుబాటులో ఉంది?' : 'Why It Is Available Now (Short Note)'}
          name="availabilityNote"
          value={availabilityNote}
          onChange={(e) => setAvailabilityNote(e.target.value)}
          multiline
          rows={2}
          required
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            label={locale === 'te' ? 'పెరిగే కాలం' : 'Growing Duration'}
            name="growingDuration"
            value={growingDuration}
            onChange={(e) => setGrowingDuration(e.target.value)}
            required
          />
          <FormField
            label={locale === 'te' ? 'అనుకూల సీజన్' : 'Suitable Season'}
            name="suitableSeason"
            value={suitableSeason}
            onChange={(e) => setSuitableSeason(e.target.value)}
            required
          />
        </div>

        <FormField
          label={locale === 'te' ? 'నీరు మరియు సంరక్షణ అవసరాలు' : 'Water and Care Needs'}
          name="waterNeeds"
          value={waterNeeds}
          onChange={(e) => setWaterNeeds(e.target.value)}
          multiline
          rows={2}
          required
        />

        <FormField
          label={locale === 'te' ? 'అదనపు గమనికలు' : 'Additional Care Notes'}
          name="careNotes"
          value={careNotes}
          onChange={(e) => setCareNotes(e.target.value)}
          multiline
          rows={2}
        />
      </div>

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
          {loading ? 'Submitting...' : locale === 'te' ? 'సమీక్షకుడి ఆమోదం కోసం సమర్పించండి' : 'Submit for Reviewer Approval'}
        </button>
      </div>
    </form>
  )
}

