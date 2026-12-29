'use client';

import { useEffect, useRef, useState } from 'react';
import {
  EMERGENCY_COPY,
  EQUIPMENT_LABELS,
  EXERCISES,
  MUSCLE_DOSAGE,
  PLACES,
  SOURCES,
  getGuide,
  isMuscleGuide,
  isOrganGuide,
  isPainGuide,
  type EquipmentFilter,
  type EquipmentTag,
  type MuscleGuide,
  type OrganGuide,
  type PainGuide,
  type PlaceKey,
  type SourceId,
  type TitleTextPair,
} from '@/data/bodyguide';

const EQUIPMENT_ORDER: readonly EquipmentTag[] = ['h', 'd', 'g'];

interface GuideDrawerProps {
  placeKey: PlaceKey | null;
  visitId: number;
  isOpen: boolean;
  onClose: () => void;
  onSelectPlace: (key: PlaceKey) => void;
  onOpenHelplines: () => void;
}

function renderEmergencyHeading(heading: string): React.ReactNode {
  const parts = heading.split(/(112|108)/g);
  return parts.map((part, idx) =>
    part === '112' || part === '108' ? (
      <a key={`${part}-${idx}`} href={`tel:${part}`}>
        {part}
      </a>
    ) : (
      part
    ),
  );
}

function PairList({
  items,
  className,
}: {
  items: readonly TitleTextPair[];
  className?: string;
}) {
  return (
    <ul className={className}>
      {items.map(([title, text]) => (
        <li key={title}>
          <b>{title}</b>
          {text}
        </li>
      ))}
    </ul>
  );
}

function SourceLine({
  ids,
  note,
  everkineticCredit,
}: {
  ids: readonly SourceId[];
  note?: string;
  everkineticCredit?: boolean;
}) {
  if (note && !everkineticCredit) {
    const first = ids[0] ? SOURCES[ids[0]] : null;
    const second = ids[1] ? SOURCES[ids[1]] : null;
    const cspLabel = 'Chartered Society of Physiotherapy, with videos';
    if (
      first &&
      second &&
      note.includes(first.title) &&
      note.includes(cspLabel)
    ) {
      const [beforeFirst, afterFirst] = note.split(first.title);
      const [between, afterSecond] = afterFirst.split(cspLabel);
      return (
        <p className="src">
          {beforeFirst}
          <a href={first.url} target="_blank" rel="noopener noreferrer">
            {first.title}
          </a>
          {between}
          <a href={second.url} target="_blank" rel="noopener noreferrer">
            {cspLabel}
          </a>
          {afterSecond}
        </p>
      );
    }
  }

  return (
    <p className="src">
      Facts:{' '}
      {ids.map((id, idx) => {
        const citation = SOURCES[id];
        return (
          <span key={id}>
            {idx > 0 ? ', ' : ''}
            <a href={citation.url} target="_blank" rel="noopener noreferrer">
              {citation.title}
            </a>
          </span>
        );
      })}
      .{' '}
      {everkineticCredit ? (
        <>
          Exercise drawings:{' '}
          <a
            href="https://github.com/everkinetic/data"
            target="_blank"
            rel="noopener noreferrer"
          >
            Everkinetic
          </a>
          , CC BY-SA 4.0. Technique tips are general fitness advice.
        </>
      ) : (
        note ?? 'This page explains, it does not diagnose.'
      )}
    </p>
  );
}

function RelatedLinks({
  label,
  keys,
  onSelectPlace,
}: {
  label: string;
  keys: readonly PlaceKey[];
  onSelectPlace: (key: PlaceKey) => void;
}) {
  if (keys.length === 0) return null;
  return (
    <div className="lk">
      <p>{label}</p>
      {keys.map((key) => (
        <button key={key} type="button" onClick={() => onSelectPlace(key)}>
          {PLACES[key].n}
        </button>
      ))}
    </div>
  );
}

function AlertBlocks({
  guide,
  onOpenHelplines,
}: {
  guide: PainGuide | OrganGuide;
  onOpenHelplines: () => void;
}) {
  return (
    <>
      {guide.r ? (
        <div className="al r">
          <b>
            {renderEmergencyHeading(guide.rt ?? EMERGENCY_COPY.redAlertHeading)}
          </b>
          {guide.r}
          <div>
            <button
              type="button"
              className="al-hl-btn"
              onClick={onOpenHelplines}
            >
              All India helplines
            </button>
          </div>
        </div>
      ) : null}

      {guide.y ? (
        <div className="al y">
          <b>{guide.yt ?? 'See a doctor today if'}</b>
          {guide.y}
        </div>
      ) : null}

      {guide.v ? (
        <div className="al w">
          <b>{guide.vt ?? 'Book a visit if'}</b>
          {guide.v}
        </div>
      ) : null}
    </>
  );
}

function MuscleGuideBody({
  guide,
  onSelectPlace,
}: {
  guide: MuscleGuide;
  onSelectPlace: (key: PlaceKey) => void;
}) {
  const [filter, setFilter] = useState<EquipmentFilter>('a');

  const exercises = guide.ex.map((id) => EXERCISES[id]);
  const availableFilters: EquipmentFilter[] = [
    'a',
    ...EQUIPMENT_ORDER.filter((tag) => exercises.some((ex) => ex.eq === tag)),
  ];

  return (
    <>
      <h3>What it does</h3>
      <p>{guide.w}</p>

      <h3>
        {exercises.length} exercise{exercises.length > 1 ? 's' : ''}
      </h3>
      <div className="fl">
        {availableFilters.map((tag) => (
          <button
            key={tag}
            type="button"
            aria-pressed={filter === tag}
            onClick={() => setFilter(tag)}
          >
            {tag === 'a' ? 'All' : EQUIPMENT_LABELS[tag]}
          </button>
        ))}
      </div>

      <div className="xs">
        {exercises.map((ex) => (
          <div
            key={ex.id}
            className="xr"
            hidden={filter !== 'a' && ex.eq !== filter}
          >
            <i
              className="ex"
              role="img"
              aria-label={ex.n}
              style={{ backgroundImage: `url(${ex.img})` }}
            />
            <div>
              <b>{ex.n}</b>
              <p>{ex.desc}</p>
              <small>{EQUIPMENT_LABELS[ex.eq]}</small>
            </div>
          </div>
        ))}
      </div>

      <h3>How much</h3>
      <ul className="nm">
        {MUSCLE_DOSAGE.map((metric) => (
          <li key={metric.value}>
            <b>{metric.value}</b>
            {metric.text}
          </li>
        ))}
      </ul>

      <h3>Stretch</h3>
      <PairList items={[guide.st]} />

      <h3>What to avoid</h3>
      <PairList items={guide.no} />

      <div className="al y">
        <b>Stop if it is sharp</b>
        Tired and burning is fine. Sharp, stabbing or numb is not.
      </div>

      <RelatedLinks
        label="Does it hurt here already?"
        keys={[guide.p]}
        onSelectPlace={onSelectPlace}
      />

      <SourceLine ids={['flex', 'adult']} everkineticCredit />
    </>
  );
}

function OrganGuideBody({
  guide,
  onSelectPlace,
  onOpenHelplines,
}: {
  guide: OrganGuide;
  onSelectPlace: (key: PlaceKey) => void;
  onOpenHelplines: () => void;
}) {
  return (
    <>
      <h3>What it does</h3>
      <p>{guide.w}</p>

      <h3>What hurts it</h3>
      <PairList items={guide.h} />

      <h3>How to look after it</h3>
      <PairList items={guide.c} />

      <h3>Warning signs</h3>
      <AlertBlocks guide={guide} onOpenHelplines={onOpenHelplines} />

      <RelatedLinks
        label="Something hurts around here?"
        keys={[guide.p]}
        onSelectPlace={onSelectPlace}
      />

      <SourceLine ids={guide.src} />
    </>
  );
}

function PainGuideBody({
  guide,
  onSelectPlace,
  onOpenHelplines,
}: {
  guide: PainGuide;
  onSelectPlace: (key: PlaceKey) => void;
  onOpenHelplines: () => void;
}) {
  return (
    <>
      <h3>What is going on</h3>
      <p>{guide.w}</p>

      <h3>Do this today</h3>
      <PairList items={guide.d} />

      {guide.e.length > 0 ? (
        <>
          <h3>Moves that calm it down</h3>
          <PairList items={guide.e} />
          <p className="e-note">
            {guide.eNote ?? 'Slow, no pushing. Stop if the pain gets worse.'}
          </p>
        </>
      ) : null}

      <h3>So it does not come back</h3>
      <PairList items={guide.k} />

      <h3>When to stop reading and go</h3>
      <AlertBlocks guide={guide} onOpenHelplines={onOpenHelplines} />

      <RelatedLinks
        label={guide.tLabel ?? 'Look closer'}
        keys={guide.t}
        onSelectPlace={onSelectPlace}
      />

      <SourceLine ids={guide.src} note={guide.srcNote} />
    </>
  );
}

export function GuideDrawer({
  placeKey,
  visitId,
  isOpen,
  onClose,
  onSelectPlace,
  onOpenHelplines,
}: GuideDrawerProps) {
  const drawerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (drawerRef.current && placeKey) {
      drawerRef.current.scrollTop = 0;
    }
  }, [placeKey, visitId]);

  const place = placeKey ? PLACES[placeKey] : null;
  const guide = placeKey ? getGuide(placeKey) : null;

  return (
    <aside
      id="pn"
      ref={drawerRef}
      aria-live="polite"
      aria-hidden={!isOpen}
      inert={!isOpen}
    >
      {place && guide ? (
        <>
          <div id="bb">
            <button id="bk" type="button" onClick={onClose}>
              Back to the body
            </button>
          </div>

          <h2>{place.n}</h2>
          <p className="ln">{renderEmergencyHeading(place.l)}</p>

          {place.hot ? (
            <div className="al r" style={{ marginTop: 22 }}>
              <b>
                {renderEmergencyHeading(
                  place.hotAlert?.heading ?? EMERGENCY_COPY.chestBannerHeading,
                )}
              </b>
              {place.hotAlert?.body ??
                'The pain does not stop, spreads to your arm, neck or jaw, or you sweat, feel sick or cannot breathe well.'}
              <div>
                <button
                  type="button"
                  className="al-hl-btn"
                  onClick={onOpenHelplines}
                >
                  All India helplines
                </button>
              </div>
            </div>
          ) : null}

          <div className="g" key={`${place.key}-${visitId}`}>
            {isMuscleGuide(guide) ? (
              <MuscleGuideBody guide={guide} onSelectPlace={onSelectPlace} />
            ) : isOrganGuide(guide) ? (
              <OrganGuideBody
                guide={guide}
                onSelectPlace={onSelectPlace}
                onOpenHelplines={onOpenHelplines}
              />
            ) : isPainGuide(guide) ? (
              <PainGuideBody
                guide={guide}
                onSelectPlace={onSelectPlace}
                onOpenHelplines={onOpenHelplines}
              />
            ) : null}
          </div>
        </>
      ) : null}
    </aside>
  );
}
