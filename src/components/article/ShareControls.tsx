"use client";

import { useState } from "react";
import { BookmarkIcon, ShareIcon } from "@/components/icons";

interface ShareControlsProps {
  title: string;
  shareLabel: string;
  copyLinkLabel: string;
  copiedLabel: string;
  saveLabel: string;
  savedLabel: string;
}

export function ShareControls({
  title,
  shareLabel,
  copyLinkLabel,
  copiedLabel,
  saveLabel,
  savedLabel,
}: ShareControlsProps) {
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  }

  async function handleShare() {
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title,
          url: window.location.href,
        });
        return;
      } catch {
        // User cancelled or share unsupported; fall back to copy
      }
    }
    await handleCopy();
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={handleShare}
        className="inline-flex min-h-[32px] items-center gap-1.5 border border-border-strong bg-bg px-3 py-1 text-xs font-semibold text-ink transition-colors hover:border-brand hover:text-brand"
      >
        <ShareIcon className="h-3.5 w-3.5" />
        <span>{shareLabel}</span>
      </button>

      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex min-h-[32px] items-center gap-1.5 border border-border-strong bg-bg px-3 py-1 text-xs font-semibold text-ink transition-colors hover:border-brand hover:text-brand"
      >
        <span>{copied ? copiedLabel : copyLinkLabel}</span>
      </button>

      <button
        type="button"
        onClick={() => setSaved((prev) => !prev)}
        aria-pressed={saved}
        className={`inline-flex min-h-[32px] items-center gap-1.5 border px-3 py-1 text-xs font-semibold transition-colors ${
          saved
            ? "border-brand bg-brand text-white"
            : "border-border-strong bg-bg text-ink hover:border-brand hover:text-brand"
        }`}
      >
        <BookmarkIcon className="h-3.5 w-3.5" />
        <span>{saved ? savedLabel : saveLabel}</span>
      </button>
    </div>
  );
}
