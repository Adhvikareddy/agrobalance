'use client'

import React, { useState } from 'react'
import AudioButton from '@/components/ui/AudioButton'

interface MetricData {
  followedCount: number
  totalSuggestedCount: number
  totalNotifiedDemandKg: number
  totalActualReceivedKg: number
  activeConsumersCount: number
  schemeAlertsCount: number
}

interface TargetSettings {
  targetSuggestion: string
  targetDemand: string
  targetConsumers: string
  targetSchemes: string
}

export default function PilotReportClient({
  data,
  initialTargets,
  locale,
}: {
  data: MetricData
  initialTargets: TargetSettings
  locale: string
}) {
  const [targets, setTargets] = useState<TargetSettings>(initialTargets)
  const [saving, setSaving] = useState(false)
  const [saveMsg, setSaveMsg] = useState('')

  const handleTargetChange = (key: keyof TargetSettings, val: string) => {
    setTargets({ ...targets, [key]: val })
  }

  const handleSaveTargets = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setSaveMsg('')

    try {
      await Promise.all([
        fetch('/api/settings', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ key: 'pilot_target_suggestion_pct', value: targets.targetSuggestion }),
        }),
        fetch('/api/settings', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ key: 'pilot_target_demand_ratio_pct', value: targets.targetDemand }),
        }),
        fetch('/api/settings', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ key: 'pilot_target_active_consumers', value: targets.targetConsumers }),
        }),
        fetch('/api/settings', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ key: 'pilot_target_scheme_alert_pct', value: targets.targetSchemes }),
        }),
      ])

      setSaveMsg(
        locale === 'te' ? 'పైలట్ లక్ష్యాలు నవీకరించబడ్డాయి!' : 'Pilot targets updated successfully!'
      )
    } finally {
      setSaving(false)
    }
  }

  const audioText =
    locale === 'te'
      ? `పైలట్ నివేదిక. ముడి సంఖ్యలు మాత్రమే ప్రదర్శించబడుతున్నాయి. సూచనలను అనుసరించిన రైతులు: ${data.followedCount} మంది. వాస్తవ కొనుగోళ్లు: ${Math.round(data.totalActualReceivedKg)} కేజీలు. యాక్టివ్ వినియోగదారులు: ${data.activeConsumersCount} మంది. పథకం హెచ్చరికలు: ${data.schemeAlertsCount}.`
      : `Pilot report showing raw recorded numbers. Farmers who followed suggestions: ${data.followedCount}. Actual purchases received: ${Math.round(data.totalActualReceivedKg)} kg. Active consumers: ${data.activeConsumersCount}. Scheme alerts delivered: ${data.schemeAlertsCount}.`

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title">
            {locale === 'te' ? 'పైలట్ విజయ నివేదిక (ముడి సంఖ్యలు మాత్రమే)' : 'Pilot Success Report (Raw Numbers Only)'}
          </h1>
          <p className="text-gray-600 mt-1">
            {locale === 'te'
              ? 'రికార్డు చేయబడిన ముడి డేటా మాత్రమే చూపబడుతుంది. లక్ష్యాలు ఎడిట్ చేయదగినవిగా ఖాళీగా ఉంటాయి.'
              : 'Shows recorded raw figures without estimations or pass/fail labels until targets are set.'}
          </p>
        </div>

        <AudioButton
          textToSpeak={audioText}
          lang={locale as 'te' | 'en'}
          label={locale === 'te' ? 'వినండి' : 'Listen'}
        />
      </div>

      {/* Strict Reporting Rules Notice per specification:
          "Show raw numbers only: farmers who followed suggestions, notified demand compared with actual purchases, active consumers, and scheme alerts delivered. The success targets will be decided later. Leave all target values blank and editable, and do not show any pass or fail until I set them. Do not use example numbers."
          "No badges, points or leaderboards." */}
      <div className="card bg-green-50 border-2 border-green-300 p-4">
        <p className="text-xs text-green-950 font-bold leading-relaxed">
          ⚖️ {locale === 'te'
            ? 'ఖచ్చితమైన నియమం: ముడి సంఖ్యలు మాత్రమే చూపబడతాయి. ఉదాహరణ సంఖ్యలు లేదా అంచనాలు ఉపయోగించబడవు. లక్ష్యాలు నిర్ణయించే వరకు పాస్ లేదా ఫెయిల్ లేబుల్స్ ఏవీ ఉండవు. బ్యాడ్జ్‌లు లేదా లీడర్‌బోర్డులు లేవు.'
            : 'Strict Rule: Displays raw figures only. No example numbers or impact extrapolations. Targets are editable and blank until set. No pass/fail badges, points, or leaderboards.'}
        </p>
      </div>

      {saveMsg && (
        <div className="bg-green-50 border-2 border-green-400 text-green-900 p-4 rounded-xl font-bold">
          ✓ {saveMsg}
        </div>
      )}

      {/* 4 Required Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Metric 1 */}
        <div className="card border-2 space-y-4">
          <div className="flex items-start justify-between">
            <span className="text-3xl">👨‍🌾</span>
            <span className="badge badge-gray text-xs font-mono">Metric 1</span>
          </div>

          <div>
            <h2 className="text-xl font-bold text-gray-900">
              {locale === 'te' ? 'సూచనలను అనుసరించిన రైతులు' : 'Farmers Who Followed Suggestions'}
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">
              Farmers who followed approved crop suggestions out of total planned
            </p>
          </div>

          <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 flex items-center justify-between">
            <div>
              <span className="text-xs text-gray-500 font-bold uppercase block">Raw Count:</span>
              <p className="text-4xl font-black text-green-800">
                {data.followedCount}{' '}
                <span className="text-xl text-gray-500 font-normal">
                  / {data.totalSuggestedCount}
                </span>
              </p>
            </div>
            <div className="text-right">
              <span className="text-xs text-gray-500 font-bold uppercase block">Proportion:</span>
              <p className="text-2xl font-bold text-gray-900">
                {data.totalSuggestedCount > 0
                  ? `${Math.round((data.followedCount / data.totalSuggestedCount) * 100)}%`
                  : 'N/A'}
              </p>
            </div>
          </div>

          {/* Editable target */}
          <div className="pt-1">
            <label className="block text-xs font-bold text-gray-600 mb-1">
              {locale === 'te' ? 'విజయ లక్ష్యం (Target %)' : 'Target Success % (Editable)'}:
            </label>
            <input
              type="text"
              value={targets.targetSuggestion}
              onChange={(e) => handleTargetChange('targetSuggestion', e.target.value)}
              placeholder="Leave blank or set target"
              className="input-field py-2 text-base font-semibold"
            />
            {targets.targetSuggestion ? (
              <p className="text-xs text-gray-600 mt-1">
                Target set: {targets.targetSuggestion}% (Actual: {data.totalSuggestedCount > 0 ? `${Math.round((data.followedCount / data.totalSuggestedCount) * 100)}%` : '0%'})
              </p>
            ) : (
              <p className="text-xs text-gray-400 mt-1 italic">Target not set yet</p>
            )}
          </div>
        </div>

        {/* Metric 2 */}
        <div className="card border-2 space-y-4">
          <div className="flex items-start justify-between">
            <span className="text-3xl">⚖️</span>
            <span className="badge badge-gray text-xs font-mono">Metric 2</span>
          </div>

          <div>
            <h2 className="text-xl font-bold text-gray-900">
              {locale === 'te' ? 'తెలియజేసిన డిమాండ్ vs వాస్తవ కొనుగోళ్లు' : 'Notified Demand vs Actual Purchases'}
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">
              Consumer notified demand compared with actual produce delivered & received
            </p>
          </div>

          <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 flex items-center justify-between">
            <div>
              <span className="text-xs text-gray-500 font-bold uppercase block">Actual Purchases:</span>
              <p className="text-4xl font-black text-green-800">
                {Math.round(data.totalActualReceivedKg)}{' '}
                <span className="text-xl text-gray-500 font-normal">kg</span>
              </p>
            </div>
            <div className="text-right">
              <span className="text-xs text-gray-500 font-bold uppercase block">Notified Demand:</span>
              <p className="text-2xl font-bold text-gray-900">
                {Math.round(data.totalNotifiedDemandKg)} kg
              </p>
            </div>
          </div>

          {/* Editable target */}
          <div className="pt-1">
            <label className="block text-xs font-bold text-gray-600 mb-1">
              {locale === 'te' ? 'విజయ లక్ష్యం (Target Fulfillment %)' : 'Target Fulfillment % (Editable)'}:
            </label>
            <input
              type="text"
              value={targets.targetDemand}
              onChange={(e) => handleTargetChange('targetDemand', e.target.value)}
              placeholder="Leave blank or set target"
              className="input-field py-2 text-base font-semibold"
            />
            {targets.targetDemand ? (
              <p className="text-xs text-gray-600 mt-1">
                Target set: {targets.targetDemand}%
              </p>
            ) : (
              <p className="text-xs text-gray-400 mt-1 italic">Target not set yet</p>
            )}
          </div>
        </div>

        {/* Metric 3 */}
        <div className="card border-2 space-y-4">
          <div className="flex items-start justify-between">
            <span className="text-3xl">👥</span>
            <span className="badge badge-gray text-xs font-mono">Metric 3</span>
          </div>

          <div>
            <h2 className="text-xl font-bold text-gray-900">
              {locale === 'te' ? 'యాక్టివ్ వినియోగదారులు' : 'Active Consumers'}
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">
              Registered gated community residents actively requesting or receiving produce
            </p>
          </div>

          <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 flex items-center justify-between">
            <div>
              <span className="text-xs text-gray-500 font-bold uppercase block">Raw Count:</span>
              <p className="text-4xl font-black text-green-800">{data.activeConsumersCount}</p>
            </div>
            <div className="text-right">
              <span className="text-xs text-gray-500 font-bold uppercase block">Unit:</span>
              <p className="text-xl font-bold text-gray-900">Households</p>
            </div>
          </div>

          {/* Editable target */}
          <div className="pt-1">
            <label className="block text-xs font-bold text-gray-600 mb-1">
              {locale === 'te' ? 'విజయ లక్ష్యం (Target Active Users)' : 'Target Active Consumers (Editable)'}:
            </label>
            <input
              type="text"
              value={targets.targetConsumers}
              onChange={(e) => handleTargetChange('targetConsumers', e.target.value)}
              placeholder="Leave blank or set target"
              className="input-field py-2 text-base font-semibold"
            />
            {targets.targetConsumers ? (
              <p className="text-xs text-gray-600 mt-1">
                Target set: {targets.targetConsumers} consumers
              </p>
            ) : (
              <p className="text-xs text-gray-400 mt-1 italic">Target not set yet</p>
            )}
          </div>
        </div>

        {/* Metric 4 */}
        <div className="card border-2 space-y-4">
          <div className="flex items-start justify-between">
            <span className="text-3xl">🏛️</span>
            <span className="badge badge-gray text-xs font-mono">Metric 4</span>
          </div>

          <div>
            <h2 className="text-xl font-bold text-gray-900">
              {locale === 'te' ? 'పంపిన ప్రభుత్వ పథకం హెచ్చరికలు' : 'Scheme Alerts Delivered'}
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">
              Verified eligibility alerts delivered directly to pilot farmers
            </p>
          </div>

          <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 flex items-center justify-between">
            <div>
              <span className="text-xs text-gray-500 font-bold uppercase block">Raw Delivered:</span>
              <p className="text-4xl font-black text-green-800">{data.schemeAlertsCount}</p>
            </div>
            <div className="text-right">
              <span className="text-xs text-gray-500 font-bold uppercase block">Type:</span>
              <p className="text-xl font-bold text-gray-900">Direct Alerts</p>
            </div>
          </div>

          {/* Editable target */}
          <div className="pt-1">
            <label className="block text-xs font-bold text-gray-600 mb-1">
              {locale === 'te' ? 'విజయ లక్ష్యం (Target Alerts)' : 'Target Scheme Alerts (Editable)'}:
            </label>
            <input
              type="text"
              value={targets.targetSchemes}
              onChange={(e) => handleTargetChange('targetSchemes', e.target.value)}
              placeholder="Leave blank or set target"
              className="input-field py-2 text-base font-semibold"
            />
            {targets.targetSchemes ? (
              <p className="text-xs text-gray-600 mt-1">
                Target set: {targets.targetSchemes} alerts
              </p>
            ) : (
              <p className="text-xs text-gray-400 mt-1 italic">Target not set yet</p>
            )}
          </div>
        </div>
      </div>

      {/* Save Targets Button */}
      <div className="card bg-gray-50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-bold text-gray-900 text-lg">
            {locale === 'te' ? 'పైలట్ విజయ లక్ష్యాలను నవీకరించండి' : 'Update Pilot Evaluation Targets'}
          </h3>
          <p className="text-xs text-gray-500">
            Target values remain blank until you choose to set them. No pass/fail is evaluated until set.
          </p>
        </div>

        <button
          type="button"
          disabled={saving}
          onClick={handleSaveTargets}
          className="btn-primary"
        >
          {saving ? 'Saving...' : locale === 'te' ? 'లక్ష్యాలను సేవ్ చేయండి' : 'Save Success Targets'}
        </button>
      </div>
    </div>
  )
}

