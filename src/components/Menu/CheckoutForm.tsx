'use client'

import { useCartStorage } from '@/hooks/useCartStorage'
import { useDeliveryArea } from '@/hooks/useDeliveryArea'
import { useOrderForm } from '@/hooks/useOrderForm'
import { Order } from '@/payload-types'
import { calculateDeliveryCosts, calculateFinalTotal, calculateSubtotal } from '@/utilities'
import { useForm } from '@tanstack/react-form'
import { CreditCard } from 'lucide-react'
import React from 'react'
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  FormField,
  GooglePlacesAutocomplete,
  Input,
  Label,
  PriceDisplay,
  RadioGroup,
  RadioGroupItem,
  Separator,
} from '..'
import { OrderItem } from './MenuItemModal'

interface CheckoutFormProps {
  cartItems: OrderItem[]
  onClose: () => void
}

// Helper function to get customer info synchronously from localStorage
const getStoredCustomerInfo = () => {
  try {
    const savedCustomer = localStorage.getItem('lapizza-customer')
    if (savedCustomer) {
      const parsedCustomer = JSON.parse(savedCustomer)
      if (parsedCustomer && typeof parsedCustomer === 'object') {
        return {
          name: parsedCustomer.name || '',
          email: parsedCustomer.email || '',
          phone: parsedCustomer.phone || '',
          address: parsedCustomer.address || '',
          houseNumber: parsedCustomer.houseNumber || '',
          city: parsedCustomer.city || '',
          postalCode: parsedCustomer.postalCode || '',
          deliveryMethod: parsedCustomer.deliveryMethod || 'delivery',
          paymentMethod: parsedCustomer.paymentMethod || 'online',
        }
      }
    }
  } catch (error) {
    console.error('Failed to load customer data from localStorage:', error)
  }

  return {
    name: '',
    email: '',
    phone: '',
    address: '',
    houseNumber: '',
    city: '',
    postalCode: '',
    deliveryMethod: 'delivery' as const,
    paymentMethod: 'online' as const,
  }
}

export const CheckoutForm = ({ cartItems, onClose }: CheckoutFormProps) => {
  const { customerInfo, updateCustomerInfo, clearAll, isLoaded } = useCartStorage()
  const { submitOrder, isSubmitting, error, isSuccess, reset } = useOrderForm()

  // Local error state for order submission
  const [orderError, setOrderError] = React.useState<string | null>(null)

  // Get stored customer info synchronously for form initialization
  const storedCustomerInfo = getStoredCustomerInfo()

  const form = useForm({
    defaultValues: storedCustomerInfo,
    onSubmit: async ({ value }) => {
      // Clear any previous errors
      setOrderError(null)

      try {
        const orderResponse = await submitOrder(
          cartItems,
          {
            name: value.name,
            email: value.email,
            phone: value.phone,
            address: value.address,
            houseNumber: value.houseNumber,
            city: value.city,
            postalCode: value.postalCode,
          },
          value.deliveryMethod,
          value.paymentMethod,
        )

        if (!orderResponse.success) {
          setOrderError(orderResponse.error)
        }

        // Clear cart and customer info after successful order
        clearAll()
      } catch (error) {
        // Handle specific error messages
        if (error instanceof Error) {
          setOrderError(error.message)
        } else {
          setOrderError('Er is een fout opgetreden. Neem telefonisch contact met ons op.')
        }
      }
    },
  })

  const formValues = form.state.values
  const deliveryMethod = formValues.deliveryMethod
  const postalCode = formValues.postalCode

  const {
    isLoading: isAreaLoading,
    error: areaError,
    data: areaData,
  } = useDeliveryArea(deliveryMethod === 'delivery' ? postalCode : null)

  const subtotal = calculateSubtotal(cartItems)
  const deliveryCosts = calculateDeliveryCosts(deliveryMethod)
  const total = calculateFinalTotal(cartItems, deliveryMethod)

  // Check if minimum order requirement is met
  const isMinOrderMet =
    deliveryMethod === 'pickup' || !areaData?.minOrder || subtotal >= areaData.minOrder
  const minOrderError =
    deliveryMethod === 'delivery' && areaData?.minOrder && subtotal < areaData.minOrder

  // Helper function to update customer info
  const updateCustomerInfoFromForm = () => {
    const currentFormValues = {
      name: formValues.name,
      email: formValues.email,
      phone: formValues.phone,
      address: formValues.address,
      houseNumber: formValues.houseNumber,
      city: formValues.city,
      postalCode: formValues.postalCode,
      deliveryMethod: formValues.deliveryMethod,
      paymentMethod: formValues.paymentMethod,
    }
    updateCustomerInfo(currentFormValues)
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        e.stopPropagation()
        form.handleSubmit()
      }}
      className="space-y-6"
    >
      {/* Customer Information */}
      <Card>
        <CardHeader>
          <CardTitle>Contactgegevens</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <form.Field name="name">
              {(field) => (
                <FormField label="Naam" htmlFor="name" required>
                  <Input
                    id="name"
                    value={field.state.value}
                    onChange={(e) => {
                      field.handleChange(e.target.value)
                      updateCustomerInfoFromForm()
                    }}
                    required
                  />
                </FormField>
              )}
            </form.Field>
            <form.Field name="email">
              {(field) => (
                <FormField label="E-mail" htmlFor="email" required>
                  <Input
                    id="email"
                    type="email"
                    value={field.state.value}
                    onChange={(e) => {
                      field.handleChange(e.target.value)
                      updateCustomerInfoFromForm()
                    }}
                    required
                  />
                </FormField>
              )}
            </form.Field>
          </div>
          <form.Field name="phone">
            {(field) => (
              <FormField label="Telefoonnummer" htmlFor="phone" required>
                <Input
                  id="phone"
                  type="tel"
                  value={field.state.value}
                  onChange={(e) => {
                    field.handleChange(e.target.value)
                    updateCustomerInfoFromForm()
                  }}
                  required
                />
              </FormField>
            )}
          </form.Field>
        </CardContent>
      </Card>

      {/* Delivery Information */}
      <Card>
        <CardHeader>
          <CardTitle>Bezorging</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            <Label>Bezorgmethode</Label>
            <form.Field name="deliveryMethod">
              {(field) => (
                <RadioGroup
                  value={field.state.value}
                  onValueChange={(value: 'delivery' | 'pickup') => {
                    field.handleChange(value)
                    updateCustomerInfoFromForm()
                  }}
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="delivery" id="delivery" />
                    <Label htmlFor="delivery">Bezorging (+€2,50)</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="pickup" id="pickup" />
                    <Label htmlFor="pickup">Afhalen (gratis)</Label>
                  </div>
                </RadioGroup>
              )}
            </form.Field>
          </div>

          {deliveryMethod === 'delivery' && (
            <div className="space-y-4">
              <GooglePlacesAutocomplete
                key={`address-${formValues.address}-${formValues.houseNumber}-${formValues.city}-${formValues.postalCode}`}
                value={
                  formValues.address &&
                  formValues.houseNumber &&
                  formValues.city &&
                  formValues.postalCode
                    ? `${formValues.address} ${formValues.houseNumber}, ${formValues.postalCode} ${formValues.city}`
                    : ''
                }
                onChange={(value) => {
                  form.setFieldValue('address', value.address)
                  form.setFieldValue('houseNumber', value.houseNumber)
                  form.setFieldValue('postalCode', value.postalCode)
                  form.setFieldValue('city', value.city)

                  // Update customer info directly with the parsed Google Places data
                  // instead of relying on form values which might not be updated yet
                  const currentFormValues = {
                    name: formValues.name,
                    email: formValues.email,
                    phone: formValues.phone,
                    address: value.address, // Use Google Places parsed data directly
                    houseNumber: value.houseNumber,
                    city: value.city,
                    postalCode: value.postalCode,
                    deliveryMethod: formValues.deliveryMethod,
                    paymentMethod: formValues.paymentMethod,
                  }
                  updateCustomerInfo(currentFormValues)
                }}
                placeholder="Voer je adres in..."
                required
              />
              {postalCode && (
                <div className="space-y-2 text-sm">
                  {isAreaLoading ? (
                    <span className="text-muted-foreground">
                      Bezorginformatie wordt opgehaald...
                    </span>
                  ) : areaError ? (
                    <span className="text-red-600 dark:text-red-400">{areaError.message}</span>
                  ) : (
                    <>
                      {areaData?.deliveryTime && (
                        <div className="text-muted-foreground">
                          Geschatte bezorgtijd: {areaData.deliveryTime}-{areaData.deliveryTime + 15}{' '}
                          min
                        </div>
                      )}
                      {minOrderError && (
                        <div className="text-red-600 dark:text-red-400 font-medium">
                          Minimale bezorgwaarde: €{areaData?.minOrder?.toFixed(2)},
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Payment Method */}
      <Card>
        <CardHeader>
          <CardTitle>Betalingsmethode</CardTitle>
        </CardHeader>
        <CardContent>
          <form.Field name="paymentMethod">
            {(field) => (
              <RadioGroup
                value={field.state.value}
                onValueChange={(value: Order['paymentMethod']) => {
                  field.handleChange(value)
                  updateCustomerInfoFromForm()
                }}
                className="space-y-3"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="online" id="online" />
                  <Label htmlFor="online">Online betaling (iDEAL/Creditcard)</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="cash" id="cash" />
                  <Label htmlFor="cash">Contant betaling</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="cash_pin" id="cash_pin" />
                  <Label htmlFor="cash_pin">Contant met pin</Label>
                </div>
              </RadioGroup>
            )}
          </form.Field>
        </CardContent>
      </Card>

      {/* Order Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Bestellingsoverzicht</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {cartItems.map((item, index) => (
            <div key={index}>
              <div key={index} className="flex justify-between text-sm">
                <span>
                  {item.quantity}x {item.menuItem.title}
                </span>
                <PriceDisplay price={item.menuItem.price * item.quantity} />
              </div>
              <div className="flex flex-col justify-between text-sm text-muted-foreground ml-3 italic">
                {item.customWishes && <span>• {item.customWishes}</span>}
                {item.keuzemenuSelections.map((selection) => (
                  <div key={selection.questionId}>
                    <span>• {selection.answer}</span>
                    {selection.price && selection.price > 0 && (
                      <PriceDisplay price={selection.price || 0} size="sm" />
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
          <Separator />
          <div className="flex justify-between">
            <span>Subtotaal</span>
            <PriceDisplay price={subtotal} />
          </div>
          <div className="flex justify-between">
            <span>Bezorgkosten</span>
            <PriceDisplay price={deliveryCosts} />
          </div>
          <Separator />
          <div className="flex justify-between font-semibold text-lg">
            <span>Totaal</span>
            <PriceDisplay price={total} size="lg" />
          </div>
        </CardContent>
      </Card>

      {/* Submit Buttons */}
      {orderError && !isSubmitting && (
        <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
          <p className="text-red-600 dark:text-red-400 text-sm">{orderError}</p>
        </div>
      )}

      <div className="flex gap-3">
        <Button type="button" variant="outline" onClick={onClose} className="flex-1">
          Annuleren
        </Button>
        <Button
          type="submit"
          disabled={isSubmitting || !isMinOrderMet || isAreaLoading || !!areaError}
          className="flex-1"
        >
          <CreditCard />
          {isSubmitting ? 'Bezig...' : 'Betalen'}
        </Button>
      </div>
    </form>
  )
}
