import type { SourceCitation, SourceId } from './types';

/**
 * Verbatim source citations from Bodyguide (67 entries: NHS, NHS inform,
 * US National Eye Institute, and Chartered Society of Physiotherapy).
 * Note: 'strength' is retained for completeness even though no guide links to it directly.
 */
export const SOURCES: Readonly<Record<SourceId, SourceCitation>> = {
  flex: {
    id: "flex",
    title: "NHS, strength and flexibility",
    url: "https://www.nhs.uk/live-well/exercise/how-to-improve-strength-flexibility/",
  },
  adult: {
    id: "adult",
    title: "NHS, activity for adults",
    url: "https://www.nhs.uk/live-well/exercise/physical-activity-guidelines-for-adults-aged-19-to-64/",
  },
  strength: {
    id: "strength",
    title: "NHS, strength exercises",
    url: "https://www.nhs.uk/live-well/exercise/strength-exercises/",
  },
  head: {
    id: "head",
    title: "NHS, headaches",
    url: "https://www.nhs.uk/symptoms/headaches/",
  },
  concuss: {
    id: "concuss",
    title: "NHS, head injury",
    url: "https://www.nhs.uk/conditions/head-injury-and-concussion/",
  },
  stroke: {
    id: "stroke",
    title: "NHS, stroke",
    url: "https://www.nhs.uk/conditions/stroke/symptoms/",
  },
  sleep: {
    id: "sleep",
    title: "NHS, insomnia",
    url: "https://www.nhs.uk/conditions/insomnia/",
  },
  vision: {
    id: "vision",
    title: "NHS, vision loss",
    url: "https://www.nhs.uk/conditions/vision-loss/",
  },
  nei: {
    id: "nei",
    title: "US National Eye Institute",
    url: "https://www.nei.nih.gov/eye-health-information/healthy-vision/how-eyes-work/keep-your-eyes-healthy",
  },
  teeth: {
    id: "teeth",
    title: "NHS, clean teeth",
    url: "https://www.nhs.uk/live-well/healthy-teeth-and-gums/how-to-keep-your-teeth-clean/",
  },
  gum: {
    id: "gum",
    title: "NHS, gum disease",
    url: "https://www.nhs.uk/conditions/gum-disease/",
  },
  tonsil: {
    id: "tonsil",
    title: "NHS, tonsillitis",
    url: "https://www.nhs.uk/conditions/tonsillitis/",
  },
  thyr: {
    id: "thyr",
    title: "NHS, underactive thyroid",
    url: "https://www.nhs.uk/conditions/underactive-thyroid-hypothyroidism/",
  },
  thyro: {
    id: "thyro",
    title: "NHS, overactive thyroid",
    url: "https://www.nhs.uk/conditions/overactive-thyroid-hyperthyroidism/",
  },
  chest: {
    id: "chest",
    title: "NHS, chest pain",
    url: "https://www.nhs.uk/symptoms/chest-pain/",
  },
  hattack: {
    id: "hattack",
    title: "NHS, heart attack",
    url: "https://www.nhs.uk/conditions/heart-attack/",
  },
  chd: {
    id: "chd",
    title: "NHS, heart disease",
    url: "https://www.nhs.uk/conditions/coronary-heart-disease/",
  },
  bp: {
    id: "bp",
    title: "NHS, blood pressure",
    url: "https://www.nhs.uk/conditions/high-blood-pressure/",
  },
  salt: {
    id: "salt",
    title: "NHS, salt",
    url: "https://www.nhs.uk/live-well/eat-well/food-types/salt-in-your-diet/",
  },
  dvt: {
    id: "dvt",
    title: "NHS, blood clots in the leg",
    url: "https://www.nhs.uk/conditions/deep-vein-thrombosis-dvt/",
  },
  copd: {
    id: "copd",
    title: "NHS, COPD",
    url: "https://www.nhs.uk/conditions/chronic-obstructive-pulmonary-disease-copd/",
  },
  lung: {
    id: "lung",
    title: "NHS, lung cancer signs",
    url: "https://www.nhs.uk/conditions/lung-cancer/symptoms/",
  },
  hicc: {
    id: "hicc",
    title: "NHS, hiccups",
    url: "https://www.nhs.uk/symptoms/hiccups/",
  },
  burn: {
    id: "burn",
    title: "NHS, heartburn",
    url: "https://www.nhs.uk/conditions/heartburn-and-acid-reflux/",
  },
  indig: {
    id: "indig",
    title: "NHS, indigestion",
    url: "https://www.nhs.uk/conditions/indigestion/",
  },
  ulcer: {
    id: "ulcer",
    title: "NHS, stomach ulcer",
    url: "https://www.nhs.uk/conditions/stomach-ulcer/",
  },
  belly: {
    id: "belly",
    title: "NHS, stomach ache",
    url: "https://www.nhs.uk/symptoms/stomach-ache/",
  },
  liver: {
    id: "liver",
    title: "NHS, liver disease",
    url: "https://www.nhs.uk/conditions/liver-disease/",
  },
  alc: {
    id: "alc",
    title: "NHS, alcohol units",
    url: "https://www.nhs.uk/live-well/alcohol-advice/calculating-alcohol-units/",
  },
  gall: {
    id: "gall",
    title: "NHS, gallstones",
    url: "https://www.nhs.uk/conditions/gallstones/",
  },
  pancr: {
    id: "pancr",
    title: "NHS, acute pancreatitis",
    url: "https://www.nhs.uk/conditions/acute-pancreatitis/",
  },
  t2: {
    id: "t2",
    title: "NHS, type 2 diabetes",
    url: "https://www.nhs.uk/conditions/type-2-diabetes/symptoms/",
  },
  spleen: {
    id: "spleen",
    title: "NHS, spleen",
    url: "https://www.nhs.uk/tests-and-treatments/spleen-problems-and-spleen-removal/",
  },
  ckd: {
    id: "ckd",
    title: "NHS, kidney disease",
    url: "https://www.nhs.uk/conditions/kidney-disease/",
  },
  stone: {
    id: "stone",
    title: "NHS, kidney stones",
    url: "https://www.nhs.uk/conditions/kidney-stones/",
  },
  water: {
    id: "water",
    title: "NHS, water",
    url: "https://www.nhs.uk/live-well/eat-well/food-guidelines-and-food-labels/water-drinks-nutrition/",
  },
  addis: {
    id: "addis",
    title: "NHS, Addison’s disease",
    url: "https://www.nhs.uk/conditions/addisons-disease/",
  },
  coel: {
    id: "coel",
    title: "NHS, coeliac disease",
    url: "https://www.nhs.uk/conditions/coeliac-disease/",
  },
  fibre: {
    id: "fibre",
    title: "NHS, fibre",
    url: "https://www.nhs.uk/live-well/eat-well/digestive-health/how-to-get-more-fibre-into-your-diet/",
  },
  constip: {
    id: "constip",
    title: "NHS, constipation",
    url: "https://www.nhs.uk/conditions/constipation/",
  },
  bowel: {
    id: "bowel",
    title: "NHS, bowel cancer signs",
    url: "https://www.nhs.uk/conditions/bowel-cancer/symptoms/",
  },
  append: {
    id: "append",
    title: "NHS, appendicitis",
    url: "https://www.nhs.uk/conditions/appendicitis/",
  },
  uti: {
    id: "uti",
    title: "NHS, urine infections",
    url: "https://www.nhs.uk/conditions/urinary-tract-infections-utis/",
  },
  pelvic: {
    id: "pelvic",
    title: "NHS, stop leaks",
    url: "https://www.nhs.uk/conditions/urinary-incontinence/10-ways-to-stop-leaks/",
  },
  osteo: {
    id: "osteo",
    title: "NHS, osteoporosis",
    url: "https://www.nhs.uk/conditions/osteoporosis/",
  },
  sciat: {
    id: "sciat",
    title: "NHS, sciatica",
    url: "https://www.nhs.uk/conditions/sciatica/",
  },
  back: {
    id: "back",
    title: "NHS, back pain",
    url: "https://www.nhs.uk/conditions/back-pain/",
  },
  neck: {
    id: "neck",
    title: "NHS inform, neck problems",
    url: "https://www.nhsinform.scot/illnesses-and-conditions/muscle-bone-and-joints/neck-and-back-problems-and-conditions/neck-problems/",
  },
  jaw: {
    id: "jaw",
    title: "NHS, jaw pain",
    url: "https://www.nhs.uk/conditions/temporomandibular-disorder-tmd/",
  },
  shoulder: {
    id: "shoulder",
    title: "NHS, shoulder pain",
    url: "https://www.nhs.uk/symptoms/shoulder-pain/",
  },
  elbow: {
    id: "elbow",
    title: "NHS, tennis elbow",
    url: "https://www.nhs.uk/conditions/tennis-elbow/",
  },
  wrist: {
    id: "wrist",
    title: "NHS, wrist pain",
    url: "https://www.nhs.uk/symptoms/hand-pain/wrist-pain/",
  },
  carpal: {
    id: "carpal",
    title: "NHS, carpal tunnel",
    url: "https://www.nhs.uk/conditions/carpal-tunnel-syndrome/",
  },
  hip: {
    id: "hip",
    title: "NHS, hip pain",
    url: "https://www.nhs.uk/symptoms/hip-pain/",
  },
  ham: {
    id: "ham",
    title: "NHS, hamstring injury",
    url: "https://www.nhs.uk/conditions/hamstring-injury/",
  },
  strain: {
    id: "strain",
    title: "NHS, sprains and strains",
    url: "https://www.nhs.uk/conditions/sprains-and-strains/",
  },
  knee: {
    id: "knee",
    title: "NHS, knee pain",
    url: "https://www.nhs.uk/symptoms/knee-pain/",
  },
  cramp: {
    id: "cramp",
    title: "NHS, leg cramps",
    url: "https://www.nhs.uk/conditions/leg-cramps/",
  },
  shin: {
    id: "shin",
    title: "NHS, shin splints",
    url: "https://www.nhs.uk/conditions/shin-splints/",
  },
  heel: {
    id: "heel",
    title: "NHS, plantar fasciitis",
    url: "https://www.nhs.uk/conditions/plantar-fasciitis/",
  },
  ankle: {
    id: "ankle",
    title: "NHS, ankle pain",
    url: "https://www.nhs.uk/symptoms/foot-pain/ankle-pain/",
  },
  cback: {
    id: "cback",
    title: "CSP videos, back",
    url: "https://www.csp.org.uk/conditions/back-pain/video-exercises-back-pain",
  },
  cneck: {
    id: "cneck",
    title: "CSP videos, neck",
    url: "https://www.csp.org.uk/conditions/neck-pain/video-exercises-neck-pain",
  },
  cshoulder: {
    id: "cshoulder",
    title: "CSP videos, shoulder",
    url: "https://www.csp.org.uk/conditions/shoulder-pain/video-exercises-shoulder-pain",
  },
  celbow: {
    id: "celbow",
    title: "CSP videos, elbow",
    url: "https://www.csp.org.uk/conditions/elbow-pain/video-exercises-elbow-pain",
  },
  cknee: {
    id: "cknee",
    title: "CSP videos, knee",
    url: "https://www.csp.org.uk/conditions/knee-pain/video-exercises-knee-pain",
  },
  cfoot: {
    id: "cfoot",
    title: "CSP videos, foot",
    url: "https://www.csp.org.uk/conditions/foot-pain/video-exercises-foot-pain",
  },
};
