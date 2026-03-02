
import { Button } from '@/components/ui/button'
import {
    Flame,
    Leaf,
    Truck
} from 'lucide-react'
import Link from 'next/link'


export const FrontPageSections = () => {
  return (
    <>
      {/* ── Welcome / Intro ── */}
      <section className="py-16 sm:py-20 md:py-24 bg-section-alt">
        <div className="container">
          <div className="max-w-2xl mx-auto text-center">
            <p className="text-primary text-[13px] sm:text-[14px] font-medium tracking-wide uppercase mb-4">
              Welkom bij La Pizza
            </p>
            <h2 className="text-[22px] sm:text-[28px] md:text-[36px] font-bold tracking-tight text-foreground leading-[1.1] mb-5 md:mb-6">
              Pizza maken is onze passie
            </h2>
            <p className="text-[15px] sm:text-[16px] md:text-[18px] text-foreground/70 leading-[1.7] max-w-xl mx-auto">
              Bij La Pizza Zevenaar draait alles om smaak. Wij kneden ons deeg met de hand,
              gebruiken alleen de beste Italiaanse ingrediënten en bakken elke pizza in onze
              steenoven tot die perfect knapperig is. Geen haast, geen compromissen — alleen
              eerlijk goed eten.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-8 sm:gap-12 mt-10 md:mt-12 text-[14px] sm:text-[15px] text-foreground/60">
              <div className="text-center flex flex-col items-center">
                <div className="w-12 h-12 rounded-full border border-border flex items-center justify-center mb-2">
                  <Flame className="h-5 w-5 text-primary" />
                </div>
                <span>Steenoven<br />gebakken</span>
              </div>
              <div className="text-center flex flex-col items-center">
                <div className="w-12 h-12 rounded-full border border-border flex items-center justify-center mb-2">
                  <Leaf className="h-5 w-5 text-primary" />
                </div>
                <span>Dagelijks<br />verse ingrediënten</span>
              </div>
              <div className="text-center flex flex-col items-center">
                <div className="w-12 h-12 rounded-full border border-border flex items-center justify-center mb-2">
                  <Truck className="h-5 w-5 text-primary" />
                </div>
                <span>Bezorgen<br />&amp; afhalen</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── What we serve ── */}
      <section className="py-16 sm:py-20 md:py-24 bg-background">
        <div className="container">
          <div className="text-center mb-10 md:mb-14">
            <h2 className="text-[22px] sm:text-[28px] md:text-[36px] font-bold tracking-tight text-foreground leading-[1.1]">
              Wat serveren wij?
            </h2>
            <p className="text-[14px] sm:text-[15px] md:text-[17px] text-foreground/60 mt-3 leading-relaxed max-w-md mx-auto">
              Van klassieke pizza&apos;s tot kapsalons — voor ieder wat wils.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4 max-w-4xl mx-auto">
            {[
              { img: '/media/gerechten/pasta.png', name: "Pasta's", desc: 'Vers bereid' },
              { img: '/media/gerechten/crispy-chicken-burger.png', name: 'Chicken burgers', desc: 'Knapperig & mals' },
              { img: '/media/gerechten/runder-burger.png', name: 'Runderburgers', desc: 'Sappig & smaakvol' },
              { img: '/media/gerechten/huisgemaakte-brood.png', name: 'Broodjes', desc: 'Vers afgebakken' },
              { img: '/media/gerechten/waterfiets.png', name: 'Meer lekkers', desc: 'Bekijk alles op menu' },
            ].map((cat) => (
              <Link
                key={cat.name}
                href="/menu"
                className="group relative flex flex-col overflow-hidden border border-border bg-card hover:border-foreground/15 hover:shadow-md transition-all duration-200"
              >
                <div className="relative aspect-square overflow-hidden">
                  <img
                    src={cat.img}
                    alt={cat.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    loading="lazy"
                  />
                </div>
                <div className="p-3 sm:p-4 text-center">
                  <span className="text-[14px] sm:text-[15px] md:text-[16px] font-semibold text-foreground leading-tight block">
                    {cat.name}
                  </span>
                  <span className="text-[12px] sm:text-[13px] text-muted-foreground mt-0.5 leading-snug block">
                    {cat.desc}
                  </span>
                </div>
              </Link>
            ))}
          </div>

          <div className="text-center mt-10 md:mt-12">
            <Button
              asChild
              size="lg"
              className="font-semibold rounded-none h-12 sm:h-13 px-8 text-[15px] sm:text-[16px] bg-primary text-primary-foreground hover:bg-primary/90"
            >
              <Link href="/menu">Bekijk het volledige menu</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* ── CTA Banner ── */}
      <section className="relative py-20 sm:py-24 md:py-28 overflow-hidden">
        <img
          src="https://lh3.googleusercontent.com/geougc-cs/ABOP9ptOQmt7tsnnkEtefBIRKf8YDt6AbXfZxfEdoCM721GJdJE3E8Rm14KU2td8aTOzWUpGFkRUswDboiAQZ-mbeo6WQjxSOFlU3O83kgPxmmAyAbYHdd9IUK1il0yphQR5x4w-9upz=s5104-w5104-h2616-rw"
          alt="Pizza bestellen bij La Pizza Zevenaar"
          className="absolute inset-0 w-full h-full object-cover"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-black/80" />

        <div className="relative z-10 container text-center">
          <div className="max-w-md mx-auto space-y-5 md:space-y-6">
            <h2 className="text-[26px] sm:text-[34px] md:text-[44px] font-bold tracking-tight text-white leading-[1.08]">
              Honger?
            </h2>
            <p className="text-[15px] sm:text-[17px] md:text-[19px] text-white/90 leading-relaxed italic">
              Bekijk ons menu en bestel uw favoriete pizza — wij bezorgen in Zevenaar, Didam en Pannerden.
            </p>
            <Button
              asChild
              size="lg"
              className="font-semibold rounded-none h-13 px-10 text-[16px] sm:text-[17px] bg-primary text-primary-foreground hover:bg-primary/90 shadow-xl"
            >
              <Link href="/menu">Bekijk het menu</Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  )
}