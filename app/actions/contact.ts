"use server"

import { mailConfig } from "@/lib/site-config"
import {
  INQUIRY_LIMITS,
  normalizePhone,
  validateInquiry,
  type InquiryResult,
  type InquiryType,
} from "@/lib/validation"

function readField(formData: FormData, key: string, maxLength: number): string {
  const value = formData.get(key)
  return typeof value === "string" ? value.trim().slice(0, maxLength) : ""
}

function singleLine(value: string): string {
  return value.replace(/[\r\n]+/g, " ")
}

export async function submitInquiry(formData: FormData): Promise<InquiryResult> {
  // Honeypot field: real visitors never see or fill it.
  if (readField(formData, "website", 200).length > 0) {
    return { status: "error", formError: "sendFailed" }
  }

  const type: InquiryType =
    formData.get("type") === "hospital" ? "hospital" : "patient"

  const input = {
    type,
    name: readField(formData, "name", INQUIRY_LIMITS.name),
    hospitalName: readField(formData, "hospitalName", INQUIRY_LIMITS.hospitalName),
    phone: readField(formData, "phone", 30),
    email: readField(formData, "email", INQUIRY_LIMITS.email),
    message: readField(formData, "message", INQUIRY_LIMITS.message),
    consent: formData.get("consent") === "on",
  }
  const contactPerson = readField(formData, "contactPerson", INQUIRY_LIMITS.contactPerson)
  const city = readField(formData, "city", INQUIRY_LIMITS.city)

  const fieldErrors = validateInquiry(input)
  if (Object.keys(fieldErrors).length > 0) {
    return { status: "error", fields: fieldErrors }
  }

  if (!mailConfig.apiKey || !mailConfig.to) {
    console.error("[contact] Email delivery is not configured (RESEND_API_KEY or EMAIL missing)")
    return { status: "error", formError: "notConfigured" }
  }

  const phone = normalizePhone(input.phone) ?? input.phone
  const isHospital = type === "hospital"
  const subjectWho = isHospital ? input.hospitalName : input.name

  const body = [
    isHospital ? `Hospital: ${input.hospitalName}` : `Name: ${input.name}`,
    ...(isHospital && contactPerson ? [`Contact person: ${contactPerson}`] : []),
    `Phone: ${phone}`,
    ...(input.email ? [`Email: ${input.email}`] : []),
    ...(isHospital && city ? [`City: ${city}`] : []),
    "",
    "Message:",
    input.message,
    "",
    `Received: ${new Date().toISOString()}`,
    "Source: website contact form",
  ].join("\n")

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${mailConfig.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: mailConfig.from,
        to: [mailConfig.to],
        ...(input.email ? { reply_to: input.email } : {}),
        subject: singleLine(
          `${isHospital ? "New hospital enquiry" : "New patient enquiry"}: ${subjectWho}`,
        ).slice(0, 180),
        text: body,
      }),
      cache: "no-store",
    })

    if (!response.ok) {
      const detail = await response.text().catch(() => "")
      console.error(`[contact] Resend responded with ${response.status}: ${detail.slice(0, 300)}`)
      return { status: "error", formError: "sendFailed" }
    }
  } catch (error) {
    console.error("[contact] Request to Resend failed", error)
    return { status: "error", formError: "sendFailed" }
  }

  return { status: "success" }
}
