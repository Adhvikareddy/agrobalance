'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import FormField from '@/components/ui/FormField'

interface CoordinatorFarmerFormProps {
  locale: string
  clusterId: string
  clusterName: string
  coordinatorId: string
  crops: Array<{ id: string; name: string }>
}

export default function CoordinatorFarmerForm({
  locale,
  clusterId,
  clusterName,
  coordinatorId,
  crops,
}: CoordinatorFarmerFormProps) {
  const router = useRouter()

  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('farmer123')
  const [village, setVillage] = useState('')
  const [mandal, setMandal] = useState('Moinabad')
  const [totalLandAcres, setTotalLandAcres] = useState('2')
  const [soilType, setSoilType] = useState('Red Soil')
  const [waterAvailability, setWaterAvailability] = useState('Borewell')
  const [lastSeasonCropId, setLastSeasonCropId] = useState('')
  const [notes, setNotes] = useState('')

  // Recorded Consent
  const [consentName, setConsentName] = useState(false)
  const [consentPhoto, setConsentPhoto] = useState(false)
  const [consentLocation, setConsentLocation] = useState(false)

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const res = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          phone,
          password,
          role: 'FARMER',
          language: locale,
          clusterId,
          coordinatorId,
          village,
          mandal,
          totalLandAcres: parseFloat(totalLandAcres) || 0,
          soilType,
          waterAvailability,
          lastSeasonCropId: lastSeasonCropId || null,
          notes,
          consentName,
          consentPhoto,
          consentLocation,
        }),
      })

      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Failed to register farmer')
        setLoading(false)
        return
      }

      router.push(`/${locale}/dashboard/coordinator/farmers`)
      router.refresh()
    } catch {
      setError('Connection error')
      setLoading(false)
    }
  }

  const soilOptions = [
    { value: 'Red Soil', label: locale === 'te' ? 'ఎర్ర నేల (Red Soil)' : 'Red Soil' },
    { value: 'Black Cotton Soil', label: locale === 'te' ? 'నల్ల రేగడి నేల (Black Soil)' : 'Black Cotton Soil' },
    { value: 'Alluvial Soil', label: locale === 'te' ? 'ఒండ్రు నేల (Alluvial Soil)' : 'Alluvial Soil' },
    { value: 'Sandy Loam', label: locale === 'te' ? 'ఇసుక నేల (Sandy Loam)' : 'Sandy Loam' },
    { value: 'Clay Soil', label: locale === 'te' ? 'బంక నేల (Clay Soil)' : 'Clay Soil' },
  ]

  const waterOptions = [
    { value: 'Borewell', label: locale === 'te' ? 'బోరుబావి (Borewell)' : 'Borewell' },
    { value: 'Canal Irrigated', label: locale === 'te' ? 'కాలువ సేద్యం (Canal)' : 'Canal Irrigated' },
    { value: 'Tank Irrigated', label: locale === 'te' ? 'చెరువు సేద్యం (Tank)' : 'Tank Irrigated' },
    { value: 'Drip Irrigation', label: locale === 'te' ? 'బిందు సేద్యం (Drip)' : 'Drip Irrigation' },
    { value: 'Rain-fed', label: locale === 'te' ? 'వర్షాధారం (Rainfed)' : 'Rain-fed' },
  ]

  return (
    <form onSubmit={handleSubmit} className="card max-w-3xl mx-auto space-y-6">
      {error && (
        <div className="bg-red-50 border-2 border-red-200 text-red-700 p-4 rounded-xl font-medium">
          {error}
        </div>
      )}

      {/* Cluster notice */}
      <div className="bg-blue-50 border border-blue-200 p-4 rounded-xl">
        <p className="text-blue-900 font-semibold">
          📍 {locale === 'te' ? 'కేటాయించిన గ్రామ క్లస్టర్' : 'Assigned Cluster'}:{' '}
          <strong>{clusterName}</strong>
        </p>
      </div>

      {/* Farmer identity */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold text-gray-900 border-b pb-2">
          {locale === 'te' ? 'రైతు ప్రాథమిక సమాచారం' : 'Farmer Basic Details'}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            label={locale === 'te' ? 'రైతు పేరు' : 'Farmer Name'}
            name="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Venkat Reddy"
            required
          />
          <FormField
            label={locale === 'te' ? 'ఫోన్ నంబర్' : 'Phone Number'}
            name="phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="10-digit mobile number"
            required
          />
          <FormField
            label={locale === 'te' ? 'గ్రామం' : 'Village'}
            name="village"
            value={village}
            onChange={(e) => setVillage(e.target.value)}
            placeholder="e.g. Chilkur"
            required
          />
          <FormField
            label={locale === 'te' ? 'మండలం' : 'Mandal'}
            name="mandal"
            value={mandal}
            onChange={(e) => setMandal(e.target.value)}
            placeholder="e.g. Moinabad"
            required
          />
        </div>
      </div>

      {/* Land, Soil, and Water */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold text-gray-900 border-b pb-2">
          {locale === 'te' ? 'భూమి, నేల మరియు నీటి వనరులు' : 'Land, Soil, and Water Conditions'}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <FormField
            label={locale === 'te' ? 'మొత్తం భూమి (ఎకరాలు)' : 'Total Land (Acres)'}
            name="totalLandAcres"
            type="number"
            value={totalLandAcres}
            onChange={(e) => setTotalLandAcres(e.target.value)}
            placeholder="e.g. 2.5"
            required
          />
          <FormField
            label={locale === 'te' ? 'నేల రకం' : 'Soil Type'}
            name="soilType"
            value={soilType}
            onChange={(e) => setSoilType(e.target.value)}
            options={soilOptions}
          />
          <FormField
            label={locale === 'te' ? 'నీటి లభ్యత' : 'Water Availability'}
            name="waterAvailability"
            value={waterAvailability}
            onChange={(e) => setWaterAvailability(e.target.value)}
            options={waterOptions}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          <FormField
            label={locale === 'te' ? 'గత సీజన్ పంట' : 'Last Season’s Crop'}
            name="lastSeasonCropId"
            value={lastSeasonCropId}
            onChange={(e) => setLastSeasonCropId(e.target.value)}
            options={crops.map((c) => ({ value: c.id, label: c.name }))}
          />
          <FormField
            label={locale === 'te' ? 'సమన్వయకర్త గమనికలు' : 'Coordinator Field Notes'}
            name="notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Field observations or preferences..."
          />
        </div>
      </div>

      {/* Recorded Consent per strict specification:
          "Show a farmer’s name, photo or exact location only with their recorded consent, and let them withdraw it." */}
      <div className="bg-amber-50 border-2 border-amber-200 p-5 rounded-xl space-y-3">
        <h3 className="font-bold text-amber-950 text-lg flex items-center gap-2">
          <span>🔒</span>
          <span>{locale === 'te' ? 'రైతు సమ్మతి నమోదు (Consent Recording)' : 'Farmer Recorded Consent'}</span>
        </h3>
        <p className="text-sm text-amber-900 leading-relaxed font-medium">
          {locale === 'te'
            ? 'రైతు అనుమతించిన అంశాలను మాత్రమే ఎంపిక చేయండి. ఈ సమ్మతిని ఎప్పుడైనా ఉపసంహరించుకోవచ్చు. అనుమతి లేని అంశాలు వినియోగదారులకు కనిపించవు.'
            : 'Check only the items for which the farmer has explicitly given recorded consent. Consent can be withdrawn at any time.'}
        </p>

        <label className="flex items-center gap-3 text-base text-gray-800 cursor-pointer pt-2">
          <input
            type="checkbox"
            checked={consentName}
            onChange={(e) => setConsentName(e.target.checked)}
            className="w-5 h-5 accent-green-700"
          />
          <span>{locale === 'te' ? 'వినియోగదారులకు రైతు పేరు చూపించడానికి సమ్మతి' : 'Consent to display farmer name to consumers'}</span>
        </label>

        <label className="flex items-center gap-3 text-base text-gray-800 cursor-pointer">
          <input
            type="checkbox"
            checked={consentPhoto}
            onChange={(e) => setConsentPhoto(e.target.checked)}
            className="w-5 h-5 accent-green-700"
          />
          <span>{locale === 'te' ? 'వినియోగదారులకు ఫోటో చూపించడానికి సమ్మతి' : 'Consent to display photo to consumers'}</span>
        </label>

        <label className="flex items-center gap-3 text-base text-gray-800 cursor-pointer">
          <input
            type="checkbox"
            checked={consentLocation}
            onChange={(e) => setConsentLocation(e.target.checked)}
            className="w-5 h-5 accent-green-700"
          />
          <span>{locale === 'te' ? 'వినియోగదారులకు ఖచ్చితమైన గ్రామం/ప్రదేశం చూపించడానికి సమ్మతి' : 'Consent to display exact village/location to consumers'}</span>
        </label>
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
          {loading ? 'Saving...' : locale === 'te' ? 'రైతును నమోదు చేయండి' : 'Register Farmer'}
        </button>
      </div>
    </form>
  )
}

