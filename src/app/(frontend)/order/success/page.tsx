import { getOrder } from '@/actions/order-actions'
import { OrderSummaryList } from '@/components/Menu/OrderSummaryList'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { summarizeOrderItems } from '@/utilities'
import { formatToEuro } from '@/utilities/formatToEuro'
import { CheckCircle, Clock, MapPin, ShoppingBag } from 'lucide-react'
import Link from 'next/link'
import { redirect } from 'next/navigation'

interface OrderSuccessPageProps {
  searchParams: Promise<{
    orderId?: string
  }>
}

const ORDER_STATUS_LABELS: Record<string, string> = {
  open: 'Open',
  kitchen: 'In de keuken',
  completed: 'Afgerond',
  cancelled: 'Geannuleerd',
}

const PAYMENT_STATUS_LABELS: Record<string, string> = {
  paid: 'Betaald',
  processing: 'In verwerking',
  not_paid: 'Niet betaald',
}

const PAYMENT_METHOD_LABELS: Record<string, string> = {
  online: 'Online',
  cash: 'Contant',
  cash_pin: 'Contant met pin',
}

function getOrderStatusLabel(status: string): string {
  return ORDER_STATUS_LABELS[status] || status
}

function getPaymentStatusLabel(status: string | null | undefined): string {
  if (!status) return 'Onbekend'
  return PAYMENT_STATUS_LABELS[status] || status
}

function getPaymentMethodLabel(method: string | null | undefined): string {
  if (!method) return 'Onbekend'
  return PAYMENT_METHOD_LABELS[method] || method
}

export default async function OrderSuccessPage({ searchParams }: OrderSuccessPageProps) {
  const resolvedSearchParams = await searchParams
  const orderId = resolvedSearchParams.orderId

  const order = await getOrder(orderId || '')

  if (!order.data || !orderId) {
    return (
    <div className="container max-w-2xl mx-auto py-8 md:py-28">
      <section className="text-center space-y-5">
        <p className="text-primary text-[13px] sm:text-[14px] font-medium tracking-wide uppercase">
          Order status
        </p>
          <h1 className="text-[22px] sm:text-[28px] md:text-[36px] font-bold tracking-tight text-foreground leading-[1.1]">Bestelling niet gevonden</h1>
        <p className="text-[14px] sm:text-[15px] md:text-[17px] text-foreground/70 leading-relaxed px-4">
          De bestelling {orderId ? `met ID #${orderId}` : ''} kon niet worden gevonden. Neem contact op indien je denkt dat er een fout is opgetreden.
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

  if (order.data.orderStatus === 'cancelled') {
    redirect(`/order/cancelled?orderId=${encodeURIComponent(orderId)}`)
  }

  return (
    <div className="container max-w-3xl mx-auto py-6 sm:py-8 md:py-12">
      <Card>
        <CardHeader className="text-center gap-2.5 sm:gap-3">
          <div className="mx-auto mb-3 sm:mb-4 rounded-full bg-green-50 p-3 sm:p-4">
            <CheckCircle className="h-10 w-10 sm:h-14 sm:w-14 text-green-600" />
          </div>
          <p className="text-primary text-[13px] sm:text-[14px] font-medium tracking-wide uppercase">
            Order status
          </p>
          <CardTitle className="text-[26px] sm:text-[34px] md:text-[44px] font-bold tracking-tight leading-[1.08] text-green-600">
            Betaling gelukt, bestelling ontvangen!
          </CardTitle>
          <p className="text-[15px] sm:text-[16px] md:text-[18px] text-foreground/70 leading-relaxed max-w-xl mx-auto">
            Bedankt voor je bestelling. Je betaling is gelukt en we gaan direct voor je aan de slag.
          </p>
          <div className="flex items-center justify-center gap-2 flex-wrap pt-1 text-xs sm:text-sm">
            <Badge variant="secondary" className="px-2.5 py-1">
              Bestelstatus: {getOrderStatusLabel(order.data.orderStatus)}
            </Badge>
            <Badge variant="outline">
              Betaalstatus: {getPaymentStatusLabel(order.data.paymentStatus)}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-5 sm:space-y-6">
          <div className="rounded-lg border bg-muted/30 p-4 md:p-5 space-y-4">
            <h2 className="text-[20px] sm:text-[24px] md:text-[30px] font-bold tracking-tight leading-[1.1]">
              Bestelgegevens
            </h2>
            <div className="grid md:grid-cols-2 gap-4 text-sm">
              <div>
                <span className="font-medium">Bestelnummer:</span>
                <br />
                {order.data.orderId}
              </div>
              <div>
                <span className="font-medium">Datum:</span>
                <br />
                {new Date(order.data.orderDate).toLocaleDateString('nl-NL', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </div>
              <div>
                <span className="font-medium">Status:</span>
                <br />
                {getOrderStatusLabel(order.data.orderStatus)}
              </div>
              <div>
                <span className="font-medium">Betaalmethode:</span>
                <br />
                {getPaymentMethodLabel(order.data.paymentMethod)}
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="text-[20px] sm:text-[24px] md:text-[30px] font-bold tracking-tight leading-[1.1]">
              Bestelde items
            </h2>
            <OrderSummaryList items={summarizeOrderItems(order.data.orderItems || [])} />
          </div>

          <div className="space-y-4 rounded-lg border p-4 md:p-5">
            <h2 className="text-[20px] sm:text-[24px] md:text-[30px] font-bold tracking-tight leading-[1.1]">
              Samenvatting
            </h2>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span>Subtotaal</span>
                <span>{formatToEuro(order.data.orderTotal - order.data.deliveryCosts)}</span>
              </div>
              <div className="flex justify-between">
                <span>Bezorgkosten</span>
                <span>{formatToEuro(order.data.deliveryCosts)}</span>
              </div>
              <div className="flex justify-between font-semibold text-lg border-t pt-2">
                <span>Totaal</span>
                <span>{formatToEuro(order.data.orderTotal)}</span>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="text-[20px] sm:text-[24px] md:text-[30px] font-bold tracking-tight leading-[1.1]">
              Bezorging
            </h2>
            <div className="space-y-2 text-sm rounded-lg border p-4 md:p-5">
              <div className="flex items-center gap-2">
                <ShoppingBag className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium">Methode:</span>
                <span>{order.data.deliveryMethod === 'delivery' ? 'Bezorging' : 'Afhalen'}</span>
              </div>
              {order.data.deliveryMethod === 'delivery' ? (
                <div className="flex items-start gap-2">
                  <MapPin className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
                  <span className="font-medium shrink-0">Adres:</span>
                  <span className="break-words">{order.data.deliveryAddress}</span>
                </div>
              ) : (
                <div>Je bestelling staat straks voor je klaar om af te halen.</div>
              )}
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium">Verwachte tijd:</span> {order.data.deliveryDuration}
              </div>
            </div>
          </div>

          <div className="bg-blue-50 p-4 rounded-lg">
            <div className="flex items-start gap-3">
              <Clock className="h-5 w-5 text-blue-600 mt-0.5 shrink-0" />
              <div>
                <h3 className="font-semibold text-blue-900">Wat gebeurt er nu?</h3>
                <p className="text-sm text-blue-800 mt-1">
                  Je bestelling wordt verwerkt door onze keuken. We nemen contact met je op als er
                  iets wijzigt in de bezorgtijd.
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:flex sm:items-center sm:justify-center gap-2.5 sm:gap-3">
            <Button asChild className="w-full sm:w-auto">
              <Link href="/menu">Verder bestellen</Link>
            </Button>
            <Button asChild variant="outline" className="w-full sm:w-auto">
              <Link href="/">Naar home</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
