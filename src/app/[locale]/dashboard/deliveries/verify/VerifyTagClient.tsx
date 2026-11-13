'use client'

import React, { useState, useEffect } from 'react'
import AudioButton from '@/components/ui/AudioButton'

export default function VerifyTagClient({
  initialCode,
  locale,
}: {
  initialCode: string
  locale: string
}) {
  const [code, setCode] = useState(initialCode)
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleVerify = async (tagToVerify: string) => {
    if (!tagToVerify) return
    setError('')
    setLoading(true)

    try {
      const res = await fetch(`/api/deliveries/verify-tag?code=${encodeURIComponent(tagToVerify)}`)
      const result = await res.json()

      if (!res.ok) {
        setError(result.error || 'QR Lot Tag not found')
        setData(null)
      } else {
        setData(result)
      }
    } catch {
      setError('Connection error')
      setData(null)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (initialCode) {
      handleVerify(initialCode)
    }
  }, [initialCode])

  const audioText = data
    ? locale === 'te'
      ? `ధృవీకరించబడిన తాజా పంట ట్యాగ్. పంట: ${data.cropNameTe}. లేబుల్: ${data.produceLabel}. మూల వ్యవసాయ క్షేత్రం: ${data.origin.farmerName}, ${data.origin.location}. కోసిన సమయం: ${new Date(data.pickedAt).toLocaleString()}.`
      : `Verified QR produce tag. Crop: ${data.cropNameEn}. Label: ${data.produceLabel}. Farm source: ${data.origin.farmerName}, ${data.origin.location}. Harvested at: ${new Date(data.pickedAt).toLocaleString()}.`
    : ''

  return (
    <div className="card max-w-2xl mx-auto space-y-6">
      <div className="text-center border-b pb-4">
        <span className="text-4xl block mb-2">🏷️</span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900">
          {locale === 'te' ? 'పునర్వినియోగ క్రేట్ QR ట్యాగ్ ధృవీకరణ' : 'QR Lot Tag Traceability Verification'}
        </h1>
        <p className="text-sm text-gray-600 mt-1">
          {locale === 'te'
            ? 'ఈ QR కోడ్ పునర్వినియోగ క్రేట్ లేదా లాట్ ట్యాగ్‌పై ఉంచబడుతుంది మరియు పంట మూలం మరియు కోసిన సమయాన్ని రుజువు చేస్తుంది.'
            : 'Verifies the origin farm, picking timestamp, and authenticity for fresh unpacked produce.'}
        </p>
      </div>

      {/* Code input form */}
      <div className="flex gap-2">
        <input
          type="text"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="e.g. AGRI-20261101-1234"
          className="input-field font-mono font-bold uppercase"
        />
        <button
          type="button"
          disabled={loading || !code}
          onClick={() => handleVerify(code)}
          className="btn-primary"
        >
          {loading ? 'Verifying...' : locale === 'te' ? 'ధృవీకరించు' : 'Verify'}
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border-2 border-red-200 text-red-700 p-4 rounded-xl font-medium text-center">
          ✕ {error}
        </div>
      )}

      {/* Verified Tag Result */}
      {data && (
        <div className="bg-green-50 border-2 border-green-400 p-6 rounded-2xl space-y-5">
          <div className="flex items-start justify-between">
            <div>
              <span className="badge badge-green font-bold text-xs uppercase tracking-wider">
                ✓ Verified Authentic Lot
              </span>
              <h2 className="text-3xl font-black text-green-950 mt-1">
                {locale === 'te' ? data.cropNameTe : data.cropNameEn}
              </h2>
              <p className="text-xs text-gray-500 font-mono mt-0.5">{data.tagCode}</p>
            </div>
            <AudioButton
              textToSpeak={audioText}
              lang={locale as 'te' | 'en'}
              label={locale === 'te' ? 'వినండి' : 'Listen'}
            />
          </div>

          {/* Configured Produce Label Notice */}
          <div className="bg-white p-3 rounded-xl border border-green-200 flex items-center justify-between">
            <span className="text-xs font-bold text-gray-500 uppercase">
              {locale === 'te' ? 'ఉత్పత్తి లేబుల్' : 'Produce Label'}:
            </span>
            <span className="font-extrabold text-green-800 text-base">
              “{data.produceLabel}”
            </span>
          </div>

          {/* Farm and Picking Verification per specification:
              "The Trust Check: Every box has a QR code linked to the platform ledger, proving exactly which local farm it came from and when it was picked."
              "Produce is delivered fresh and unpacked... QR code goes on a reusable crate or lot tag" */}
          <div className="bg-white p-4 rounded-xl border border-green-200 space-y-2 text-sm text-gray-800">
            <h3 className="font-bold text-green-950 uppercase text-xs tracking-wider border-b pb-1">
              {locale === 'te' ? 'పంట మూలం & సమయం' : 'Origin Farm & Harvest Timestamp'}:
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div>
                <span className="text-xs text-gray-500 block font-semibold">
                  {locale === 'te' ? 'మూల వ్యవసాయ క్షేత్రం' : 'Farm / Farmer'}:
                </span>
                <span className="font-bold text-gray-900 text-base">
                  {data.origin.farmerName}
                </span>
              </div>

              <div>
                <span className="text-xs text-gray-500 block font-semibold">
                  {locale === 'te' ? 'గ్రామ క్లస్టర్' : 'Village Cluster'}:
                </span>
                <span className="font-bold text-gray-900 text-base">
                  {data.origin.clusterName} ({data.origin.mandal})
                </span>
              </div>

              <div>
                <span className="text-xs text-gray-500 block font-semibold">
                  {locale === 'te' ? 'కోసిన తేదీ & ఖచ్చితమైన సమయం' : 'Harvested Date & Time'}:
                </span>
                <span className="font-bold text-green-800 text-base">
                  {new Date(data.pickedAt).toLocaleString()}
                </span>
              </div>

              <div>
                <span className="text-xs text-gray-500 block font-semibold">
                  {locale === 'te' ? 'లాట్ పరిమాణం' : 'Lot Quantity'}:
                </span>
                <span className="font-bold text-gray-900 text-base">
                  {data.quantityKg} kg
                </span>
              </div>
            </div>
          </div>

          {data.deliveries && data.deliveries.length > 0 && (
            <div className="bg-white p-4 rounded-xl border border-green-200 space-y-2">
              <h3 className="font-bold text-green-950 uppercase text-xs tracking-wider border-b pb-1">
                {locale === 'te' ? 'డెలివరీ చేయబడిన కమ్యూనిటీ' : 'Destination Gated Community'}:
              </h3>
              {data.deliveries.map((d: any, idx: number) => (
                <div key={idx} className="flex justify-between text-sm">
                  <span className="font-bold text-gray-900">{d.societyName} ({d.area})</span>
                  <span className="text-gray-500">
                    Arrival: {new Date(d.deliveryDate).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

