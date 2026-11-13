'use client'

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import FormField from '@/components/ui/FormField'

interface FarmerOption {
  id: string
  name: string
  clusterId: string
  clusterName: string
  totalLandAcres: number
}

interface CropOption {
  id: string
  name: string
  typicalYieldPerAcre: number | null
  typicalGrowingDays: number | null
}

interface SeasonOption {
  id: string
  name: string
}

interface CropPlanNewClientProps {
  locale: string
  farmers: FarmerOption[]
  crops: CropOption[]
  seasons: SeasonOption[]
}

export default function CropPlanNewClient({
  locale,
  farmers,
  crops,
  seasons,
}: CropPlanNewClientProps) {
  const router = useRouter()

  const [selectedFarmerId, setSelectedFarmerId] = useState(farmers[0]?.id || '')
  const [selectedSeasonId, setSelectedSeasonId] = useState(seasons[0]?.id || '')
  const [selectedCropId, setSelectedCropId] = useState(crops[0]?.id || '')
  const [acres, setAcres] = useState('1')
  const [status, setStatus] = useState('PROPOSED')
  const [plantedAt, setPlantedAt] = useState('')
  const [expectedHarvestDate, setExpectedHarvestDate] = useState('')
  const [wasSuggested, setWasSuggested] = useState(false)
  const [followedSuggestion, setFollowedSuggestion] = useState(false)

  // Approved suggestions for this farmer
  const [approvedSuggestions, setApprovedSuggestions] = useState<any[]>([])
  const [indicatorData, setIndicatorData] = useState<any>(null)
  const [loadingIndicator, setLoadingIndicator] = useState(false)

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const currentFarmer = farmers.find((f) => f.id === selectedFarmerId) || farmers[0]
  const currentCrop = crops.find((c) => c.id === selectedCropId) || crops[0]

  // Fetch approved suggestions for this farmer
  useEffect(() => {
    if (!selectedFarmerId) return
    fetch(`/api/crop-suggestions?farmerId=${selectedFarmerId}&status=APPROVED`)
      .then((r) => r.json())
      .then((d) => {
        if (d.success) setApprovedSuggestions(d.suggestions || [])
      })
      .catch(() => {})
  }, [selectedFarmerId])

  // Check supply indicator dynamically for selected crop & cluster
  useEffect(() => {
    if (!currentFarmer?.clusterId || !selectedCropId || !selectedSeasonId) return
    setLoadingIndicator(true)
    fetch(
      `/api/supply-indicator?clusterId=${currentFarmer.clusterId}&cropId=${selectedCropId}&seasonId=${selectedSeasonId}`
    )
      .then((r) => r.json())
      .then((data) => {
        if (data.success) setIndicatorData(data)
      })
      .finally(() => setLoadingIndicator(false))
  }, [currentFarmer?.clusterId, selectedCropId, selectedSeasonId])

  // Auto-fill harvest date when plantedAt changes
  useEffect(() => {
    if (plantedAt && currentCrop?.typicalGrowingDays) {
      const d = new Date(plantedAt)
      d.setDate(d.getDate() + currentCrop.typicalGrowingDays)
      setExpectedHarvestDate(d.toISOString().split('T')[0])
    }
  }, [plantedAt, currentCrop])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const res = await fetch('/api/crop-plans', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          farmerId: selectedFarmerId,
          seasonId: selectedSeasonId,
          cropId: selectedCropId,
          acres: parseFloat(acres) || 1,
          status,
          wasSuggested,
          followedSuggestion,
          plantedAt: plantedAt || null,
          expectedHarvestDate: expectedHarvestDate || null,
        }),
      })

      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Failed to save crop plan')
        setLoading(false)
        return
      }

      router.push(`/${locale}/dashboard/coordinator/crop-plans`)
      router.refresh()
    } catch {
      setError('Connection error')
      setLoading(false)
    }
  }

  const statusOptions = [
    { value: 'PROPOSED', label: locale === 'te' ? 'ప్రతిపాదించబడింది (Proposed)' : 'Proposed' },
    { value: 'PLANTED', label: locale === 'te' ? 'నాటారు (Planted / Sown)' : 'Planted / Sown' },
    { value: 'GROWING', label: locale === 'te' ? 'పెరుగుతోంది (Growing)' : 'Growing' },
    { value: 'HARVESTED', label: locale === 'te' ? 'కోయబడింది (Harvested)' : 'Harvested' },
  ]

  return (
    <form onSubmit={handleSubmit} className="card max-w-4xl mx-auto space-y-6">
      <div className="border-b pb-4">
        <h2 className="text-2xl font-bold text-gray-900">
          {locale === 'te' ? 'రైతు పంట ప్రణాళిక నమోదు (కోఆర్డినేటర్)' : 'Record Farmer Crop Plan (Coordinator on Behalf)'}
        </h2>
        <p className="text-gray-600 mt-1">
          {locale === 'te'
            ? 'రైతు ఏమి పండించాలనుకుంటున్నారో నమోదు చేయండి. సరఫరా సూచికను పరిశీలించండి. రైతు ఎల్లప్పుడూ తుది నిర్ణయం తీసుకుంటారు.'
            : 'Record planned planting. System verifies cluster supply vs notified demand. Farmer always makes final decision.'}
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
          label={locale === 'te' ? 'రైతు' : 'Target Farmer'}
          name="farmerId"
          value={selectedFarmerId}
          onChange={(e) => setSelectedFarmerId(e.target.value)}
          options={farmers.map((f) => ({
            value: f.id,
            label: `${f.name} (${f.clusterName} - ${f.totalLandAcres} ac)`,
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

      {/* Approved suggestions for this farmer */}
      {approvedSuggestions.length > 0 && (
        <div className="bg-green-50 border-2 border-green-300 p-4 rounded-xl space-y-2">
          <h3 className="font-bold text-green-950 text-base flex items-center gap-2">
            <span>✅</span>
            <span>
              {locale === 'te'
                ? 'ఈ రైతు కోసం నిపుణులు ఆమోదించిన పంట సూచనలు అందుబాటులో ఉన్నాయి'
                : 'Approved Expert Crop Suggestions Available for this Farmer'}
            </span>
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
            {approvedSuggestions.map((s) => {
              const list = Array.isArray(s.suggestedCrops) ? s.suggestedCrops : []
              return list.map((item: any, i: number) => (
                <div key={i} className="bg-white p-3 rounded-lg border border-green-200 text-sm">
                  <p className="font-bold text-green-800">
                    Rank #{item.rank || i + 1}: {item.cropName}
                  </p>
                  <p className="text-xs text-gray-600 mt-0.5">{item.reason}</p>
                  <p className="text-xs text-green-700 font-medium mt-0.5">{item.benefits}</p>
                </div>
              ))
            })}
          </div>
        </div>
      )}

      {/* Planned Crop Selection */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <FormField
          label={locale === 'te' ? 'పండించాలనుకున్న పంట' : 'Planned Crop'}
          name="cropId"
          value={selectedCropId}
          onChange={(e) => setSelectedCropId(e.target.value)}
          options={crops.map((c) => ({ value: c.id, label: c.name }))}
          required
        />
        <FormField
          label={locale === 'te' ? 'ఎకరాలు' : 'Acres Planned'}
          name="acres"
          type="number"
          value={acres}
          onChange={(e) => setAcres(e.target.value)}
          placeholder="e.g. 1.0"
          required
        />
        <FormField
          label={locale === 'te' ? 'స్థితి' : 'Current Stage'}
          name="status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          options={statusOptions}
          required
        />
      </div>

      {/* Supply vs Demand Indicator Alert per specification:
          "When a farmer registers what they plan to grow, the system first compares expected supply of that crop in the cluster with notified demand, shown as an indicator. If more of that crop is not needed, show that clearly." */}
      {indicatorData && (
        <div
          className={`p-4 rounded-xl border-2 space-y-1.5 ${
            indicatorData.indicator === 'ENOUGH_SUPPLY'
              ? 'bg-red-50 border-red-300 text-red-900'
              : indicatorData.indicator === 'HIGH_DEMAND'
              ? 'bg-green-50 border-green-300 text-green-900'
              : 'bg-yellow-50 border-yellow-300 text-yellow-900'
          }`}
        >
          <div className="flex items-center justify-between font-bold">
            <span className="flex items-center gap-2">
              <span>{indicatorData.indicator === 'ENOUGH_SUPPLY' ? '⚠️' : '📊'}</span>
              <span>
                {locale === 'te' ? 'క్లస్టర్ సరఫరా vs డిమాండ్ సూచిక' : 'Cluster Supply vs Notified Demand'}:
              </span>
            </span>
            <span className="uppercase text-xs font-black px-2 py-0.5 rounded bg-white border">
              {indicatorData.indicator}
            </span>
          </div>
          <p className="text-base font-semibold">
            {locale === 'te' ? indicatorData.messageTe : indicatorData.messageEn}
          </p>
          <p className="text-xs opacity-80">
            Planned cluster supply: {indicatorData.expectedSupplyKg} kg • Total consumer demand: {indicatorData.notifiedDemandKg} kg
          </p>
        </div>
      )}

      {/* Sowing & Harvest Timeline for Crop Journey */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold text-gray-900 border-b pb-2">
          {locale === 'te' ? 'పంట ప్రయాణం సమయపట్టిక (Crop Journey)' : 'Crop Journey Timeline'}
        </h3>
        <p className="text-xs text-gray-500">
          {locale === 'te'
            ? 'విత్తిన తేదీ మరియు ఆశించే పంట కోత తేదీ వినియోగదారుల "పంట ప్రయాణం" స్క్రీన్‌పై కనిపిస్తాయి.'
            : 'Sowing date, growth stage, and expected harvest feed into the consumer’s Crop Journey view.'}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            label={locale === 'te' ? 'విత్తిన తేదీ' : 'Sowing Date (Planted At)'}
            name="plantedAt"
            type="date"
            value={plantedAt}
            onChange={(e) => setPlantedAt(e.target.value)}
          />
          <FormField
            label={locale === 'te' ? 'ఆశించే పంట కోత తేదీ' : 'Expected Harvest Date'}
            name="expectedHarvestDate"
            type="date"
            value={expectedHarvestDate}
            onChange={(e) => setExpectedHarvestDate(e.target.value)}
          />
        </div>
      </div>

      {/* Suggestion Followed Tracking for Pilot Report */}
      <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 space-y-3">
        <h3 className="font-bold text-gray-900 text-sm uppercase tracking-wider">
          {locale === 'te' ? 'పైలట్ నివేదిక ట్రాకింగ్' : 'Pilot Success Tracking'}:
        </h3>
        <label className="flex items-center gap-3 text-base text-gray-800 cursor-pointer">
          <input
            type="checkbox"
            checked={wasSuggested}
            onChange={(e) => setWasSuggested(e.target.checked)}
            className="w-5 h-5 accent-green-700"
          />
          <span>{locale === 'te' ? 'ఈ పంట ప్లాట్‌ఫారమ్ సూచన ద్వారా వచ్చినదా?' : 'Was this crop part of an approved platform suggestion?'}</span>
        </label>
        <label className="flex items-center gap-3 text-base text-gray-800 cursor-pointer">
          <input
            type="checkbox"
            checked={followedSuggestion}
            onChange={(e) => setFollowedSuggestion(e.target.checked)}
            className="w-5 h-5 accent-green-700"
          />
          <span>{locale === 'te' ? 'రైతు సిఫార్సు చేసిన సూచనను అనుసరించారా?' : 'Did the farmer follow the recommended suggestion?'}</span>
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
          {loading ? 'Saving...' : locale === 'te' ? 'పంట ప్లాన్‌ను సేవ్ చేయండి' : 'Save Crop Plan'}
        </button>
      </div>
    </form>
  )
}

