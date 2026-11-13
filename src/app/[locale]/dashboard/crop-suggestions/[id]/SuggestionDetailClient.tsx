'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import StatusBadge from '@/components/ui/StatusBadge'
import AudioButton from '@/components/ui/AudioButton'

interface SuggestionDetailClientProps {
  suggestion: any
  currentRole: string
  locale: string
}

export default function SuggestionDetailClient({
  suggestion,
  currentRole,
  locale,
}: SuggestionDetailClientProps) {
  const router = useRouter()

  const [reviewStatus, setReviewStatus] = useState(suggestion.reviewStatus)
  const [reviewNotes, setReviewNotes] = useState(suggestion.reviewNotes || '')
  const [reviewLoading, setReviewLoading] = useState(false)
  const [reviewMsg, setReviewMsg] = useState('')

  // Ground feedback thread
  const [feedbackList, setFeedbackList] = useState(suggestion.feedback || [])
  const [newFeedbackText, setNewFeedbackText] = useState('')
  const [feedbackLoading, setFeedbackLoading] = useState(false)

  const suggestedCrops = Array.isArray(suggestion.suggestedCrops)
    ? suggestion.suggestedCrops
    : []

  // Audio text
  const audioText =
    locale === 'te'
      ? `రైతు ${suggestion.farmer.user.name} కోసం సూచించిన పంటల వివరాలు. మొదటి ప్రాధాన్యత: ${suggestedCrops[0]?.cropName || 'పంట'}. స్థితి: ${reviewStatus}. రైతు తన ఇష్టానుసారం నిర్ణయం తీసుకోవచ్చు.`
      : `Crop suggestion for ${suggestion.farmer.user.name}. First choice: ${suggestedCrops[0]?.cropName || 'Crop'}. Status is ${reviewStatus}. Final decision rests with the farmer.`

  const handleReviewAction = async (status: string) => {
    setReviewLoading(true)
    setReviewMsg('')
    try {
      const res = await fetch('/api/crop-suggestions', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: suggestion.id,
          reviewStatus: status,
          reviewNotes,
        }),
      })

      const data = await res.json()
      if (res.ok) {
        setReviewStatus(status)
        setReviewMsg(
          locale === 'te'
            ? `సమీక్ష స్థితి విజయవంతంగా '${status}'గా అప్‌డేట్ చేయబడింది!`
            : `Review status updated to '${status}' successfully!`
        )
      }
    } finally {
      setReviewLoading(false)
    }
  }

  const handleAddFeedback = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newFeedbackText.trim()) return

    setFeedbackLoading(true)
    try {
      const res = await fetch(`/api/crop-suggestions/${suggestion.id}/feedback`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ feedbackText: newFeedbackText }),
      })

      const data = await res.json()
      if (res.ok) {
        setFeedbackList([...feedbackList, data.feedback])
        setNewFeedbackText('')
      }
    } finally {
      setFeedbackLoading(false)
    }
  }

  return (
    <div className="card max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-4">
        <div>
          <span className="text-xs uppercase font-bold text-gray-500">
            {locale === 'te' ? 'పంట సిఫార్సు సమీక్ష' : 'Crop Recommendation Record'}
          </span>
          <h2 className="text-2xl font-bold text-gray-900 mt-1">
            {suggestion.farmer.user.name} ({suggestion.farmer.cluster.name})
          </h2>
          <p className="text-sm text-gray-600 mt-0.5">
            {locale === 'te' ? 'సీజన్' : 'Season'}: {suggestion.season.name} • {locale === 'te' ? 'ప్రతిపాదించిన ఇంటర్న్' : 'Proposed by'}:{' '}
            {suggestion.intern.user.name} ({suggestion.intern.university})
          </p>
        </div>

        <div className="flex items-center gap-3">
          <AudioButton
            textToSpeak={audioText}
            lang={locale as 'te' | 'en'}
            label={locale === 'te' ? 'వినండి' : 'Listen'}
          />
          <StatusBadge status={reviewStatus} />
        </div>
      </div>

      {reviewMsg && (
        <div className="bg-green-50 border-2 border-green-300 text-green-900 p-4 rounded-xl font-bold">
          ✓ {reviewMsg}
        </div>
      )}

      {/* Inputs considered */}
      <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
        <h3 className="text-sm font-bold uppercase tracking-wider text-gray-600 mb-2">
          {locale === 'te' ? 'పరిశీలించిన అంశాలు (Inputs)' : 'Evaluated Conditions'}:
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
          <div>
            <span className="text-gray-500 block text-xs">{locale === 'te' ? 'నేల' : 'Soil'}:</span>
            <span className="font-bold text-gray-900">{suggestion.soilInput}</span>
          </div>
          <div>
            <span className="text-gray-500 block text-xs">{locale === 'te' ? 'నీరు' : 'Water'}:</span>
            <span className="font-bold text-gray-900">{suggestion.waterInput}</span>
          </div>
          <div>
            <span className="text-gray-500 block text-xs">{locale === 'te' ? 'సమయం' : 'Sowing Window'}:</span>
            <span className="font-bold text-gray-900">{suggestion.sowingWindow}</span>
          </div>
          <div>
            <span className="text-gray-500 block text-xs">{locale === 'te' ? 'వర్షం అంచనా' : 'Rainfall Outlook'}:</span>
            <span className="font-bold text-gray-900">{suggestion.rainfallOutlook}</span>
          </div>
        </div>
      </div>

      {/* Ranked Alternatives */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-bold text-gray-900">
            {locale === 'te' ? 'ర్యాంక్ చేసిన ప్రత్యామ్నాయ పంటలు' : 'Ranked Shortlist'}
          </h3>
          <span className="text-xs text-green-800 font-bold bg-green-50 border border-green-200 px-3 py-1 rounded-full">
            {locale === 'te' ? 'రైతు తుది నిర్ణయం తీసుకుంటారు' : 'Farmer makes final choice'}
          </span>
        </div>

        <div className="space-y-3">
          {suggestedCrops.map((c: any, i: number) => (
            <div
              key={i}
              className="bg-white p-5 rounded-xl border-2 border-gray-200 hover:border-green-400 transition-colors space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="text-xl font-black text-green-800">
                  #{c.rank || i + 1} {c.cropName}
                </span>
                <span className="badge badge-green text-xs font-bold">
                  Alternative #{c.rank || i + 1}
                </span>
              </div>
              <p className="text-sm text-gray-700">
                <strong className="text-gray-900">{locale === 'te' ? 'కారణం' : 'Agronomic Reason'}:</strong> {c.reason}
              </p>
              <p className="text-sm text-green-800">
                <strong className="text-green-900">{locale === 'te' ? 'ప్రయోజనం' : 'Expected Benefits'}:</strong> {c.benefits}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Reviewer Action Panel (Reviewer or Admin) */}
      {(currentRole === 'REVIEWER' || currentRole === 'ADMIN') && (
        <div className="bg-yellow-50 border-2 border-yellow-200 p-5 rounded-xl space-y-4">
          <h3 className="font-bold text-yellow-950 text-lg flex items-center gap-2">
            <span>🛡️</span>
            <span>{locale === 'te' ? 'సమీక్షకుడి నిర్ణయం & ఆమోదం' : 'Reviewer Decision (Faculty / Agri Officer)'}</span>
          </h3>
          <p className="text-sm text-yellow-900">
            {locale === 'te'
              ? 'సూచనలను పరిశీలించి ఆమోదించండి. ఆమోదించబడిన సూచనలు మాత్రమే రైతుకు కనిపిస్తాయి.'
              : 'Review the ag university proposal against local ground advisories. Only approved suggestions are displayed to the farmer.'}
          </p>

          <div>
            <label className="label-field text-sm">{locale === 'te' ? 'సమీక్షకుడి గమనికలు' : 'Reviewer Guidance Notes'}</label>
            <textarea
              value={reviewNotes}
              onChange={(e) => setReviewNotes(e.target.value)}
              placeholder="Notes on seed variety, soil condition, or reasons for approval/revision..."
              className="input-field bg-white"
              rows={2}
            />
          </div>

          <div className="flex flex-wrap gap-3 pt-1">
            <button
              type="button"
              disabled={reviewLoading}
              onClick={() => handleReviewAction('APPROVED')}
              className="btn-primary"
            >
              ✓ {locale === 'te' ? 'ఆమోదించండి (Approve)' : 'Approve for Farmer'}
            </button>
            <button
              type="button"
              disabled={reviewLoading}
              onClick={() => handleReviewAction('REVISION_NEEDED')}
              className="btn-secondary"
            >
              ✎ {locale === 'te' ? 'సవరణ కోరండి (Revision)' : 'Request Revision'}
            </button>
            <button
              type="button"
              disabled={reviewLoading}
              onClick={() => handleReviewAction('REJECTED')}
              className="btn-danger"
            >
              ✕ {locale === 'te' ? 'తిరస్కరించండి (Reject)' : 'Reject'}
            </button>
          </div>
        </div>
      )}

      {/* Ground Feedback & Cross-Check per specification:
          "Interns and coordinators cross-check the reasons against their experience, and their feedback is recorded. Do not claim the system learns automatically." */}
      <div className="space-y-4 pt-4 border-t">
        <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
          <span>📝</span>
          <span>{locale === 'te' ? 'క్షేత్రస్థాయి క్రాస్-చెక్ & ఫీడ్‌బ్యాక్ రికార్డు' : 'Recorded Field Cross-Checks & Feedback'}</span>
        </h3>
        <p className="text-xs text-gray-500">
          {locale === 'te'
            ? 'ఇంటర్న్‌లు మరియు సమన్వయకర్తలు క్షేత్ర అనుభవాన్ని ఇక్కడ నమోదు చేస్తారు. సిస్టమ్ ఆటోమేటిక్‌గా నేర్చుకుంటుందని క్లెయిమ్ చేయబడదు.'
            : 'Human expert cross-checks recorded against on-ground farmer experience.'}
        </p>

        {/* Existing feedback */}
        <div className="space-y-3">
          {feedbackList.length === 0 ? (
            <p className="text-sm text-gray-400 italic">No field feedback recorded yet.</p>
          ) : (
            feedbackList.map((f: any) => (
              <div key={f.id} className="bg-gray-50 p-3 rounded-lg border border-gray-200 text-sm">
                <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
                  <span className="font-bold text-gray-800">{f.feedbackBy?.name || 'Coordinator / Intern'}</span>
                  <span>{new Date(f.createdAt).toLocaleDateString()}</span>
                </div>
                <p className="text-gray-800">{f.feedbackText}</p>
              </div>
            ))
          )}
        </div>

        {/* Add feedback */}
        <form onSubmit={handleAddFeedback} className="flex gap-3 pt-2">
          <input
            type="text"
            value={newFeedbackText}
            onChange={(e) => setNewFeedbackText(e.target.value)}
            placeholder={locale === 'te' ? 'మీ క్షేత్రస్థాయి పరిశీలనను నమోదు చేయండి...' : 'Enter your field cross-check observation...'}
            className="input-field flex-1 text-base"
          />
          <button
            type="submit"
            disabled={feedbackLoading}
            className="btn-primary"
          >
            {feedbackLoading ? 'Saving...' : locale === 'te' ? 'ఫీడ్‌బ్యాక్ జోడించు' : 'Post Feedback'}
          </button>
        </form>
      </div>
    </div>
  )
}

