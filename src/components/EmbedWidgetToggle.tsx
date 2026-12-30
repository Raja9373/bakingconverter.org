import { useState } from 'react';
import { Check, Code2, Copy } from 'lucide-react';
import { SITE_URL } from '../utils/seo';
import type { LocaleCode } from '../types/baking';

interface EmbedWidgetToggleProps {
  locale: LocaleCode;
  pathWithoutLocale: string; // e.g. "/oven-temp" or "/cups-to-grams/all-purpose-flour"
  toolTitle: string;
  height?: number;
}

export function EmbedWidgetToggle({
  locale,
  pathWithoutLocale,
  toolTitle,
  height = 540,
}: EmbedWidgetToggleProps) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const canonicalUrl = `${SITE_URL}/${locale}${pathWithoutLocale}`;
  const embedUrl = `${canonicalUrl}?embed=true`;
  const snippet = `<iframe src="${embedUrl}" title="${toolTitle} — BakingConverter.org" width="100%" height="${height}" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" style="border:1px solid #E5E0D8;border-radius:12px;width:100%;max-width:720px;min-height:420px;display:block;"></iframe>\n<p style="font-size:12px;color:#64748B;margin:6px 0 0;">Powered by <a href="${canonicalUrl}" target="_blank" rel="noopener">BakingConverter.org</a></p>`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(snippet);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="no-print embed-hide mt-6">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E0D8] bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:border-amber-500 hover:text-amber-800 transition-colors cursor-pointer"
      >
        <Code2 className="h-3.5 w-3.5" />
        <span>{open ? 'Hide Embed Code' : 'Embed This Converter'}</span>
      </button>

      {open && (
        <div className="mt-3 rounded-xl border border-[#E5E0D8] bg-white p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-sm font-semibold text-slate-900">
                Free Ad-Free Embed Widget
              </p>
              <p className="text-xs text-slate-500">
                Paste this responsive iframe into WordPress, Squarespace, Substack, or any recipe blog post.
              </p>
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-700 transition-colors cursor-pointer whitespace-nowrap"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied!' : 'Copy Embed Code'}
            </button>
          </div>
          <pre className="overflow-x-auto rounded-lg border border-[#EFECE6] bg-[#FAF9F6] p-3 font-mono text-[11px] leading-relaxed text-slate-800 select-all">
            <code>{snippet}</code>
          </pre>
        </div>
      )}
    </div>
  );
}
