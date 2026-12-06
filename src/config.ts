export const SITE = {
  name: "Siddhi Vinayak",
  descriptor: "Business Management Organisation",
  phoneDisplay: "+91 90645 80627",
  phoneTel: "+919064580627",
  phoneConfirmed: true,

  // Privacy & confirmation gates — keep false until explicitly confirmed by owner
  whatsappNumber: "918016693542",
  whatsappConfirmed: true,
  showWhatsappNumber: false,             // keep WhatsApp number hidden in UI; button links directly to wa.me
  email: "org.siddhivinayak@gmail.com",
  emailConfirmed: true,
  gstin: "19BIOPN2935C1Z3",              // TODO(owner): confirm public display
  showGstin: false,
  registeredOn: "16 September 2026",
  constitution: "Proprietorship",
  registrationType: "Regular",
  legalName: "Subhankar Naskar",
  showLegalName: true,                   // Founder name approved by owner
  regionDisplay: "Rajpur Sonarpur, West Bengal",
  address: {
    lines: ["Sonarpur Chakbaria Road", "Near Sonarpur Liver Hospital", "Shitala, Rajpur Sonarpur"],
    district: "South 24 Parganas",
    state: "West Bengal",
    pin: "700150",
  },
  showAddress: false,                    // TODO(owner): confirm full address before public display
};

export const CLOUD_LINK_URL = "https://www.thecloudlink.in/";
export const CLOUD_LINK_LIVE = true;
export const SWAPNA_COMING_SOON = true;                  // later: false, and fill the page
export const WHATSAPP_NOTIFY_TEXT = "Hello! Please notify me when Swapna Sari Kuthi opens.";

// WebGL Ice-Cave Sequence & Motion Configuration (reference-matched)
export const CAVE_ASSETS = {
  baseUrl: "https://assets.uberdesigner.ai/alpha-project",
  colorPattern: (i: number) => `https://assets.uberdesigner.ai/alpha-project/cave-${String(i).padStart(3, "0")}.jpg`,
  depthPattern: (i: number) => `https://assets.uberdesigner.ai/alpha-project/depth-${String(i).padStart(3, "0")}.webp`,
};

export const FRAME_COUNT = 120;
export const SCROLL_SMOOTHING = 0.09;   // per 60 fps frame (desktop)
export const MOBILE_SCROLL_SMOOTHING = 0.35; // instant, snappy touch response on mobile (<1024px)
export const DEPTH_STRENGTH = { x: 0.0144, y: 0.0108 };
export const POINTER_SMOOTHING = 0.055; // per 60 fps frame
export const CURSOR_SMOOTHING = 0.2;    // per 60 fps frame

export const TIMING = {                 // in scroll progress 0…1 (desktop untouched)
  hero: { exit: [0.16, 0.28] as [number, number] },
  mid: { enter: [0.38, 0.46] as [number, number], exit: [0.58, 0.68] as [number, number] },
  cards: { enter: [0.76, 0.84] as [number, number] },
  final: { enter: [0.82, 0.90] as [number, number] },
};

export const MOBILE_TIMING = {          // mobile (<1024px): cards & final wait until zoom+rotation finishes
  hero: { exit: [0.16, 0.28] as [number, number] },
  mid: { enter: [0.38, 0.46] as [number, number], exit: [0.56, 0.66] as [number, number] },
  cards: { enter: [0.84, 0.89] as [number, number] },
  final: { enter: [0.87, 0.93] as [number, number] },
};

export const ENTER_RISE = 24;           // design px
export const EXIT_LIFT = -16;           // design px
export const MIN_LOADER_MS = 1500;
export const LOADER_TIMEOUT_MS = 8000;
export const BURN_MS = 1150;
export const INTRO_AT_MS = 760;
export const PILL_BLUR = 16;            // CSS px
export const CARD_BLUR = 24;            // CSS px

export const MOTION = {
  lenis: { duration: 1.15, smoothWheel: true },
  reveal: { y: 40, blur: 10, duration: 0.9, stagger: 0.08, ease: "power3.out", start: "top 85%" },
  magnetic: { radius: 80, max: 8 },
  pageCover: { in: 0.4, out: 0.5 },
};

export function formatFullAddress(): string {
  return [
    ...SITE.address.lines,
    `${SITE.address.district}, ${SITE.address.state} ${SITE.address.pin}`,
  ].join(", ");
}

export const LINKS = {
  tel: `tel:${SITE.phoneTel}`,
  email: `mailto:${SITE.email}`,
  whatsapp: (text?: string) =>
    text
      ? `https://wa.me/${SITE.whatsappNumber}?text=${encodeURIComponent(text)}`
      : `https://wa.me/${SITE.whatsappNumber}`,
  maps: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(formatFullAddress())}`,
};
