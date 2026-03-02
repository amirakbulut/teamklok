import { createOrder, type CreateOrderData } from '@/actions/order-actions'
import { Order } from '@/payload-types'
import type { CustomerInfo, SecureCreateOrderData } from '@/types'
import { useMutation, useQueryClient } from '@tanstack/react-query'

export function useOrderForm() {
  const queryClient = useQueryClient()

  const createOrderMutation = useMutation({
    mutationFn: async (orderData: CreateOrderData) => {
      return await createOrder(orderData)
    },
    onSuccess: () => {
      // Invalidate and refetch orders
      queryClient.invalidateQueries({ queryKey: ['orders'] })
    },
  })

  const submitOrder = async (
    cartItems: SecureCreateOrderData['cartItems'],
    customerInfo: CustomerInfo,
    deliveryMethod: Order['deliveryMethod'],
    paymentMethod: Order['paymentMethod'],
    tipAmount: number = 0,
    cashChangeInfo: string = '',
  ) => {
    const orderData: CreateOrderData = {
      cartItems,
      customerInfo,
      deliveryMethod,
      paymentMethod,
      tipAmount,
      cashChangeInfo,
    }

    return createOrderMutation.mutateAsync(orderData)
  }

  return {
    submitOrder,
    isSubmitting: createOrderMutation.isPending,
    error: createOrderMutation.error,
    isSuccess: createOrderMutation.isSuccess,
    reset: createOrderMutation.reset,
  }
}
