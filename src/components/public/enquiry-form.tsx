"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowUpRight } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { propertyProfile } from "@/content/property";
import { enquirySchema, MAX_ENQUIRY_GUESTS, type EnquiryInput } from "@/features/enquiries/schema";

export function EnquiryForm({ type }: { type: "GENERAL" | "BOOKING_REQUEST" }) {
  const [submitting, setSubmitting] = useState(false);
  const form = useForm<EnquiryInput>({
    resolver: zodResolver(enquirySchema),
    defaultValues: {
      type,
      name: "",
      email: "",
      phone: "",
      checkIn: "",
      checkOut: "",
      guests: "",
      message: "",
      website: "",
      consent: false,
    },
  });

  async function onSubmit(values: EnquiryInput) {
    setSubmitting(true);
    try {
      const response = await fetch("/api/v1/public/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const payload = (await response.json()) as { ok: boolean; error?: { message: string } };
      if (!response.ok || !payload.ok) {
        toast.error(payload.error?.message ?? "The request could not be sent.");
        return;
      }
      toast.success("Request received. The villa will confirm availability directly.");
      form.reset({ ...values, name: "", email: "", phone: "", message: "", checkIn: "", checkOut: "" });
    } catch {
      toast.error("The request could not be sent. Please call or email the villa.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="grid gap-4" onSubmit={form.handleSubmit(onSubmit)} noValidate>
      <input type="hidden" value={type} {...form.register("type")} />
      <label className="grid gap-2 text-sm">
        Name
        <input className="rounded-2xl border border-line bg-white px-4 py-3" autoComplete="name" {...form.register("name")} />
        <FieldError message={form.formState.errors.name?.message} />
      </label>
      <label className="grid gap-2 text-sm">
        Email
        <input className="rounded-2xl border border-line bg-white px-4 py-3" type="email" autoComplete="email" {...form.register("email")} />
        <FieldError message={form.formState.errors.email?.message} />
      </label>
      <label className="grid gap-2 text-sm">
        Phone
        <input className="rounded-2xl border border-line bg-white px-4 py-3" type="tel" autoComplete="tel" {...form.register("phone")} />
        <FieldError message={form.formState.errors.phone?.message} />
      </label>
      {type === "BOOKING_REQUEST" ? (
        <div className="grid min-w-0 gap-4 sm:grid-cols-2">
          <label className="grid min-w-0 gap-2 text-sm">
            Arrival
            <input className="w-full min-w-0 rounded-2xl border border-line bg-white px-4 py-3" type="date" {...form.register("checkIn")} />
          </label>
          <label className="grid min-w-0 gap-2 text-sm">
            Departure
            <input className="w-full min-w-0 rounded-2xl border border-line bg-white px-4 py-3" type="date" {...form.register("checkOut")} />
          </label>
          <label className="grid gap-2 text-sm sm:col-span-2">
            Guests
            <input
              className="rounded-2xl border border-line bg-white px-4 py-3"
              type="number"
              min={1}
              max={MAX_ENQUIRY_GUESTS}
              {...form.register("guests")}
            />
            <FieldError message={form.formState.errors.guests?.message} />
          </label>
        </div>
      ) : null}
      <label className="grid gap-2 text-sm">
        Message
        <textarea className="min-h-32 rounded-2xl border border-line bg-white px-4 py-3" {...form.register("message")} />
        <FieldError message={form.formState.errors.message?.message} />
      </label>
      <label className="absolute left-[-9999px]" aria-hidden="true">
        Website
        <input tabIndex={-1} autoComplete="off" {...form.register("website")} />
      </label>
      <label className="flex items-start gap-3 text-sm">
        <input type="checkbox" className="mt-0.5 h-4 w-4 shrink-0" {...form.register("consent")} />
        <span className="min-w-0 leading-relaxed">I agree to the villa using these details to reply to this request, as described in the privacy policy.</span>
      </label>
      <FieldError message={form.formState.errors.consent?.message} />
      <button
        className="inline-flex min-h-[48px] w-fit items-center gap-3.5 rounded-full bg-[var(--lh-lime,#C8F169)] py-1.5 pl-6 pr-1.5 text-[0.9375rem] font-medium text-[var(--lh-forest-dark,#0F1E17)] transition hover:bg-[var(--lh-lime-hover,#D8FA8C)] disabled:opacity-60"
        type="submit"
        disabled={submitting}
      >
        <span>{submitting ? "Sending" : type === "BOOKING_REQUEST" ? "Request Your Stay" : "Send message"}</span>
        <span
          className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[var(--lh-forest-dark,#0F1E17)] text-white"
          aria-hidden="true"
        >
          <ArrowUpRight size={16} />
        </span>
      </button>
      <p className="text-sm text-muted">
        Or call {propertyProfile.phones[0]?.display} / {propertyProfile.phones[1]?.display}, or email {propertyProfile.email}. A request does not reserve the villa.
      </p>
    </form>
  );
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <span className="text-danger">{message}</span>;
}
