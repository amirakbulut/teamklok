import { getCachedGlobal } from '@/utilities/getGlobals'
import Link from 'next/link'

import type { Footer } from '@/payload-types'

import { CMSLink } from '@/components/Link'
import { ThemeSelector } from '@/providers/Theme/ThemeSelector'

export async function Footer() {
  const footerData: Footer = await getCachedGlobal('footer', 1)()

  const navItems = footerData?.navItems || []

  return (
    <footer className="mt-auto border-t border-border">
      <div className="container py-6 sm:py-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4 text-[13px] md:text-[14px] text-muted-foreground">
            <span>&copy; {new Date().getFullYear()} La Pizza Zevenaar</span>
            <span className="hidden sm:inline text-border">·</span>
            <address className="hidden sm:inline not-italic">
              Markt 7, 6901 AB Zevenaar
            </address>
            <span className="hidden sm:inline text-border">·</span>
            <a
              href="tel:0316123456"
              className="hidden sm:inline hover:text-foreground transition-colors"
            >
              0316 – 123 456
            </a>
          </div>

          <div className="flex items-center gap-4">
            <nav className="flex items-center gap-4 text-[13px] md:text-[14px]">
              <Link
                href="/"
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                Home
              </Link>
              <Link
                href="/menu"
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                Menu
        </Link>
              {navItems.map(({ link }, i) => (
                <CMSLink
                  className="text-muted-foreground hover:text-foreground transition-colors"
                  key={i}
                  {...link}
                />
              ))}
            </nav>
          <ThemeSelector />
          </div>
        </div>
      </div>
    </footer>
  )
}
