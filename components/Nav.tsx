"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { langOf, otherLang, svPath, tr } from "@/lib/i18n";

type NavLink = { href: string; label: string };
type NavItem = NavLink | { label: string; children: NavLink[] };

// Tio sidor samlade under sex flikar; adresserna är desamma som förut.
const linksSv: NavItem[] = [
  { href: "/", label: "Vinkompassen" },
  { label: "Viner", children: [
    { href: "/topp-100", label: "Topp 100" },
    { href: "/viner", label: "Alla viner" },
    { href: "/tillfalliga-slapp", label: "Tillfälliga släpp" },
  ] },
  { href: "/naturvinsbarer", label: "Naturvinsbarer" },
  { href: "/glas-och-vinsaker", label: "Glas och vinsaker" },
  { label: "Blogg", children: [
    { href: "/blogg", label: "Alla inlägg" },
    { href: "/vad-ar-naturvin", label: "Vad är naturvin?" },
  ] },
  { label: "Om oss", children: [
    { href: "/om-oss", label: "Om oss" },
    { href: "/om-listan", label: "Om listan" },
  ] },
];

const linksEn: NavItem[] = [
  { href: "/en", label: "Wine Compass" },
  { href: "/en/vad-ar-naturvin", label: "What is natural wine?" },
  { href: "/en/om-listan", label: "About the list" },
  { href: "/en/om-oss", label: "About us" },
];

/** SV / EN. Valt språk har den röda understrykningen, som aktiv länk i menyn. */
function LangSwitch({ pathname }: { pathname: string }) {
  const lang = langOf(pathname);
  const other = otherLang(pathname);
  const cls = (on: boolean) =>
    `py-1 border-b-[3px] ${on ? "border-[var(--accent)]" : "border-transparent hover:border-[var(--ink)]"}`;
  return (
    <div role="group" aria-label={tr(lang, "Språk", "Language")} className="flex items-center gap-1.5 text-[15px] font-bold text-[var(--ink)]">
      <Link href={lang === "sv" ? svPath(pathname) : other} hrefLang="sv" lang="sv" aria-current={lang === "sv" ? "true" : undefined} className={cls(lang === "sv")}>SV</Link>
      <span aria-hidden="true">/</span>
      <Link href={lang === "en" ? pathname : other} hrefLang="en" lang="en" aria-current={lang === "en" ? "true" : undefined} className={cls(lang === "en")}>EN</Link>
    </div>
  );
}

const isActive = (pathname: string, href: string) =>
  href === "/" || href === "/en" ? pathname === href : pathname === href || pathname.startsWith(href + "/");
const itemActive = (pathname: string, item: NavItem) =>
  "children" in item ? item.children.some((c) => isActive(pathname, c.href)) : isActive(pathname, item.href);

const tabCls = (on: boolean) =>
  `py-1 border-b-[3px] transition-colors text-[var(--ink)] ${on ? "border-[var(--accent)]" : "border-transparent hover:border-[var(--ink)]"}`;

/** Flik med undersidor: öppnas när musen är över eller vid klick, stängs med Esc eller klick utanför. */
function Dropdown({ item, pathname }: { item: { label: string; children: NavLink[] }; pathname: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  // Öppnade musen menyn nyss stänger inte första klicket den igen.
  const byHover = useRef(false);
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onDown); document.removeEventListener("keydown", onKey); };
  }, [open]);
  return (
    <div ref={ref} className="relative" onPointerEnter={(e) => { if (e.pointerType === "mouse" && !open) { byHover.current = true; setOpen(true); } }}
      onPointerLeave={(e) => { if (e.pointerType === "mouse") { byHover.current = false; setOpen(false); } }}>
      <button type="button" aria-expanded={open} onClick={() => { if (byHover.current) byHover.current = false; else setOpen(!open); }} className={`${tabCls(itemActive(pathname, item))} flex items-center gap-1.5 font-bold`}>
        {item.label}
        <span aria-hidden="true" className={`text-[10px] transition-transform ${open ? "rotate-180" : ""}`}>▼</span>
      </button>
      {open && (
        // pt-3 håller musen inne i området på väg ner till menyn.
        <div className="absolute left-1/2 -translate-x-1/2 top-full pt-3 z-50">
          <ul className="min-w-[210px] bg-[var(--paper)] border-[3px] border-[var(--ink)] shadow-[5px_5px_0_var(--ink)] py-2">
            {item.children.map((c) => (
              <li key={c.href}>
                <Link
                  href={c.href}
                  aria-current={isActive(pathname, c.href) ? "page" : undefined}
                  className={`block px-4 py-2.5 text-[15px] font-bold hover:bg-[var(--ink)] hover:text-[var(--paper)] ${isActive(pathname, c.href) ? "text-[var(--accent)]" : "text-[var(--ink)]"}`}
                >
                  {c.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function MobileLink({ l, pathname, close, indent }: { l: NavLink; pathname: string; close: () => void; indent?: boolean }) {
  return (
    <Link
      href={l.href}
      onClick={close}
      className={`block px-5 font-[family-name:var(--font-display)] font-black uppercase ${indent ? "py-2 text-xl" : "py-4 text-2xl border-b-2 border-[var(--rule)]"} ${
        isActive(pathname, l.href) ? "text-[var(--accent)]" : "text-[var(--ink)]"
      }`}
    >
      {l.label}
    </Link>
  );
}

export default function Nav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  if (pathname.startsWith("/admin")) return null;
  const lang = langOf(pathname);
  const links = lang === "en" ? linksEn : linksSv;

  return (
    <header className="sticky top-0 z-50 bg-[var(--bg)] border-b-[3px] border-[var(--ink)]">
      <div className="max-w-6xl xl:max-w-7xl mx-auto px-5 md:px-8 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href={lang === "en" ? "/en" : "/"} className="flex items-center gap-2.5 shrink-0 text-[var(--ink)] hover:text-[var(--accent)] transition-colors">
          <Image src="/logo.png" alt="" width={22} height={33} className="shrink-0" unoptimized />
          <span className="font-[family-name:var(--font-display)] font-black uppercase text-[22px] sm:text-[26px] leading-none">Naturvinstipset</span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden lg:flex ml-auto pl-10 gap-6 text-[15px] font-bold whitespace-nowrap">
          {links.map((l) =>
            "children" in l ? (
              <Dropdown key={l.label} item={l} pathname={pathname} />
            ) : (
              <Link key={l.href} href={l.href} aria-current={isActive(pathname, l.href) ? "page" : undefined} className={tabCls(isActive(pathname, l.href))}>
                {l.label}
              </Link>
            ),
          )}
        </nav>

        <div className="flex items-center gap-4 lg:gap-0 lg:ml-8">
        <LangSwitch pathname={pathname} />
        {/* Mobile burger */}
        <button
          className="lg:hidden flex flex-col gap-[5px] p-2 -mr-2"
          onClick={() => setOpen(!open)}
          aria-label={tr(lang, "Meny", "Menu")}
          aria-expanded={open}
        >
          <span className={`block h-[3px] w-7 bg-[var(--ink)] transition-all origin-center ${open ? "rotate-45 translate-y-[8px]" : ""}`} />
          <span className={`block h-[3px] w-7 bg-[var(--ink)] transition-all ${open ? "opacity-0" : ""}`} />
          <span className={`block h-[3px] w-7 bg-[var(--ink)] transition-all origin-center ${open ? "-rotate-45 -translate-y-[8px]" : ""}`} />
        </button>
        </div>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="lg:hidden border-t-[3px] border-[var(--ink)] bg-[var(--bg)] max-h-[calc(100dvh-4rem)] overflow-y-auto">
          {links.map((l) =>
            "children" in l ? (
              <div key={l.label} className="border-b-2 border-[var(--rule)] pb-2">
                <p className="px-5 pt-4 pb-1 text-xs font-bold uppercase tracking-widest text-[var(--muted)]">{l.label}</p>
                {l.children.map((c) => <MobileLink key={c.href} l={c} pathname={pathname} close={() => setOpen(false)} indent />)}
              </div>
            ) : (
              <MobileLink key={l.href} l={l} pathname={pathname} close={() => setOpen(false)} />
            ),
          )}
        </div>
      )}
    </header>
  );
}
