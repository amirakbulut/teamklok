import { RestaurantMenu } from '@/components/Menu/RestaurantMenu'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Menu | La Pizza Zevenaar – Pizza Bestellen in Zevenaar',
  description:
    "Bekijk het volledige menu van La Pizza Zevenaar. Authentieke Italiaanse pizza's uit de steenoven, verse pasta's, salades en meer. Bestel online, afhalen of bezorgen in Zevenaar.",
  keywords: [
    'menu la pizza zevenaar',
    'pizza menu zevenaar',
    'pizza bestellen zevenaar',
    'menukaart pizzeria zevenaar',
    'italiaans menu zevenaar',
    'pizza prijzen zevenaar',
  ],
  alternates: {
    canonical: '/menu',
  },
}

export default async function MenuPage() {
  return (
    <div className="min-h-screen bg-section-alt">
      {/* ── Page Header ── */}
      <div className="border-b border-border bg-section-alt">
        <div className="container py-8 sm:py-10 md:py-12">
          <div className="max-w-2xl mx-auto text-center space-y-3">
            <p className="text-[12px] sm:text-[13px] font-medium tracking-widest uppercase text-primary">
              La Pizza Zevenaar
            </p>
            <h1 className="text-[26px] sm:text-[32px] md:text-[40px] font-bold tracking-tight text-foreground leading-[1.1]">
              Menukaart
            </h1>
            <p className="text-[14px] sm:text-[15px] md:text-[16px] text-muted-foreground leading-relaxed max-w-md mx-auto">
              Authentieke Italiaanse gerechten, vers bereid met de beste ingrediënten.
              Kies uw favorieten en bestel direct.
            </p>
            <p className="text-[12px] sm:text-[13px] text-muted-foreground/90">
              Afhalen en bezorgen in Zevenaar, Didam en Pannerden.
            </p>
          </div>
        </div>
      </div>

      {/* ── Menu Content ── */}
      <div className="container py-6 sm:py-8 md:py-10 pb-28">
        <RestaurantMenu />
      </div>
    </div>
  )
}
