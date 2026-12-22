"use client";

import * as React from "react";
import { IconCheck, IconAlertCircle, IconMail, IconRss } from "@tabler/icons-react";
import Callout from "@/components/ContentComponents/Callout";
import UiButton from "@/components/UI/UiButton";
import UiTextInput from "@/components/UI/UiTextInput";
import styles from "./NewsletterSubscribe.module.css";

export interface NewsletterSubscribeProps {
  title?: string;
  description?: string;
  buttonText?: string;
  showFirstName?: boolean;
  showRssLink?: boolean;
  rssUrl?: string;
  embedded?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

type SubmitState = "idle" | "loading" | "success" | "error";

export default function NewsletterSubscribe({
  title = "Get new posts by email",
  description = "Occasional engineering writeups, builds, and release notes.",
  buttonText = "Subscribe",
  showFirstName = true,
  showRssLink = true,
  rssUrl = "/rss.xml",
  embedded = false,
  className,
  style,
}: NewsletterSubscribeProps) {
  const honeypotId = React.useId();

  const [email, setEmail] = React.useState("");
  const [firstName, setFirstName] = React.useState("");
  const [website, setWebsite] = React.useState("");
  const [status, setStatus] = React.useState<SubmitState>("idle");
  const [message, setMessage] = React.useState("");
  const [resubscribeUrl, setResubscribeUrl] = React.useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "loading") return;

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setStatus("error");
      setMessage("Please enter a valid email address.");
      return;
    }

    setStatus("loading");
    setMessage("");
    setResubscribeUrl(null);

    try {
      const response = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: trimmedEmail,
          firstName: firstName.trim(),
          website,
        }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        message?: string;
        error?: string;
        resubscribeUrl?: string;
      };

      if (!response.ok) {
        setStatus("error");
        setMessage(data.error || "Could not subscribe right now. Please try again.");
        setResubscribeUrl(data.resubscribeUrl || null);
        return;
      }

      setStatus("success");
      setMessage(data.message || "Check your inbox to confirm your subscription!");
      setEmail("");
      setFirstName("");
      setWebsite("");
    } catch {
      setStatus("error");
      setMessage("Network error. Please check your connection and try again.");
    }
  }

  const headerRow = (
    <div className={styles.headerTop}>
      <h4 className={embedded ? styles.embeddedTitle : styles.title}>{title}</h4>
      {showRssLink && (
        <UiButton
          linkTo={rssUrl}
          openLinkInNewTab={true}
          size="small"
          label="RSS Feed"
          iconStart={true}
          iconSlot={<IconRss size={16} stroke={2} color="currentColor" aria-hidden="true" />}
          ariaLabel="Subscribe via RSS feed"
        />
      )}
    </div>
  );

  const formContent = (
    <>
      <form className={styles.form} onSubmit={handleSubmit}>
        {showFirstName && (
          <div className={`${styles.inputGroup} ${styles.inputGroupName}`}>
            <UiTextInput
              inputType="text"
              autoComplete="given-name"
              placeholder="First name (optional)"
              ariaLabel="First name (optional)"
              value={firstName}
              onChange={(val) => setFirstName(val)}
              disabled={status === "loading"}
            />
          </div>
        )}

        <div className={styles.inputGroup}>
          <UiTextInput
            inputType="email"
            autoComplete="email"
            placeholder="you@example.com"
            ariaLabel="Email address"
            value={email}
            onChange={(val) => setEmail(val)}
            disabled={status === "loading"}
          />
        </div>

        {/* Hidden honeypot field for basic bot protection */}
        <div className={styles.honeypot} aria-hidden="true">
          <label htmlFor={honeypotId}>Website</label>
          <input
            id={honeypotId}
            name="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
          />
        </div>

        <div className={styles.submitWrapper}>
          <UiButton
            submitsForm={true}
            disabled={status === "loading"}
            label={status === "loading" ? "Subscribing..." : buttonText}
            iconStart={true}
            iconSlot={<IconMail size={18} stroke={2} color="currentColor" aria-hidden="true" />}
          />
        </div>
      </form>

      {status === "success" && (
        <p className={`${styles.status} ${styles.statusSuccess}`} role="status" aria-live="polite">
          <IconCheck size={16} stroke={2.5} aria-hidden="true" />
          <span>{message}</span>
        </p>
      )}

      {status === "error" && (
        <p className={`${styles.status} ${styles.statusError}`} role="alert" aria-live="polite">
          <IconAlertCircle size={16} stroke={2} aria-hidden="true" />
          <span>
            {message}
            {resubscribeUrl && (
              <>
                {" "}
                <a
                  href={resubscribeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: "inherit", textDecoration: "underline" }}
                >
                  Re-subscribe here
                </a>
              </>
            )}
          </span>
        </p>
      )}
    </>
  );

  if (embedded) {
    return (
      <div
        data-newsletter-subscribe="true"
        className={className ? `${styles.embeddedSection} ${className}` : styles.embeddedSection}
        style={style}
      >
        {headerRow}
        {description && <p className={styles.description}>{description}</p>}
        {formContent}
      </div>
    );
  }

  return (
    <Callout
      data-newsletter-subscribe="true"
      className={className}
      style={style}
      title={headerRow}
      description={description ? <p className={styles.description}>{description}</p> : undefined}
    >
      {formContent}
    </Callout>
  );
}
