'use client'

import React, { useState } from 'react'

interface AudioButtonProps {
  textToSpeak: string
  lang?: 'te' | 'en'
  label?: string
}

export default function AudioButton({ textToSpeak, lang = 'te', label }: AudioButtonProps) {
  const [isPlaying, setIsPlaying] = useState(false)

  const handleSpeak = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      alert('Audio playback is not supported on this browser.')
      return
    }

    if (isPlaying) {
      window.speechSynthesis.cancel()
      setIsPlaying(false)
      return
    }

    window.speechSynthesis.cancel() // clear any pending speech
    const utterance = new SpeechSynthesisUtterance(textToSpeak)
    utterance.lang = lang === 'te' ? 'te-IN' : 'en-IN'
    utterance.rate = 0.9 // slightly slower for clarity

    utterance.onend = () => setIsPlaying(false)
    utterance.onerror = () => setIsPlaying(false)

    window.speechSynthesis.speak(utterance)
    setIsPlaying(true)
  }

  return (
    <button
      type="button"
      onClick={handleSpeak}
      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-base font-semibold border transition-colors ${
        isPlaying
          ? 'bg-amber-100 text-amber-900 border-amber-300 animate-pulse'
          : 'bg-green-50 text-green-800 border-green-200 hover:bg-green-100'
      }`}
      title={lang === 'te' ? 'తెలుగులో వినండి' : 'Listen aloud'}
    >
      <span className="text-xl">{isPlaying ? '⏹️' : '🔊'}</span>
      <span>{label || (lang === 'te' ? 'వినండి' : 'Listen')}</span>
    </button>
  )
}

