"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import AskMulege from "@/components/AskMulege";
import {
  ArrowLeft,
  CalendarDays,
  Check,
  Clock,
  Copy,
  Mail,
  MapPin,
  Search,
  Sparkles,
  Stethoscope,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/* Content model                                                       */
/* ------------------------------------------------------------------ */

type Lang = "en" | "es";
type Step = "signin" | "prefs" | "calendar";

type Category = { id: string; en: string; es: string; color: string };
type Community = { id: string; en: string; es: string };

const CATEGORIES: Category[] = [
  { id: "losamigos", en: "Los Amigos events & fundraisers", es: "Eventos y recaudaciones de Los Amigos", color: "#253E80" },
  { id: "community", en: "Community gatherings", es: "Reuniones de la comunidad", color: "#7A9B33" },
  { id: "food", en: "Restaurants & live entertainment", es: "Restaurantes y música en vivo", color: "#F46A6A" },
  { id: "sports", en: "Sports & recreation", es: "Deportes y recreación", color: "#6D63C7" },
  { id: "fishing", en: "Fishing & boating", es: "Pesca y navegación", color: "#0E7490" },
  { id: "news", en: "Local announcements", es: "Avisos locales", color: "#B45309" },
  { id: "health", en: "Health & medical", es: "Salud y médico", color: "#0F766E" },
];

type Medical = {
  id: string;
  nameEn: string;
  nameEs: string;
  kindEn: string;
  kindEs: string;
  hours: string;
  phone: string;
  whereEn: string;
  whereEs: string;
  noteEn?: string;
  noteEs?: string;
  english?: boolean;
  urgent?: boolean;
};

// Sample listings for the wireframe — names are illustrative, phone numbers
// and hours are placeholders. Nothing here should be treated as verified.
const MEDICAL: Medical[] = [
  { id: "m1", nameEn: "Emergency services", nameEs: "Servicios de emergencia", kindEn: "Emergency", kindEs: "Emergencia", hours: "24/7", phone: "911", whereEn: "Nationwide", whereEs: "Todo el país", urgent: true, noteEn: "Police, fire and ambulance", noteEs: "Policía, bomberos y ambulancia" },
  { id: "m2", nameEn: "Cruz Roja Mexicana — Mulegé", nameEs: "Cruz Roja Mexicana — Mulegé", kindEn: "Ambulance / first aid", kindEs: "Ambulancia / primeros auxilios", hours: "24/7", phone: "615 000 0000", whereEn: "Mulegé", whereEs: "Mulegé", urgent: true, noteEn: "Sample number", noteEs: "Número de ejemplo" },
  { id: "m3", nameEn: "Centro de Salud Mulegé", nameEs: "Centro de Salud Mulegé", kindEn: "Public clinic", kindEs: "Clínica pública", hours: "Mon–Fri 8:00–15:00", phone: "615 000 0000", whereEn: "Centro Mulegé", whereEs: "Centro Mulegé", noteEn: "Sample hours", noteEs: "Horario de ejemplo" },
  { id: "m4", nameEn: "General practice — Dr. sample", nameEs: "Medicina general — Dr. ejemplo", kindEn: "Doctor", kindEs: "Médico", hours: "Mon–Sat 9:00–13:00", phone: "615 000 0000", whereEn: "Centro Mulegé", whereEs: "Centro Mulegé", english: true, noteEn: "English spoken", noteEs: "Se habla inglés" },
  { id: "m5", nameEn: "Dental clinic (sample)", nameEs: "Clínica dental (ejemplo)", kindEn: "Dentist", kindEs: "Dentista", hours: "Mon–Fri 9:00–17:00", phone: "615 000 0000", whereEn: "Centro Mulegé", whereEs: "Centro Mulegé", english: true },
  { id: "m6", nameEn: "Farmacia del Centro", nameEs: "Farmacia del Centro", kindEn: "Pharmacy", kindEs: "Farmacia", hours: "Daily 8:00–21:00", phone: "615 000 0000", whereEn: "Centro Mulegé", whereEs: "Centro Mulegé" },
  { id: "m7", nameEn: "Clinical laboratory (sample)", nameEs: "Laboratorio clínico (ejemplo)", kindEn: "Lab / blood work", kindEs: "Laboratorio / análisis", hours: "Mon–Fri 7:00–14:00", phone: "615 000 0000", whereEn: "Centro Mulegé", whereEs: "Centro Mulegé" },
  { id: "m8", nameEn: "X-ray & ultrasound (sample)", nameEs: "Rayos X y ultrasonido (ejemplo)", kindEn: "Imaging", kindEs: "Imagenología", hours: "Mon–Fri 9:00–16:00", phone: "615 000 0000", whereEn: "Centro Mulegé", whereEs: "Centro Mulegé" },
  { id: "m9", nameEn: "Physical therapy (sample)", nameEs: "Fisioterapia (ejemplo)", kindEn: "Therapy", kindEs: "Terapia", hours: "Mon–Fri 10:00–18:00", phone: "615 000 0000", whereEn: "Centro Mulegé", whereEs: "Centro Mulegé", english: true },
  { id: "m10", nameEn: "Air ambulance / medevac", nameEs: "Ambulancia aérea / traslado médico", kindEn: "Emergency transport", kindEs: "Traslado de emergencia", hours: "On call", phone: "615 000 0000", whereEn: "Mulegé → La Paz / Tijuana", whereEs: "Mulegé → La Paz / Tijuana", urgent: true, noteEn: "Arrange through your insurer", noteEs: "Coordinar con su aseguradora" },
  { id: "m11", nameEn: "Visiting specialists", nameEs: "Especialistas visitantes", kindEn: "Specialist", kindEs: "Especialista", hours: "Monthly — see calendar", phone: "—", whereEn: "Centro Mulegé", whereEs: "Centro Mulegé", english: true, noteEn: "Dates announced in the calendar", noteEs: "Fechas anunciadas en el calendario" },
];

const COMMUNITIES: Community[] = [
  { id: "centro", en: "Centro Mulegé", es: "Centro Mulegé" },
  { id: "los-naranjos", en: "Los Naranjos", es: "Los Naranjos" },
  { id: "oasis", en: "Oasis", es: "Oasis" },
  { id: "orchard", en: "Orchard", es: "Orchard" },
  { id: "nuevo-mulege", en: "Nuevo Mulegé", es: "Nuevo Mulegé" },
  { id: "santispac", en: "Santispac", es: "Santispac" },
  { id: "posada", en: "Posada Concepción", es: "Posada Concepción" },
  { id: "coyote", en: "Coyote", es: "Coyote" },
  { id: "burro", en: "Burro", es: "Burro" },
  { id: "cocos", en: "Cocos", es: "Cocos" },
];

type Event = {
  id: string;
  titleEn: string;
  titleEs: string;
  dayOffset: number;
  time: string;
  placeEn: string;
  placeEs: string;
  category: string;
  community: string;
};

const SAMPLE_EVENTS: Event[] = [
  { id: "e1", titleEn: "50th Anniversary Golf Scramble", titleEs: "Torneo de Golf 50 Aniversario", dayOffset: 2, time: "8:00 AM", placeEn: "Mulegé Golf Course", placeEs: "Campo de Golf Mulegé", category: "losamigos", community: "centro" },
  { id: "e2", titleEn: "Taco Tuesday + live guitar", titleEs: "Martes de Tacos + guitarra en vivo", dayOffset: 1, time: "5:30 PM", placeEn: "Restaurante El Candil", placeEs: "Restaurante El Candil", category: "food", community: "centro" },
  { id: "e3", titleEn: "Sunset potluck on the beach", titleEs: "Convivencia al atardecer en la playa", dayOffset: 3, time: "4:00 PM", placeEn: "Santispac palapa area", placeEs: "Área de palapas, Santispac", category: "community", community: "santispac" },
  { id: "e4", titleEn: "Live band: Los Dorados", titleEs: "Banda en vivo: Los Dorados", dayOffset: 4, time: "8:00 PM", placeEn: "Posada Concepción", placeEs: "Posada Concepción", category: "food", community: "posada" },
  { id: "e5", titleEn: "Kayak & paddle meetup", titleEs: "Encuentro de kayak y paddle", dayOffset: 5, time: "7:30 AM", placeEn: "Coyote beach", placeEs: "Playa Coyote", category: "sports", community: "coyote" },
  { id: "e6", titleEn: "Dorado fishing tournament briefing", titleEs: "Junta del torneo de dorado", dayOffset: 6, time: "6:00 PM", placeEn: "Cocos beach", placeEs: "Playa Cocos", category: "fishing", community: "cocos" },
  { id: "e7", titleEn: "Scholarship student presentation", titleEs: "Presentación de estudiantes becados", dayOffset: 8, time: "6:30 PM", placeEn: "Centro Mulegé", placeEs: "Centro Mulegé", category: "losamigos", community: "centro" },
  { id: "e8", titleEn: "Farmers market & craft fair", titleEs: "Mercado de agricultores y artesanías", dayOffset: 9, time: "9:00 AM", placeEn: "Los Naranjos", placeEs: "Los Naranjos", category: "community", community: "los-naranjos" },
  { id: "e9", titleEn: "Wine tasting night", titleEs: "Noche de degustación de vinos", dayOffset: 11, time: "7:00 PM", placeEn: "Orchard", placeEs: "Orchard", category: "food", community: "orchard" },
  { id: "e10", titleEn: "Community clean-up morning", titleEs: "Mañana de limpieza comunitaria", dayOffset: 12, time: "8:00 AM", placeEn: "Nuevo Mulegé", placeEs: "Nuevo Mulegé", category: "community", community: "nuevo-mulege" },
  { id: "e11", titleEn: "Water aerobics + coffee", titleEs: "Acuaerobics + café", dayOffset: 13, time: "9:00 AM", placeEn: "Oasis", placeEs: "Oasis", category: "sports", community: "oasis" },
  { id: "e14", titleEn: "Blood pressure & glucose clinic", titleEs: "Clínica de presión y glucosa", dayOffset: 4, time: "9:00 AM", placeEn: "Centro de Salud Mulegé", placeEs: "Centro de Salud Mulegé", category: "health", community: "centro" },
  { id: "e15", titleEn: "Visiting dentist — appointments open", titleEs: "Dentista visitante — citas abiertas", dayOffset: 10, time: "10:00 AM", placeEn: "Centro Mulegé", placeEs: "Centro Mulegé", category: "health", community: "centro" },
  { id: "e13", titleEn: "Beach bonfire & music at Burro", titleEs: "Fogata y música en Burro", dayOffset: 7, time: "6:00 PM", placeEn: "Burro beach", placeEs: "Playa Burro", category: "community", community: "burro" },
  { id: "e12", titleEn: "Road work notice: highway access", titleEs: "Aviso vial: acceso a la carretera", dayOffset: 3, time: "All day", placeEn: "Mulegé / Highway 1", placeEs: "Mulegé / Carretera 1", category: "news", community: "centro" },
];

const COPY = {
  en: {
    back: "Back to Los Amigos",
    brand: "Los Amigos Connect",
    tagline: "Education is the opportunity of a lifetime.",
    poc: "Proof of concept — demo only, no real sign-in",
    signinTitle: "Members log on",
    signinLead:
      "Sign in to choose what you want to hear about in Mulegé. One set of preferences, and the events you care about show up in the calendar you already use.",
    fbButton: "Continue with Facebook",
    or: "or",
    emailLabel: "Email address",
    emailButton: "Email me a sign-in link",
    emailNote: "We’ll send a link — no password to remember.",
    demoNote: "Demo: this button does not contact Facebook and no email is sent.",
    prefsTitle: "What do you want to hear about?",
    prefsLead: "Pick the kinds of events you care about, then where you spend your time.",
    catsLabel: "Event types",
    communitiesLabel: "Your communities",
    communitiesHint: "Choose every place you might be — beach, town, or both.",
    save: "Save my preferences",
    needOne: "Choose at least one event type",
    calTitle: "Your calendar",
    calLead:
      "Events from the calendars you check, laid on top of each other — just like Outlook. Click a day for details. In the real version, this view is a live feed into Apple, Google, or Outlook.",
    calendarEmpty: "No events match your choices yet. Try adding a community or an event type.",
    calendarsLabel: "Calendars",
    areasLabel: "Areas",
    all: "All",
    none: "Clear",
    today: "Today",
    monthView: "Month",
    listView: "List",
    clickDay: "Click a day to see the details.",
    noEventsDay: "Nothing scheduled for this day.",
    noEventsMonth: "No events this month",
    eventsThisMonth: "events this month",
    editPrefs: "Change preferences",
    subscribe: "Subscribe in your calendar",
    apple: "Apple Calendar",
    google: "Google Calendar",
    outlook: "Outlook / Hotmail",
    copyFeed: "Copy feed link",
    copied: "Copied",
    feedNote: "Your private feed updates automatically when an event changes or is cancelled.",
    greeting: "Welcome",
    selected: "selected",
    demoBanner: "Wireframe demo — sample data, nothing is saved to a server",
    tabCalendar: "My calendar",
    tabMedical: "Medical services",
    medTitle: "Medical services in Mulegé",
    medLead:
      "Clinics, doctors and emergency contacts in one place. Sample listings — names, hours and numbers are placeholders for this demo.",
    medSearch: "Search clinic, dentist, pharmacy…",
    medAll: "All",
    medUrgent: "Emergency",
    medCall: "Call",
    medNone: "Nothing matches that search.",
    medDisclaimer:
      "In an emergency call 911. This directory is a wireframe and is not medical advice.",
  },
  es: {
    back: "Volver a Los Amigos",
    brand: "Los Amigos Connect",
    tagline: "La educación es la oportunidad de una vida.",
    poc: "Prueba de concepto — solo demostración, sin inicio de sesión real",
    signinTitle: "Acceso para socios",
    signinLead:
      "Inicia sesión para elegir qué quieres saber de Mulegé. Con una sola configuración, los eventos que te interesan aparecen en el calendario que ya usas.",
    fbButton: "Continuar con Facebook",
    or: "o",
    emailLabel: "Correo electrónico",
    emailButton: "Enviarme un enlace de acceso",
    emailNote: "Te enviamos un enlace — sin contraseña que recordar.",
    demoNote: "Demostración: este botón no contacta a Facebook y no se envía ningún correo.",
    prefsTitle: "¿Qué quieres saber?",
    prefsLead: "Elige los tipos de eventos que te interesan y los lugares donde pasas tu tiempo.",
    catsLabel: "Tipos de evento",
    communitiesLabel: "Tus comunidades",
    communitiesHint: "Elige todos los lugares donde podrías estar — playa, centro, o ambos.",
    save: "Guardar mis preferencias",
    needOne: "Elige al menos un tipo de evento",
    calTitle: "Tu calendario",
    calLead:
      "Eventos de los calendarios que marcas, superpuestos uno sobre otro — como en Outlook. Haz clic en un día para ver los detalles. En la versión real, esta vista es un feed en vivo hacia Apple, Google u Outlook.",
    calendarEmpty: "Todavía no hay eventos que coincidan. Prueba agregar una comunidad o un tipo de evento.",
    calendarsLabel: "Calendarios",
    areasLabel: "Zonas",
    all: "Todos",
    none: "Ninguno",
    today: "Hoy",
    monthView: "Mes",
    listView: "Lista",
    clickDay: "Haz clic en un día para ver los detalles.",
    noEventsDay: "Nada programado para este día.",
    noEventsMonth: "Sin eventos este mes",
    eventsThisMonth: "eventos este mes",
    editPrefs: "Cambiar preferencias",
    subscribe: "Suscribirse en tu calendario",
    apple: "Calendario de Apple",
    google: "Google Calendar",
    outlook: "Outlook / Hotmail",
    copyFeed: "Copiar enlace del feed",
    copied: "Copiado",
    feedNote: "Tu feed privado se actualiza solo cuando un evento cambia o se cancela.",
    greeting: "Bienvenido",
    selected: "seleccionados",
    demoBanner: "Demostración — datos de ejemplo, nada se guarda en un servidor",
    tabCalendar: "Mi calendario",
    tabMedical: "Servicios médicos",
    medTitle: "Servicios médicos en Mulegé",
    medLead:
      "Clínicas, médicos y contactos de emergencia en un solo lugar. Datos de ejemplo — nombres, horarios y teléfonos son ficticios.",
    medSearch: "Buscar clínica, dentista, farmacia…",
    medAll: "Todos",
    medUrgent: "Emergencia",
    medCall: "Llamar",
    medNone: "No hay resultados para esa búsqueda.",
    medDisclaimer:
      "En una emergencia llame al 911. Este directorio es una demostración y no es consejo médico.",
  },
} as const;

const STORAGE_KEY = "losamigos-connect-demo";

type Saved = {
  name: string;
  method: "facebook" | "email";
  categories: string[];
  communities: string[];
  feedToken: string;
};

function fmtDate(offset: number, lang: Lang) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d.toLocaleDateString(lang === "es" ? "es-MX" : "en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

function eventDate(offset: number) {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + offset);
  return d;
}

function isoDay(d: Date) {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

function timeRank(t: string) {
  if (/all day|todo el d[ií]a/i.test(t)) return -1;
  const m = t.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
  if (!m) return 9999;
  let h = parseInt(m[1], 10) % 12;
  if (/pm/i.test(m[3])) h += 12;
  return h * 60 + parseInt(m[2], 10);
}

// Month grid, starting on Sunday. Only as many weeks as the month needs.
function monthMatrix(cursor: Date) {
  const first = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
  const daysInMonth = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0).getDate();
  const weeks = Math.ceil((first.getDay() + daysInMonth) / 7);
  const start = new Date(first);
  start.setDate(1 - first.getDay());
  return Array.from({ length: weeks * 7 }, (_, i) => {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    return d;
  });
}

function FbIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5.02 3.66 9.18 8.44 9.94v-7.03H7.9v-2.91h2.54V9.85c0-2.51 1.49-3.89 3.77-3.89 1.09 0 2.23.2 2.23.2v2.46h-1.26c-1.24 0-1.63.78-1.63 1.57v1.87h2.78l-.44 2.91h-2.34V22c4.78-.76 8.45-4.92 8.45-9.94Z" />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export default function ConnectPage() {
  const [lang, setLang] = useState<Lang>("en");
  const [step, setStep] = useState<Step>("signin");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [cats, setCats] = useState<string[]>(["losamigos", "community"]);
  const [places, setPlaces] = useState<string[]>(["centro"]);
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState<Saved | null>(null);
  const [view, setView] = useState<"calendar" | "medical">("calendar");
  const [q, setQ] = useState("");
  const [medKind, setMedKind] = useState<string | null>(null);
  const [calView, setCalView] = useState<"month" | "list">("month");
  const [cursor, setCursor] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const [overlayCats, setOverlayCats] = useState<string[]>(["losamigos", "community"]);
  const [overlayPlaces, setOverlayPlaces] = useState<string[]>(["centro"]);
  const [selectedDay, setSelectedDay] = useState<string | null>(null);

  const t = COPY[lang];

  // restore demo state
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const s = JSON.parse(raw) as Saved;
      setSaved(s);
      setCats(s.categories ?? []);
      setPlaces(s.communities ?? []);
      setOverlayCats(s.categories ?? []);
      setOverlayPlaces(s.communities ?? []);
      setStep("calendar");
    } catch {}
  }, []);

  const toggle = (list: string[], id: string) =>
    list.includes(id) ? list.filter((x) => x !== id) : [...list, id];

  const visibleEvents = useMemo(
    () =>
      SAMPLE_EVENTS.filter(
        (e) =>
          overlayCats.includes(e.category) && overlayPlaces.includes(e.community)
      ).sort((a, b) => a.dayOffset - b.dayOffset),
    [overlayCats, overlayPlaces]
  );

  const monthEvents = useMemo(
    () =>
      SAMPLE_EVENTS.filter((e) => {
        const d = eventDate(e.dayOffset);
        return (
          d.getMonth() === cursor.getMonth() &&
          d.getFullYear() === cursor.getFullYear() &&
          overlayPlaces.includes(e.community)
        );
      }),
    [cursor, overlayPlaces]
  );

  const visibleMonthEvents = useMemo(
    () => monthEvents.filter((e) => overlayCats.includes(e.category)),
    [monthEvents, overlayCats]
  );

  const byDay = useMemo(() => {
    const map = new Map<string, Event[]>();
    for (const e of visibleMonthEvents) {
      const key = isoDay(eventDate(e.dayOffset));
      const list = map.get(key) ?? [];
      list.push(e);
      map.set(key, list);
    }
    for (const list of map.values()) list.sort((a, b) => timeRank(a.time) - timeRank(b.time));
    return map;
  }, [visibleMonthEvents]);

  const days = useMemo(() => monthMatrix(cursor), [cursor]);
  const monthLabel = cursor.toLocaleDateString(lang === "es" ? "es-MX" : "en-US", {
    month: "long",
    year: "numeric",
  });
  const weekdayLabels = Array.from({ length: 7 }, (_, i) =>
    new Date(2024, 0, 7 + i).toLocaleDateString(lang === "es" ? "es-MX" : "en-US", {
      weekday: "short",
    })
  );
  const todayIso = isoDay(new Date());

  function shiftMonth(delta: number) {
    setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + delta, 1));
    setSelectedDay(null);
  }

  function goToday() {
    const d = new Date();
    setCursor(new Date(d.getFullYear(), d.getMonth(), 1));
    setSelectedDay(isoDay(d));
  }

  const medKinds = useMemo(
    () => Array.from(new Set(MEDICAL.map((m) => m[lang === "es" ? "kindEs" : "kindEn"]))),
    [lang]
  );

  const visibleMedical = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return MEDICAL.filter((m) => {
      if (medKind && m[lang === "es" ? "kindEs" : "kindEn"] !== medKind) return false;
      if (!needle) return true;
      return [m.nameEn, m.nameEs, m.kindEn, m.kindEs, m.whereEn, m.whereEs]
        .join(" ")
        .toLowerCase()
        .includes(needle);
    });
  }, [q, medKind, lang]);

  function signIn(method: "facebook" | "email") {
    const who =
      method === "facebook"
        ? "Facebook member"
        : email.trim() || "member@example.com";
    setName(who);
    setStep("prefs");
  }

  function savePrefs() {
    const payload: Saved = {
      name: name || "member",
      method: email ? "email" : "facebook",
      categories: cats,
      communities: places,
      feedToken: saved?.feedToken || Math.random().toString(36).slice(2, 14),
    };
    setSaved(payload);
    setOverlayCats(cats);
    setOverlayPlaces(places);
    setSelectedDay(null);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {}
    setStep("calendar");
  }

  async function copyFeed() {
    const url = `https://losamigosmulege.org/api/calendar/${saved?.feedToken ?? "demo"}.ics`;
    try {
      await navigator.clipboard.writeText(url);
    } catch {}
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <div className="min-h-screen bg-stone-50 text-stone-800">
      {/* Demo ribbon */}
      <div className="bg-[#F6C945] text-[#1a2e61] text-center text-xs md:text-sm font-bold py-2 px-4">
        {t.demoBanner}
      </div>

      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-stone-200">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center gap-3">
          <Link href="/" className="flex items-center gap-2 text-stone-500 hover:text-[#253E80]">
            <ArrowLeft size={18} />
            <Image src="/logo.png" alt="Los Amigos de Los Niños, Mulegé" width={34} height={34} />
          </Link>
          <div className="leading-tight">
            <div className="font-bold text-sm" style={{ color: "#253E80" }}>
              {t.brand}
            </div>
            <div className="text-[11px] text-stone-500 hidden sm:block">{t.back}</div>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <button
              onClick={() => setLang(lang === "en" ? "es" : "en")}
              className="text-xs font-bold px-3 py-1.5 rounded-full border border-stone-300 text-stone-600 hover:border-[#253E80] hover:text-[#253E80]"
            >
              {lang === "en" ? "ES" : "EN"}
            </button>
          </div>
        </div>
      </header>

      <main
        className={`mx-auto px-4 py-8 md:py-12 ${
          step === "calendar" ? "max-w-6xl" : "max-w-3xl"
        }`}
      >
        {/* Tagline */}
        <p className="text-center text-sm md:text-base font-semibold" style={{ color: "#7A9B33" }}>
          {t.tagline}
        </p>

        {step === "calendar" && (
          <div className="mt-5 flex justify-center">
            <div className="inline-flex rounded-full border border-stone-200 bg-white p-1 shadow-sm">
              {([
                ["calendar", t.tabCalendar],
                ["medical", t.tabMedical],
              ] as const).map(([id, label]) => (
                <button
                  key={id}
                  onClick={() => setView(id)}
                  className={`rounded-full px-4 py-1.5 text-sm font-bold transition ${
                    view === id ? "text-white" : "text-stone-600 hover:text-[#253E80]"
                  }`}
                  style={view === id ? { backgroundColor: "#253E80" } : undefined}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        )}

        {step === "signin" && (
          <section className="mt-6">
            <h1 className="text-3xl md:text-4xl font-extrabold text-center" style={{ color: "#253E80" }}>
              {t.signinTitle}
            </h1>
            <p className="mt-3 text-center text-stone-600 max-w-xl mx-auto">{t.signinLead}</p>

            <div className="mt-8 bg-white rounded-2xl shadow-sm border border-stone-200 p-6 md:p-8">
              <button
                onClick={() => signIn("facebook")}
                className="w-full flex items-center justify-center gap-3 rounded-xl text-white font-bold py-3.5 hover:opacity-90 transition"
                style={{ backgroundColor: "#1877F2" }}
              >
                <FbIcon /> {t.fbButton}
              </button>

              <div className="flex items-center gap-3 my-5">
                <div className="h-px flex-1 bg-stone-200" />
                <span className="text-xs uppercase tracking-wide text-stone-400">{t.or}</span>
                <div className="h-px flex-1 bg-stone-200" />
              </div>

              <label className="block text-sm font-semibold text-stone-700 mb-1.5">{t.emailLabel}</label>
              <div className="flex flex-col sm:flex-row gap-2">
                <div className="relative flex-1">
                  <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-stone-300 pl-9 pr-3 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#253E80]/30"
                  />
                </div>
                <button
                  onClick={() => signIn("email")}
                  className="rounded-xl font-bold text-white px-5 py-3 text-sm hover:opacity-90"
                  style={{ backgroundColor: "#253E80" }}
                >
                  {t.emailButton}
                </button>
              </div>
              <p className="mt-2 text-xs text-stone-500">{t.emailNote}</p>

              <p className="mt-6 text-[11px] leading-relaxed text-stone-400 border-t border-stone-100 pt-4">
                {t.poc} · {t.demoNote}
              </p>
            </div>
          </section>
        )}

        {step === "prefs" && (
          <section className="mt-6">
            <h1 className="text-2xl md:text-3xl font-extrabold text-center" style={{ color: "#253E80" }}>
              {t.prefsTitle}
            </h1>
            <p className="mt-2 text-center text-stone-600">{t.prefsLead}</p>

            <div className="mt-6 bg-white rounded-2xl shadow-sm border border-stone-200 p-5 md:p-7">
              <h2 className="text-sm font-bold uppercase tracking-wide text-stone-500">{t.catsLabel}</h2>
              <div className="mt-3 grid sm:grid-cols-2 gap-2">
                {CATEGORIES.map((c) => {
                  const on = cats.includes(c.id);
                  return (
                    <button
                      key={c.id}
                      onClick={() => setCats(toggle(cats, c.id))}
                      className={`flex items-center gap-3 rounded-xl border px-3 py-2.5 text-left text-sm transition ${
                        on ? "border-transparent text-white shadow-sm" : "border-stone-200 bg-white text-stone-700 hover:border-stone-300"
                      }`}
                      style={on ? { backgroundColor: c.color } : undefined}
                    >
                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                          on ? "bg-white/25" : "border border-stone-300"
                        }`}
                      >
                        {on && <Check size={13} />}
                      </span>
                      {c[lang]}
                    </button>
                  );
                })}
              </div>

              <h2 className="mt-7 text-sm font-bold uppercase tracking-wide text-stone-500">
                {t.communitiesLabel}
              </h2>
              <p className="text-xs text-stone-500 mt-1">{t.communitiesHint}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {COMMUNITIES.map((p) => {
                  const on = places.includes(p.id);
                  return (
                    <button
                      key={p.id}
                      onClick={() => setPlaces(toggle(places, p.id))}
                      className={`rounded-full border px-3.5 py-1.5 text-sm transition ${
                        on
                          ? "border-[#253E80] bg-[#253E80] text-white"
                          : "border-stone-300 bg-white text-stone-600 hover:border-stone-400"
                      }`}
                    >
                      <MapPin size={12} className="inline -mt-0.5 mr-1" />
                      {p[lang]}
                    </button>
                  );
                })}
              </div>

              <button
                onClick={savePrefs}
                disabled={cats.length === 0 || places.length === 0}
                className="mt-8 w-full rounded-xl font-bold text-white py-3.5 disabled:opacity-40 hover:opacity-90"
                style={{ backgroundColor: "#F46A6A" }}
              >
                {cats.length === 0 || places.length === 0 ? t.needOne : t.save}
              </button>
            </div>
          </section>
        )}

        {step === "calendar" && view === "medical" && (
          <section className="mt-6">
            <h1 className="text-2xl md:text-3xl font-extrabold" style={{ color: "#253E80" }}>
              {t.medTitle}
            </h1>
            <p className="mt-2 text-sm text-stone-600">{t.medLead}</p>

            <div className="mt-4 flex items-center gap-2 rounded-xl border border-stone-300 bg-white px-3 py-2">
              <Search size={15} className="text-stone-400" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={t.medSearch}
                className="w-full bg-transparent text-sm focus:outline-none"
              />
            </div>

            <div className="mt-3 flex flex-wrap gap-1.5">
              <button
                onClick={() => setMedKind(null)}
                className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                  medKind === null
                    ? "border-[#253E80] bg-[#253E80] text-white"
                    : "border-stone-300 bg-white text-stone-600"
                }`}
              >
                {t.medAll}
              </button>
              {medKinds.map((k) => (
                <button
                  key={k}
                  onClick={() => setMedKind(medKind === k ? null : k)}
                  className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                    medKind === k
                      ? "border-[#0F766E] bg-[#0F766E] text-white"
                      : "border-stone-300 bg-white text-stone-600"
                  }`}
                >
                  {k}
                </button>
              ))}
            </div>

            <div className="mt-4 space-y-2">
              {visibleMedical.length === 0 && (
                <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-8 text-center text-sm text-stone-500">
                  {t.medNone}
                </div>
              )}
              {visibleMedical.map((m) => (
                <article
                  key={m.id}
                  className="rounded-xl border border-stone-200 bg-white p-3.5 shadow-sm"
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                        m.urgent ? "bg-red-50 text-red-600" : "bg-teal-50 text-[#0F766E]"
                      }`}
                    >
                      <Stethoscope size={16} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <h3 className="text-sm font-bold text-stone-800">
                          {m[lang === "es" ? "nameEs" : "nameEn"]}
                        </h3>
                        {m.english && (
                          <span className="rounded-full bg-stone-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-stone-500">
                            EN
                          </span>
                        )}
                        {m.urgent && (
                          <span className="rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-red-700">
                            {t.medUrgent}
                          </span>
                        )}
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-stone-500">
                        <span>{m[lang === "es" ? "kindEs" : "kindEn"]}</span>
                        <span className="inline-flex items-center gap-1">
                          <Clock size={12} /> {m.hours}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin size={12} /> {m[lang === "es" ? "whereEs" : "whereEn"]}
                        </span>
                      </div>
                      {(m.noteEn || m.noteEs) && (
                        <p className="mt-1 text-[11px] text-stone-400">
                          {lang === "es" ? m.noteEs : m.noteEn}
                        </p>
                      )}
                    </div>
                    {m.phone !== "—" && (
                      <a
                        href={`tel:${m.phone.replace(/[^0-9+]/g, "")}`}
                        className="shrink-0 rounded-lg px-2.5 py-1.5 text-xs font-bold text-white"
                        style={{ backgroundColor: m.urgent ? "#B91C1C" : "#253E80" }}
                      >
                        {t.medCall}
                      </a>
                    )}
                  </div>
                </article>
              ))}
            </div>

            <p className="mt-4 rounded-xl bg-stone-100 p-3 text-[11px] leading-relaxed text-stone-500">
              {t.medDisclaimer}
            </p>
          </section>
        )}

        {step === "calendar" && view === "calendar" && (
          <section className="mt-6">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h1 className="text-2xl md:text-3xl font-extrabold" style={{ color: "#253E80" }}>
                  {t.calTitle}
                </h1>
                <span className="text-sm text-stone-500">
                  {t.greeting}, {saved?.name ?? name}
                </span>
              </div>
              <div className="inline-flex rounded-full border border-stone-200 bg-white p-0.5 shadow-sm">
                {([
                  ["month", t.monthView],
                  ["list", t.listView],
                ] as const).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setCalView(id)}
                    className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                      calView === id ? "text-white" : "text-stone-600 hover:text-[#253E80]"
                    }`}
                    style={calView === id ? { backgroundColor: "#253E80" } : undefined}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
            <p className="mt-2 text-sm text-stone-600">{t.calLead}</p>

            <div className="mt-5 grid items-start gap-4 lg:grid-cols-[260px_minmax(0,1fr)]">
              {/* Calendar overlay panel */}
              <aside className="space-y-3 lg:sticky lg:top-20">
                <div className="rounded-2xl border border-stone-200 bg-white p-3 shadow-sm">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-[11px] font-bold uppercase tracking-wide text-stone-500">
                      {t.calendarsLabel}
                    </h2>
                    <div className="flex gap-1">
                      <button
                        type="button"
                        onClick={() => setOverlayCats(CATEGORIES.map((c) => c.id))}
                        className="rounded px-1.5 py-0.5 text-[10px] font-bold text-stone-500 hover:bg-stone-100 hover:text-[#253E80]"
                      >
                        {t.all}
                      </button>
                      <button
                        type="button"
                        onClick={() => setOverlayCats([])}
                        className="rounded px-1.5 py-0.5 text-[10px] font-bold text-stone-500 hover:bg-stone-100 hover:text-[#253E80]"
                      >
                        {t.none}
                      </button>
                    </div>
                  </div>

                  <ul className="mt-1.5 space-y-0.5">
                    {CATEGORIES.map((c) => {
                      const on = overlayCats.includes(c.id);
                      const count = monthEvents.filter((e) => e.category === c.id).length;
                      return (
                        <li key={c.id}>
                          <button
                            type="button"
                            onClick={() => setOverlayCats(toggle(overlayCats, c.id))}
                            className="flex w-full items-center gap-2 rounded-lg px-1.5 py-1.5 text-left transition hover:bg-stone-50"
                          >
                            <span
                              className="flex h-4 w-4 shrink-0 items-center justify-center rounded border"
                              style={
                                on
                                  ? { backgroundColor: c.color, borderColor: c.color }
                                  : { borderColor: "#d6d3d1", backgroundColor: "#fff" }
                              }
                            >
                              {on && <Check size={11} strokeWidth={3} className="text-white" />}
                            </span>
                            <span
                              className={`min-w-0 flex-1 text-xs font-semibold leading-tight ${
                                on ? "text-stone-700" : "text-stone-400"
                              }`}
                            >
                              {c[lang]}
                            </span>
                            <span className="text-[10px] tabular-nums text-stone-400">{count}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>

                <div className="rounded-2xl border border-stone-200 bg-white p-3 shadow-sm">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-[11px] font-bold uppercase tracking-wide text-stone-500">
                      {t.areasLabel}
                    </h2>
                    <div className="flex gap-1">
                      <button
                        type="button"
                        onClick={() => setOverlayPlaces(COMMUNITIES.map((p) => p.id))}
                        className="rounded px-1.5 py-0.5 text-[10px] font-bold text-stone-500 hover:bg-stone-100 hover:text-[#253E80]"
                      >
                        {t.all}
                      </button>
                      <button
                        type="button"
                        onClick={() => setOverlayPlaces([])}
                        className="rounded px-1.5 py-0.5 text-[10px] font-bold text-stone-500 hover:bg-stone-100 hover:text-[#253E80]"
                      >
                        {t.none}
                      </button>
                    </div>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1">
                    {COMMUNITIES.map((p) => {
                      const on = overlayPlaces.includes(p.id);
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => setOverlayPlaces(toggle(overlayPlaces, p.id))}
                          className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold transition ${
                            on
                              ? "border-[#253E80] bg-[#253E80] text-white"
                              : "border-stone-200 bg-white text-stone-400 hover:border-stone-300"
                          }`}
                        >
                          {p[lang]}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </aside>

              <div>
                {calView === "month" ? (
                  <>
                    <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
                      <div className="flex items-center gap-1 border-b border-stone-200 px-2 py-2">
                        <button
                          type="button"
                          onClick={() => shiftMonth(-1)}
                          aria-label="Previous month"
                          className="flex h-7 w-7 items-center justify-center rounded-full text-lg leading-none text-stone-500 hover:bg-stone-100 hover:text-[#253E80]"
                        >
                          ‹
                        </button>
                        <button
                          type="button"
                          onClick={() => shiftMonth(1)}
                          aria-label="Next month"
                          className="flex h-7 w-7 items-center justify-center rounded-full text-lg leading-none text-stone-500 hover:bg-stone-100 hover:text-[#253E80]"
                        >
                          ›
                        </button>
                        <h2
                          className="ml-1 text-sm font-extrabold first-letter:uppercase"
                          style={{ color: "#253E80" }}
                        >
                          {monthLabel}
                        </h2>
                        <span className="ml-2 hidden text-[11px] text-stone-400 sm:inline">
                          {visibleMonthEvents.length === 0
                            ? t.noEventsMonth
                            : `${visibleMonthEvents.length} ${t.eventsThisMonth}`}
                        </span>
                        <button
                          type="button"
                          onClick={goToday}
                          className="ml-auto rounded-full border border-stone-300 px-2.5 py-1 text-[10px] font-bold text-stone-600 hover:border-[#253E80] hover:text-[#253E80]"
                        >
                          {t.today}
                        </button>
                      </div>

                      <div className="grid grid-cols-7 border-b border-stone-200 bg-stone-50">
                        {weekdayLabels.map((w) => (
                          <div
                            key={w}
                            className="py-1.5 text-center text-[10px] font-bold uppercase tracking-wide text-stone-400"
                          >
                            {w}
                          </div>
                        ))}
                      </div>

                      <div className="grid grid-cols-7">
                        {days.map((d) => {
                          const key = isoDay(d);
                          const inMonth = d.getMonth() === cursor.getMonth();
                          const list = byDay.get(key) ?? [];
                          const isToday = key === todayIso;
                          const isSelected = key === selectedDay;
                          return (
                            <div
                              key={key}
                              role="button"
                              tabIndex={0}
                              onClick={() => setSelectedDay(key)}
                              onKeyDown={(ev) => {
                                if (ev.key === "Enter" || ev.key === " ") {
                                  ev.preventDefault();
                                  setSelectedDay(key);
                                }
                              }}
                              className={`min-h-[64px] cursor-pointer border-b border-r border-stone-100 p-1 align-top transition sm:min-h-[116px] sm:p-1.5 ${
                                inMonth ? "bg-white hover:bg-stone-50" : "bg-stone-50/70"
                              } ${isSelected ? "ring-2 ring-inset ring-[#253E80]" : ""}`}
                            >
                              <div className="flex items-center justify-between">
                                <span
                                  className={`inline-flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-bold ${
                                    isToday
                                      ? "text-white"
                                      : inMonth
                                        ? "text-stone-700"
                                        : "text-stone-300"
                                  }`}
                                  style={isToday ? { backgroundColor: "#F46A6A" } : undefined}
                                >
                                  {d.getDate()}
                                </span>
                              </div>

                              {/* mobile: colored dots */}
                              {list.length > 0 && (
                                <div className="mt-1 flex flex-wrap gap-0.5 sm:hidden">
                                  {list.slice(0, 4).map((e) => {
                                    const c = CATEGORIES.find((x) => x.id === e.category)!;
                                    return (
                                      <span
                                        key={e.id}
                                        className="h-1.5 w-1.5 rounded-full"
                                        style={{ backgroundColor: c.color }}
                                      />
                                    );
                                  })}
                                </div>
                              )}

                              {/* desktop: event chips */}
                              <div className="mt-1 hidden space-y-0.5 sm:block">
                                {list.slice(0, 2).map((e) => {
                                  const c = CATEGORIES.find((x) => x.id === e.category)!;
                                  const title = e[lang === "es" ? "titleEs" : "titleEn"];
                                  return (
                                    <div
                                      key={e.id}
                                      title={`${e.time} · ${title}`}
                                      className="truncate rounded px-1 py-1 text-[11px] font-semibold leading-tight"
                                      style={{
                                        backgroundColor: `${c.color}1A`,
                                        color: c.color,
                                        borderLeft: `2px solid ${c.color}`,
                                      }}
                                    >
                                      <span className="font-normal text-stone-500">{e.time}</span>{" "}
                                      {title}
                                    </div>
                                  );
                                })}
                                {list.length > 2 && (
                                  <div className="px-1 text-[10px] font-semibold text-stone-400">
                                    +{list.length - 2}
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Day detail */}
                    <div className="mt-3 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
                      {selectedDay ? (
                        (() => {
                          const list = byDay.get(selectedDay) ?? [];
                          const selectedDate = new Date(`${selectedDay}T00:00:00`);
                          return (
                            <>
                              <div className="flex items-baseline justify-between gap-2">
                                <h3 className="text-sm font-extrabold" style={{ color: "#253E80" }}>
                                  {selectedDate.toLocaleDateString(
                                    lang === "es" ? "es-MX" : "en-US",
                                    { weekday: "long", month: "long", day: "numeric" }
                                  )}
                                </h3>
                                <button
                                  type="button"
                                  onClick={() => setSelectedDay(null)}
                                  className="text-[11px] font-bold text-stone-400 hover:text-stone-600"
                                >
                                  ✕
                                </button>
                              </div>
                              {list.length === 0 ? (
                                <p className="mt-2 text-xs text-stone-400">{t.noEventsDay}</p>
                              ) : (
                                <div className="mt-2.5 space-y-2.5">
                                  {list.map((e) => {
                                    const c = CATEGORIES.find((x) => x.id === e.category)!;
                                    return (
                                      <div key={e.id} className="flex gap-2.5">
                                        <div
                                          className="w-1 shrink-0 rounded-full"
                                          style={{ backgroundColor: c.color }}
                                        />
                                        <div className="min-w-0 flex-1">
                                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                                            <h4 className="text-sm font-bold text-stone-800">
                                              {e[lang === "es" ? "titleEs" : "titleEn"]}
                                            </h4>
                                            <span
                                              className="text-[10px] font-bold uppercase tracking-wide"
                                              style={{ color: c.color }}
                                            >
                                              {c[lang]}
                                            </span>
                                          </div>
                                          <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-stone-500">
                                            <span className="inline-flex items-center gap-1">
                                              <Clock size={12} /> {e.time}
                                            </span>
                                            <span className="inline-flex items-center gap-1">
                                              <MapPin size={12} />{" "}
                                              {e[lang === "es" ? "placeEs" : "placeEn"]}
                                            </span>
                                          </div>
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>
                              )}
                            </>
                          );
                        })()
                      ) : (
                        <p className="text-xs text-stone-400">{t.clickDay}</p>
                      )}
                    </div>
                  </>
                ) : (
                  <div className="space-y-2.5">
                    {visibleEvents.length === 0 && (
                      <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-8 text-center text-sm text-stone-500">
                        {t.calendarEmpty}
                      </div>
                    )}
                    {visibleEvents.map((e) => {
                      const c = CATEGORIES.find((x) => x.id === e.category)!;
                      return (
                        <article
                          key={e.id}
                          className="flex gap-3 rounded-xl border border-stone-200 bg-white p-3.5 shadow-sm"
                        >
                          <div
                            className="w-1.5 shrink-0 rounded-full"
                            style={{ backgroundColor: c.color }}
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                              <h3 className="font-bold text-sm text-stone-800">
                                {e[lang === "es" ? "titleEs" : "titleEn"]}
                              </h3>
                              <span
                                className="text-[10px] font-bold uppercase tracking-wide"
                                style={{ color: c.color }}
                              >
                                {c[lang]}
                              </span>
                            </div>
                            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-stone-500">
                              <span className="inline-flex items-center gap-1">
                                <CalendarDays size={12} /> {fmtDate(e.dayOffset, lang)}
                              </span>
                              <span className="inline-flex items-center gap-1">
                                <Clock size={12} /> {e.time}
                              </span>
                              <span className="inline-flex items-center gap-1">
                                <MapPin size={12} />{" "}
                                {e[lang === "es" ? "placeEs" : "placeEn"]}
                              </span>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Subscribe */}
            <div className="mt-7 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
              <h2 className="flex items-center gap-2 text-sm font-bold" style={{ color: "#253E80" }}>
                <Sparkles size={15} /> {t.subscribe}
              </h2>
              <div className="mt-3 grid sm:grid-cols-3 gap-2">
                {[t.apple, t.google, t.outlook].map((label) => (
                  <button
                    key={label}
                    className="rounded-xl border border-stone-300 px-3 py-2.5 text-xs font-bold text-stone-700 hover:border-[#253E80] hover:text-[#253E80]"
                  >
                    {label}
                  </button>
                ))}
              </div>
              <div className="mt-3 flex flex-col sm:flex-row gap-2">
                <code className="flex-1 truncate rounded-lg bg-stone-100 px-3 py-2 text-[11px] text-stone-500">
                  https://losamigosmulege.org/api/calendar/{saved?.feedToken ?? "demo"}.ics
                </code>
                <button
                  onClick={copyFeed}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold text-white"
                  style={{ backgroundColor: "#253E80" }}
                >
                  <Copy size={13} /> {copied ? t.copied : t.copyFeed}
                </button>
              </div>
              <p className="mt-2 text-[11px] text-stone-500">{t.feedNote}</p>
            </div>

            <button
              onClick={() => setStep("prefs")}
              className="mt-5 text-sm font-bold underline decoration-2 underline-offset-4"
              style={{ color: "#253E80", textDecorationColor: "#F6C945" }}
            >
              {t.editPrefs}
            </button>
          </section>
        )}
      </main>

      <footer className="mt-10 border-t border-stone-200 bg-white">
        <div className="max-w-5xl mx-auto px-4 py-6 text-center text-xs text-stone-500">
          Los Amigos de los Niños, Mulegé · 501(c)(3) ·{" "}
          <span className="font-semibold" style={{ color: "#7A9B33" }}>
            {t.tagline}
          </span>
        </div>
      </footer>

      <AskMulege lang={lang} />
    </div>
  );
}
