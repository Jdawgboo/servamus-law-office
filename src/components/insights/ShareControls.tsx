"use client";

import { useState } from "react";

export function ShareControls({ url, title }: { url: string; title: string }) {
  const [copied, setCopied] = useState(false);
  const enc = encodeURIComponent;
  return (
    <div className="share">
      <p className="share__label">Share</p>
      <ul>
        <li>
          <a href={`https://www.linkedin.com/sharing/share-offsite/?url=${enc(url)}`} target="_blank" rel="noopener noreferrer">
            LinkedIn<span className="visually-hidden"> (opens in a new tab)</span>
          </a>
        </li>
        <li>
          <a href={`mailto:?subject=${enc(title)}&body=${enc(url)}`}>Email</a>
        </li>
        <li>
          <button
            type="button"
            onClick={async () => {
              try {
                const shareUrl = typeof window !== "undefined" ? window.location.href : url;
                await navigator.clipboard.writeText(shareUrl);
                setCopied(true);
                window.setTimeout(() => setCopied(false), 2400);
              } catch {
                /* clipboard unavailable — no-op */
              }
            }}
          >
            {copied ? "Link copied" : "Copy link"}
          </button>
          <span className="visually-hidden" role="status" aria-live="polite">{copied ? "Link copied to clipboard" : ""}</span>
        </li>
      </ul>
    </div>
  );
}
