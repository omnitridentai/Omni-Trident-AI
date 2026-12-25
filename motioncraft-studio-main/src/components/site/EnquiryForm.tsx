import { SiteAnchor } from "@/lib/site-url";
import { useEffect, useId, useState, type FormEvent } from "react";
import { ArrowUpRight, Check, ChevronDown, Download, ArrowRight } from "lucide-react";
import { solutions, sectors } from "@/lib/company-content";

const interests = [
  "Let’s explore",
  ...solutions.map((s) => s.title),
  ...sectors.map((s) => s.name),
];
export function EnquiryForm() {
  const interestLabelId = useId();
  const [interest, setInterest] = useState("Let’s explore");
  const [draft, setDraft] = useState<{ subject: string; body: string; href: string } | null>(null);
  useEffect(() => {
    const value = new URLSearchParams(window.location.search).get("interest");
    if (value && interests.includes(value)) setInterest(value);
  }, []);
  function prepare(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const subject = `Project enquiry from ${data.get("name")}`;
    const body = `Name: ${data.get("name")}\nOrganization: ${data.get("organization") || "Not specified"}\nEmail: ${data.get("email")}\nInterest: ${interest}\n\nBusiness challenge:\n${data.get("message")}`;
    setDraft({
      subject,
      body,
      href: `mailto:omnitridentai@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`,
    });
  }
  function download() {
    if (!draft) return;
    const url = URL.createObjectURL(
      new Blob([`To: omnitridentai@gmail.com\nSubject: ${draft.subject}\n\n${draft.body}`], {
        type: "text/plain;charset=utf-8",
      }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "OmniTridentAi-project-enquiry.txt";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return (
    <form
      className="ota-enquiry-form ota-refined-form"
      aria-labelledby="enquiry-title"
      onSubmit={prepare}
      onChange={() => setDraft(null)}
    >
      <p className="ota-required-note">
        Fields marked <span>*</span> are required.
      </p>
      <div className="ota-form-row">
        <label className="ota-field">
          <span>
            Your name <span className="ota-field-required">*</span>
          </span>
          <input
            name="name"
            required
            maxLength={100}
            autoComplete="name"
            placeholder="Your full name"
          />
        </label>
        <label className="ota-field">
          <span>
            Work email <span className="ota-field-required">*</span>
          </span>
          <input
            name="email"
            required
            type="email"
            maxLength={254}
            autoComplete="email"
            placeholder="you@organization.com"
          />
        </label>
      </div>
      <div className="ota-form-row">
        <label className="ota-field">
          Organization
          <input
            name="organization"
            maxLength={200}
            autoComplete="organization"
            placeholder="Company or organization"
          />
        </label>
        <label className="ota-field">
          <span id={interestLabelId}>What would you like to explore?</span>
          <span className="ota-select-wrap">
            <select
              aria-labelledby={interestLabelId}
              name="interest"
              value={interest}
              onChange={(e) => setInterest(e.target.value)}
            >
              {interests.map((i) => (
                <option key={i}>{i}</option>
              ))}
            </select>
            <ChevronDown aria-hidden="true" />
          </span>
        </label>
      </div>
      <label className="ota-field">
        <span>
          Your business challenge <span className="ota-field-required">*</span>
        </span>
        <textarea
          name="message"
          required
          minLength={10}
          maxLength={4000}
          rows={3}
          placeholder="What are you working on, and where could we help?"
        />
      </label>
      <div className="ota-form-actions">
        <button type="submit">
          Prepare enquiry
          <ArrowRight className="size-5" />
        </button>
      </div>
      {draft && (
        <div className="ota-form-draft" role="status" aria-live="polite">
          <strong>
            <Check aria-hidden="true" />
            Your enquiry is ready.
          </strong>
          <p>Review your message, then open your email app to send it.</p>
          <details className="ota-draft-review">
            <summary>Review your message</summary>
            <pre>{draft.body}</pre>
          </details>
          <div>
            <SiteAnchor href={draft.href}>
              Open email draft
              <ArrowUpRight className="size-4" />
            </SiteAnchor>
            <button type="button" onClick={download}>
              Save enquiry
              <Download className="size-4" />
            </button>
          </div>
        </div>
      )}
      <p className="ota-form-privacy">
        You’ll review and send this from your email app. Nothing is sent until you choose to send
        your draft.
      </p>
    </form>
  );
}
