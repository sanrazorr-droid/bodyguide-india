'use client';

import { useEffect, useRef, useState } from 'react';
import { ExternalLink, Phone, X } from 'lucide-react';
import {
  INDIA_HELPLINES,
  INDIA_HELPLINE_CATEGORIES,
  INDIA_HELPLINE_VERIFIED_DATE,
  type IndiaHelplineCategoryId,
} from '@/data/bodyguide';

interface QuickEmergencyItem {
  readonly display: string;
  readonly href: `tel:${string}`;
  readonly label: string;
  readonly meta: string;
  readonly urgent?: boolean;
}

const QUICK_EMERGENCY_ITEMS: readonly QuickEmergencyItem[] = [
  {
    display: '112',
    href: 'tel:112',
    label: 'Emergency',
    meta: 'ERSS · 24x7',
    urgent: true,
  },
  {
    display: '108',
    href: 'tel:108',
    label: 'Ambulance',
    meta: 'Trauma · 24x7',
    urgent: true,
  },
  {
    display: '14416',
    href: 'tel:14416',
    label: 'Tele-MANAS',
    meta: 'Mental health · 24x7',
  },
  {
    display: '1800-116-117',
    href: 'tel:1800116117',
    label: 'Poison Control',
    meta: 'AIIMS · 24x7',
  },
  {
    display: '181',
    href: 'tel:181',
    label: 'Women',
    meta: 'Safety · 24x7',
  },
  {
    display: '1098',
    href: 'tel:1098',
    label: 'Child',
    meta: 'Protection · 24x7',
  },
];

function formatSourceLabel(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

interface IndiaHelplinesDialogProps {
  open: boolean;
  onClose: () => void;
}

export function IndiaHelplinesDialog({
  open,
  onClose,
}: IndiaHelplinesDialogProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<
    'all' | IndiaHelplineCategoryId
  >('all');

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      if (!dialog.open) {
        dialog.showModal();
      }
      if (scrollRef.current) {
        scrollRef.current.scrollTop = 0;
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  // Capture-phase Escape handler ensures Escape closes this dialog first
  // without bubbling to anatomyEngine's window keydown listener.
  useEffect(() => {
    if (!open) return;

    const handleCaptureKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        event.stopImmediatePropagation();
        onClose();
      }
    };

    window.addEventListener('keydown', handleCaptureKeyDown, true);
    return () => {
      window.removeEventListener('keydown', handleCaptureKeyDown, true);
    };
  }, [open, onClose]);

  const totalDialableNumbers = INDIA_HELPLINES.reduce(
    (sum, line) => sum + line.numbers.length,
    0,
  );

  const visibleCategories =
    selectedCategory === 'all'
      ? INDIA_HELPLINE_CATEGORIES
      : INDIA_HELPLINE_CATEGORIES.filter((cat) => cat.id === selectedCategory);

  return (
    <dialog
      ref={dialogRef}
      className="hl-dialog"
      aria-labelledby="hl-dialog-title"
      onCancel={(event) => {
        event.preventDefault();
        event.stopPropagation();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current) {
          onClose();
        }
      }}
    >
      <div className="hl-head">
        <div className="hl-head-top">
          <h2 id="hl-dialog-title">India helplines</h2>
          <span className="hl-verified-pill">
            Verified {INDIA_HELPLINE_VERIFIED_DATE}
          </span>
        </div>
        <p className="hl-head-sub">
          Immediate danger or chest pain? Call <a href="tel:112">112</a> or{' '}
          <a href="tel:108">108</a> right now. All{' '}
          {INDIA_HELPLINE_CATEGORIES.length} categories,{' '}
          {INDIA_HELPLINES.length} verified services ({totalDialableNumbers}{' '}
          dialable numbers) below.
        </p>
        <button
          type="button"
          className="hl-close"
          aria-label="Close India helplines"
          onClick={onClose}
        >
          <X size={19} strokeWidth={2.5} aria-hidden="true" />
        </button>
      </div>

      <div className="hl-scroll" ref={scrollRef}>
        <div className="hl-quick-grid" aria-label="Quick emergency numbers">
          {QUICK_EMERGENCY_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className={
                item.urgent
                  ? 'hl-quick-card hl-quick-card--urgent'
                  : 'hl-quick-card'
              }
            >
              <span className="hl-quick-num">{item.display}</span>
              <span className="hl-quick-label">{item.label}</span>
              <span className="hl-quick-meta">{item.meta}</span>
            </a>
          ))}
        </div>

        <div className="hl-filter-row" role="group" aria-label="Filter helpline categories">
          <button
            type="button"
            className="hl-filter-btn"
            aria-pressed={selectedCategory === 'all'}
            onClick={() => setSelectedCategory('all')}
          >
            All ({INDIA_HELPLINES.length})
          </button>
          {INDIA_HELPLINE_CATEGORIES.map((category) => (
            <button
              key={category.id}
              type="button"
              className="hl-filter-btn"
              aria-pressed={selectedCategory === category.id}
              onClick={() => setSelectedCategory(category.id)}
            >
              {category.title}
            </button>
          ))}
        </div>

        <div className="hl-categories">
          {visibleCategories.map((category) => (
            <section key={category.id} aria-labelledby={`hl-cat-${category.id}`}>
              <div className="hl-cat-head">
                <h3 id={`hl-cat-${category.id}`}>{category.title}</h3>
                <p>{category.description}</p>
              </div>

              <div className="hl-list">
                {category.helplines.map((line) => {
                  const uniqueSources = Array.from(
                    new Set(
                      line.portalUrl
                        ? [line.portalUrl, ...line.sources]
                        : line.sources,
                    ),
                  );

                  return (
                    <article key={line.id} className="hl-item">
                      <div className="hl-item-top">
                        <div className="hl-item-name-wrap">
                          <h4 className="hl-item-name">{line.name}</h4>
                          {line.recommended ? (
                            <span className="hl-rec-badge">Primary</span>
                          ) : null}
                        </div>

                        <div className="hl-nums">
                          {line.numbers.map((num) => (
                            <a
                              key={`${line.id}-${num.href}`}
                              href={num.href}
                              className={
                                num.isPrimary && category.id === 'emergency'
                                  ? 'hl-num-link hl-num-link--primary'
                                  : 'hl-num-link'
                              }
                            >
                              <Phone size={13} strokeWidth={2.5} aria-hidden="true" />
                              <span>{num.display}</span>
                              {num.label ? (
                                <span className="hl-num-label">{num.label}</span>
                              ) : null}
                            </a>
                          ))}
                        </div>
                      </div>

                      <div className="hl-badges">
                        <span
                          className={
                            line.tollFree
                              ? 'hl-badge hl-badge--green'
                              : 'hl-badge'
                          }
                        >
                          {line.cost}
                        </span>
                        <span
                          className={
                            line.is24x7
                              ? 'hl-badge hl-badge--green'
                              : 'hl-badge hl-badge--warn'
                          }
                        >
                          {line.hoursIst}
                        </span>
                        <span className="hl-badge">{line.languages}</span>
                      </div>

                      <p className="hl-item-meta">{line.agency}</p>

                      {line.note ? (
                        <p className="hl-item-note">{line.note}</p>
                      ) : null}

                      {uniqueSources.length > 0 ? (
                        <div className="hl-sources">
                          {uniqueSources.map((url) => (
                            <a
                              key={url}
                              href={url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1"
                            >
                              {formatSourceLabel(url)}
                              <ExternalLink size={11} aria-hidden="true" />
                            </a>
                          ))}
                        </div>
                      ) : null}
                    </article>
                  );
                })}
              </div>
            </section>
          ))}
        </div>

        <p className="hl-foot">
          Numbers and hours verified {INDIA_HELPLINE_VERIFIED_DATE} against
          official government and organization sources. Deprecated and migrated
          numbers are excluded. Availability of state-run lines may vary by
          State or UT — dial <a href="tel:112">112</a> in any life-threatening
          emergency.
        </p>
      </div>
    </dialog>
  );
}
