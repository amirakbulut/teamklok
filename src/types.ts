export type APIResponse<T extends Record<string, any>> =
  | {
      success: true
      // statusCode: number // e.g., 200–299
      data: T
      message?: string
    }
  | {
      success: false
      // statusCode: number // e.g., 400–599
      error: string
      message?: string
    }

export interface CustomerInfo {
  name: string
  email: string
  phone: string
  address: string
  houseNumber: string
  city: string
  postalCode: string
}

export interface DeliveryAreaInfo {
  minOrder: number | null
  deliveryCosts: number | null
  freeDeliveryFrom: number | null
}
