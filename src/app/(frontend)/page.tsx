import type { BusinessHour } from '@/payload-types'
import { getCachedGlobal } from '@/utilities/getGlobals'
import { getServerSideURL } from '@/utilities/getURL'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import type { Metadata } from 'next'
import { HomePageClient } from './page.client.home'

export default async function HomePage() {
  const businessHoursData: BusinessHour = await getCachedGlobal('business-hours', 1)()

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Restaurant',
    name: 'La Pizza Zevenaar',
    description:
      'Authentiek Italiaans restaurant in het centrum van Zevenaar. Verse pizza\'s uit de steenoven, pasta\'s, salades en meer. Afhalen en bezorgen.',
    url: getServerSideURL(),
    telephone: '+31316123456',
    email: 'info@lapizzazevenaar.nl',
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Markt 7',
      addressLocality: 'Zevenaar',
      postalCode: '6901 AB',
      addressRegion: 'Gelderland',
      addressCountry: 'NL',
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: 51.9308,
      longitude: 6.0725,
    },
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday'],
        opens: '16:00',
        closes: '22:00',
      },
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Friday', 'Saturday', 'Sunday'],
        opens: '15:00',
        closes: '23:00',
      },
    ],
    servesCuisine: ['Italian', 'Pizza', 'Pasta'],
    priceRange: '€€',
    image:
      'https://lh3.googleusercontent.com/geougc-cs/ABOP9ptOQmt7tsnnkEtefBIRKf8YDt6AbXfZxfEdoCM721GJdJE3E8Rm14KU2td8aTOzWUpGFkRUswDboiAQZ-mbeo6WQjxSOFlU3O83kgPxmmAyAbYHdd9IUK1il0yphQR5x4w-9upz=s5104-w5104-h2616-rw',
    hasMenu: {
      '@type': 'Menu',
      url: `${getServerSideURL()}/menu`,
      name: 'Menu La Pizza Zevenaar',
    },
    acceptsReservations: 'True',
    currenciesAccepted: 'EUR',
    paymentAccepted: 'Cash, Credit Card, Debit Card, PIN',
    areaServed: [
      {
        '@type': 'City',
        name: 'Zevenaar',
        containedInPlace: {
          '@type': 'AdministrativeArea',
          name: 'Gelderland',
        },
      },
      {
        '@type': 'City',
        name: 'Didam',
        containedInPlace: {
          '@type': 'AdministrativeArea',
          name: 'Gelderland',
        },
      },
      {
        '@type': 'City',
        name: 'Pannerden',
        containedInPlace: {
          '@type': 'AdministrativeArea',
          name: 'Gelderland',
        },
      },
    ],
    sameAs: [],
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <HomePageClient businessHours={businessHoursData} />
    </>
  )
}

export const metadata: Metadata = {
  title: 'La Pizza Zevenaar | Italiaans Restaurant & Pizzeria in Zevenaar',
  description:
    'La Pizza Zevenaar – Authentieke Italiaanse pizza\'s uit de steenoven, verse pasta\'s, burgers, kapsalons en meer. Bestel online, haal af of laat bezorgen in Zevenaar, Didam en Pannerden. Markt 7, Zevenaar.',
  keywords: [
    'pizza zevenaar',
    'pizzeria zevenaar',
    'italiaans restaurant zevenaar',
    'pizza bestellen zevenaar',
    'pizza bezorgen zevenaar',
    'pizza afhalen zevenaar',
    'la pizza zevenaar',
    'restaurant zevenaar',
    'eten bestellen zevenaar',
    'italiaans eten zevenaar',
    'steenoven pizza zevenaar',
    'pasta zevenaar',
    'beste pizza zevenaar',
    'bezorgen zevenaar',
    'afhalen zevenaar',
    'pizza didam',
    'pizza bezorgen didam',
    'pizza bestellen didam',
    'eten bestellen didam',
    'bezorgen didam',
    'pizzeria didam',
    'restaurant didam',
    'pizza pannerden',
    'pizza bezorgen pannerden',
    'pizza bestellen pannerden',
    'eten bestellen pannerden',
    'bezorgen pannerden',
    'kapsalon zevenaar',
    'burger zevenaar',
    'döner zevenaar',
    'snacks zevenaar',
  ],
  metadataBase: new URL(getServerSideURL()),
  alternates: {
    canonical: '/',
  },
  openGraph: mergeOpenGraph({
    title: 'La Pizza Zevenaar | Italiaans Restaurant & Pizzeria in Zevenaar',
    description:
      'Authentieke Italiaanse pizza\'s uit de steenoven in het hart van Zevenaar. Bezorgen in Zevenaar, Didam en Pannerden. Bestel nu online!',
    url: '/',
    type: 'website',
    locale: 'nl_NL',
  }),
  twitter: {
    card: 'summary_large_image',
    title: 'La Pizza Zevenaar | Pizzeria & Italiaans Restaurant',
    description:
      'De beste pizza van Zevenaar! Authentiek Italiaans, vers uit de steenoven. Bezorgen in Zevenaar, Didam & Pannerden.',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  other: {
    'geo.region': 'NL-GE',
    'geo.placename': 'Zevenaar',
    'geo.position': '51.9308;6.0725',
    ICBM: '51.9308, 6.0725',
  },
}
