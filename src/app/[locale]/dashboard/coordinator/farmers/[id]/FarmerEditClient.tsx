'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import FormField from '@/components/ui/FormField'

interface FarmerEditClientProps {
  farmer: any
  locale: string
}

export default function FarmerEditClient({
  farmer,
  locale,
}: FarmerEditClientProps) {
  const router = useRouter()

  const [village, setVillage] = useState(farmer.village || '')
  const [mandal, setMandal] = useState(farmer.mandal || '')
  const [totalLandAcres, setTotalLandAcres] = useState(String(farmer.totalLandAcres || ''))
  const [soilType, setSoilType] = useState(farmer.soilType || 'Red Soil')
  const [waterAvailability, setWaterAvailability] = useState(farmer.waterAvailability || 'Borewell')
  const [notes, setNotes] = useState(farmer.notes || '')

  // Recorded Consent
  const [consentName, setConsentName] = useState(Boolean(farmer.consentName))
  const [consentPhoto, setConsentPhoto] = useState(Boolean(farmer.consentPhoto))
  const [consentLocation, setConsentLocation] = useState(Boolean(farmer.consentLocation))

  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState('')
  const [error, setError] = useState('')

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setLoading(true)

    try {
      const res = await fetch(`/api/farmers/${farmer.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          village,
          mandal,
          totalLandAcres: parseFloat(totalLandAcres) || 0,
          soilType,
          waterAvailability,
          notes,
          consentName,
          consentPhoto,
          consentLocation,
        }),
      })

      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Failed to update farmer')
        setLoading(false)
        return
      }

      setSuccess(
        locale === 'te'
          ? 'రైతు వివరాలు మరియు సమ్మతి విజయవంతంగా నవీకరించబడింది!'
          : 'Farmer details and consent status successfully updated!'
      )
      setLoading(false)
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
    <form onSubmit={handleSave} className="card max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between border-b pb-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">{farmer.user.name}</h2>
          <p className="text-sm text-gray-500 font-semibold">{farmer.user.phone}</p>
        </div>
        <span className="badge badge-green text-sm font-bold">
          {farmer.cluster.name}
        </span>
      </div>

      {success && (
        <div className="bg-green-50 border-2 border-green-300 text-green-900 p-4 rounded-xl font-bold">
          ✓ {success}
        </div>
      )}

      {error && (
        <div className="bg-red-50 border-2 border-red-200 text-red-700 p-4 rounded-xl font-medium">
          {error}
        </div>
      )}

      {/* Fields */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormField
          label={locale === 'te' ? 'గ్రామం' : 'Village'}
          name="village"
          value={village}
          onChange={(e) => setVillage(e.target.value)}
        />
        <FormField
          label={locale === 'te' ? 'మండలం' : 'Mandal'}
          name="mandal"
          value={mandal}
          onChange={(e) => setMandal(e.target.value)}
        />
        <FormField
          label={locale === 'te' ? 'మొత్తం భూమి (ఎకరాలు)' : 'Total Land (Acres)'}
          name="totalLandAcres"
          type="number"
          value={totalLandAcres}
          onChange={(e) => setTotalLandAcres(e.target.value)}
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
        <FormField
          label={locale === 'te' ? 'సమన్వయకర్త గమనికలు' : 'Coordinator Notes'}
          name="notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </div>

      {/* Recorded Consent per strict rule */}
      <div className="bg-amber-50 border-2 border-amber-200 p-5 rounded-xl space-y-3">
        <h3 className="font-bold text-amber-950 text-lg flex items-center gap-2">
          <span>🔒</span>
          <span>{locale === 'te' ? 'రైతు సమ్మతి మరియు ఉపసంహరణ' : 'Recorded Consent & Withdrawal'}</span>
        </h3>
        <p className="text-sm text-amber-900 leading-relaxed font-medium">
          {locale === 'te'
            ? 'రైతు ఎప్పుడైనా తమ సమ్మతిని ఉపసంహరించుకోవచ్చు (అన్‌చెక్ చేయడం ద్వారా). అన్‌చెక్ చేసిన అంశాలు తక్షణమే వినియోగదారులకు కనిపించకుండా దాచబడతాయి.'
            : 'Rule: Show a farmer’s name, photo or exact location only with their recorded consent, and let them withdraw it at any time.'}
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
          {locale === 'te' ? 'వెనుకకు' : 'Back'}
        </button>
        <button
          type="submit"
          disabled={loading}
          className="btn-primary"
        >
          {loading ? 'Saving...' : locale === 'te' ? 'సవరణలను సేవ్ చేయండి' : 'Save Changes'}
        </button>
      </div>
    </form>
  )
}

