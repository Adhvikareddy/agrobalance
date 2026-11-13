/**
 * Merge class names, filtering out falsy values
 */
export function cn(...classes: (string | undefined | false | null)[]): string {
  return classes.filter(Boolean).join(' ')
}

/**
 * Format a date as dd/MM/yyyy
 */
export function formatDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date
  const day = d.getDate().toString().padStart(2, '0')
  const month = (d.getMonth() + 1).toString().padStart(2, '0')
  const year = d.getFullYear()
  return `${day}/${month}/${year}`
}

/**
 * Format as Indian phone number: +91 XXXXX XXXXX
 */
export function formatPhone(phone: string): string {
  // Remove all non-digit characters
  const digits = phone.replace(/\D/g, '')

  // If it starts with 91 and has 12 digits, strip the country code
  const national = digits.length === 12 && digits.startsWith('91')
    ? digits.slice(2)
    : digits

  if (national.length === 10) {
    return `+91 ${national.slice(0, 5)} ${national.slice(5)}`
  }

  // Return as-is if format is unexpected
  return phone
}
