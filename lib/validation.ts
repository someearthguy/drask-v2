export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export type InquiryType = "patient" | "hospital"

export type InquiryField =
  | "name"
  | "hospitalName"
  | "phone"
  | "email"
  | "message"
  | "consent"

export type InquiryErrorCode = InquiryField | "sendFailed" | "notConfigured"

export type InquiryFieldErrors = Partial<Record<InquiryField, InquiryErrorCode>>

export type InquiryResult =
  | { status: "success" }
  | {
      status: "error"
      fields?: InquiryFieldErrors
      formError?: "sendFailed" | "notConfigured"
    }

export const INQUIRY_LIMITS = {
  name: 100,
  hospitalName: 150,
  contactPerson: 100,
  email: 200,
  city: 80,
  message: 2000,
} as const

/** Returns the 10-digit Indian mobile number, or null when the input is not a valid mobile. */
export function normalizePhone(value: string): string | null {
  let digits = value.replace(/\D/g, "")
  if (digits.length === 12 && digits.startsWith("91")) {
    digits = digits.slice(2)
  } else if (digits.length === 11 && digits.startsWith("0")) {
    digits = digits.slice(1)
  }
  return /^[6-9]\d{9}$/.test(digits) ? digits : null
}

export type InquiryInput = {
  type: InquiryType
  name: string
  hospitalName: string
  phone: string
  email: string
  message: string
  consent: boolean
}

export function validateInquiry(input: InquiryInput): InquiryFieldErrors {
  const errors: InquiryFieldErrors = {}

  if (input.type === "patient") {
    if (input.name.length < 2 || input.name.length > INQUIRY_LIMITS.name) {
      errors.name = "name"
    }
  } else if (
    input.hospitalName.length < 2 ||
    input.hospitalName.length > INQUIRY_LIMITS.hospitalName
  ) {
    errors.hospitalName = "hospitalName"
  }

  if (!normalizePhone(input.phone)) {
    errors.phone = "phone"
  }

  if (
    input.email &&
    (input.email.length > INQUIRY_LIMITS.email || !EMAIL_PATTERN.test(input.email))
  ) {
    errors.email = "email"
  }

  if (
    input.message.length < 10 ||
    input.message.length > INQUIRY_LIMITS.message
  ) {
    errors.message = "message"
  }

  if (!input.consent) {
    errors.consent = "consent"
  }

  return errors
}
