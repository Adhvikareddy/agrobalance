'use client'

import React, { useState } from 'react'
import FormField from '@/components/ui/FormField'

interface ClusterItem {
  id: string
  name: string
  mandal: string
  villages: string[]
  latitude: number | null
  longitude: number | null
  _count?: {
    farmers: number
    coordinators: number
  }
}

export default function ClustersClient({
  initialClusters,
  locale,
}: {
  initialClusters: ClusterItem[]
  locale: string
}) {
  const [clusters, setClusters] = useState<ClusterItem[]>(initialClusters)
  const [showAddForm, setShowAddForm] = useState(false)
  const [name, setName] = useState('')
  const [mandal, setMandal] = useState('Moinabad')
  const [villages, setVillages] = useState('')
  const [latitude, setLatitude] = useState('17.32')
  const [longitude, setLongitude] = useState('78.29')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const res = await fetch('/api/clusters', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, mandal, villages, latitude, longitude }),
      })

      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Failed to create cluster')
        setLoading(false)
        return
      }

      setClusters([...clusters, data.cluster])
      setName('')
      setVillages('')
      setShowAddForm(false)
      setLoading(false)
    } catch {
      setError('Connection error')
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title">
            {locale === 'te' ? 'గ్రామ క్లస్టర్లు' : 'Village Clusters'}
          </h1>
          <p className="text-gray-600 mt-1">
            {locale === 'te'
              ? 'మొయినాబాద్, చేవెళ్ల ప్రాంతాల్లోని గ్రామ క్లస్టర్ల నిర్వహణ'
              : 'Pilot village clusters in peri-urban mandals (Moinabad, Chevella)'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAddForm(!showAddForm)}
          className="btn-primary"
        >
          {showAddForm
            ? locale === 'te' ? 'రద్దు' : 'Close'
            : locale === 'te' ? '➕ కొత్త క్లస్టర్ జోడించు' : '➕ Add Cluster'}
        </button>
      </div>

      {showAddForm && (
        <form onSubmit={handleCreate} className="card bg-green-50 border-2 border-green-200 space-y-4">
          <h2 className="text-xl font-bold text-green-900">
            {locale === 'te' ? 'కొత్త గ్రామ క్లస్టర్ జోడించండి' : 'Add New Village Cluster'}
          </h2>

          {error && <div className="bg-red-50 text-red-700 p-3 rounded-lg font-medium">{error}</div>}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              label={locale === 'te' ? 'క్లస్టర్ పేరు' : 'Cluster Name'}
              name="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Moinabad Cluster 1"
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
            <div className="md:col-span-2">
              <FormField
                label={locale === 'te' ? 'గ్రామాలు (కామాతో వేరు చేయండి)' : 'Villages (comma separated)'}
                name="villages"
                value={villages}
                onChange={(e) => setVillages(e.target.value)}
                placeholder="e.g. Moinabad, Chilkur, Kismatpur"
              />
            </div>
            <FormField
              label="Latitude (for weather)"
              name="latitude"
              value={latitude}
              onChange={(e) => setLatitude(e.target.value)}
              placeholder="17.32"
            />
            <FormField
              label="Longitude (for weather)"
              name="longitude"
              value={longitude}
              onChange={(e) => setLongitude(e.target.value)}
              placeholder="78.29"
            />
          </div>

          <div className="flex justify-end pt-2">
            <button type="submit" disabled={loading} className="btn-primary">
              {loading ? 'Saving...' : locale === 'te' ? 'సేవ్ చేయండి' : 'Save Cluster'}
            </button>
          </div>
        </form>
      )}

      {/* Clusters List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {clusters.map((c) => (
          <div key={c.id} className="card space-y-4 border-2 hover:border-green-300">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-2xl font-bold text-gray-900">{c.name}</h3>
                <p className="text-sm font-semibold text-green-800 mt-1">
                  {locale === 'te' ? 'మండలం' : 'Mandal'}: {c.mandal}
                </p>
              </div>
              <span className="badge badge-green font-bold text-lg">🏡</span>
            </div>

            <div>
              <p className="text-xs uppercase font-bold text-gray-500 mb-1">
                {locale === 'te' ? 'గ్రామాలు' : 'Covered Villages'}:
              </p>
              <div className="flex flex-wrap gap-1.5">
                {c.villages && c.villages.length > 0 ? (
                  c.villages.map((v, i) => (
                    <span key={i} className="bg-gray-100 text-gray-800 px-2.5 py-1 rounded-md text-sm">
                      {v}
                    </span>
                  ))
                ) : (
                  <span className="text-sm text-gray-400">None</span>
                )}
              </div>
            </div>

            <div className="bg-gray-50 p-3 rounded-lg flex justify-around text-center text-sm font-semibold border border-gray-100">
              <div>
                <span className="block text-2xl text-green-700 font-bold">
                  {c._count?.farmers || 0}
                </span>
                <span className="text-gray-500">{locale === 'te' ? 'రైతులు' : 'Farmers'}</span>
              </div>
              <div>
                <span className="block text-2xl text-blue-700 font-bold">
                  {c._count?.coordinators || 0}
                </span>
                <span className="text-gray-500">{locale === 'te' ? 'సమన్వయకర్తలు' : 'Coordinators'}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

