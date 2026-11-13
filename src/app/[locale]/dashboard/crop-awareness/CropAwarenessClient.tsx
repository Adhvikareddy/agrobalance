'use client'

import React, { useState } from 'react'
import StatusBadge from '@/components/ui/StatusBadge'
import AudioButton from '@/components/ui/AudioButton'
import FormField from '@/components/ui/FormField'

interface CropOption {
  id: string
  nameEn: string
  nameTe: string
  category: string
}

interface CropInfoItem {
  id: string
  title?: string | null
  titleTe?: string | null
  body?: string | null
  bodyTe?: string | null
  category: string
  cropId?: string | null
  crop?: CropOption | null
  sourceName?: string | null
  sourceLink?: string | null
  reviewNotes?: string | null
  reviewStatus: string
  teluguReviewed: boolean
  growingDuration?: string | null
  waterNeeds?: string | null
  careNotes?: string | null
  suitableSeason?: string | null
  availabilityNote?: string | null
  enteredBy?: { id: string; name: string; role: string } | null
  reviewer?: { id: string; name: string; role: string } | null
  createdAt: string
}

export default function CropAwarenessClient({
  initialCropInfos,
  availableCrops,
  currentRole,
  locale,
}: {
  initialCropInfos: CropInfoItem[]
  availableCrops: CropOption[]
  currentRole: string
  locale: string
}) {
  const [entries, setEntries] = useState<CropInfoItem[]>(initialCropInfos)
  const [selectedTab, setSelectedTab] = useState<'FACTS' | 'CROPS'>('FACTS')
  const [categoryFilter, setCategoryFilter] = useState('ALL')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [showAddForm, setShowAddForm] = useState(false)
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null)

  // Form states
  const [title, setTitle] = useState('')
  const [titleTe, setTitleTe] = useState('')
  const [contentBody, setContentBody] = useState('')
  const [bodyTe, setBodyTe] = useState('')
  const [category, setCategory] = useState<'GENERAL_FACT' | 'CROP_FACT'>('GENERAL_FACT')
  const [cropId, setCropId] = useState('')
  const [sourceName, setSourceName] = useState('')
  const [sourceLink, setSourceLink] = useState('')
  const [reviewNotes, setReviewNotes] = useState('reviewer must verify against an official source')
  const [teluguReviewed, setTeluguReviewed] = useState(false)
  const [formLoading, setFormLoading] = useState(false)
  const [formError, setFormError] = useState('')

  const canManage = currentRole === 'ADMIN' || currentRole === 'REVIEWER'
  const isReviewer = currentRole === 'REVIEWER' || currentRole === 'ADMIN'

  const handleReviewAction = async (
    id: string,
    newStatus: string,
    overrideTeluguReviewed?: boolean
  ) => {
    setActionLoadingId(id)
    try {
      const payload: any = { id, reviewStatus: newStatus }
      if (overrideTeluguReviewed !== undefined) {
        payload.teluguReviewed = overrideTeluguReviewed
      }

      const res = await fetch('/api/crop-awareness', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      if (res.ok) {
        const data = await res.json()
        setEntries((prev) =>
          prev.map((e) =>
            e.id === id
              ? {
                  ...e,
                  reviewStatus: newStatus,
                  teluguReviewed:
                    overrideTeluguReviewed !== undefined
                      ? overrideTeluguReviewed
                      : e.teluguReviewed,
                  reviewer: data.cropInfo?.reviewer || e.reviewer,
                }
              : e
          )
        )
      }
    } finally {
      setActionLoadingId(null)
    }
  }

  const handleUpdateNotes = async (id: string, notes: string) => {
    try {
      await fetch('/api/crop-awareness', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, reviewStatus: 'PENDING', reviewNotes: notes }),
      })
      setEntries((prev) =>
        prev.map((e) => (e.id === id ? { ...e, reviewNotes: notes } : e))
      )
    } catch (err) {
      console.error(err)
    }
  }

  const handleCreateEntry = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormError('')
    setFormLoading(true)

    // Clean tracking parameters from URL if any
    let cleanedUrl = sourceLink.trim()
    try {
      if (cleanedUrl) {
        const urlObj = new URL(cleanedUrl)
        const trackingParams = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'fbclid', 'gclid']
        for (const p of trackingParams) {
          urlObj.searchParams.delete(p)
        }
        cleanedUrl = urlObj.toString()
      }
    } catch {
      // not an absolute URL, leave as is
    }

    try {
      const res = await fetch('/api/crop-awareness', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          titleTe,
          body: contentBody,
          bodyTe,
          category,
          cropId: category === 'CROP_FACT' ? cropId : null,
          sourceName,
          sourceLink: cleanedUrl,
          reviewNotes,
          reviewStatus: 'PENDING', // Seed as pending review per rule
          teluguReviewed,
        }),
      })

      const data = await res.json()
      if (!res.ok) {
        setFormError(data.error || 'Failed to submit awareness fact')
        setFormLoading(false)
        return
      }

      setEntries([data.cropInfo, ...entries])
      setTitle('')
      setTitleTe('')
      setContentBody('')
      setBodyTe('')
      setCropId('')
      setSourceName('')
      setSourceLink('')
      setTeluguReviewed(false)
      setShowAddForm(false)
      setFormLoading(false)
    } catch {
      setFormError('Network connection error')
      setFormLoading(false)
    }
  }

  // Filter entries
  const filteredEntries = entries.filter((e) => {
    // Tab filter
    if (selectedTab === 'FACTS') {
      if (e.body === null && e.growingDuration !== null) return false
    } else {
      // CROPS tab: only crop cards / crop profiles
      if (e.category !== 'CROP_FACT' && !e.cropId) return false
    }

    if (categoryFilter !== 'ALL' && e.category !== categoryFilter) return false
    if (statusFilter !== 'ALL' && e.reviewStatus !== statusFilter) return false

    return true
  })

  return (
    <div className="space-y-6">
      {/* Page Title & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title flex items-center gap-2">
            <span>💡</span>
            <span>
              {locale === 'te'
                ? 'మీకు తెలుసా? వ్యవసాయ వాస్తవాలు & పంట అవగాహన'
                : 'Did You Know? Farming Facts & Crop Awareness'}
            </span>
          </h1>
          <p className="text-gray-600 mt-1 text-base">
            {locale === 'te'
              ? 'ఆహారం, నేల, పంటల కాలాలు మరియు రైతుల శ్రమ గురించిన నిరూపిత వాస్తవాలు. అధికారిక ప్రభుత్వ మూలాల నుండి మాత్రమే సేకరించబడుతుంది.'
              : 'Verified facts on agriculture, soil, seasons, and farming. Strictly derived from official Telangana government sources.'}
          </p>
        </div>

        {canManage && (
          <button
            type="button"
            onClick={() => setShowAddForm(!showAddForm)}
            className="btn-primary flex items-center gap-2"
          >
            <span>{showAddForm ? '✕' : '➕'}</span>
            <span>
              {showAddForm
                ? locale === 'te' ? 'రద్దు' : 'Close'
                : locale === 'te' ? 'కొత్త వాస్తవం నమోదు చేయండి' : 'Add Farming Fact'}
            </span>
          </button>
        )}
      </div>

      {/* Verified Source Rule Banner */}
      <div className="card bg-amber-50 border-2 border-amber-300 p-4 space-y-1 shadow-xs">
        <div className="flex items-center gap-2 text-amber-950 font-bold text-base">
          <span>📜</span>
          <span>
            {locale === 'te' ? 'కఠినమైన మూలాల నిబంధన (Official Source Rule)' : 'Official Source & Verification Rule'}
          </span>
        </div>
        <p className="text-sm text-amber-900 leading-relaxed font-medium">
          {locale === 'te'
            ? 'ఈ విభాగంలోని సమాచారం అడ్మిన్ ద్వారా నమోదు చేయబడి, వ్యవసాయ నిపుణుడు/సమీక్షకుడి ద్వారా మాత్రమే ఆమోదించబడుతుంది. కృత్రిమంగా సృష్టించబడదు. తెలుగు అనువాదం తెలుగు తెలిసిన సమీక్షకుడు ఆమోదించే వరకు ప్రచురించబడదు.'
            : 'All facts are entered by an admin, approved by an agricultural reviewer, and derived strictly from verified official sources. Machine translations must be verified by a Telugu-speaking reviewer before publication. Nothing is published automatically.'}
        </p>
      </div>

      {/* Add New Fact Form (Admin / Reviewer) */}
      {showAddForm && (
        <form onSubmit={handleCreateEntry} className="card bg-green-50 border-2 border-green-300 space-y-4 shadow-sm">
          <h2 className="text-xl font-bold text-green-900 flex items-center gap-2">
            <span>➕</span>
            <span>{locale === 'te' ? 'కొత్త అవగాహన వాస్తవం నమోదు (చిత్తుప్రతి)' : 'Enter New Farming Fact (Draft for Review)'}</span>
          </h2>

          {formError && <div className="bg-red-50 text-red-700 p-3 rounded-lg font-semibold">{formError}</div>}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label-field">{locale === 'te' ? 'కేటగిరీ' : 'Category'}</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as any)}
                className="input-field"
              >
                <option value="GENERAL_FACT">
                  {locale === 'te' ? 'సాధారణ వ్యవసాయ వాస్తవం (General farming fact)' : 'General farming fact (not linked to a crop)'}
                </option>
                <option value="CROP_FACT">
                  {locale === 'te' ? 'నిర్దిష్ట పంట వాస్తవం (Crop fact)' : 'Crop fact (linked to a specific crop)'}
                </option>
              </select>
            </div>

            {category === 'CROP_FACT' && (
              <div>
                <label className="label-field">{locale === 'te' ? 'సంబంధిత పంట' : 'Linked Crop'}</label>
                <select
                  value={cropId}
                  onChange={(e) => setCropId(e.target.value)}
                  className="input-field"
                  required
                >
                  <option value="">{locale === 'te' ? '-- పంటను ఎంచుకోండి --' : '-- Select Crop --'}</option>
                  {availableCrops.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nameEn} ({c.nameTe})
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              label={locale === 'te' ? 'శీర్షిక (ఇంగ్లీష్)' : 'Title (English)'}
              name="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Did you know? Paddy Crop Duration"
              required
            />
            <FormField
              label={locale === 'te' ? 'శీర్షిక (తెలుగు)' : 'Title (Telugu)'}
              name="titleTe"
              value={titleTe}
              onChange={(e) => setTitleTe(e.target.value)}
              placeholder="ఉదా: మీకు తెలుసా? వరి పంట సాగు కాలం"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              label={locale === 'te' ? 'వివరణ / వాస్తవం (ఇంగ్లీష్ - పెద్ద అక్షరాల్లో సులభంగా చదివేలా)' : 'Fact Body (English - short & readable)'}
              name="contentBody"
              value={contentBody}
              onChange={(e) => setContentBody(e.target.value)}
              placeholder="Keep it short, clear, and easy to read on mobile..."
              multiline
              rows={3}
              required
            />
            <FormField
              label={locale === 'te' ? 'వివరణ / వాస్తవం (తెలుగు)' : 'Fact Body (Telugu)'}
              name="bodyTe"
              value={bodyTe}
              onChange={(e) => setBodyTe(e.target.value)}
              placeholder="తెలుగు వివరణ..."
              multiline
              rows={3}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              label={locale === 'te' ? 'అధికారిక మూలం పేరు' : 'Official Source Name'}
              name="sourceName"
              value={sourceName}
              onChange={(e) => setSourceName(e.target.value)}
              placeholder="e.g. Directorate of Economics and Statistics, Telangana"
              required
            />
            <FormField
              label={locale === 'te' ? 'మూలం లింక్ (ట్రాకింగ్ పారామీటర్లు లేకుండా)' : 'Source URL (Clean, no tracking parameters)'}
              name="sourceLink"
              value={sourceLink}
              onChange={(e) => setSourceLink(e.target.value)}
              placeholder="https://ecostat.telangana.gov.in/"
              required
            />
          </div>

          <FormField
            label={locale === 'te' ? 'సమీక్షకుడి గమనికలు' : 'Reviewer Notes'}
            name="reviewNotes"
            value={reviewNotes}
            onChange={(e) => setReviewNotes(e.target.value)}
            placeholder="reviewer must verify against an official source"
          />

          <div className="flex items-center gap-3 bg-white p-3 rounded-lg border border-green-200">
            <input
              type="checkbox"
              id="teluguReviewedCheck"
              checked={teluguReviewed}
              onChange={(e) => setTeluguReviewed(e.target.checked)}
              className="w-5 h-5 text-green-600 rounded"
            />
            <label htmlFor="teluguReviewedCheck" className="text-sm text-gray-700 font-medium">
              {locale === 'te'
                ? 'తెలుగు పాఠ్యం ఒక తెలుగు భాషా సమీక్షకుని ద్వారా ధృవీకరించబడింది'
                : 'Mark Telugu text as verified by a Telugu-speaking reviewer'}
            </label>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="btn-secondary"
            >
              {locale === 'te' ? 'రద్దు' : 'Cancel'}
            </button>
            <button type="submit" disabled={formLoading} className="btn-primary">
              {formLoading
                ? locale === 'te' ? 'సేవ్ అవుతోంది...' : 'Saving...'
                : locale === 'te' ? 'చిత్తుప్రతిగా సమర్పించండి (సమీక్షకుడి పరిశీలనకు)' : 'Save as Draft (Pending Review)'}
            </button>
          </div>
        </form>
      )}

      {/* Tabs & Filter Bar */}
      <div className="card space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-3">
          {/* Tabs */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedTab('FACTS')}
              className={`px-4 py-2 rounded-xl font-bold text-sm transition-all ${
                selectedTab === 'FACTS'
                  ? 'bg-green-700 text-white shadow-xs'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              💡 {locale === 'te' ? 'మీకు తెలుసా? వాస్తవాలు' : 'Did You Know? Facts'}
            </button>
            <button
              type="button"
              onClick={() => setSelectedTab('CROPS')}
              className={`px-4 py-2 rounded-xl font-bold text-sm transition-all ${
                selectedTab === 'CROPS'
                  ? 'bg-green-700 text-white shadow-xs'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              🌱 {locale === 'te' ? 'కూరగాయల పంట కార్డులు' : 'Vegetable Crop Cards'}
            </button>
          </div>

          {/* Filters for Admin / Reviewer */}
          {canManage && (
            <div className="flex items-center gap-3">
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="input-field py-1.5 text-xs font-semibold"
              >
                <option value="ALL">{locale === 'te' ? 'అన్ని కేటగిరీలు' : 'All Categories'}</option>
                <option value="GENERAL_FACT">{locale === 'te' ? 'సాధారణ వాస్తవాలు' : 'General Facts'}</option>
                <option value="CROP_FACT">{locale === 'te' ? 'పంట వాస్తవాలు' : 'Crop Facts'}</option>
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="input-field py-1.5 text-xs font-semibold"
              >
                <option value="ALL">{locale === 'te' ? 'అన్ని స్థితులు' : 'All Statuses'}</option>
                <option value="PENDING">{locale === 'te' ? 'సమీక్షలో ఉన్నవి (Pending)' : 'Pending Review'}</option>
                <option value="APPROVED">{locale === 'te' ? 'ఆమోదించబడినవి (Approved)' : 'Approved'}</option>
                <option value="DRAFT">{locale === 'te' ? 'చిత్తుప్రతి (Draft)' : 'Draft'}</option>
                <option value="REJECTED">{locale === 'te' ? 'తిరస్కరించినవి (Rejected)' : 'Rejected'}</option>
              </select>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between text-xs text-gray-500">
          <span>
            {locale === 'te' ? 'కనిపిస్తున్న నమోదులు' : 'Showing entries'}: <strong>{filteredEntries.length}</strong>
          </span>
          {canManage ? (
            <span className="text-amber-700 font-semibold">
              {locale === 'te'
                ? 'సమీక్షకుడు ధృవీకరించిన తర్వాత మాత్రమే వినియోగదారులకు కనిపిస్తాయి'
                : 'Consumers strictly only see APPROVED entries.'}
            </span>
          ) : (
            <span className="text-green-800 font-semibold">
              ✓ {locale === 'te' ? 'అధికారికంగా ధృవీకరించబడిన సమాచారం' : 'Officially verified agricultural information'}
            </span>
          )}
        </div>
      </div>

      {/* Facts & Crop Cards Display */}
      <div className="space-y-5">
        {filteredEntries.length === 0 ? (
          <div className="card text-center py-12 text-gray-500 space-y-2">
            <p className="text-lg font-semibold">
              {locale === 'te'
                ? 'ప్రస్తుతం ఆమోదించబడిన వాస్తవాలు ఏవీ లేవు.'
                : 'No approved farming facts published yet.'}
            </p>
            <p className="text-sm text-gray-400 max-w-md mx-auto">
              {locale === 'te'
                ? 'వాస్తవాలు ప్రస్తుతం వ్యవసాయ నిపుణుల ద్వారా అధికారిక ప్రభుత్వ మూలాలతో ధృవీకరణలో ఉన్నాయి.'
                : 'Entries are currently under review by agricultural reviewers against official Telangana government sources.'}
            </p>
          </div>
        ) : (
          filteredEntries.map((item) => {
            const isCropCard = item.cropId && !item.body && item.title?.includes('Draft')
            const displayTitle = (locale === 'te' && item.titleTe) ? item.titleTe : item.title
            const displayBody = (locale === 'te' && item.bodyTe) ? item.bodyTe : item.body

            const audioSpeak = `${displayTitle ? displayTitle : ''}. ${displayBody ? displayBody : ''}`

            return (
              <div
                key={item.id}
                className="card border-2 hover:border-green-300 space-y-4 shadow-sm transition-all"
              >
                {/* Header: Badges & Audio */}
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-gray-100 pb-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <span className="inline-block bg-green-100 text-green-900 text-xs font-bold px-2.5 py-0.5 rounded-full">
                        {item.category === 'GENERAL_FACT'
                          ? locale === 'te' ? '💡 సాధారణ వ్యవసాయ వాస్తవం' : '💡 General Farming Fact'
                          : locale === 'te' ? '🌱 పంట వాస్తవం' : '🌱 Crop Fact'}
                      </span>

                      {item.crop && (
                        <span className="inline-block bg-blue-100 text-blue-900 text-xs font-bold px-2.5 py-0.5 rounded-full">
                          {locale === 'te' ? item.crop.nameTe : item.crop.nameEn}
                        </span>
                      )}

                      <StatusBadge status={item.reviewStatus} />
                    </div>

                    <h2 className="text-2xl font-bold text-gray-900 leading-snug">
                      {displayTitle || (item.crop ? `${item.crop.nameEn} Fact` : 'Farming Fact')}
                    </h2>
                  </div>

                  {displayBody && (
                    <AudioButton
                      textToSpeak={audioSpeak}
                      lang={locale as 'te' | 'en'}
                      label={locale === 'te' ? 'వినండి' : 'Listen'}
                    />
                  )}
                </div>

                {/* Body Content - Short, Large, Easy to Read on Phone */}
                {displayBody ? (
                  <div className="bg-gray-50/70 p-4 rounded-xl border border-gray-200">
                    <p className="text-xl sm:text-2xl text-gray-900 font-medium leading-relaxed">
                      {displayBody}
                    </p>

                    {/* Secondary language display if different */}
                    {locale === 'en' && item.bodyTe && (
                      <p className="text-base text-gray-600 mt-3 pt-3 border-t border-gray-200 font-normal">
                        <span className="text-xs uppercase font-bold text-gray-400 block mb-1">తెలుగు:</span>
                        {item.bodyTe}
                      </p>
                    )}
                    {locale === 'te' && item.body && (
                      <p className="text-base text-gray-600 mt-3 pt-3 border-t border-gray-200 font-normal">
                        <span className="text-xs uppercase font-bold text-gray-400 block mb-1">English:</span>
                        {item.body}
                      </p>
                    )}
                  </div>
                ) : (
                  /* Empty Crop Card notice */
                  <div className="bg-amber-50/70 p-4 rounded-xl border border-amber-200 text-amber-900 space-y-1">
                    <p className="text-base font-bold flex items-center gap-1.5">
                      <span>📝</span>
                      <span>
                        {locale === 'te' ? 'ఖాళీ చిత్తుప్రతి పంట కార్డు' : 'Empty Draft Crop Card (Uninvented)'}
                      </span>
                    </p>
                    <p className="text-sm">
                      {locale === 'te'
                        ? 'ఈ పంటకు వాస్తవాలు కల్పించబడలేదు. అధికారిక ప్రభుత్వ మూలాల కోసం వేచి ఉంది.'
                        : 'No facts have been invented for this crop card. Awaiting verified source material from user.'}
                    </p>
                  </div>
                )}

                {/* Source Attribution & Telugu Review Tag */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs bg-gray-100 p-3 rounded-lg border border-gray-200">
                  <div className="space-y-1">
                    {item.sourceName && (
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-gray-700">
                          {locale === 'te' ? 'అధికారిక మూలం:' : 'Official Source:'}
                        </span>
                        <span>{item.sourceName}</span>
                        {item.sourceLink && (
                          <a
                            href={item.sourceLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-green-800 underline font-semibold inline-flex items-center gap-0.5 ml-1"
                          >
                            <span>[Link]</span>
                            <span>↗</span>
                          </a>
                        )}
                      </div>
                    )}

                    {item.reviewNotes && (
                      <div className="text-gray-500 italic">
                        <span>{locale === 'te' ? 'సమీక్షకుని గమనిక:' : 'Review note:'}</span> {item.reviewNotes}
                      </div>
                    )}
                  </div>

                  {/* Telugu Review Badge */}
                  <div>
                    {item.teluguReviewed ? (
                      <span className="inline-flex items-center gap-1 bg-green-100 text-green-900 font-bold px-2.5 py-1 rounded-md text-xs border border-green-300">
                        <span>✓</span>
                        <span>{locale === 'te' ? 'తెలుగు సమీక్షించబడింది' : 'Telugu Verified'}</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 bg-amber-100 text-amber-900 font-semibold px-2.5 py-1 rounded-md text-xs border border-amber-300">
                        <span>⚠️</span>
                        <span>
                          {locale === 'te'
                            ? 'తెలుగు సమీక్ష పెండింగ్‌లో ఉంది'
                            : 'Telugu Review Pending'}
                        </span>
                      </span>
                    )}
                  </div>
                </div>

                {/* Reviewer Action Panel (Reviewer / Admin only) */}
                {isReviewer && (
                  <div className="bg-green-50/80 p-3.5 rounded-xl border border-green-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 mt-2">
                    <div className="text-xs text-green-900">
                      <strong>{locale === 'te' ? 'సమీక్ష చర్యలు:' : 'Reviewer Actions:'}</strong>{' '}
                      {item.reviewer ? `(Reviewed by: ${item.reviewer.name})` : '(Pending verification against official source)'}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {!item.teluguReviewed && (
                        <button
                          type="button"
                          disabled={actionLoadingId === item.id}
                          onClick={() => handleReviewAction(item.id, item.reviewStatus, true)}
                          className="text-xs font-bold bg-white text-green-800 border border-green-300 px-3 py-1.5 rounded-lg hover:bg-green-100"
                        >
                          ✓ {locale === 'te' ? 'తెలుగు ధృవీకరించు' : 'Confirm Telugu Review'}
                        </button>
                      )}

                      {item.reviewStatus !== 'APPROVED' && (
                        <button
                          type="button"
                          disabled={actionLoadingId === item.id}
                          onClick={() => {
                            if (!item.teluguReviewed) {
                              if (
                                !confirm(
                                  'Telugu text has not been verified by a Telugu-speaking reviewer. Are you sure you want to approve?'
                                )
                              ) {
                                return
                              }
                            }
                            handleReviewAction(item.id, 'APPROVED')
                          }}
                          className="btn-primary py-1 px-3 text-xs"
                        >
                          ✓ {locale === 'te' ? 'ఆమోదించు (Approve)' : 'Approve Fact'}
                        </button>
                      )}

                      {item.reviewStatus !== 'REJECTED' && (
                        <button
                          type="button"
                          disabled={actionLoadingId === item.id}
                          onClick={() => handleReviewAction(item.id, 'REJECTED')}
                          className="text-xs font-bold bg-white text-red-700 border border-red-300 px-3 py-1.5 rounded-lg hover:bg-red-50"
                        >
                          ✕ {locale === 'te' ? 'తిరస్కరించు' : 'Reject'}
                        </button>
                      )}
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
