import { useState } from "react";
import type { Messages } from "../lib/i18n/en";
import { useEscapeKey } from "../lib/shared-kit/ux-hooks";
import { trackEvent } from "../lib/telemetry";

export function FeedbackWidget({ m, locale }: { m: Messages; locale: string }) {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  useEscapeKey(open, () => setOpen(false));

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (message.trim().length < 5) return;
    setStatus("sending");
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          submissionId: crypto.randomUUID(),
          message: message.trim(),
          email: email.trim(),
          locale,
          category: "other",
          website: "",
        }),
      });
      if (!res.ok) throw new Error("failed");
      trackEvent("feedback_sent", { locale });
      setStatus("sent");
      setMessage("");
      setEmail("");
    } catch {
      setStatus("error");
    }
  }

  return (
    <>
      <button type="button" className="fc-fb-btn" onClick={() => { setOpen(true); setStatus("idle"); }}>
        {m.feedbackTrigger}
      </button>
      {open && (
        <div className="fc-fb-backdrop" role="dialog" aria-modal="true" aria-label={m.feedbackTitle} onClick={() => setOpen(false)}>
          <div className="fc-fb-modal" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
              <h3 style={{ fontSize: 18 }}>{m.feedbackTitle}</h3>
              <button type="button" className="fc-btn fc-btn-sm" onClick={() => setOpen(false)}>{m.feedbackClose}</button>
            </div>
            <form onSubmit={onSubmit} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <textarea
                className="fc-textarea"
                required
                minLength={5}
                maxLength={2500}
                placeholder={m.feedbackPlaceholder}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
              <input
                className="fc-input"
                type="email"
                placeholder={m.feedbackEmail}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              {status === "sent" && <p style={{ margin: 0, fontSize: 13, color: "var(--fc-accent)" }}>{m.feedbackSent}</p>}
              {status === "error" && <p style={{ margin: 0, fontSize: 13, color: "#a12f1d" }}>{m.feedbackError}</p>}
              <button type="submit" className="fc-btn fc-btn-primary" disabled={status === "sending"}>
                {m.feedbackSend}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
