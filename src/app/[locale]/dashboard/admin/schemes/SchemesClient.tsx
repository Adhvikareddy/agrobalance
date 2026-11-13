'use client'

import React, { useState } from 'react'
import FormField from '@/components/ui/FormField'
import AudioButton from '@/components/ui/AudioButton'

interface SchemeItem {
  id: string
  name: string
  description: string
  eligibilityRules: any
  dataFields: any
  matches: Array<{
    id: string
    matchStatus: string
    farmer: {
      user: { name: string; phone: string }
      cluster: { name: string }
      totalLandAcres: number
    }
  }>
}

export default function SchemesClient({
  initialSchemes,
  locale,
}: {
  initialSchemes: SchemeItem[]
  locale: string
}) {
  const [schemes, setSchemes] = useState<SchemeItem[]>(initialSchemes)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('ALL')
  const [showAddForm, setShowAddForm] = useState(false)
  const [rematching, setRematching] = useState(false)
  const [rematchMessage, setRematchMessage] = useState('')

  // Form states
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState('')
  const [department, setDepartment] = useState('')
  const [benefitSummary, setBenefitSummary] = useState('')
  const [conditionsText, setConditionsText] = useState('')
  const [dataFieldsText, setDataFieldsText] = useState('')
  const [maxAcres, setMaxAcres] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // Unique categories
  const categories = Array.from(
    new Set(
      schemes
        .map((s) => s.eligibilityRules?.category)
        .filter(Boolean)
    )
  )

  const handleRematch = async () => {
    setRematching(true)
    setRematchMessage('')
    try {
      const res = await fetch('/api/schemes', { method: 'PUT' })
      const data = await res.json()
      if (res.ok) {
        setRematchMessage(
          locale === 'te'
            ? `అర్హత పునఃపరిశీలన పూర్తయింది: ${data.farmerCount} మంది రైతులకు ${data.matchesCreated} అర్హత సరిపోలికలు నమోదు అయ్యాయి.`
            : `Eligibility re-evaluation complete: ${data.matchesCreated} matches updated across ${data.farmerCount} farmers.`
        )
        // Refresh schemes list
        const refreshRes = await fetch('/api/schemes')
        const refreshData = await refreshRes.json()
        if (refreshData.schemes) {
          setSchemes(refreshData.schemes)
        }
      }
    } catch {
      setRematchMessage(locale === 'te' ? 'సమస్య ఏర్పడింది' : 'Failed to re-match')
    } finally {
      setRematching(false)
    }
  }

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    const eligibilityRules = []
    if (maxAcres) {
      eligibilityRules.push({ field: 'maxAcres', operator: 'lte', value: maxAcres, label: `Land up to ${maxAcres} acres` })
    }

    const conditions = conditionsText
      .split('\n')
      .map((c) => c.trim())
      .filter(Boolean)

    const dataFields = dataFieldsText
      .split('\n')
      .map((d) => d.trim())
      .filter(Boolean)

    try {
      const res = await fetch('/api/schemes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          description,
          category,
          department,
          benefitSummary,
          conditions,
          eligibilityRules,
          dataFields,
        }),
      })

      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Failed to create scheme')
        setLoading(false)
        return
      }

      setSchemes([
        { ...data.scheme, matches: [] },
        ...schemes,
      ])
      setName('')
      setDescription('')
      setCategory('')
      setDepartment('')
      setBenefitSummary('')
      setConditionsText('')
      setDataFieldsText('')
      setMaxAcres('')
      setShowAddForm(false)
      setLoading(false)
    } catch {
      setError('Connection error')
      setLoading(false)
    }
  }

  // Filter schemes
  const filteredSchemes = schemes.filter((s) => {
    const meta = s.eligibilityRules || {}
    const matchesSearch =
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (meta.benefitSummary && meta.benefitSummary.toLowerCase().includes(searchQuery.toLowerCase()))

    const matchesCategory =
      selectedCategory === 'ALL' || meta.category === selectedCategory

    return matchesSearch && matchesCategory
  })

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title flex items-center gap-2">
            <span>🏛️</span>
            <span>
              {locale === 'te'
                ? 'రైతుల ప్రభుత్వ పథకాలు & అర్హత వ్యవస్థ'
                : 'Government Agriculture Schemes & Eligibility'}
            </span>
          </h1>
          <p className="text-gray-600 mt-1">
            {locale === 'te'
              ? 'ప్రభుత్వ వ్యవసాయ పథకాలు, అర్హత నిబంధనలు, డాక్యుమెంట్లు మరియు రైతులకు ఆటోమేటిక్ హెచ్చరికలు'
              : 'Complete repository of central & state agricultural schemes with criteria, documents, and automatic farmer alerts'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleRematch}
            disabled={rematching}
            className="btn-secondary flex items-center gap-2 text-sm"
          >
            <span>🔄</span>
            <span>
              {rematching
                ? locale === 'te' ? 'పరిశీలిస్తోంది...' : 'Re-checking...'
                : locale === 'te' ? 'రైతుల అర్హత పునఃపరిశీలన' : 'Re-check All Farmer Eligibility'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setShowAddForm(!showAddForm)}
            className="btn-primary flex items-center gap-2"
          >
            <span>{showAddForm ? '✕' : '➕'}</span>
            <span>
              {showAddForm
                ? locale === 'te' ? 'రద్దు' : 'Close'
                : locale === 'te' ? 'కొత్త పథకం జోడించు' : 'Add Scheme'}
            </span>
          </button>
        </div>
      </div>

      {rematchMessage && (
        <div className="bg-green-50 border-2 border-green-300 text-green-900 p-4 rounded-xl font-medium shadow-sm flex items-center justify-between">
          <span>{rematchMessage}</span>
          <button
            type="button"
            onClick={() => setRematchMessage('')}
            className="text-green-700 hover:text-green-900 font-bold"
          >
            ✕
          </button>
        </div>
      )}

      {showAddForm && (
        <form onSubmit={handleCreate} className="card bg-green-50 border-2 border-green-300 space-y-4 shadow-sm">
          <h2 className="text-xl font-bold text-green-900 flex items-center gap-2">
            <span>➕</span>
            <span>{locale === 'te' ? 'కొత్త ప్రభుత్వ పథకం నమోదు చేయండి' : 'Add New Government Scheme'}</span>
          </h2>

          {error && <div className="bg-red-50 text-red-700 p-3 rounded-lg font-medium">{error}</div>}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              label={locale === 'te' ? 'పథకం పేరు' : 'Scheme Name'}
              name="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. PM-KISAN, Rythu Bandhu, SMAM"
              required
            />

            <FormField
              label={locale === 'te' ? 'విభాగం / కేటగిరీ' : 'Category / Classification'}
              name="category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="e.g. Income Support / DBT, Micro Irrigation, Organic"
            />

            <FormField
              label={locale === 'te' ? 'అందించే శాఖ / మంత్రిత్వ శాఖ' : 'Department / Ministry'}
              name="department"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              placeholder="e.g. Ministry of Agriculture / State Agriculture Dept"
            />

            <FormField
              label={locale === 'te' ? 'ప్రయోజనం / సహాయం (క్లుప్తంగా)' : 'Benefit Summary (Key Amount / Assistance)'}
              name="benefitSummary"
              value={benefitSummary}
              onChange={(e) => setBenefitSummary(e.target.value)}
              placeholder="e.g. ₹6,000/year in 3 installments, or 50% subsidy"
            />
          </div>

          <FormField
            label={locale === 'te' ? 'పూర్తి వివరణ' : 'Detailed Description'}
            name="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Comprehensive description of the scheme, objective, and benefits provided..."
            multiline
            rows={3}
            required
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              label={locale === 'te' ? 'అర్హత నిబంధనలు (ప్రతి లైనుకు ఒకటి)' : 'Eligibility Conditions (one per line)'}
              name="conditionsText"
              value={conditionsText}
              onChange={(e) => setConditionsText(e.target.value)}
              placeholder="Cultivable land with Pattadar Passbook&#10;Aadhaar-seeded bank account&#10;Active mobile number"
              multiline
              rows={3}
            />

            <FormField
              label={locale === 'te' ? 'అవసరమైన పత్రాలు / డాక్యుమెంట్లు (ప్రతి లైనుకు ఒకటి)' : 'Required Documents (one per line)'}
              name="dataFieldsText"
              value={dataFieldsText}
              onChange={(e) => setDataFieldsText(e.target.value)}
              placeholder="Aadhaar Card&#10;Pattadar Passbook / RoR 1B&#10;Bank Passbook"
              multiline
              rows={3}
            />
          </div>

          <div className="max-w-xs">
            <FormField
              label={locale === 'te' ? 'గరిష్ట భూమి అర్హత (ఎకరాలు, ఉంటే)' : 'Maximum Landholding Eligibility (Acres, optional)'}
              name="maxAcres"
              type="number"
              value={maxAcres}
              onChange={(e) => setMaxAcres(e.target.value)}
              placeholder="e.g. 5"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="btn-secondary"
            >
              {locale === 'te' ? 'రద్దు' : 'Cancel'}
            </button>
            <button type="submit" disabled={loading} className="btn-primary">
              {loading
                ? locale === 'te' ? 'సేవ్ అవుతోంది...' : 'Saving...'
                : locale === 'te' ? 'సేవ్ & నోటిఫికేషన్లు పంపండి' : 'Save & Trigger Eligibility Alerts'}
            </button>
          </div>
        </form>
      )}

      {/* Search & Filter Bar */}
      <div className="card space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex-1">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                locale === 'te'
                  ? 'పథకం పేరు లేదా వివరాల ద్వారా వెతకండి...'
                  : 'Search schemes by name, benefits, keywords...'
              }
              className="input-field"
            />
          </div>

          <div className="flex items-center gap-2">
            <label className="text-sm font-semibold text-gray-700 whitespace-nowrap">
              {locale === 'te' ? 'విభాగం:' : 'Category:'}
            </label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="input-field py-2"
            >
              <option value="ALL">{locale === 'te' ? 'అన్ని పథకాలు' : 'All Categories'}</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center justify-between text-sm text-gray-600 border-t pt-3">
          <span>
            {locale === 'te' ? 'మొత్తం పథకాలు' : 'Total Schemes'}: <strong>{schemes.length}</strong> (
            {filteredSchemes.length} {locale === 'te' ? 'కనిపిస్తున్నాయి' : 'shown'})
          </span>
          <span className="text-green-800 font-semibold">
            {locale === 'te'
              ? 'రైతుల ప్రొఫైల్ ఆధారంగా ఆటోమేటిక్ సరిపోలిక'
              : 'Auto-matched with pilot farmers by land, soil & water'}
          </span>
        </div>
      </div>

      {/* Schemes Grid */}
      <div className="space-y-6">
        {filteredSchemes.length === 0 ? (
          <div className="card text-center py-12 text-gray-500 text-lg">
            {locale === 'te' ? 'పథకాలు ఏవీ సరిపోలలేదు' : 'No schemes match your search criteria.'}
          </div>
        ) : (
          filteredSchemes.map((s) => {
            const meta = s.eligibilityRules || {}
            const categoryLabel = (locale === 'te' && meta.categoryTe) ? meta.categoryTe : (meta.category || 'Government Scheme')
            const benefitText = (locale === 'te' && meta.benefitSummaryTe) ? meta.benefitSummaryTe : meta.benefitSummary
            const conditionsList: string[] =
              (locale === 'te' && Array.isArray(meta.conditionsTe) && meta.conditionsTe.length > 0)
                ? meta.conditionsTe
                : (Array.isArray(meta.conditions) ? meta.conditions : [])
            const dataFieldsList: string[] =
              (locale === 'te' && Array.isArray(meta.dataFieldsTe) && meta.dataFieldsTe.length > 0)
                ? meta.dataFieldsTe
                : (Array.isArray(s.dataFields) ? s.dataFields : [])
            const howToApplyText = (locale === 'te' && meta.howToApplyTe) ? meta.howToApplyTe : meta.howToApply

            const speakText = `${s.name}. ${benefitText ? benefitText : ''}. ${s.description}`

            return (
              <div key={s.id} className="card border-2 hover:border-green-300 space-y-4 shadow-sm transition-colors">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-gray-100 pb-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <span className="inline-block bg-green-100 text-green-900 text-xs font-bold px-2.5 py-0.5 rounded-full">
                        {categoryLabel}
                      </span>
                      {meta.department && (
                        <span className="inline-block bg-gray-100 text-gray-700 text-xs font-medium px-2.5 py-0.5 rounded-full">
                          {meta.department}
                        </span>
                      )}
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900">{s.name}</h2>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="bg-green-700 text-white font-bold px-3 py-1.5 rounded-xl text-sm shadow-sm whitespace-nowrap">
                      👥 {s.matches?.length || 0} {locale === 'te' ? 'రైతులు అర్హులు' : 'Eligible'}
                    </span>
                    <AudioButton
                      textToSpeak={speakText}
                      lang={locale as 'te' | 'en'}
                      label={locale === 'te' ? 'వినండి' : 'Listen'}
                    />
                  </div>
                </div>

                {benefitText && (
                  <div className="bg-amber-50 border-l-4 border-amber-500 p-3 rounded-r-lg">
                    <p className="text-amber-950 font-bold text-base flex items-center gap-2">
                      <span>💰</span>
                      <span>{locale === 'te' ? 'ప్రయోజనం / ఆర్థిక సహాయం' : 'Financial Benefit & Assistance'}:</span>
                    </p>
                    <p className="text-amber-900 text-sm mt-0.5 font-medium">{benefitText}</p>
                  </div>
                )}

                <p className="text-gray-700 text-base leading-relaxed">{s.description}</p>

                {/* Eligibility Conditions & Required Documents in 2 columns */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                  {conditionsList.length > 0 && (
                    <div className="bg-gray-50 rounded-xl p-3.5 border border-gray-200">
                      <h4 className="text-xs uppercase tracking-wider font-bold text-gray-700 mb-2 flex items-center gap-1.5">
                        <span>📋</span>
                        <span>{locale === 'te' ? 'అర్హత నిబంధనలు' : 'Eligibility Criteria'}</span>
                      </h4>
                      <ul className="space-y-1 text-sm text-gray-700">
                        {conditionsList.map((cond, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span className="text-green-600 font-bold">✓</span>
                            <span>{cond}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {dataFieldsList.length > 0 && (
                    <div className="bg-blue-50 rounded-xl p-3.5 border border-blue-200">
                      <h4 className="text-xs uppercase tracking-wider font-bold text-blue-900 mb-2 flex items-center gap-1.5">
                        <span>📑</span>
                        <span>{locale === 'te' ? 'అవసరమైన పత్రాలు (నమోదు కోసం)' : 'Required Documents for Enrollment'}</span>
                      </h4>
                      <div className="flex flex-wrap gap-1.5">
                        {dataFieldsList.map((doc, idx) => (
                          <span
                            key={idx}
                            className="inline-block bg-white text-blue-900 border border-blue-300 text-xs font-semibold px-2.5 py-1 rounded-lg"
                          >
                            {doc}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {howToApplyText && (
                  <div className="text-xs text-gray-600 bg-gray-100 p-2.5 rounded-lg flex items-center gap-2">
                    <span className="font-bold text-gray-800">
                      {locale === 'te' ? 'దరఖాస్తు విధానం:' : 'How to Enroll:'}
                    </span>
                    <span>{howToApplyText}</span>
                  </div>
                )}

                {/* Eligible matched farmers preview */}
                {s.matches && s.matches.length > 0 && (
                  <div className="bg-green-50 rounded-xl p-4 border border-green-200 space-y-2 mt-3">
                    <h4 className="text-xs uppercase tracking-wider font-bold text-green-900 flex items-center justify-between">
                      <span>{locale === 'te' ? 'అర్హత నోటిఫికేషన్ అందుకున్న పైలట్ రైతులు' : 'Matched Pilot Farmers (Alert Sent)'}:</span>
                      <span className="text-green-700 font-normal lowercase">
                        {s.matches.length} {locale === 'te' ? 'రైతులు' : 'farmers'}
                      </span>
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 pt-1">
                      {s.matches.map((m) => (
                        <div key={m.id} className="bg-white p-3 rounded-lg border border-green-200 shadow-2xs text-sm">
                          <p className="font-bold text-gray-900">{m.farmer?.user?.name}</p>
                          <p className="text-xs text-gray-500 mt-0.5">
                            {m.farmer?.cluster?.name} • <strong>{m.farmer?.totalLandAcres} ac</strong>
                          </p>
                          <span className="inline-block mt-2 text-xs font-bold text-green-800 bg-green-100 px-2 py-0.5 rounded">
                            {m.matchStatus === 'APPEARS_ELIGIBLE'
                              ? locale === 'te' ? 'అర్హులుగా గుర్తించబడింది' : 'Appears Eligible'
                              : m.matchStatus}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
