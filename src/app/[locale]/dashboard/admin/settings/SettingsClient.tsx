'use client'

import React, { useState } from 'react'

interface SystemSettingItem {
  key: string
  value: string
  description: string
  category: string
}

interface AreaSettingItem {
  id: string
  areaType: string
  areaId: string
  key: string
  value: string
  description: string
}

interface Option {
  id: string
  name: string
  area?: string
}

export default function SettingsClient({
  initialSystemSettings,
  initialAreaSettings,
  clusters,
  societies,
  locale,
}: {
  initialSystemSettings: SystemSettingItem[]
  initialAreaSettings: AreaSettingItem[]
  clusters: Option[]
  societies: Option[]
  locale: string
}) {
  const [settings, setSettings] = useState<SystemSettingItem[]>(initialSystemSettings)
  const [areaSettings, setAreaSettings] = useState<AreaSettingItem[]>(initialAreaSettings)
  const [savingKey, setSavingKey] = useState<string | null>(null)
  const [feedbackMessage, setFeedbackMessage] = useState('')

  // New Area Setting state
  const [newAreaType, setNewAreaType] = useState('society')
  const [newAreaId, setNewAreaId] = useState(societies[0]?.id || '')
  const [newKey, setNewKey] = useState('delivery_timing')
  const [newValue, setNewValue] = useState('Wednesdays & Saturdays by 6:00 AM')
  const [newDesc, setNewDesc] = useState('Community specific delivery schedule')
  const [savingArea, setSavingArea] = useState(false)

  const handleValueChange = (key: string, val: string) => {
    setSettings(settings.map((s) => (s.key === key ? { ...s, value: val } : s)))
  }

  const handleSaveSystemSetting = async (key: string, value: string) => {
    setSavingKey(key)
    setFeedbackMessage('')
    try {
      const res = await fetch('/api/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key, value }),
      })
      if (res.ok) {
        setFeedbackMessage(
          locale === 'te' ? `'${key}' సేవ్ చేయబడింది!` : `Setting '${key}' saved!`
        )
      }
    } finally {
      setSavingKey(null)
    }
  }

  const handleSaveAreaSetting = async (e: React.FormEvent) => {
    e.preventDefault()
    setSavingArea(true)
    try {
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          areaType: newAreaType,
          areaId: newAreaId,
          key: newKey,
          value: newValue,
          description: newDesc,
        }),
      })

      const data = await res.json()
      if (res.ok) {
        setAreaSettings([data.areaSetting, ...areaSettings.filter((a) => a.id !== data.areaSetting.id)])
        setFeedbackMessage(
          locale === 'te' ? 'ప్రాంతీయ సెట్టింగ్ విజయవంతంగా సేవ్ చేయబడింది!' : 'Area-specific setting saved!'
        )
      }
    } finally {
      setSavingArea(false)
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="page-title">
          {locale === 'te' ? 'సిస్టమ్ & ప్రాంతీయ సెట్టింగ్‌లు' : 'Configurable System & Area Settings'}
        </h1>
        <p className="text-gray-600 mt-1">
          {locale === 'te'
            ? 'ప్రతి విలువ ఎడిట్ చేయదగిన సెట్టింగ్. కోడ్‌లో ఏదీ హార్డ్‌కోడ్ చేయబడలేదు.'
            : 'All timing, labels, targets, and regional variations are fully editable settings.'}
        </p>
      </div>

      {feedbackMessage && (
        <div className="bg-green-50 border-2 border-green-300 text-green-900 p-4 rounded-xl font-bold text-lg">
          ✓ {feedbackMessage}
        </div>
      )}

      {/* Global Configurable Settings */}
      <div className="card space-y-4">
        <h2 className="text-2xl font-bold text-gray-900 border-b pb-3">
          {locale === 'te' ? 'గ్లోబల్ సెట్టింగ్‌లు (Global Settings)' : 'Global Settings'}
        </h2>

        <div className="divide-y divide-gray-200">
          {settings.map((s) => (
            <div key={s.key} className="py-4 grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
              <div>
                <p className="font-bold text-gray-900 text-lg font-mono">{s.key}</p>
                <p className="text-sm text-gray-500">{s.description}</p>
              </div>

              <div className="md:col-span-2 flex items-center gap-3">
                <input
                  type="text"
                  value={s.value}
                  onChange={(e) => handleValueChange(s.key, e.target.value)}
                  className="input-field py-2 text-lg font-semibold flex-1"
                  placeholder="Set value..."
                />
                <button
                  type="button"
                  onClick={() => handleSaveSystemSetting(s.key, s.value)}
                  disabled={savingKey === s.key}
                  className="btn-primary py-2.5 px-5 text-base"
                >
                  {savingKey === s.key ? 'Saving...' : locale === 'te' ? 'సేవ్' : 'Save'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Area-Specific Override Settings */}
      <div className="card space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            {locale === 'te' ? 'ప్రాంతం వారీగా సెట్టింగ్‌లు (Area Overrides)' : 'Area-Specific Overrides'}
          </h2>
          <p className="text-sm text-gray-600 mt-1">
            {locale === 'te'
              ? 'నిర్దిష్ట క్లస్టర్ లేదా సొసైటీకి డెలివరీ సమయాలు, లేబుల్స్ లేదా నోటిఫికేషన్ సమయాలు నిర్ణయించండి.'
              : 'Delivery days and times are not fixed; they are decided per area (e.g. per society or cluster).'}
          </p>
        </div>

        {/* Form to add or update an area setting */}
        <form onSubmit={handleSaveAreaSetting} className="bg-gray-50 p-4 rounded-xl border border-gray-200 space-y-4">
          <h3 className="font-bold text-gray-800 text-lg">
            {locale === 'te' ? 'ప్రాంతీయ సెట్టింగ్‌ను జోడించండి / మార్చండి' : 'Add / Override Area Setting'}
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="label-field">{locale === 'te' ? 'ప్రాంతం రకం' : 'Area Type'}</label>
              <select
                value={newAreaType}
                onChange={(e) => setNewAreaType(e.target.value)}
                className="input-field bg-white"
              >
                <option value="society">Apartment Society</option>
                <option value="cluster">Village Cluster</option>
              </select>
            </div>

            <div>
              <label className="label-field">{locale === 'te' ? 'ఎంపిక చేసుకున్న ప్రాంతం' : 'Target Location'}</label>
              <select
                value={newAreaId}
                onChange={(e) => setNewAreaId(e.target.value)}
                className="input-field bg-white"
              >
                {newAreaType === 'society'
                  ? societies.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.area})
                      </option>
                    ))
                  : clusters.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
              </select>
            </div>

            <div>
              <label className="label-field">{locale === 'te' ? 'సెట్టింగ్ రకం' : 'Setting Key'}</label>
              <select
                value={newKey}
                onChange={(e) => setNewKey(e.target.value)}
                className="input-field bg-white"
              >
                <option value="delivery_timing">Delivery Timing</option>
                <option value="delivery_days">Delivery Days</option>
                <option value="notification_timing">Notification Timing</option>
                <option value="custom_label">Produce Label</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="label-field">{locale === 'te' ? 'విలువ (Value)' : 'Setting Value'}</label>
              <input
                type="text"
                value={newValue}
                onChange={(e) => setNewValue(e.target.value)}
                className="input-field"
                placeholder="e.g. Wednesday & Saturday at 6:30 AM"
                required
              />
            </div>

            <div>
              <label className="label-field">{locale === 'te' ? 'వివరణ' : 'Description'}</label>
              <input
                type="text"
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                className="input-field"
                placeholder="Description"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button type="submit" disabled={savingArea} className="btn-primary">
              {savingArea ? 'Saving...' : locale === 'te' ? 'ప్రాంతీయ సెట్టింగ్ సేవ్ చేయండి' : 'Save Area Setting'}
            </button>
          </div>
        </form>

        {/* Existing Area Settings List */}
        <div className="table-container">
          <table className="min-w-full divide-y divide-gray-200 text-left text-base">
            <thead className="bg-gray-100 font-bold text-gray-800">
              <tr>
                <th className="px-6 py-3">{locale === 'te' ? 'ప్రాంతం' : 'Area'}</th>
                <th className="px-6 py-3">{locale === 'te' ? 'సెట్టింగ్' : 'Setting'}</th>
                <th className="px-6 py-3">{locale === 'te' ? 'విలువ' : 'Configured Value'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 bg-white">
              {areaSettings.length === 0 ? (
                <tr>
                  <td colSpan={3} className="px-6 py-4 text-gray-500 text-center">
                    No area-specific overrides recorded yet.
                  </td>
                </tr>
              ) : (
                areaSettings.map((a) => {
                  const locationName =
                    a.areaType === 'society'
                      ? societies.find((s) => s.id === a.areaId)?.name || a.areaId
                      : clusters.find((c) => c.id === a.areaId)?.name || a.areaId

                  return (
                    <tr key={a.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 font-bold text-gray-900">
                        <span className="capitalize">{a.areaType}:</span> {locationName}
                      </td>
                      <td className="px-6 py-4 font-mono text-sm text-green-900 font-semibold">
                        {a.key}
                      </td>
                      <td className="px-6 py-4 font-semibold text-gray-800">{a.value}</td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

