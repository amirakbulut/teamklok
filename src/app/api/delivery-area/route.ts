import { getDeliveryAreaInfo, getDeliveryDuration } from '@/actions/order-actions'
import { APIResponse, DeliveryAreaInfo } from '@/types'
import { NextRequest, NextResponse } from 'next/server'

export interface DeliveryAreaResponse extends DeliveryAreaInfo {
  deliveryTime: number
}

export async function POST(
  request: NextRequest,
): Promise<NextResponse<APIResponse<DeliveryAreaResponse> | { error: string }>> {
  try {
    const { postalCode } = await request.json()

    if (!postalCode) {
      return NextResponse.json<{ error: string }>(
        { error: 'Postal code is required' },
        { status: 400 },
      )
    }

    const deliveryArea = await getDeliveryAreaInfo(postalCode)

    if (!deliveryArea.success) {
      return NextResponse.json<APIResponse<DeliveryAreaResponse>>(deliveryArea, {
        status: 400,
      })
    }

    const totalDuration = await getDeliveryDuration()
    return NextResponse.json<APIResponse<DeliveryAreaResponse>>(
      {
        ...deliveryArea,
        data: {
          ...deliveryArea.data,
          deliveryTime: totalDuration,
        },
      },
      {
        status: 200,
      },
    )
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
