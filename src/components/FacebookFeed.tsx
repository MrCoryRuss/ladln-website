"use client";

import { useEffect, useRef, useState } from "react";
import { Lang, translations } from "@/lib/i18n";

const FB_PAGE = "https://www.facebook.com/ladlnmulege";
const SK_EMBED_ID = "25712640";
const SK_SCRIPT = "https://widgets.sociablekit.com/facebook-page-posts/widget.js";

type Props = { lang: Lang };

export default function FacebookFeed({ lang }: Props) {
  const t = translations[lang].facebook;
  const sectionRef = useRef<HTMLElement | null>(null);
  const embedRef = useRef<HTMLDivElement | null>(null);
  const [isMobile, setIsMobile] = useState<boolean | null>(null);
  const [shouldLoad, setShouldLoad] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(max-width: 767px)");
    const update = () => setIsMobile(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  // Only load the third-party feed when the section is close to the viewport.
  // This keeps the widget off the critical path and out of the initial page load.
  useEffect(() => {
    if (isMobile !== false) return;
    const node = sectionRef.current;
    if (!node || shouldLoad) return;

    if (!("IntersectionObserver" in window)) {
      setShouldLoad(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldLoad(true);
          observer.disconnect();
        }
      },
      { rootMargin: "600px 0px" }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [isMobile, shouldLoad]);

  useEffect(() => {
    if (!shouldLoad) return;

    let cancelled = false;
    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${SK_SCRIPT}"]`
    );

    const markReady = () => {
      if (cancelled) return;
      // SociableKIT renders into the embed node (sometimes via a shadow root).
      const embed = embedRef.current;
      const rendered =
        !!embed &&
        (embed.childElementCount > 0 || !!embed.shadowRoot?.childElementCount);
      if (rendered) setFailed(false);
    };

    if (existing) {
      // The script may already have run; give the widget a moment to hydrate.
      const timer = window.setTimeout(markReady, 800);
      return () => {
        cancelled = true;
        window.clearTimeout(timer);
      };
    }

    const script = document.createElement("script");
    script.src = SK_SCRIPT;
    script.defer = true;
    script.async = true;
    script.addEventListener("load", () => {
      window.setTimeout(markReady, 600);
    });
    script.addEventListener("error", () => {
      if (!cancelled) setFailed(true);
    });
    document.body.appendChild(script);

    // If the widget is blocked, slow, or fails silently, show a useful fallback
    // instead of leaving an empty white box on the page.
    const failTimer = window.setTimeout(() => {
      if (cancelled) return;
      const embed = embedRef.current;
      const rendered =
        !!embed &&
        (embed.childElementCount > 0 || !!embed.shadowRoot?.childElementCount);
      if (!rendered) setFailed(true);
    }, 7000);

    return () => {
      cancelled = true;
      window.clearTimeout(failTimer);
    };
  }, [shouldLoad]);

  return (
    <section ref={sectionRef} id="facebook" className="py-20 bg-stone-50">
      <div className="max-w-5xl mx-auto px-4 text-center">
        <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-terracotta mb-3">
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-terracotta opacity-60" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-terracotta" />
          </span>
          {lang === "en" ? "Live from Mulegé" : "En Vivo desde Mulegé"}
        </div>

        <h2 className="text-3xl md:text-4xl font-extrabold text-stone-800 mb-2">
          {t.heading}
        </h2>
        <p className="text-stone-600 max-w-xl mx-auto mb-8">{t.intro}</p>

        <div className="relative max-w-4xl mx-auto text-left">
          <div
            className={`relative rounded-2xl overflow-hidden border border-stone-200 shadow-sm bg-white p-2 ${
              expanded ? "" : "max-h-[900px] md:max-h-[1280px]"
            }`}
          >
            {isMobile === null && (
              <div
                className="animate-pulse space-y-4 p-4"
                style={{ minHeight: 400 }}
                aria-hidden="true"
              >
                <div className="h-5 w-40 rounded bg-stone-200" />
                <div className="h-40 rounded-xl bg-stone-100" />
                <div className="h-40 rounded-xl bg-stone-100" />
              </div>
            )}

            {isMobile === true && !shouldLoad && (
              <div
                className="flex flex-col items-center justify-center text-center px-6 py-12"
                style={{ minHeight: 320 }}
              >
                <div
                  className="w-14 h-14 rounded-full flex items-center justify-center text-white text-2xl font-black mb-4"
                  style={{ backgroundColor: "#1877F2" }}
                  aria-hidden="true"
                >
                  f
                </div>
                <p className="text-stone-800 font-bold text-lg mb-2">
                  {lang === "en"
                    ? "See our latest photos and updates"
                    : "Mira nuestras fotos y novedades más recientes"}
                </p>
                <p className="text-stone-500 text-sm max-w-sm mb-6">
                  {lang === "en"
                    ? "Student news, volunteer photos, and life in Mulegé — posted straight to Facebook."
                    : "Noticias de estudiantes, fotos de voluntarios y la vida en Mulegé — publicadas directamente en Facebook."}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setShouldLoad(true);
                    setExpanded(true);
                  }}
                  className="inline-flex items-center gap-2 font-semibold px-6 py-3 rounded-full text-white mb-3"
                  style={{ backgroundColor: "#1877F2" }}
                >
                  {lang === "en" ? "Show Facebook posts" : "Ver publicaciones de Facebook"}
                </button>
                <a
                  href={FB_PAGE}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm font-semibold text-stone-500 hover:underline"
                >
                  {lang === "en" ? "Or open Facebook" : "O abrir Facebook"}
                </a>
              </div>
            )}

            {shouldLoad && !failed && (
              <div
                ref={embedRef}
                className="sk-ww-facebook-page-posts"
                data-embed-id={SK_EMBED_ID}
                style={{ minHeight: 400 }}
              />
            )}

            {failed && (
              <div
                className="flex flex-col items-center justify-center text-center px-6 py-16"
                style={{ minHeight: 400 }}
              >
                <p className="text-stone-700 font-semibold mb-2">
                  {lang === "en"
                    ? "Our Facebook feed is taking a moment to load."
                    : "Nuestro feed de Facebook está tardando en cargar."}
                </p>
                <p className="text-stone-500 text-sm max-w-md mb-6">
                  {lang === "en"
                    ? "You can see the latest posts, photos, and updates directly on our Facebook page."
                    : "Puedes ver las publicaciones, fotos y novedades más recientes directamente en nuestra página de Facebook."}
                </p>
                <a
                  href={FB_PAGE}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 font-semibold px-6 py-3 rounded-full text-white"
                  style={{ backgroundColor: "#1877F2" }}
                >
                  {t.cta}
                </a>
              </div>
            )}

            {!expanded && !failed && (
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-white via-white/90 to-transparent" />
            )}
          </div>

          {!expanded && !failed && (isMobile !== true || shouldLoad) && (
            <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setExpanded(true)}
                className="inline-flex items-center gap-2 font-semibold px-5 py-2.5 rounded-full border border-stone-300 bg-white text-stone-700 hover:bg-stone-50 transition-colors"
              >
                {lang === "en" ? "Show more posts" : "Ver más publicaciones"}
              </button>
              <a
                href={FB_PAGE}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-semibold hover:underline"
                style={{ color: "#1877F2" }}
              >
                {lang === "en" ? "Open Facebook" : "Abrir Facebook"}
              </a>
            </div>
          )}
        </div>

        {(isMobile !== true || shouldLoad) && (
          <div className="mt-6">
            <a
              href={FB_PAGE}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 font-semibold px-6 py-3 rounded-full shadow-sm border border-stone-200 bg-white transition-all hover:shadow-md"
              style={{ color: "#1877F2" }}
            >
              {t.cta}
            </a>
          </div>
        )}
      </div>
    </section>
  );
}
