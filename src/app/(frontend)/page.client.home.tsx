'use client'

import { Logo } from '@/components/Logo/Logo'
import { Button } from '@/components/ui/button'
import type { BusinessHour } from '@/payload-types'
import {
  Clock,
  MapPin,
  Phone,
  Star
} from 'lucide-react'
import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'

type DayKey = 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday'

interface HomePageClientProps {
  businessHours: Pick<
    BusinessHour,
    DayKey
  >
}

const dayKeysByIndex: DayKey[] = [
  'sunday',
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
]

const parseTimeToMinutes = (value?: string | null): number | null => {
  if (!value) return null

  const asDate = new Date(value)
  if (!Number.isNaN(asDate.getTime())) {
    return asDate.getHours() * 60 + asDate.getMinutes()
  }

  const match = value.match(/(\d{1,2}):(\d{2})/)
  if (!match) return null

  const hours = Number(match[1])
  const minutes = Number(match[2])
  if (Number.isNaN(hours) || Number.isNaN(minutes)) return null

  return hours * 60 + minutes
}

const formatMinutesToHHMM = (minutes: number): string => {
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`
}

const getDayHoursKey = (
  businessHours: Pick<BusinessHour, DayKey>,
  dayKey: DayKey,
): string => {
  const day = businessHours[dayKey]
  const openMinutes = parseTimeToMinutes(day?.open)
  const closeMinutes = parseTimeToMinutes(day?.close)

  if (openMinutes === null || closeMinutes === null) return 'closed'
  return `${openMinutes}-${closeMinutes}`
}

const getDayHoursLabel = (
  businessHours: Pick<BusinessHour, DayKey>,
  dayKey: DayKey,
): string => {
  const day = businessHours[dayKey]
  const openMinutes = parseTimeToMinutes(day?.open)
  const closeMinutes = parseTimeToMinutes(day?.close)

  if (openMinutes === null || closeMinutes === null) return 'Gesloten'
  return `${formatMinutesToHHMM(openMinutes)} – ${formatMinutesToHHMM(closeMinutes)}`
}

const buildBusinessHoursRows = (
  businessHours: Pick<BusinessHour, DayKey>,
): Array<{ label: string; value: string }> => {
  const weekdayDefs: Array<{ key: DayKey; label: string }> = [
    { key: 'monday', label: 'Maandag' },
    { key: 'tuesday', label: 'Dinsdag' },
    { key: 'wednesday', label: 'Woensdag' },
    { key: 'thursday', label: 'Donderdag' },
    { key: 'friday', label: 'Vrijdag' },
  ]

  const rows: Array<{ label: string; value: string }> = []
  let startIndex = 0

  while (startIndex < weekdayDefs.length) {
    const startDef = weekdayDefs[startIndex]
    const startKey = getDayHoursKey(businessHours, startDef.key)
    let endIndex = startIndex

    while (endIndex + 1 < weekdayDefs.length) {
      const nextDef = weekdayDefs[endIndex + 1]
      const nextKey = getDayHoursKey(businessHours, nextDef.key)
      if (nextKey !== startKey) break
      endIndex += 1
    }

    const mergedLabel =
      startIndex === endIndex
        ? startDef.label
        : `${startDef.label} – ${weekdayDefs[endIndex].label}`

    rows.push({
      label: mergedLabel,
      value: getDayHoursLabel(businessHours, startDef.key),
    })

    startIndex = endIndex + 1
  }

  const saturdayKey = getDayHoursKey(businessHours, 'saturday')
  const sundayKey = getDayHoursKey(businessHours, 'sunday')

  // Merge weekend only when both days have the exact same schedule.
  if (saturdayKey === sundayKey) {
    rows.push({
      label: 'Zaterdag – Zondag',
      value: getDayHoursLabel(businessHours, 'saturday'),
    })
  } else {
    rows.push(
      { label: 'Zaterdag', value: getDayHoursLabel(businessHours, 'saturday') },
      { label: 'Zondag', value: getDayHoursLabel(businessHours, 'sunday') },
    )
  }

  return rows
}

const getIsCurrentlyOpen = (businessHours: Pick<BusinessHour, DayKey>, now: Date): boolean => {
  const todayKey = dayKeysByIndex[now.getDay()]
  const today = businessHours[todayKey]
  if (!today) return false

  const openMinutes = parseTimeToMinutes(today.open)
  const closeMinutes = parseTimeToMinutes(today.close)
  if (openMinutes === null || closeMinutes === null) return false

  const nowMinutes = now.getHours() * 60 + now.getMinutes()

  // Handle overnight ranges like 18:00 -> 01:00.
  if (closeMinutes < openMinutes) {
    return nowMinutes >= openMinutes || nowMinutes < closeMinutes
  }

  return nowMinutes >= openMinutes && nowMinutes < closeMinutes
}

export const HomePageClient = ({ businessHours }: HomePageClientProps) => {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const interval = window.setInterval(() => setNow(new Date()), 60_000)
    return () => window.clearInterval(interval)
  }, [])

  const isCurrentlyOpen = useMemo(
    () => getIsCurrentlyOpen(businessHours, now),
    [businessHours, now],
  )
  const businessHoursRows = useMemo(
    () => buildBusinessHoursRows(businessHours),
    [businessHours],
  )

  return (
    <main>
      {/* ── Hero ── */}
      <section className="relative min-h-[600px] max-h-[1000px] flex flex-col items-center justify-center overflow-hidden">
        <img
          src="https://lh3.googleusercontent.com/geougc-cs/ABOP9ptOQmt7tsnnkEtefBIRKf8YDt6AbXfZxfEdoCM721GJdJE3E8Rm14KU2td8aTOzWUpGFkRUswDboiAQZ-mbeo6WQjxSOFlU3O83kgPxmmAyAbYHdd9IUK1il0yphQR5x4w-9upz=s5104-w5104-h2616-rw"
          alt="Authentieke Italiaanse pizza uit de steenoven bij La Pizza Zevenaar"
          className="absolute inset-0 w-full h-full object-cover"
          loading="eager"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/70" />

        <div className="relative z-10 text-center px-5 max-w-xl mx-auto">
          <p className="inline-flex items-center px-3 py-1.5 mb-4 text-[11px] sm:text-[12px] font-medium tracking-wide uppercase text-white/90 border border-white/30 bg-black/25 backdrop-blur-sm rounded-full">
            Ambachtelijk • Lokaal • Snel bezorgd
          </p>
          <Logo
            className="w-[96px] max-w-[96px] sm:w-[120px] sm:max-w-[120px] md:w-[140px] md:max-w-[140px] mx-auto mb-6 md:mb-8 drop-shadow-2xl"
            loading="eager"
            priority="high"
          />

          <h1 className="text-[32px] sm:text-[42px] md:text-[56px] font-bold tracking-tight leading-[1.05] text-white mb-3 md:mb-4">
            La Pizza Zevenaar
          </h1>

          <p className="text-[15px] sm:text-[17px] md:text-[20px] text-white/90 leading-relaxed max-w-sm sm:max-w-md mx-auto mb-8 md:mb-10 italic">
            Verse pizza&apos;s uit de steenoven —
            <br className="hidden sm:block" />
            {' '}bezorgen in Zevenaar, Didam &amp; Pannerden.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 w-[220px] sm:w-auto mx-auto">
            <Button
              asChild
              size="lg"
              className="w-full sm:w-auto font-semibold rounded-sm h-12 sm:h-13 px-8 text-[15px] sm:text-[16px] bg-primary text-primary-foreground hover:bg-primary/90 shadow-xl"
            >
              <Link href="/menu">Eten bestellen</Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="w-full sm:w-auto font-medium rounded-sm h-12 sm:h-13 px-8 text-[15px] sm:text-[16px] border-white/40 text-foreground hover:bg-white/10 backdrop-blur-sm"
            >
              <a href="tel:0316123456">
                <Phone className="mr-2 h-4 w-4" />
                Bel ons
              </a>
            </Button>
          </div>

          {/* Subtle Google rating */}
          <div className="mt-10 md:mt-12 flex items-center justify-center gap-2 text-white/60 text-[13px] sm:text-[14px]">
            <div className="flex gap-0.5">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="h-3 w-3 fill-white/60 text-white/60" />
              ))}
            </div>
            <span>4.5 op Google</span>
          </div>
        </div>

        {/* Minimal torn-paper divider into the next section */}
        <div className="pointer-events-none absolute inset-x-0 -bottom-px z-10 leading-none">
          <svg
            viewBox="0 0 430 64"
            preserveAspectRatio="none"
            className="w-full h-5 fill-secondary sm:hidden"
            aria-hidden
          >
            <path d="M0,46 L36,41 L72,47 L108,40 L144,46 L180,39 L216,45 L252,38 L288,44 L324,37 L360,43 L396,36 L430,40 L430,64 L0,64 Z" />
          </svg>
          <svg
            viewBox="0 0 1440 90"
            preserveAspectRatio="none"
            className="hidden sm:block w-full h-9 md:h-10 fill-secondary"
            aria-hidden
          >
            <path d="M0,68 L48,63 L96,72 L144,61 L192,70 L240,60 L288,69 L336,58 L384,67 L432,57 L480,66 L528,56 L576,65 L624,55 L672,64 L720,54 L768,63 L816,53 L864,62 L912,52 L960,61 L1008,51 L1056,60 L1104,50 L1152,59 L1200,49 L1248,58 L1296,48 L1344,57 L1392,47 L1440,55 L1440,90 L0,90 Z" />
          </svg>
        </div>
      </section>

      {/* ── Categories ── */}
      <section className="relative overflow-hidden py-14 sm:py-16 md:py-20 bg-section-alt">
        <div className="pointer-events-none absolute -top-20 -left-16 h-52 w-52 rounded-full bg-primary/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 -right-16 h-60 w-60 rounded-full bg-primary/10 blur-3xl" />

        <div className="container relative">
          <div className="text-center mb-8 md:mb-10">
            <h2 className="text-[22px] sm:text-[28px] md:text-[36px] font-bold tracking-tight text-foreground leading-[1.1]">
              Wat heeft u trek in vandaag?
            </h2>
            <p className="text-[14px] sm:text-[15px] md:text-[17px] text-muted-foreground mt-3 leading-relaxed max-w-xl mx-auto">
              Klik op uw favoriet en ontdek het menu. Smaakvol, snel en met liefde bereid.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-6 gap-3 sm:gap-4 max-w-5xl mx-auto">
            {[
              {
                img: '/media/gerechten/pasta.png',
                name: "Pasta's",
                desc: 'Romig & vers',
                span: 'md:col-span-2',
              },
              {
                img: '/media/gerechten/crispy-chicken-burger.png',
                name: 'Chicken burgers',
                desc: 'Knapperig & mals',
                span: 'md:col-span-2',
              },
              {
                img: '/media/gerechten/runder-burger.png',
                name: 'Runderburgers',
                desc: 'Sappig gegrild',
                span: 'md:col-span-2',
              },
              {
                img: '/media/gerechten/huisgemaakte-brood.png',
                name: 'Broodjes',
                desc: 'Vers afgebakken',
                span: 'md:col-span-3',
              },
              {
                img: '/media/gerechten/waterfiets.png',
                name: 'Meer lekkers',
                desc: 'Alles bekijken',
                span: 'md:col-span-3',
              },
            ].map((category, index) => (
              <Link
                key={category.name}
                href="/menu"
                className={`group relative overflow-hidden rounded-xl border border-border/80 bg-card shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg active:scale-[0.99] ${category.span} ${
                  index % 2 === 0 ? '-rotate-[0.8deg] md:-rotate-[1deg]' : 'rotate-[0.8deg] md:rotate-[1deg]'
                } md:hover:rotate-0`}
              >
                <div className="aspect-square md:aspect-[4/3] overflow-hidden">
                  <img
                    src={category.img}
                    alt={category.name}
                    className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/25 to-transparent" />
                </div>
                <div className="absolute inset-x-0 bottom-0 p-3 sm:p-4">
                  <p className="text-[17px] sm:text-[19px] md:text-[20px] font-semibold text-white leading-tight">
                    {category.name}
                  </p>
                  <p className="text-[13px] sm:text-[14px] md:text-[15px] text-white/90 mt-0.5 leading-snug">
                    {category.desc}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── Hours + Location ── */}
      <section className="relative overflow-hidden py-16 sm:py-20 md:py-24 bg-background">
        <div className="pointer-events-none absolute -top-16 right-0 h-44 w-44 rounded-full bg-primary/10 blur-3xl" />
        <div className="container relative">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-10 md:mb-14">
              <h2 className="text-[22px] sm:text-[28px] md:text-[36px] font-bold tracking-tight text-foreground leading-[1.1]">
                Kom langs of bestel direct
              </h2>
              <p className="text-[14px] sm:text-[15px] md:text-[17px] text-muted-foreground mt-3 leading-relaxed max-w-lg mx-auto">
                Een warme plek in het centrum van Zevenaar, met snelle service voor afhalen en bezorgen.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-6">
              {/* Hours */}
              <div className="relative rounded-2xl border border-border bg-card p-6 sm:p-7 md:p-8 space-y-5 shadow-sm md:-rotate-[1deg] md:hover:rotate-0 transition-transform duration-300">
                <div
                  className={`absolute top-4 right-4 text-[11px] sm:text-[12px] font-medium px-2.5 py-1 rounded-full ${
                    isCurrentlyOpen
                      ? 'bg-green-100 text-green-700 dark:bg-green-900/25 dark:text-green-300'
                      : 'bg-red-100 text-red-700 dark:bg-red-900/25 dark:text-red-300'
                  }`}
                >
                  {isCurrentlyOpen ? 'Nu geopend' : 'Momenteel gesloten'}
                </div>
                <div className="flex items-center gap-2.5">
                  <Clock className="h-5 w-5 text-primary" />
                  <h3 className="text-[16px] md:text-[18px] font-semibold text-foreground">
                    Openingstijden
                  </h3>
                </div>
                <div className="text-[14px] sm:text-[15px] md:text-[16px]">
                  {businessHoursRows.map((row, index) => (
                    <div
                      key={row.label}
                      className={`flex justify-between items-center py-3 ${
                        index !== businessHoursRows.length - 1 ? 'border-b border-border/60' : ''
                      }`}
                    >
                      <span className="text-foreground">{row.label}</span>
                      <span className="text-muted-foreground tabular-nums">{row.value}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Location */}
              <div className="rounded-2xl border border-border bg-card p-6 sm:p-7 md:p-8 flex flex-col justify-between gap-6 shadow-sm md:rotate-[1deg] md:hover:rotate-0 transition-transform duration-300">
                <div className="space-y-5">
                  <div className="flex items-center gap-2.5">
                    <MapPin className="h-5 w-5 text-primary" />
                    <h3 className="text-[16px] md:text-[18px] font-semibold text-foreground">
                      Locatie
                    </h3>
                  </div>
                  <address className="not-italic space-y-4 text-[14px] sm:text-[15px] md:text-[16px]">
                    <div>
                      <p className="text-foreground font-medium">La Pizza Zevenaar</p>
                      <p className="text-muted-foreground mt-0.5">Markt 7, 6901 AB Zevenaar</p>
                    </div>
                    <a
                      href="tel:0316123456"
                      className="inline-flex items-center gap-2 text-foreground hover:text-primary transition-colors"
                    >
                      <Phone className="h-3.5 w-3.5 text-primary" />
                      0316 – 123 456
                    </a>
                    <p className="text-muted-foreground text-[13px] sm:text-[14px] leading-relaxed">
                      In het centrum, op loopafstand van het station.
                    </p>
                  </address>
                </div>
                <a
                  href="https://maps.google.com/?q=La+Pizza+Zevenaar+Markt+7+Zevenaar"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 w-full h-11 rounded-sm border border-border text-[14px] sm:text-[15px] font-medium text-foreground hover:bg-muted transition-colors"
                >
                  <MapPin className="h-4 w-4" />
                  Bekijk op Google Maps
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── About / SEO ── */}
      <section className="py-16 sm:py-20 md:py-24 bg-section-alt">
        <div className="container">
          <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-5 gap-5 md:gap-6 items-stretch">
            <div className="md:col-span-3 rounded-2xl border border-border bg-card p-6 sm:p-7 md:p-8 shadow-sm space-y-5">
              <h2 className="text-[20px] sm:text-[24px] md:text-[30px] font-bold tracking-tight text-foreground leading-[1.1]">
                Ambachtelijke smaak, midden in Zevenaar
              </h2>
              <div className="space-y-4 text-[14px] sm:text-[15px] md:text-[17px] text-muted-foreground leading-[1.75]">
                <p>
                  <strong className="text-foreground">La Pizza Zevenaar</strong> is uw Italiaanse
                  restaurant aan de Markt. Onze pizza&apos;s gaan rechtstreeks de steenoven in:
                  krokante bodem, rijke smaak en altijd vers.
                </p>
                <p>
                  Zin in pasta, burgers, kapsalon of snacks? Op de{' '}
                  <Link
                    href="/menu"
                    className="text-foreground underline underline-offset-2 hover:text-primary transition-colors"
                  >
                    menukaart
                  </Link>{' '}
                  vindt u voor iedereen iets lekkers.
                </p>
              </div>
            </div>

            <div className="md:col-span-2 rounded-2xl border border-border bg-gradient-to-br from-primary/90 to-primary p-6 sm:p-7 md:p-8 text-primary-foreground flex flex-col justify-between gap-6 shadow-md">
              <p className="text-[18px] sm:text-[22px] font-semibold leading-[1.35]">
                &quot;Uw favoriete pizza-avond begint hier.&quot;
              </p>
              <div className="space-y-3">
                <p className="text-[13px] sm:text-[14px] text-primary-foreground/90 leading-relaxed">
                  Bestel online of bel ons direct voor afhalen en bezorgen in Zevenaar, Didam en Pannerden.
                </p>
                <Button
                  asChild
                  size="lg"
                  className="w-full sm:w-auto font-semibold rounded-sm h-11 px-6 text-[15px] bg-background text-foreground hover:bg-background/90"
                >
                  <a href="tel:0316123456">Bel direct: 0316 – 123 456</a>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Delivery areas / SEO ── */}
      <section className="py-16 sm:py-20 md:py-24 bg-background">
        <div className="container">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-10 md:mb-14">
              <h2 className="text-[22px] sm:text-[28px] md:text-[36px] font-bold tracking-tight text-foreground leading-[1.1]">
                Wij bezorgen eten bij u in de buurt
              </h2>
              <p className="text-[14px] sm:text-[15px] md:text-[17px] text-foreground/70 mt-3 leading-relaxed max-w-lg mx-auto">
                Van pizza en pasta tot burgers, kapsalon en snacks: vanuit de Markt in Zevenaar
                rijden wij dagelijks uw kant op.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-5">
              {[
                {
                  city: 'Zevenaar',
                  title: 'Eten bezorgd in Zevenaar',
                  eta: 'Gemiddeld 25–35 min',
                  text: 'Pizza, pasta, burgers, kapsalon en snacks: van centrum tot woonwijken bezorgen we snel en warm bij u thuis.',
                },
                {
                  city: 'Didam',
                  title: 'Eten bezorgd in Didam',
                  eta: 'Gemiddeld 30–40 min',
                  text: 'Ook in Didam bezorgen we dagelijks pizza, pasta, burgers en andere favorieten vers aan de deur.',
                },
                {
                  city: 'Pannerden',
                  title: 'Eten bezorgd in Pannerden',
                  eta: 'Gemiddeld 30–45 min',
                  text: 'Bestel eenvoudig online en geniet in Pannerden van pizza, pasta, burgers, snacks en meer van La Pizza.',
                },
              ].map((area, index) => (
                <div
                  key={area.city}
                  className={`rounded-2xl border border-border bg-card p-6 sm:p-7 shadow-sm transition-transform duration-300 hover:-translate-y-0.5 ${
                    index === 1 ? 'md:-translate-y-2' : ''
                  }`}
                >
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <span className="inline-flex items-center gap-1.5 text-[12px] sm:text-[13px] font-medium bg-green-100 text-green-700 dark:bg-green-900/25 dark:text-green-300 px-2.5 py-1 rounded-full">
                      <MapPin className="h-3.5 w-3.5" />
                      {area.city}
                    </span>
                    <span className="text-[12px] sm:text-[13px] text-muted-foreground">
                      {area.eta}
                    </span>
                  </div>
                  <h3 className="text-[16px] md:text-[18px] font-semibold text-foreground leading-tight">
                    {area.title}
                  </h3>
                  <p className="text-[13px] sm:text-[14px] md:text-[15px] text-muted-foreground leading-relaxed mt-2.5">
                    {area.text}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
