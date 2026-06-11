export const PHONE_INPUT_HINT = 'Ex: +40 700 000 000 sau 0700 000 000'
export const PHONE_ERROR_MESSAGE =
  'Introdu un număr de telefon valid, de exemplu +40 700 000 000 sau 0700 000 000.'
export const PHONE_INPUT_PATTERN = '(\\+[1-9][0-9\\s().-]{7,20}|0[0-9\\s().-]{8,18})'

export function sanitizePhoneNumberInput(value: string) {
  let hasLeadingPlus = false

  return value
    .replace(/[^\d+\s().-]/g, '')
    .replace(/\+/g, (_match, offset) => {
      if (offset === 0 && !hasLeadingPlus) {
        hasLeadingPlus = true
        return '+'
      }

      return ''
    })
    .slice(0, 24)
}

export function normalizePhoneNumberInput(value: string) {
  return value.trim().replace(/\s+/g, ' ')
}

export function isValidPhoneNumber(value: string) {
  const normalizedPhone = normalizePhoneNumberInput(value)

  if (normalizedPhone.length < 9 || normalizedPhone.length > 24) return false
  if (!/^[+\d\s().-]+$/.test(normalizedPhone)) return false

  const compactPhone = normalizedPhone.replace(/[\s().-]/g, '')
  const plusCount = (compactPhone.match(/\+/g) || []).length

  if (plusCount > 1 || (plusCount === 1 && !compactPhone.startsWith('+'))) return false

  if (compactPhone.startsWith('+')) {
    return /^\+[1-9]\d{7,14}$/.test(compactPhone)
  }

  return /^0\d{9}$/.test(compactPhone)
}
