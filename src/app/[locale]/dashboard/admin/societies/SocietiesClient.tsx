'use client'

import React, { useState } from 'react'
import FormField from '@/components/ui/FormField'

interface SocietyItem {
  id: string
  name: string
  area: string
  address: string
  totalUnits: number
  contactPersonName: string
  contactPhone: string
  _count?: {
    consumers: number
    deliveries: number
  }
}

export default function SocietiesClient({
  initialSocieties,
  locale,
}: {
  initialSocieties: SocietyItem[]
  locale: string
}) {
  const [societies, setSocieties] = useState<SocietyItem[]>(initialSocieties)
  const [showAddForm, setShowAddForm] = useState(false)
  const [name, setName] = useState('')
  const [area, setArea] = useState('Narsingi')
  const [address, setAddress] = useState('')
  const [totalUnits, setTotalUnits] = useState('')
  const [contactPersonName, setContactPersonName] = useState('')
  const [contactPhone, setContactPhone] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const res = await fetch('/api/societies', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          area,
          address,
          totalUnits,
          contactPersonName,
          contactPhone,
        }),
      })

      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Failed to create society')
        setLoading(false)
        return
      }

      setSocieties([...societies, data.society])
      setName('')
      setAddress('')
      setTotalUnits('')
      setContactPersonName('')
      setContactPhone('')
      setShowAddForm(false)
      setLoading(false)
    } catch {
      setError('Connection error')
      setLoading(false)
    }
  }

  const areaOptions = [
    { value: 'Narsingi', label: 'Narsingi' },
    { value: 'Kokapet', label: 'Kokapet' },
    { value: 'Financial District', label: 'Financial District' },
    { value: 'Gachibowli', label: 'Gachibowli' },
    { value: 'Tellapur', label: 'Tellapur' },
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title">
            {locale === 'te' ? 'అపార్ట్‌మెంట్ సొసైటీలు' : 'Apartment Gated Communities'}
          </h1>
          <p className="text-gray-600 mt-1">
            {locale === 'te'
              ? 'రంగారెడ్డి టెక్ కారిడార్‌లోని హై-రైజ్ గేటెడ్ కమ్యూనిటీల నిర్వహణ'
              : 'Pilot gated high-rise residential communities in Ranga Reddy Tech Corridor'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAddForm(!showAddForm)}
          className="btn-primary"
        >
          {showAddForm
            ? locale === 'te' ? 'రద్దు' : 'Close'
            : locale === 'te' ? '➕ కొత్త సొసైటీ జోడించు' : '➕ Add Society'}
        </button>
      </div>

      {showAddForm && (
        <form onSubmit={handleCreate} className="card bg-green-50 border-2 border-green-200 space-y-4">
          <h2 className="text-xl font-bold text-green-900">
            {locale === 'te' ? 'కొత్త గేటెడ్ సొసైటీ నమోదు చేయండి' : 'Register New Gated Community'}
          </h2>

          {error && <div className="bg-red-50 text-red-700 p-3 rounded-lg font-medium">{error}</div>}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <FormField
              label={locale === 'te' ? 'సొసైటీ పేరు' : 'Society Name'}
              name="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. My Home Avatar"
              required
            />
            <FormField
              label={locale === 'te' ? 'ప్రాంతం' : 'Area / Corridor'}
              name="area"
              value={area}
              onChange={(e) => setArea(e.target.value)}
              options={areaOptions}
              required
            />
            <FormField
              label={locale === 'te' ? 'మొత్తం నివాస యూనిట్లు' : 'Total Residential Units'}
              name="totalUnits"
              type="number"
              value={totalUnits}
              onChange={(e) => setTotalUnits(e.target.value)}
              placeholder="e.g. 150"
              required
            />
            <div className="md:col-span-3">
              <FormField
                label={locale === 'te' ? 'చిరునామా' : 'Full Address'}
                name="address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="e.g. Narsingi Main Road, Gandipet Mandal"
              />
            </div>
            <FormField
              label={locale === 'te' ? 'సంప్రదింపు వ్యక్తి పేరు' : 'Contact Person'}
              name="contactPersonName"
              value={contactPersonName}
              onChange={(e) => setContactPersonName(e.target.value)}
              placeholder="e.g. Society Manager"
              required
            />
            <FormField
              label={locale === 'te' ? 'సంప్రదింపు ఫోన్ నంబర్' : 'Contact Phone'}
              name="contactPhone"
              type="tel"
              value={contactPhone}
              onChange={(e) => setContactPhone(e.target.value)}
              placeholder="10-digit phone"
              required
            />
          </div>

          <div className="flex justify-end pt-2">
            <button type="submit" disabled={loading} className="btn-primary">
              {loading ? 'Saving...' : locale === 'te' ? 'సేవ్ చేయండి' : 'Save Society'}
            </button>
          </div>
        </form>
      )}

      {/* Societies List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {societies.map((s) => (
          <div key={s.id} className="card space-y-4 border-2 hover:border-green-300">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-2xl font-bold text-gray-900">{s.name}</h3>
                <span className="inline-block bg-blue-50 text-blue-800 text-sm font-bold px-2.5 py-0.5 rounded-full mt-1 border border-blue-200">
                  📍 {s.area}
                </span>
              </div>
              <span className="badge badge-green font-bold text-lg">🏢</span>
            </div>

            <p className="text-sm text-gray-600 line-clamp-2">{s.address}</p>

            <div className="border-t border-gray-100 pt-3 text-sm text-gray-700">
              <p>
                <span className="font-semibold">{locale === 'te' ? 'సంప్రదింపు' : 'Contact'}:</span>{' '}
                {s.contactPersonName} ({s.contactPhone})
              </p>
            </div>

            <div className="bg-gray-50 p-3 rounded-lg flex justify-around text-center text-sm font-semibold border border-gray-100">
              <div>
                <span className="block text-2xl text-green-700 font-bold">{s.totalUnits}</span>
                <span className="text-gray-500">{locale === 'te' ? 'యూనిట్లు' : 'Total Units'}</span>
              </div>
              <div>
                <span className="block text-2xl text-blue-700 font-bold">
                  {s._count?.consumers || 0}
                </span>
                <span className="text-gray-500">{locale === 'te' ? 'నమోదిత వినియోగదారులు' : 'Registered'}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

