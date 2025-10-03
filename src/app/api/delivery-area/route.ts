import { DeliveryAreaInfo, getDeliveryAreaInfo, getDeliveryDuration } from '@/actions/order-actions'
import { NextRequest, NextResponse } from 'next/server'

export interface DeliveryAreaResponse extends DeliveryAreaInfo {
  deliveryTime: number
}

export async function POST(
  request: NextRequest,
): Promise<NextResponse<DeliveryAreaResponse | { error: string }>> {
  try {
    const { postalCode } = await request.json()

    if (!postalCode) {
      return NextResponse.json<{ error: string }>(
        { error: 'Postal code is required' },
        { status: 400 },
      )
    }

    const deliveryArea = await getDeliveryAreaInfo(postalCode)
    const totalDuration = await getDeliveryDuration()

    return NextResponse.json<DeliveryAreaResponse>({
      minOrder: deliveryArea.minOrder,
      deliveryCosts: deliveryArea.deliveryCosts,
      freeDeliveryFrom: deliveryArea.freeDeliveryFrom || null,
      deliveryTime: totalDuration,
    })
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json<{ error: string }>({ error: error.message }, { status: 500 })
    }
    return NextResponse.json<{ error: string }>(
      { error: 'Failed to fetch delivery area' },
      { status: 500 },
    )
  }
}
