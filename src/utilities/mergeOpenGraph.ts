import type { Metadata } from 'next'
import { getServerSideURL } from './getURL'

const defaultOpenGraph: Metadata['openGraph'] = {
  type: 'website',
  description:
    'La Pizza Zevenaar – Authentieke Italiaanse pizza\'s, pasta\'s en meer. Vers bereid met de beste ingrediënten. Bestel online of kom langs in Zevenaar.',
  images: [
    {
      url: `${getServerSideURL()}/website-template-OG.webp`,
    },
  ],
  siteName: 'La Pizza Zevenaar',
  title: 'La Pizza Zevenaar | Italiaans Restaurant in Zevenaar',
  locale: 'nl_NL',
}

export const mergeOpenGraph = (og?: Metadata['openGraph']): Metadata['openGraph'] => {
  return {
    ...defaultOpenGraph,
    ...og,
    images: og?.images ? og.images : defaultOpenGraph.images,
  }
}
