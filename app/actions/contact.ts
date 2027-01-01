"use server"

import { mailConfig } from "@/lib/site-config"
import { getSupabaseServerClient } from "@/lib/supabase/server"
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

type StoredInquiry = {
  type: InquiryType
  name: string
  hospitalName: string
  contactPerson: string
  city: string
  phone: string
  email: string
  message: string
}

async function sendNotificationEmail(inquiry: StoredInquiry): Promise<void> {
  if (!mailConfig.apiKey || !mailConfig.to) return

  const isHospital = inquiry.type === "hospital"
  const subjectWho = isHospital ? inquiry.hospitalName : inquiry.name

  const body = [
    isHospital ? `Hospital: ${inquiry.hospitalName}` : `Name: ${inquiry.name}`,
    ...(isHospital && inquiry.contactPerson ? [`Contact person: ${inquiry.contactPerson}`] : []),
    `Phone: ${inquiry.phone}`,
    ...(inquiry.email ? [`Email: ${inquiry.email}`] : []),
    ...(isHospital && inquiry.city ? [`City: ${inquiry.city}`] : []),
    "",
    "Message:",
    inquiry.message,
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
        ...(inquiry.email ? { reply_to: inquiry.email } : {}),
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
    }
  } catch (error) {
    console.error("[contact] Request to Resend failed", error)
  }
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

  const supabase = getSupabaseServerClient()
  if (!supabase) {
    console.error("[contact] Supabase is not configured (NEXT_PUBLIC_SUPABASE_URL or anon key missing)")
    return { status: "error", formError: "notConfigured" }
  }

  const phone = normalizePhone(input.phone) ?? input.phone
  const isHospital = type === "hospital"

  // Optional fields are stored as empty strings because the inquiry columns are NOT NULL.
  // No .select(): returning rows would require SELECT permission the public form must not have.
  const { error } = isHospital
    ? await supabase.from("hospital_inquiries").insert({
        hospital_name: input.hospitalName,
        contact_person: contactPerson,
        email: input.email,
        phone,
        city,
        message: input.message,
      })
    : await supabase.from("patient_inquiries").insert({
        name: input.name,
        phone,
        email: input.email,
        message: input.message,
      })

  if (error) {
    console.error(
      `[contact] Supabase insert into ${isHospital ? "hospital_inquiries" : "patient_inquiries"} failed: ${error.message}`,
    )
    return { status: "error", formError: "sendFailed" }
  }

  // Email is a convenience notification; the inquiry is already safely stored.
  await sendNotificationEmail({
    type,
    name: input.name,
    hospitalName: input.hospitalName,
    contactPerson,
    city,
    phone,
    email: input.email,
    message: input.message,
  })

  return { status: "success" }
}
