"use client";

import { useRef, useState } from "react";
import styles from "./compare.module.css";

export default function ComparisonShare({ query, matchup, counter, preview }: {
  query: URLSearchParams; matchup: string; counter: boolean; preview: boolean;
}) {
  const [url, setUrl] = useState("");
  const [status, setStatus] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  function open() {
    const link = new URL(window.location.href);
    link.search = query.toString();
    link.hash = "";
    setUrl(link.href);
    setStatus("");
    dialog.current?.showModal();
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setStatus("Link copied.");
    } catch {
      input.current?.focus();
      input.current?.select();
      setStatus("Automatic copying isn’t available here. Copy the selected link.");
    }
  }

  async function share() {
    try {
      if (navigator.share) {
        await navigator.share({ title: `${matchup} | Court Vision`, text: "Here’s my case. What would you weigh differently?", url });
      } else {
        await copy();
      }
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) {
        setStatus("Sharing didn’t open. You can still copy the link.");
      }
    }
  }

  const title = counter ? "Share your counter" : "Share this comparison";
  return <>
    <button ref={trigger} type="button" className={styles.sharePrimary} onClick={open}>{title}</button>
    <dialog ref={dialog} className={styles.shareDialog} aria-labelledby="comparison-share-title"
      onClose={() => trigger.current?.focus()}>
      <div className={styles.shareDialogInner}>
        <h3 id="comparison-share-title">{title}</h3>
        <p><strong>{matchup}</strong></p>
        <p>The link carries only the players and scoring settings, not preset names or account information.</p>
        {preview && <p>This is a preview link. Use <strong>Open test link</strong> to try the recipient view.</p>}
        <label className={styles.shareUrl}>
          <span>Comparison link</span>
          <input ref={input} value={url} readOnly onFocus={e => e.currentTarget.select()} />
        </label>
        <div className={styles.shareActions}>
          {preview ? <a className={styles.sharePrimary} href={`?${query}`}>Open test link</a> :
            <button type="button" className={styles.sharePrimary} onClick={share}>Share…</button>}
          <button type="button" onClick={copy}>Copy link</button>
          <button type="button" onClick={() => dialog.current?.close()}>Close</button>
        </div>
        <p className={styles.shareStatus} role="status">{status}</p>
      </div>
    </dialog>
  </>;
}
