'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import StatusBadge from '@/components/ui/StatusBadge'
import AudioButton from '@/components/ui/AudioButton'

interface CropPlanItem {
  id: string
  acres: number
  expectedYieldKg: number | null
  actualYieldKg: number | null
  status: string
  plantedAt: string | null
  expectedHarvestDate: string | null
  harvestedAt: string | null
  wasSuggested: boolean
  followedSuggestion: boolean
  farmer: {
    user: { name: string; phone: string }
    cluster: { name: string }
  }
  crop: {
    nameEn: string
    nameTe: string
  }
  season: {
    name: string
  }
}

export default function CropPlansListClient({
  initialPlans,
  locale,
}: {
  initialPlans: CropPlanItem[]
  locale: string
}) {
  const [plans, setPlans] = useState<CropPlanItem[]>(initialPlans)
  const [updatingId, setUpdatingId] = useState<string | null>(null)

  const handleUpdateStatus = async (id: string, newStatus: string) => {
    setUpdatingId(id)
    try {
      const res = await fetch('/api/crop-plans', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status: newStatus }),
      })

      if (res.ok) {
        setPlans(
          plans.map((p) => (p.id === id ? { ...p, status: newStatus } : p))
        )
      }
    } finally {
      setUpdatingId(null)
    }
  }

  const audioSummary =
    locale === 'te'
      ? `మొత్తం ${plans.length} పంట ప్రణాళికలు నమోదయ్యాయి. ఇక్కడ మీరు పంట నాటిన తేదీ, పెరుగుదల మరియు కోత స్థితిని నిర్వహించవచ్చు.`
      : `You have ${plans.length} crop plans recorded. You can track growth stages from planting to harvest.`

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title">
            {locale === 'te' ? 'రైతుల పంట ప్రణాళికలు & దశలు' : 'Farmer Crop Plans & Growth Stages'}
          </h1>
          <p className="text-gray-600 mt-1">
            {locale === 'te'
              ? 'నాటిన తేదీ నుండి పంట కోత వరకు పెరుగుదల దశలను ట్రాక్ చేయండి'
              : 'Track crop timeline (Sowing, Growing, Harvest) for pilot farmers'}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <AudioButton
            textToSpeak={audioSummary}
            lang={locale as 'te' | 'en'}
            label={locale === 'te' ? 'సారాంశం వినండి' : 'Listen'}
          />
          <Link
            href={`/${locale}/dashboard/coordinator/crop-plans/new`}
            className="btn-primary"
          >
            <span>➕</span> {locale === 'te' ? 'పంట ప్లాన్ నమోదు చేయండి' : 'Record Crop Plan'}
          </Link>
        </div>
      </div>

      <div className="table-container">
        <table className="min-w-full divide-y-2 divide-gray-200 text-left text-base">
          <thead className="bg-gray-100 text-gray-800">
            <tr>
              <th className="px-6 py-4 font-bold">{locale === 'te' ? 'రైతు' : 'Farmer'}</th>
              <th className="px-6 py-4 font-bold">{locale === 'te' ? 'పంట' : 'Crop'}</th>
              <th className="px-6 py-4 font-bold">{locale === 'te' ? 'ఎకరాలు' : 'Acres'}</th>
              <th className="px-6 py-4 font-bold">{locale === 'te' ? 'దిగుబడి అంచనా' : 'Yield Est.'}</th>
              <th className="px-6 py-4 font-bold">{locale === 'te' ? 'సమయపట్టిక' : 'Timeline'}</th>
              <th className="px-6 py-4 font-bold">{locale === 'te' ? 'దశ / స్థితి' : 'Stage'}</th>
              <th className="px-6 py-4 font-bold">{locale === 'te' ? 'మార్పు' : 'Advance Stage'}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 bg-white">
            {plans.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-6 py-8 text-center text-gray-500 text-lg">
                  {locale === 'te' ? 'పంట ప్రణాళికలు ఏవీ నమోదు కాలేదు.' : 'No crop plans recorded yet.'}
                </td>
              </tr>
            ) : (
              plans.map((p) => (
                <tr key={p.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <p className="font-bold text-gray-900">{p.farmer.user.name}</p>
                    <p className="text-xs text-gray-500">{p.farmer.cluster.name}</p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="font-bold text-green-900">
                      {locale === 'te' ? p.crop.nameTe : p.crop.nameEn}
                    </p>
                    <p className="text-xs text-gray-400">
                      {locale === 'te' ? p.crop.nameEn : p.crop.nameTe}
                    </p>
                  </td>
                  <td className="px-6 py-4 font-semibold text-gray-800">{p.acres} ac</td>
                  <td className="px-6 py-4 font-semibold text-gray-800">
                    {p.expectedYieldKg ? `${Math.round(p.expectedYieldKg)} kg` : '-'}
                  </td>
                  <td className="px-6 py-4 text-xs text-gray-600">
                    {p.plantedAt && (
                      <div>Sown: {new Date(p.plantedAt).toLocaleDateString()}</div>
                    )}
                    {p.expectedHarvestDate && (
                      <div className="text-green-800 font-semibold">
                        Harvest: {new Date(p.expectedHarvestDate).toLocaleDateString()}
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <StatusBadge status={p.status} />
                  </td>
                  <td className="px-6 py-4">
                    <select
                      value={p.status}
                      disabled={updatingId === p.id}
                      onChange={(e) => handleUpdateStatus(p.id, e.target.value)}
                      className="input-field py-1 text-sm bg-white"
                    >
                      <option value="PROPOSED">Proposed</option>
                      <option value="PLANTED">Planted</option>
                      <option value="GROWING">Growing</option>
                      <option value="HARVESTED">Harvested</option>
                      <option value="FAILED">Failed</option>
                    </select>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

