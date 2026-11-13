'use client'

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import FormField from '@/components/ui/FormField'

interface FarmerOption {
  id: string
  name: string
  clusterId: string
  clusterName: string
  soilType: string
  waterAvailability: string
  lastSeasonCrop: string
}

interface CropOption {
  id: string
  name: string
}

interface SeasonOption {
  id: string
  name: string
}

interface NewSuggestionClientProps {
  locale: string
  farmers: FarmerOption[]
  crops: CropOption[]
  seasons: SeasonOption[]
}

export default function NewSuggestionClient({
  locale,
  farmers,
  crops,
  seasons,
}: NewSuggestionClientProps) {
  const router = useRouter()

  const [selectedFarmerId, setSelectedFarmerId] = useState(farmers[0]?.id || '')
  const [selectedSeasonId, setSelectedSeasonId] = useState(seasons[0]?.id || '')

  const currentFarmer = farmers.find((f) => f.id === selectedFarmerId) || farmers[0]

  const [soilInput, setSoilInput] = useState(currentFarmer?.soilType || 'Red Soil')
  const [waterInput, setWaterInput] = useState(currentFarmer?.waterAvailability || 'Borewell')
  const [sowingWindow, setSowingWindow] = useState('Next 2–3 weeks')
  const [rainfallOutlook, setRainfallOutlook] = useState('Normal seasonal outlook; monitor El Niño advisory')

  // Check supply indicator state for a test crop
  const [checkCropId, setCheckCropId] = useState(crops[0]?.id || '')
  const [indicatorData, setIndicatorData] = useState<any>(null)
  const [indicatorLoading, setIndicatorLoading] = useState(false)

  // Ranked alternatives (up to 3)
  const [rankedCrops, setRankedCrops] = useState([
    {
      cropId: crops[0]?.id || '',
      cropName: crops[0]?.name || '',
      rank: 1,
      reason: 'Optimized for local red soil and borewell irrigation schedule.',
      benefits: 'Higher assured yield and direct consumer demand from tech corridor societies.',
    },
    {
      cropId: crops[1]?.id || '',
      cropName: crops[1]?.name || '',
      rank: 2,
      reason: 'Low water requirement, suitable for rotation after last season.',
      benefits: 'Quick harvesting cycle and balanced nutrient retention in soil.',
    },
    {
      cropId: crops[2]?.id || '',
      cropName: crops[2]?.name || '',
      rank: 3,
      reason: 'Resilient variety with steady weekly demand.',
      benefits: 'Protects from market glut and provides continuous harvesting.',
    },
  ])

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // When farmer changes, update default soil and water
  useEffect(() => {
    if (currentFarmer) {
      setSoilInput(currentFarmer.soilType || 'Red Soil')
      setWaterInput(currentFarmer.waterAvailability || 'Borewell')
    }
  }, [selectedFarmerId])

  // Check supply indicator when checkCropId, cluster, or season changes
  const checkSupply = async () => {
    if (!currentFarmer?.clusterId || !checkCropId || !selectedSeasonId) return
    setIndicatorLoading(true)
    try {
      const res = await fetch(
        `/api/supply-indicator?clusterId=${currentFarmer.clusterId}&cropId=${checkCropId}&seasonId=${selectedSeasonId}`
      )
      const data = await res.json()
      if (res.ok) {
        setIndicatorData(data)
      }
    } finally {
      setIndicatorLoading(false)
    }
  }

  useEffect(() => {
    checkSupply()
  }, [checkCropId, selectedFarmerId, selectedSeasonId])

  const handleRankCropChange = (index: number, field: string, value: any) => {
    const updated = [...rankedCrops]
    if (field === 'cropId') {
      const selected = crops.find((c) => c.id === value)
      updated[index].cropId = value
      updated[index].cropName = selected?.name || ''
    } else {
      ;(updated[index] as any)[field] = value
    }
    setRankedCrops(updated)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const res = await fetch('/api/crop-suggestions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          farmerId: selectedFarmerId,
          seasonId: selectedSeasonId,
          suggestedCrops: rankedCrops,
          soilInput,
          waterInput,
          sowingWindow,
          rainfallOutlook,
        }),
      })

      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Failed to submit proposal')
        setLoading(false)
        return
      }

      router.push(`/${locale}/dashboard/crop-suggestions`)
      router.refresh()
    } catch {
      setError('Connection error')
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="card max-w-4xl mx-auto space-y-6">
      <div className="border-b pb-4">
        <h2 className="text-2xl font-bold text-gray-900">
          {locale === 'te' ? 'పంట సూచన ప్రతిపాదన (వ్యవసాయ విద్యార్థి ఇంటర్న్)' : 'Propose Crop Suggestion (Agriculture Intern)'}
        </h2>
        <p className="text-gray-600 mt-1">
          {locale === 'te'
            ? 'ఈ సూచన సమీక్షకుడి (అధ్యాపకులు / అధికారి) ఆమోదం పొందిన తర్వాత మాత్రమే రైతుకు చూపబడుతుంది.'
            : 'Submitted proposals undergo faculty/officer review before appearing on the farmer’s dashboard.'}
        </p>
      </div>

      {error && (
        <div className="bg-red-50 border-2 border-red-200 text-red-700 p-4 rounded-xl font-medium">
          {error}
        </div>
      )}

      {/* Target Farmer and Season */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormField
          label={locale === 'te' ? 'రైతును ఎంచుకోండి' : 'Target Farmer'}
          name="farmerId"
          value={selectedFarmerId}
          onChange={(e) => setSelectedFarmerId(e.target.value)}
          options={farmers.map((f) => ({
            value: f.id,
            label: `${f.name} (${f.clusterName} - ${f.soilType || 'Soil'})`,
          }))}
          required
        />
        <FormField
          label={locale === 'te' ? 'సీజన్' : 'Season'}
          name="seasonId"
          value={selectedSeasonId}
          onChange={(e) => setSelectedSeasonId(e.target.value)}
          options={seasons.map((s) => ({ value: s.id, label: s.name }))}
          required
        />
      </div>

      {/* Step 1 in specification:
          "First priority: check whether the supply of that same crop in the farmer’s village cluster is already enough to meet demand. If more of that crop is not needed, show that clearly." */}
      <div className="bg-blue-50 border-2 border-blue-200 p-5 rounded-xl space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-blue-950 text-lg flex items-center gap-2">
            <span>⚖️</span>
            <span>{locale === 'te' ? 'దశ 1: క్లస్టర్ సరఫరా vs డిమాండ్ తనిఖీ' : 'Step 1: Check Cluster Supply vs Notified Demand'}</span>
          </h3>
          {indicatorLoading && (
            <span className="text-xs text-blue-700 animate-pulse font-bold">Checking...</span>
          )}
        </div>
        <p className="text-sm text-blue-900 leading-relaxed font-medium">
          {locale === 'te'
            ? 'రైతు పండించాలనుకుంటున్న పంటకు క్లస్టర్‌లో ఇప్పటికే సరిపడా సరఫరా ఉందో లేదో ఇక్కడ తనిఖీ చేయండి.'
            : 'Check if this crop is already over-allocated in this cluster before proposing suggestions.'}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          <div>
            <label className="label-field text-sm">{locale === 'te' ? 'తనిఖీ చేయవలసిన పంట' : 'Crop to Inspect'}</label>
            <select
              value={checkCropId}
              onChange={(e) => setCheckCropId(e.target.value)}
              className="input-field bg-white"
            >
              {crops.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {indicatorData && (
            <div className="bg-white p-3 rounded-lg border border-blue-200 flex flex-col justify-center">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase text-gray-500">Indicator Status:</span>
                <span
                  className={`text-xs font-bold px-2 py-0.5 rounded ${
                    indicatorData.indicator === 'ENOUGH_SUPPLY'
                      ? 'bg-red-100 text-red-800'
                      : indicatorData.indicator === 'HIGH_DEMAND'
                      ? 'bg-green-100 text-green-800'
                      : 'bg-yellow-100 text-yellow-800'
                  }`}
                >
                  {indicatorData.indicator}
                </span>
              </div>
              <p className="text-sm font-semibold text-gray-800 mt-1">
                {locale === 'te' ? indicatorData.messageTe : indicatorData.messageEn}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Sowing Inputs */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold text-gray-900 border-b pb-2">
          {locale === 'te' ? 'వ్యవసాయ పారామితులు (Inputs)' : 'Agronomic Inputs & Climate Outlook'}
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            label={locale === 'te' ? 'పరిశీలించిన నేల రకం' : 'Soil Type Considered'}
            name="soilInput"
            value={soilInput}
            onChange={(e) => setSoilInput(e.target.value)}
            required
          />
          <FormField
            label={locale === 'te' ? 'నీటి లభ్యత' : 'Water Availability Considered'}
            name="waterInput"
            value={waterInput}
            onChange={(e) => setWaterInput(e.target.value)}
            required
          />
          <FormField
            label={locale === 'te' ? 'విత్తే సమయం (Sowing Window)' : 'Sowing Window'}
            name="sowingWindow"
            value={sowingWindow}
            onChange={(e) => setSowingWindow(e.target.value)}
            required
          />
          <FormField
            label={locale === 'te' ? 'వర్షపాతం / ఎల్ నినో అంచనా' : 'Rainfall & El Niño Outlook'}
            name="rainfallOutlook"
            value={rainfallOutlook}
            onChange={(e) => setRainfallOutlook(e.target.value)}
            required
          />
        </div>
      </div>

      {/* Ranked Alternatives */}
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b pb-2">
          <h3 className="text-lg font-bold text-gray-900">
            {locale === 'te' ? 'దశ 2: ర్యాంక్ చేసిన ప్రత్యామ్నాయాలు (Ranked Shortlist)' : 'Step 2: Ranked Crop Shortlist (Not a forced single choice)'}
          </h3>
          <span className="text-xs text-green-800 font-bold">
            {locale === 'te' ? 'రైతు ఎల్లప్పుడూ తుది నిర్ణయం తీసుకుంటారు' : 'Farmer makes final choice'}
          </span>
        </div>

        {rankedCrops.map((item, index) => (
          <div key={index} className="bg-gray-50 border border-gray-200 p-4 rounded-xl space-y-3">
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-full bg-green-700 text-white font-bold flex items-center justify-center">
                #{item.rank}
              </span>
              <div className="flex-1">
                <label className="block text-xs font-bold text-gray-600 mb-1">
                  {locale === 'te' ? `పంట ఎంపిక #${item.rank}` : `Suggested Crop #${item.rank}`}
                </label>
                <select
                  value={item.cropId}
                  onChange={(e) => handleRankCropChange(index, 'cropId', e.target.value)}
                  className="input-field bg-white py-2"
                >
                  {crops.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1">
                  {locale === 'te' ? 'కారణం (వ్యవసాయం & నేల)' : 'Agronomic Reason'}
                </label>
                <textarea
                  value={item.reason}
                  onChange={(e) => handleRankCropChange(index, 'reason', e.target.value)}
                  className="input-field py-1.5 text-sm"
                  rows={2}
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1">
                  {locale === 'te' ? 'ఆశించే ప్రయోజనం & డిమాండ్' : 'Expected Benefits'}
                </label>
                <textarea
                  value={item.benefits}
                  onChange={(e) => handleRankCropChange(index, 'benefits', e.target.value)}
                  className="input-field py-1.5 text-sm"
                  rows={2}
                  required
                />
              </div>
            </div>
          </div>
        ))}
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

