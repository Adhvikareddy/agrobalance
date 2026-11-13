'use client'

import React, { useState } from 'react'
import FormField from '@/components/ui/FormField'

interface CropItem {
  id: string
  nameEn: string
  nameTe: string
  category: string
  typicalYieldPerAcre: number | null
  typicalGrowingDays: number | null
  cropInfos?: Array<{
    id: string
    title?: string | null
    titleTe?: string | null
    body?: string | null
    bodyTe?: string | null
    sourceName?: string | null
    reviewStatus: string
  }>
}

export default function CropsClient({
  initialCrops,
  locale,
}: {
  initialCrops: CropItem[]
  locale: string
}) {
  const [crops, setCrops] = useState<CropItem[]>(initialCrops)
  const [showAddForm, setShowAddForm] = useState(false)
  const [nameEn, setNameEn] = useState('')
  const [nameTe, setNameTe] = useState('')
  const [category, setCategory] = useState('fruit_vegetable')
  const [typicalYieldPerAcre, setTypicalYieldPerAcre] = useState('')
  const [typicalGrowingDays, setTypicalGrowingDays] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const res = await fetch('/api/crops', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nameEn,
          nameTe,
          category,
          typicalYieldPerAcre,
          typicalGrowingDays,
        }),
      })

      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Failed to create crop')
        setLoading(false)
        return
      }

      setCrops([...crops, data.crop])
      setNameEn('')
      setNameTe('')
      setTypicalYieldPerAcre('')
      setTypicalGrowingDays('')
      setShowAddForm(false)
      setLoading(false)
    } catch {
      setError('Connection error')
      setLoading(false)
    }
  }

  const categoryOptions = [
    { value: 'leafy', label: locale === 'te' ? 'ఆకు కూరలు (Leafy)' : 'Leafy Greens' },
    { value: 'fruit_vegetable', label: locale === 'te' ? 'పండు కూరలు (Fruit Veg)' : 'Fruit Vegetables' },
    { value: 'root', label: locale === 'te' ? 'దుంప కూరలు (Root)' : 'Root Vegetables' },
    { value: 'gourd', label: locale === 'te' ? 'గుమ్మడి జాతి (Gourd)' : 'Gourds' },
    { value: 'legume', label: locale === 'te' ? 'చిక్కుడు / బీన్స్ (Legume)' : 'Legumes' },
    { value: 'tuber', label: locale === 'te' ? 'దుంపలు (Tuber)' : 'Tubers' },
    { value: 'spice', label: locale === 'te' ? 'మసాలాలు (Spice)' : 'Spices' },
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title">
            {locale === 'te' ? 'పంటల జాబితా (ద్విభాష)' : 'Bilingual Crop Catalog'}
          </h1>
          <p className="text-gray-600 mt-1">
            {locale === 'te'
              ? 'సిస్టమ్‌లోని కూరగాయల పంటల వివరాలు, దిగుబడి అంచనాలు మరియు పెరిగే సమయం'
              : 'Registered crops with typical yields per acre and growing periods'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAddForm(!showAddForm)}
          className="btn-primary"
        >
          {showAddForm
            ? locale === 'te' ? 'రద్దు' : 'Close'
            : locale === 'te' ? '➕ కొత్త పంట జోడించు' : '➕ Add Crop'}
        </button>
      </div>

      {showAddForm && (
        <form onSubmit={handleCreate} className="card bg-green-50 border-2 border-green-200 space-y-4">
          <h2 className="text-xl font-bold text-green-900">
            {locale === 'te' ? 'కొత్త పంట నమోదు చేయండి' : 'Add New Vegetable Crop'}
          </h2>

          {error && <div className="bg-red-50 text-red-700 p-3 rounded-lg font-medium">{error}</div>}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <FormField
              label="Name (English)"
              name="nameEn"
              value={nameEn}
              onChange={(e) => setNameEn(e.target.value)}
              placeholder="e.g. Ridge Gourd"
              required
            />
            <FormField
              label="పేరు (తెలుగు)"
              name="nameTe"
              value={nameTe}
              onChange={(e) => setNameTe(e.target.value)}
              placeholder="ఉదా. బీరకాయ"
              required
            />
            <FormField
              label={locale === 'te' ? 'వర్గం' : 'Category'}
              name="category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              options={categoryOptions}
              required
            />
            <FormField
              label={locale === 'te' ? 'ఎకరానికి దిగుబడి (కేజీ)' : 'Typical Yield / Acre (kg)'}
              name="typicalYieldPerAcre"
              type="number"
              value={typicalYieldPerAcre}
              onChange={(e) => setTypicalYieldPerAcre(e.target.value)}
              placeholder="e.g. 6000"
            />
            <FormField
              label={locale === 'te' ? 'పెరిగే రోజులు' : 'Typical Growing Days'}
              name="typicalGrowingDays"
              type="number"
              value={typicalGrowingDays}
              onChange={(e) => setTypicalGrowingDays(e.target.value)}
              placeholder="e.g. 60"
            />
          </div>

          <div className="flex justify-end pt-2">
            <button type="submit" disabled={loading} className="btn-primary">
              {loading ? 'Saving...' : locale === 'te' ? 'సేవ్ చేయండి' : 'Save Crop'}
            </button>
          </div>
        </form>
      )}

      {/* Crops Table */}
      <div className="table-container">
        <table className="min-w-full divide-y-2 divide-gray-200 text-left text-base">
          <thead className="bg-gray-100 text-gray-800">
            <tr>
              <th className="px-6 py-4 font-bold">{locale === 'te' ? 'ఆంగ్లం పేరు' : 'English Name'}</th>
              <th className="px-6 py-4 font-bold">{locale === 'te' ? 'తెలుగు పేరు' : 'Telugu Name'}</th>
              <th className="px-6 py-4 font-bold">{locale === 'te' ? 'వర్గం' : 'Category'}</th>
              <th className="px-6 py-4 font-bold">{locale === 'te' ? 'సాధారణ దిగుబడి / ఎకరా' : 'Typical Yield / Acre'}</th>
              <th className="px-6 py-4 font-bold">{locale === 'te' ? 'పెరిగే రోజులు' : 'Growing Days'}</th>
              <th className="px-6 py-4 font-bold">{locale === 'te' ? 'ఆమోదిత పంట వాస్తవాలు' : 'Approved Crop Facts'}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 bg-white">
            {crops.map((c) => (
              <tr key={c.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 font-bold text-gray-900">{c.nameEn}</td>
                <td className="px-6 py-4 font-bold text-green-800 text-lg">{c.nameTe}</td>
                <td className="px-6 py-4 text-gray-700 capitalize">{c.category.replace('_', ' ')}</td>
                <td className="px-6 py-4 text-gray-700 font-medium">
                  {c.typicalYieldPerAcre ? `${c.typicalYieldPerAcre} kg` : '-'}
                </td>
                <td className="px-6 py-4 text-gray-700">
                  {c.typicalGrowingDays ? `${c.typicalGrowingDays} days` : '-'}
                </td>
                <td className="px-6 py-4 text-sm text-gray-700">
                  {c.cropInfos && c.cropInfos.length > 0 ? (
                    <div className="space-y-1">
                      {c.cropInfos.map((ci) => (
                        <div key={ci.id} className="bg-amber-50 p-2 rounded border border-amber-200 text-xs">
                          <p className="font-bold text-amber-950">{locale === 'te' && ci.titleTe ? ci.titleTe : ci.title}</p>
                          <p className="text-gray-800 mt-0.5">{locale === 'te' && ci.bodyTe ? ci.bodyTe : ci.body}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <span className="text-gray-400 italic text-xs">
                      {locale === 'te' ? 'ఆమోదిత వాస్తవాలు లేవు' : 'No approved facts yet'}
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

