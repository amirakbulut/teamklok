import { getOrder } from '@/actions/order-actions'
import { OrderSummaryList } from '@/components/Menu/OrderSummaryList'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { summarizeOrderItems } from '@/utilities'
import { formatToEuro } from '@/utilities/formatToEuro'
import { CheckCircle, Clock } from 'lucide-react'
import { redirect } from 'next/navigation'

interface OrderConfirmationPageProps {
  searchParams: Promise<{
    orderId?: string
  }>
}

export default async function OrderConfirmationPage({ searchParams }: OrderConfirmationPageProps) {
  const resolvedSearchParams = await searchParams
  const orderId = resolvedSearchParams.orderId

  if (!orderId) {
    return (
      <div className="container max-w-2xl mx-auto py-8">
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <h1 className="text-2xl font-bold text-red-600 mb-4">Bestelling niet gevonden</h1>
              <p className="text-muted-foreground">
                Er is een fout opgetreden bij het verwerken van je bestelling.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  const order = await getOrder(orderId)

  if (!order.data) {
    return (
      <div className="container max-w-2xl mx-auto py-8">
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <h1 className="text-2xl font-bold text-red-600 mb-4">Bestelling niet gevonden</h1>
              <p className="text-muted-foreground">
                De bestelling met ID {orderId} kon niet worden gevonden.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (order.data.orderStatus === 'cancelled') {
    redirect(`/order/cancelled?orderId=${encodeURIComponent(orderId)}`)
  }

  return (
    <div className="container max-w-2xl mx-auto py-8">
      <Card>
        <CardHeader className="text-center">
          <div className="mx-auto mb-4">
            <CheckCircle className="h-16 w-16 text-green-600" />
          </div>
          <p className="text-primary text-[13px] sm:text-[14px] font-medium tracking-wide uppercase">
            Order status
          </p>
          <CardTitle className="text-[26px] sm:text-[34px] md:text-[44px] font-bold tracking-tight leading-[1.08] text-green-600">
            Bestelling bevestigd!
          </CardTitle>
          <p className="text-[15px] sm:text-[16px] md:text-[18px] text-foreground/70 leading-relaxed">
            Je bestelling is opgenomen. Betaal bij bezorging of afhaling.
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Order Details */}
          <div className="space-y-4">
            <h2 className="text-[20px] sm:text-[24px] md:text-[30px] font-bold tracking-tight leading-[1.1]">
              Bestelgegevens
            </h2>
            <div className="grid grid-cols-2 gap-4 text-sm">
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
                <span className="capitalize">{order.data.orderStatus}</span>
              </div>
              <div>
                <span className="font-medium">Betalingsmethode:</span>
                <br />
                <span className="capitalize">
                  {order.data.paymentMethod === 'cash'
                    ? 'Contant'
                    : order.data.paymentMethod === 'cash_pin'
                      ? 'Contant met pin'
                      : 'Online'}
                </span>
              </div>
            </div>
          </div>

          {/* Order Items */}
          <div className="space-y-4">
            <h2 className="text-[20px] sm:text-[24px] md:text-[30px] font-bold tracking-tight leading-[1.1]">
              Bestelde items
            </h2>
            <div className="space-y-2">
              <OrderSummaryList items={summarizeOrderItems(order.data.orderItems || [])} />
            </div>
          </div>

          {/* Order Summary */}
          <div className="space-y-4">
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

          {/* Delivery Info */}
          <div className="space-y-4">
            <h2 className="text-[20px] sm:text-[24px] md:text-[30px] font-bold tracking-tight leading-[1.1]">
              Bezorging
            </h2>
            <div className="space-y-2 text-sm">
              <div>
                <span className="font-medium">Methode:</span>{' '}
                {order.data.deliveryMethod === 'delivery' ? 'Bezorging' : 'Afhalen'}
              </div>
              <div>
                <span className="font-medium">Adres:</span> {order.data.deliveryAddress}
              </div>
              <div>
                <span className="font-medium">Verwachte tijd:</span> {order.data.deliveryDuration}
              </div>
            </div>
          </div>

          {/* Payment Info */}
          <div className="bg-yellow-50 p-4 rounded-lg">
            <div className="flex items-start gap-3">
              <Clock className="h-5 w-5 text-yellow-600 mt-0.5" />
              <div>
                <h3 className="font-semibold text-yellow-900">Betalingsinformatie</h3>
                <p className="text-sm text-yellow-800 mt-1">
                  Je betaalt {formatToEuro(order.data.orderTotal)} bij bezorging of afhaling. Houd
                  het exacte bedrag klaar.
                </p>
              </div>
            </div>
          </div>

          {/* Next Steps */}
          <div className="bg-blue-50 p-4 rounded-lg">
            <div className="flex items-start gap-3">
              <Clock className="h-5 w-5 text-blue-600 mt-0.5" />
              <div>
                <h3 className="font-semibold text-blue-900">Wat gebeurt er nu?</h3>
                <p className="text-sm text-blue-800 mt-1">
                  Je bestelling wordt verwerkt door onze keuken. We nemen contact met je op voor de
                  bezorging en bevestigen de exacte bezorgtijd.
                </p>
              </div>
            </div>
          </div>

          <div className="text-center">
            <a
              href="/menu"
              className="inline-flex items-center px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors"
            >
              Terug naar menu
            </a>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
