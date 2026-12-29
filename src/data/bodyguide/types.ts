/** Mode selector: 'p' = What hurts (pain), 'm' = Muscles, 'o' = Organs. */
export type BodyMode = 'p' | 'm' | 'o';

/** Equipment tag stored on each exercise entry. */
export type EquipmentTag = 'h' | 'd' | 'g';

/** Equipment filter control state ('a' = All). */
export type EquipmentFilter = 'a' | EquipmentTag;

export type PainPlaceKey =
  | 'back'
  | 'neck'
  | 'head'
  | 'jaw'
  | 'shoulder'
  | 'chest'
  | 'upback'
  | 'belly'
  | 'elbow'
  | 'wrist'
  | 'hip'
  | 'thigh'
  | 'knee'
  | 'calf'
  | 'foot';

export type MusclePlaceKey =
  | 'm_neck'
  | 'm_traps'
  | 'm_shoulders'
  | 'm_chest'
  | 'm_biceps'
  | 'm_triceps'
  | 'm_forearms'
  | 'm_abs'
  | 'm_obliques'
  | 'm_lats'
  | 'm_lowback'
  | 'm_glutes'
  | 'm_hipflex'
  | 'm_quads'
  | 'm_hams'
  | 'm_adductors'
  | 'm_calves'
  | 'm_shins';

export type OrganPlaceKey =
  | 'o_brain'
  | 'o_eyes'
  | 'o_teeth'
  | 'o_tonsils'
  | 'o_thyroid'
  | 'o_heart'
  | 'o_vessels'
  | 'o_lungs'
  | 'o_diaphragm'
  | 'o_gullet'
  | 'o_stomach'
  | 'o_liver'
  | 'o_gall'
  | 'o_pancreas'
  | 'o_spleen'
  | 'o_kidneys'
  | 'o_adrenals'
  | 'o_smallbowel'
  | 'o_largebowel'
  | 'o_appendix'
  | 'o_bladder'
  | 'o_nerves'
  | 'o_bones';

export type PlaceKey = PainPlaceKey | MusclePlaceKey | OrganPlaceKey;

export type SourceId =
  | 'flex'
  | 'adult'
  | 'strength'
  | 'head'
  | 'concuss'
  | 'stroke'
  | 'sleep'
  | 'vision'
  | 'nei'
  | 'teeth'
  | 'gum'
  | 'tonsil'
  | 'thyr'
  | 'thyro'
  | 'chest'
  | 'hattack'
  | 'chd'
  | 'bp'
  | 'salt'
  | 'dvt'
  | 'copd'
  | 'lung'
  | 'hicc'
  | 'burn'
  | 'indig'
  | 'ulcer'
  | 'belly'
  | 'liver'
  | 'alc'
  | 'gall'
  | 'pancr'
  | 't2'
  | 'spleen'
  | 'ckd'
  | 'stone'
  | 'water'
  | 'addis'
  | 'coel'
  | 'fibre'
  | 'constip'
  | 'bowel'
  | 'append'
  | 'uti'
  | 'pelvic'
  | 'osteo'
  | 'sciat'
  | 'back'
  | 'neck'
  | 'jaw'
  | 'shoulder'
  | 'elbow'
  | 'wrist'
  | 'carpal'
  | 'hip'
  | 'ham'
  | 'strain'
  | 'knee'
  | 'cramp'
  | 'shin'
  | 'heel'
  | 'ankle'
  | 'cback'
  | 'cneck'
  | 'cshoulder'
  | 'celbow'
  | 'cknee'
  | 'cfoot';

export type ExerciseId =
  | '001'
  | '002'
  | '005'
  | '018'
  | '019'
  | '020'
  | '021'
  | '025'
  | '026'
  | '027'
  | '028'
  | '030'
  | '032'
  | '033'
  | '035'
  | '037'
  | '042'
  | '048'
  | '054'
  | '055'
  | '056'
  | '075'
  | '077'
  | '080'
  | '086'
  | '087'
  | '092'
  | '095'
  | '098'
  | '099'
  | '101'
  | '103'
  | '104'
  | '105'
  | '107'
  | '109'
  | '111'
  | '112'
  | '113'
  | '115'
  | '116'
  | '117'
  | '118'
  | '119'
  | '120'
  | '121'
  | '122'
  | '127'
  | '129'
  | '130'
  | '135'
  | '137'
  | '142'
  | '152'
  | '155'
  | '156'
  | '157'
  | '160'
  | '162'
  | '180'
  | '188'
  | '192'
  | '199'
  | '202'
  | '204'
  | '206'
  | '208'
  | '211'
  | '220'
  | '224'
  | '227'
  | '239'
  | '241'
  | '251'
  | '257'
  | '261'
  | '270'
  | '274'
  | '275'
  | '276'
  | '280'
  | '284'
  | '286'
  | '287'
  | '289'
  | '291'
  | '293'
  | '294'
  | '296';

export interface SourceCitation {
  readonly id: SourceId;
  readonly title: string;
  readonly url: string;
}

export interface Exercise {
  readonly id: ExerciseId;
  /** Display name (verbatim from EX[id][0]). */
  readonly n: string;
  /** Step-by-step cue (verbatim from EX[id][1]). */
  readonly desc: string;
  /** Equipment category tag (verbatim from EX[id][2]). */
  readonly eq: EquipmentTag;
  /** Local 2-frame WebP sprite path (700x316: two 350x316 frames). */
  readonly img: `/sites/bodyguide/${ExerciseId}.webp`;
}

/** Raw leader-line callout tuple: [structureRegex, label, text]. Leading '!' in pattern mutes highlight. */
export type RawCalloutTuple = readonly [
  pattern: string,
  title: string,
  text: string,
];

/** Structured leader-line callout parsed from a RawCalloutTuple. */
export interface GuideCallout {
  /** Structure name regex with any leading '!' stripped. */
  readonly pattern: string;
  /** Short bold callout title. */
  readonly title: string;
  /** Concise anatomical explanation. */
  readonly text: string;
  /** True when the source pattern began with '!' (label shown without highlighting mesh). */
  readonly mute: boolean;
}

/** Title/description pair used for guide bullet lists. */
export type TitleTextPair = readonly [title: string, text: string];

export interface HotAlert {
  readonly heading: string;
  readonly body: string;
}

export interface PlaceMeta {
  readonly key: PlaceKey;
  /** Mode group: 'p' pain, 'm' muscle, 'o' organ. */
  readonly g: BodyMode;
  /** Display name. */
  readonly n: string;
  /** Lead one-liner under drawer heading. */
  readonly l: string;
  /** Default camera yaw in degrees. */
  readonly yaw: number;
  /** Focus camera zoom distance factor. */
  readonly z: number;
  /** Target [x, y] in model coords (optional on 4 organs where centroid is derived from the 3D mesh). */
  readonly at?: readonly [number, number];
  /** Optional horizontal clip interval [minX, maxX] for side-specific pain guides. */
  readonly x?: readonly [number, number];
  /** Skin region match regex (pain places). */
  readonly r?: string;
  /** 3D structure match regex (muscle/organ places). */
  readonly m?: string;
  /** Regex of 3D structures hidden while inspecting this place. */
  readonly hide?: string;
  /** Keep rib cage visible over organ (heart). */
  readonly ribs?: boolean;
  /** Override organ-mode cage hiding to reveal full skeleton (bones). */
  readonly show?: boolean;
  /** Show top urgent red banner (chest pain). */
  readonly hot?: boolean;
  /** India-updated red banner copy for chest pain. */
  readonly hotAlert?: HotAlert;
  /** Leader-line callouts: [structureRegex, title, text]. */
  readonly s: readonly RawCalloutTuple[];
}

export interface PainGuide {
  readonly key: PainPlaceKey;
  readonly g: 'p';
  /** "What is going on" */
  readonly w: string;
  /** "Do this today" */
  readonly d: readonly TitleTextPair[];
  /** "Moves that calm it down" (empty array for chest). */
  readonly e: readonly TitleTextPair[];
  /** Optional note displayed below the moves list. */
  readonly eNote?: string;
  /** "So it does not come back" */
  readonly k: readonly TitleTextPair[];
  /** Red emergency alert body (heading defaults to EMERGENCY_COPY.redAlertHeading: "Call 112 or 108 now"). */
  readonly r?: string;
  /** Optional explicit heading for red emergency alert. */
  readonly rt?: string;
  /** Yellow urgent alert body. */
  readonly y?: string;
  /** Optional custom heading for yellow alert. */
  readonly yt?: string;
  /** Neutral "book a visit" alert body. */
  readonly v?: string;
  /** Optional custom heading for neutral alert. */
  readonly vt?: string;
  /** Citation IDs in SOURCES. */
  readonly src: readonly SourceId[];
  /** Optional extra source line (e.g. back pain review date and CSP note). */
  readonly srcNote?: string;
  /** Optional heading above related place links (defaults to "Look closer"). */
  readonly tLabel?: string;
  /** Related place keys. */
  readonly t: readonly PlaceKey[];
}

export interface MuscleGuide {
  readonly key: MusclePlaceKey;
  readonly g: 'm';
  /** "What it does" */
  readonly w: string;
  /** Ordered exercise IDs (all verified in EXERCISES). */
  readonly ex: readonly ExerciseId[];
  /** Stretch recommendation [title, description]. */
  readonly st: TitleTextPair;
  /** 3 things to avoid. */
  readonly no: readonly TitleTextPair[];
  /** Related pain guide key. */
  readonly p: PainPlaceKey;
  /** Citation IDs in SOURCES. */
  readonly src: readonly SourceId[];
}

export interface OrganGuide {
  readonly key: OrganPlaceKey;
  readonly g: 'o';
  /** "What it does" */
  readonly w: string;
  /** "What hurts it" */
  readonly h: readonly TitleTextPair[];
  /** "How to look after it" */
  readonly c: readonly TitleTextPair[];
  /** Red emergency alert body. */
  readonly r?: string;
  /** Optional explicit heading for red emergency alert. */
  readonly rt?: string;
  /** Yellow urgent alert body. */
  readonly y?: string;
  /** Optional custom heading for yellow alert. */
  readonly yt?: string;
  /** Neutral "book a visit" alert body. */
  readonly v?: string;
  /** Optional custom heading for neutral alert. */
  readonly vt?: string;
  /** Citation IDs in SOURCES. */
  readonly src: readonly SourceId[];
  /** Related pain guide key. */
  readonly p: PainPlaceKey;
}

export type BodyGuide = PainGuide | MuscleGuide | OrganGuide;

/** [regex, hexColor] rule applied to Layer 2 (organs, bones, vessels, cartilage) in the 3D engine. */
export type ColorRule = readonly [pattern: RegExp, color: `#${string}`];

export type TocItem = readonly [label: string, hint: string];

export interface ModeMeta {
  readonly label: string;
  readonly prompt: string;
  readonly hoverSubtitle: string;
  readonly toc: readonly TocItem[];
}

export interface EmergencyCopy {
  readonly primaryNumbers: readonly ['112', '108'];
  readonly redAlertHeading: string;
  readonly chestBannerHeading: string;
  readonly footerDisclaimer: string;
}

export interface DosageMetric {
  readonly value: string;
  readonly text: string;
}

export type IndiaHelplineCategoryId =
  | 'emergency'
  | 'mental-health'
  | 'poison-medical'
  | 'womens-safety'
  | 'child-protection'
  | 'deaddiction-tobacco'
  | 'sexual-health'
  | 'senior-citizens'
  | 'cybercrime'
  | 'disaster-management'
  | 'lgbtqia';

export interface IndiaHelplineNumber {
  /** Official display string. */
  readonly display: string;
  /** RFC-3966 tel: URI with spaces and hyphens stripped. */
  readonly href: `tel:${string}`;
  /** Optional short label such as "Toll-free", "Landline", "State", or "District". */
  readonly label?: string;
  readonly isPrimary?: boolean;
  readonly isTollFree?: boolean;
}

export interface IndiaHelpline {
  readonly id: string;
  readonly category: IndiaHelplineCategoryId;
  readonly name: string;
  readonly numbers: readonly IndiaHelplineNumber[];
  readonly cost: string;
  readonly tollFree: boolean;
  readonly hoursIst: string;
  readonly is24x7: boolean;
  readonly languages: string;
  readonly agency: string;
  readonly note?: string;
  readonly portalUrl?: string;
  readonly sources: readonly string[];
  readonly recommended?: boolean;
}

export interface IndiaHelplineCategory {
  readonly id: IndiaHelplineCategoryId;
  readonly title: string;
  readonly description: string;
  readonly helplines: readonly IndiaHelpline[];
}
