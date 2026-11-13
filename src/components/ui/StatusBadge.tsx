import React from 'react'

interface StatusBadgeProps {
  status: string
  label?: string
}

export default function StatusBadge({ status, label }: StatusBadgeProps) {
  const normalized = status.toUpperCase()

  let colorClass = 'badge-gray'

  if (
    normalized === 'PLANNING' ||
    normalized === 'PROPOSED' ||
    normalized === 'PENDING' ||
    normalized === 'APPEARS_ELIGIBLE'
  ) {
    colorClass = 'badge-yellow'
  } else if (
    normalized === 'SOWING' ||
    normalized === 'GROWING' ||
    normalized === 'APPROVED' ||
    normalized === 'ENROLLED'
  ) {
    colorClass = 'badge-blue'
  } else if (
    normalized === 'PLANTED' ||
    normalized === 'HARVESTED' ||
    normalized === 'COMPLETED'
  ) {
    colorClass = 'badge-green'
  } else if (
    normalized === 'FAILED' ||
    normalized === 'REJECTED' ||
    normalized === 'NOT_ELIGIBLE'
  ) {
    colorClass = 'badge-red'
  }

  return (
    <span className={`badge ${colorClass}`}>
      {label || status}
    </span>
  )
}

