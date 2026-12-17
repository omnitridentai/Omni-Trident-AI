import { SiteAnchor } from "@/lib/site-url";
import { useEffect, useState, type FormEvent } from "react";
import { ArrowUpRight, Download } from "lucide-react";
import { solutions, sectors } from "@/lib/company-content";

const interests = [
  "Let’s explore",
  ...solutions.map((s) => s.title),
  ...sectors.map((s) => s.name),
];
export function EnquiryForm() {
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
    <form className="ota-enquiry-form" onSubmit={prepare} onChange={() => setDraft(null)}>
      <div className="ota-form-row">
        <label>
          Your name *
          <input
            name="name"
            required
            maxLength={100}
            autoComplete="name"
            placeholder="Your full name"
          />
        </label>
        <label>
          Work email *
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
      <label>
        Organization
        <input
          name="organization"
          maxLength={200}
          autoComplete="organization"
          placeholder="Where you’re building the future"
        />
      </label>
      <label>
        What would you like to explore?
        <select name="interest" value={interest} onChange={(e) => setInterest(e.target.value)}>
          {interests.map((i) => (
            <option key={i}>{i}</option>
          ))}
        </select>
      </label>
      <label>
        Your business challenge *
        <textarea
          name="message"
          required
          minLength={10}
          maxLength={4000}
          rows={4}
          placeholder="What would you like to make possible?"
        />
      </label>
      <div className="ota-form-actions">
        <p>Prepare your message, then review and send it from your email app.</p>
        <button type="submit">
          Prepare enquiry
          <ArrowUpRight className="size-4" />
        </button>
      </div>
      {draft && (
        <div className="ota-form-draft" role="status">
          <strong>Your enquiry is ready.</strong>
          <p>Review the draft in your email app and send it to our team.</p>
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
        Your message stays in this browser until you choose to send the email. This form does not
        submit to a server.
      </p>
      <div className="ota-contact-direct">
        <SiteAnchor href="mailto:omnitridentai@gmail.com">omnitridentai@gmail.com</SiteAnchor>
        <SiteAnchor href="tel:+9779861447517">+977 9861 447 517</SiteAnchor>
        <p>Dhumbarahi–04, Kathmandu, Nepal</p>
      </div>
    </form>
  );
}
