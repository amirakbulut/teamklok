import Link from 'next/link'

import { Button } from '@/components/ui/button'

interface OrderCancelledPageProps {
  searchParams: Promise<{
    orderId?: string
  }>
}

export default async function OrderCancelledPage({ searchParams }: OrderCancelledPageProps) {
  const resolvedSearchParams = await searchParams
  const orderId = resolvedSearchParams.orderId

  return (
    <div className="container max-w-2xl mx-auto py-8 md:py-28">
      <section className="text-center space-y-5">
        <p className="text-primary text-[13px] sm:text-[14px] font-medium tracking-wide uppercase">
          Order status
        </p>
          <h1 className="text-[22px] sm:text-[28px] md:text-[36px] font-bold tracking-tight text-foreground leading-[1.1]">Bestelling geannuleerd</h1>
        <p className="text-[14px] sm:text-[15px] md:text-[17px] text-foreground/70 leading-relaxed px-4">
          Uw bestelling {orderId ? `#${orderId}` : ''} is helaas geannuleerd vanwege drukte in de keuken. Onze excuses voor het ongemak. Indien u online heeft betaald, wordt het bedrag binnen 24 uur teruggestort op uw rekening.
        </p>

        <div className="flex flex-wrap gap-2.5 justify-center">
          <Button asChild>
            <Link href="/">Terug naar home</Link>
          </Button>
        </div>
      </section>
    </div>
  )
}
