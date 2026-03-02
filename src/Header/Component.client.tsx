'use client'
import { useHeaderTheme } from '@/providers/HeaderTheme'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import React, { useEffect, useState } from 'react'

import type { Header } from '@/payload-types'

import { Logo } from '@/components/Logo/Logo'
import { cn } from '@/utilities'
import { Menu, X } from 'lucide-react'

interface HeaderClientProps {
  data: Header
}

const navLinks = [
  { href: '/', label: 'Home' },
  { href: '/menu', label: 'Menu' },
]

export const HeaderClient: React.FC<HeaderClientProps> = ({ data }) => {
  const [theme, setTheme] = useState<string | null>(null)
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const { headerTheme, setHeaderTheme } = useHeaderTheme()
  const pathname = usePathname()

  useEffect(() => {
    setHeaderTheme(null)
  }, [pathname])

  useEffect(() => {
    if (headerTheme && headerTheme !== theme) setTheme(headerTheme)
  }, [headerTheme])

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 10)
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    setIsMobileMenuOpen(false)
  }, [pathname])

  // Hide header on the home page
  if (pathname === '/') return null

  return (
    <header
      className={cn(
        'sticky top-0 z-50 w-full transition-[background-color,border-color,box-shadow] duration-200',
        isScrolled
          ? 'bg-background/95 backdrop-blur-md'
          : 'bg-background border-transparent',
      )}
      {...(theme ? { 'data-theme': theme } : {})}
    >
      <div className="container">
        {/* Main bar — 48px mobile, 56px desktop */}
        <div className="flex h-12 md:h-14 items-center justify-between gap-4">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <Logo
              loading="eager"
              priority="high"
                    className="w-7 max-w-7 md:w-8 md:max-w-8"
            />
            <span className="text-[15px] md:text-[16px] font-semibold tracking-tight text-foreground leading-none">
              La Pizza Zevenaar
            </span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-6">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  'text-[13px] md:text-[14px] leading-none transition-colors',
                  pathname === link.href
                    ? 'text-foreground font-medium'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/menu"
              className="text-[13px] md:text-[14px] font-medium leading-none px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors shadow-sm"
            >
              Bestellen
            </Link>
          </nav>

          {/* Mobile hamburger — 44×44 touch target */}
          <button
            className="md:hidden flex items-center justify-center w-11 h-11 -mr-2 text-muted-foreground active:text-foreground transition-colors"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label="Toggle menu"
          >
            {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile dropdown */}
        {isMobileMenuOpen && (
          <nav className="md:hidden border-t border-border pb-3 pt-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  'flex items-center h-11 px-3 rounded-md text-[14px] transition-colors',
                  pathname === link.href
                    ? 'text-foreground font-medium bg-muted'
                    : 'text-muted-foreground active:bg-muted',
                )}
              >
                {link.label}
              </Link>
            ))}
            <div className="mt-2 pt-2 border-t border-border px-3">
              <Link
                href="/menu"
                className="flex items-center justify-center h-11 text-[14px] font-medium bg-primary text-primary-foreground rounded-md active:bg-primary/90 transition-colors"
              >
                Bestellen
              </Link>
            </div>
          </nav>
        )}
      </div>
    </header>
  )
}
