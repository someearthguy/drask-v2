"use client"

import { useRef, useState, type FormEvent } from "react"
import { CheckCircle2, Loader2, Send } from "lucide-react"

import { submitInquiry } from "@/app/actions/contact"
import { useLocale } from "@/components/locale-provider"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import {
  INQUIRY_LIMITS,
  validateInquiry,
  type InquiryErrorCode,
  type InquiryField,
  type InquiryFieldErrors,
  type InquiryType,
} from "@/lib/validation"

const EMPTY_VALUES = {
  name: "",
  hospitalName: "",
  contactPerson: "",
  phone: "",
  email: "",
  city: "",
  message: "",
}

type Values = typeof EMPTY_VALUES
type Status = "idle" | "sending" | "success" | "error"

const FIELD_ORDER: Record<InquiryType, InquiryField[]> = {
  patient: ["name", "phone", "email", "message", "consent"],
  hospital: ["hospitalName", "phone", "email", "message", "consent"],
}

const INPUT_CLASS = "h-11 text-base md:h-12 md:text-base"
const TEXTAREA_CLASS = "min-h-24 text-base md:min-h-32 md:text-base"

export function ContactForm() {
  const { t } = useLocale()
  const [tab, setTab] = useState<InquiryType>("patient")
  const [values, setValues] = useState<Values>(EMPTY_VALUES)
  const [consent, setConsent] = useState(false)
  const [errors, setErrors] = useState<InquiryFieldErrors>({})
  const [status, setStatus] = useState<Status>("idle")
  const [formError, setFormError] = useState<"sendFailed" | "notConfigured" | null>(null)
  const statusRef = useRef<HTMLDivElement>(null)
  const errorRef = useRef<HTMLDivElement>(null)
  const honeypotRef = useRef<HTMLInputElement>(null)

  const errorText = (code: InquiryErrorCode) => t.contact.errors[code]

  function clearError(field: InquiryField) {
    setErrors((prev) => {
      if (!prev[field]) return prev
      const next = { ...prev }
      delete next[field]
      return next
    })
  }

  function update(field: keyof Values, value: string) {
    setValues((prev) => ({ ...prev, [field]: value }))
    if (field in errors) clearError(field as InquiryField)
  }

  function changeTab(next: string) {
    setTab(next === "hospital" ? "hospital" : "patient")
    setErrors({})
    setFormError(null)
    setStatus("idle")
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>, type: InquiryType) {
    event.preventDefault()

    const fieldErrors = validateInquiry({
      type,
      name: values.name.trim(),
      hospitalName: values.hospitalName.trim(),
      phone: values.phone.trim(),
      email: values.email.trim(),
      message: values.message.trim(),
      consent,
    })
    setErrors(fieldErrors)
    setFormError(null)

    const firstInvalid = FIELD_ORDER[type].find((field) => fieldErrors[field])
    if (firstInvalid) {
      setStatus("idle")
      document.getElementById(`${type}-${firstInvalid}`)?.focus()
      return
    }

    setStatus("sending")

    const formData = new FormData()
    formData.set("type", type)
    formData.set("name", values.name.trim())
    formData.set("hospitalName", values.hospitalName.trim())
    formData.set("contactPerson", values.contactPerson.trim())
    formData.set("phone", values.phone.trim())
    formData.set("email", values.email.trim())
    formData.set("city", values.city.trim())
    formData.set("message", values.message.trim())
    if (consent) formData.set("consent", "on")
    formData.set("website", honeypotRef.current?.value ?? "")

    void (async () => {
      try {
        const result = await submitInquiry(formData)
        if (result.status === "success") {
          setStatus("success")
          setErrors({})
          setValues(EMPTY_VALUES)
          setConsent(false)
          requestAnimationFrame(() => statusRef.current?.focus())
          return
        }
        setStatus("error")
        setErrors(result.fields ?? {})
        setFormError(result.formError ?? "sendFailed")
        requestAnimationFrame(() => errorRef.current?.focus())
      } catch {
        setStatus("error")
        setFormError("sendFailed")
        requestAnimationFrame(() => errorRef.current?.focus())
      }
    })()
  }

  function renderForm(type: InquiryType) {
    const isHospital = type === "hospital"
    const fieldId = (name: string) => `${type}-${name}`
    const invalid = (field: InquiryField) => (errors[field] ? true : undefined)
    const describedBy = (field: InquiryField) =>
      errors[field] ? fieldId(`${field}-error`) : undefined
    const fieldError = (field: InquiryField) =>
      errors[field] ? (
        <p id={fieldId(`${field}-error`)} role="alert" className="text-sm font-medium text-danger">
          {errorText(errors[field] as InquiryErrorCode)}
        </p>
      ) : null
    const label = (forId: string, text: string, optional = false) => (
      <Label htmlFor={forId} className="text-base font-medium text-foreground">
        {text}
        {optional ? (
          <span className="text-sm font-normal text-muted-foreground">
            {` (${t.contact.form.optional})`}
          </span>
        ) : null}
      </Label>
    )
    const sending = status === "sending"

    return (
      <form
        noValidate
        onSubmit={(event) => handleSubmit(event, type)}
        className="flex flex-col gap-4 md:gap-5"
      >
        {status === "success" ? (
          <div
            ref={statusRef}
            tabIndex={-1}
            role="status"
            className="flex items-start gap-3 rounded-lg border border-primary/50 bg-background p-4"
          >
            <CheckCircle2 aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-primary" />
            <div>
              <p className="font-semibold text-foreground">{t.contact.form.successTitle}</p>
              <p className="mt-1 text-base text-muted-foreground">
                {t.contact.form.successBody}
              </p>
            </div>
          </div>
        ) : null}

        {status === "error" && formError ? (
          <div
            ref={errorRef}
            tabIndex={-1}
            role="alert"
            className="rounded-lg border border-danger/50 bg-background p-4 outline-none"
          >
            <p className="font-semibold text-danger">{t.contact.form.errorTitle}</p>
            <p className="mt-1 text-base text-foreground">{errorText(formError)}</p>
          </div>
        ) : null}

        {isHospital ? (
          <div className="flex flex-col gap-1.5">
            {label(fieldId("hospitalName"), t.contact.form.hospitalName)}
            <Input
              id={fieldId("hospitalName")}
              name="hospitalName"
              value={values.hospitalName}
              onChange={(event) => update("hospitalName", event.target.value)}
              placeholder={t.contact.form.hospitalNamePlaceholder}
              autoComplete="organization"
              required
              aria-invalid={invalid("hospitalName")}
              aria-describedby={describedBy("hospitalName")}
              className={INPUT_CLASS}
            />
            {fieldError("hospitalName")}
          </div>
        ) : (
          <div className="flex flex-col gap-1.5">
            {label(fieldId("name"), t.contact.form.name)}
            <Input
              id={fieldId("name")}
              name="name"
              value={values.name}
              onChange={(event) => update("name", event.target.value)}
              placeholder={t.contact.form.namePlaceholder}
              autoComplete="name"
              required
              aria-invalid={invalid("name")}
              aria-describedby={describedBy("name")}
              className={INPUT_CLASS}
            />
            {fieldError("name")}
          </div>
        )}

        {isHospital ? (
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              {label(fieldId("contactPerson"), t.contact.form.contactPerson, true)}
              <Input
                id={fieldId("contactPerson")}
                name="contactPerson"
                value={values.contactPerson}
                onChange={(event) => update("contactPerson", event.target.value)}
                placeholder={t.contact.form.contactPersonPlaceholder}
                autoComplete="name"
                className={INPUT_CLASS}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              {label(fieldId("city"), t.contact.form.city, true)}
              <Input
                id={fieldId("city")}
                name="city"
                value={values.city}
                onChange={(event) => update("city", event.target.value)}
                placeholder={t.contact.form.cityPlaceholder}
                autoComplete="address-level2"
                className={INPUT_CLASS}
              />
            </div>
          </div>
        ) : null}

        <div className="grid gap-5 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            {label(fieldId("phone"), t.contact.form.phone)}
            <Input
              id={fieldId("phone")}
              name="phone"
              type="tel"
              inputMode="tel"
              value={values.phone}
              onChange={(event) => update("phone", event.target.value)}
              placeholder={t.contact.form.phonePlaceholder}
              autoComplete="tel"
              required
              aria-invalid={invalid("phone")}
              aria-describedby={describedBy("phone")}
              className={INPUT_CLASS}
            />
            {fieldError("phone")}
          </div>
          <div className="flex flex-col gap-1.5">
            {label(fieldId("email"), t.contact.form.email, true)}
            <Input
              id={fieldId("email")}
              name="email"
              type="email"
              inputMode="email"
              value={values.email}
              onChange={(event) => update("email", event.target.value)}
              placeholder={t.contact.form.emailPlaceholder}
              autoComplete="email"
              aria-invalid={invalid("email")}
              aria-describedby={describedBy("email")}
              className={INPUT_CLASS}
            />
            {fieldError("email")}
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          {label(fieldId("message"), t.contact.form.message)}
          <Textarea
            id={fieldId("message")}
            name="message"
            rows={5}
            value={values.message}
            onChange={(event) => update("message", event.target.value)}
            placeholder={
              isHospital
                ? t.contact.form.hospitalMessagePlaceholder
                : t.contact.form.messagePlaceholder
            }
            required
            maxLength={INQUIRY_LIMITS.message}
            aria-invalid={invalid("message")}
            aria-describedby={describedBy("message")}
            className={TEXTAREA_CLASS}
          />
          {fieldError("message")}
        </div>

        <div>
          <div className="flex items-start gap-3">
            <Checkbox
              id={fieldId("consent")}
              checked={consent}
              onCheckedChange={(checked) => {
                setConsent(checked === true)
                clearError("consent")
              }}
              aria-invalid={invalid("consent")}
              aria-describedby={describedBy("consent")}
              className="mt-2.5 size-6 border-input"
            />
            <Label
              htmlFor={fieldId("consent")}
              className="inline-flex min-h-11 items-center text-base font-normal leading-relaxed text-foreground"
            >
              {t.contact.form.consent}
            </Label>
          </div>
          <div className="mt-1.5">{fieldError("consent")}</div>
        </div>

        <div aria-hidden="true" className="sr-only">
          <Label htmlFor={fieldId("website")} className="sr-only">
            Website
          </Label>
          <input
            ref={honeypotRef}
            id={fieldId("website")}
            name="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
          />
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
          <Button
            type="submit"
            variant="accent"
            size="lg"
            disabled={sending}
            className="w-full sm:w-auto"
          >
            {sending ? (
              <Loader2 aria-hidden="true" className="animate-spin" />
            ) : (
              <Send aria-hidden="true" />
            )}
            {sending ? t.contact.form.sending : t.contact.form.submit}
          </Button>
          <p className="text-sm text-muted-foreground">{t.contact.form.privacyNote}</p>
        </div>
      </form>
    )
  }

  return (
    <Tabs
      value={tab}
      onValueChange={changeTab}
      className="gap-4 rounded-lg border border-border bg-card p-5 text-card-foreground shadow-2xs md:gap-6 md:p-6"
    >
      <TabsList
        aria-label={t.contact.tabsLabel}
        className="h-auto w-full justify-start gap-1 rounded-full border border-border bg-background p-1"
      >
        <TabsTrigger
          value="patient"
          className="min-h-11 flex-1 rounded-full px-4 text-base font-semibold text-muted-foreground data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-none"
        >
          {t.contact.tabs.patients}
        </TabsTrigger>
        <TabsTrigger
          value="hospital"
          className="min-h-11 flex-1 rounded-full px-4 text-base font-semibold text-muted-foreground data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-none"
        >
          {t.contact.tabs.hospitals}
        </TabsTrigger>
      </TabsList>
      <TabsContent value="patient">{renderForm("patient")}</TabsContent>
      <TabsContent value="hospital">{renderForm("hospital")}</TabsContent>
    </Tabs>
  )
}
