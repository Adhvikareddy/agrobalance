'use client'

import React, { useState } from 'react'
import FormField from '@/components/ui/FormField'
import StatusBadge from '@/components/ui/StatusBadge'

interface SeasonItem {
  id: string
  name: string
  startDate: string
  endDate: string
  status: string
  _count?: {
    cropPlans: number
    needs: number
    harvestLots: number
  }
}

export default function SeasonsClient({
  initialSeasons,
  locale,
}: {
  initialSeasons: SeasonItem[]
  locale: string
}) {
  const [seasons, setSeasons] = useState<SeasonItem[]>(initialSeasons)
  const [showAddForm, setShowAddForm] = useState(false)
  const [name, setName] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [status, setStatus] = useState('PLANNING')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const res = await fetch('/api/seasons', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, startDate, endDate, status }),
      })

      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Failed to create season')
        setLoading(false)
        return
      }

      setSeasons([data.season, ...seasons])
      setName('')
      setStartDate('')
      setEndDate('')
      setShowAddForm(false)
      setLoading(false)
    } catch {
      setError('Connection error')
      setLoading(false)
    }
  }

  const handleStatusChange = async (id: string, newStatus: string) => {
    try {
      const res = await fetch('/api/seasons', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status: newStatus }),
      })

      if (res.ok) {
        setSeasons(
          seasons.map((s) => (s.id === id ? { ...s, status: newStatus } : s))
        )
      }
    } catch (err) {
      console.error(err)
    }
  }

  const statusOptions = [
    { value: 'PLANNING', label: locale === 'te' ? 'ప్రణాళిక (Planning)' : 'Planning' },
    { value: 'SOWING', label: locale === 'te' ? 'విత్తనం (Sowing)' : 'Sowing' },
    { value: 'GROWING', label: locale === 'te' ? 'పెరుగుదల (Growing)' : 'Growing' },
    { value: 'HARVESTING', label: locale === 'te' ? 'పంట కోత (Harvesting)' : 'Harvesting' },
    { value: 'COMPLETED', label: locale === 'te' ? 'పూర్తయింది (Completed)' : 'Completed' },
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title">
            {locale === 'te' ? 'వ్యవసాయ సీజన్లు' : 'Agricultural Seasons'}
          </h1>
          <p className="text-gray-600 mt-1">
            {locale === 'te'
              ? 'ఖరీఫ్ మరియు రబీ సీజన్ల ప్రణాళిక మరియు స్థితి నిర్వహణ'
              : 'Manage agricultural cycles (Planning, Sowing, Growing, Harvesting)'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAddForm(!showAddForm)}
          className="btn-primary"
        >
          {showAddForm
            ? locale === 'te' ? 'రద్దు' : 'Close'
            : locale === 'te' ? '➕ కొత్త సీజన్ జోడించు' : '➕ Add Season'}
        </button>
      </div>

      {showAddForm && (
        <form onSubmit={handleCreate} className="card bg-green-50 border-2 border-green-200 space-y-4">
          <h2 className="text-xl font-bold text-green-900">
            {locale === 'te' ? 'కొత్త సీజన్ నమోదు చేయండి' : 'Create New Agricultural Season'}
          </h2>

          {error && (
            <div className="bg-red-50 text-red-700 p-3 rounded-lg font-medium">{error}</div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <FormField
              label={locale === 'te' ? 'సీజన్ పేరు' : 'Season Name'}
              name="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Rabi 2026-27"
              required
            />
            <FormField
              label={locale === 'te' ? 'ప్రారంభ తేదీ' : 'Start Date'}
              name="startDate"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              required
            />
            <FormField
              label={locale === 'te' ? 'ముగింపు తేదీ' : 'End Date'}
              name="endDate"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              required
            />
            <FormField
              label={locale === 'te' ? 'స్థితి' : 'Status'}
              name="status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              options={statusOptions}
              required
            />
          </div>

          <div className="flex justify-end pt-2">
            <button type="submit" disabled={loading} className="btn-primary">
              {loading ? 'Saving...' : locale === 'te' ? 'సీజన్‌ను సేవ్ చేయండి' : 'Save Season'}
            </button>
          </div>
        </form>
      )}

      {/* Seasons list */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {seasons.map((s) => (
          <div key={s.id} className="card space-y-4 border-2 hover:border-green-300 transition-colors">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-2xl font-bold text-gray-900">{s.name}</h3>
                <p className="text-sm text-gray-500 mt-1">
                  {new Date(s.startDate).toLocaleDateString()} — {new Date(s.endDate).toLocaleDateString()}
                </p>
              </div>
              <StatusBadge status={s.status} />
            </div>

            <div className="bg-gray-50 p-3 rounded-lg flex justify-around text-center text-sm font-semibold">
              <div>
                <span className="block text-xl text-green-700 font-bold">
                  {s._count?.cropPlans || 0}
                </span>
                <span className="text-gray-500">{locale === 'te' ? 'పంట ప్లాన్లు' : 'Crop Plans'}</span>
              </div>
              <div>
                <span className="block text-xl text-blue-700 font-bold">
                  {s._count?.needs || 0}
                </span>
                <span className="text-gray-500">{locale === 'te' ? 'డిమాండ్ అభ్యర్థనలు' : 'Consumer Needs'}</span>
              </div>
            </div>

            {/* Advance cycle button */}
            <div className="pt-2">
              <label className="block text-xs font-bold text-gray-600 mb-1">
                {locale === 'te' ? 'సీజన్ స్థితిని మార్చండి' : 'Change Cycle Status'}:
              </label>
              <select
                value={s.status}
                onChange={(e) => handleStatusChange(s.id, e.target.value)}
                className="input-field py-2 text-base font-semibold bg-white"
              >
                {statusOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

