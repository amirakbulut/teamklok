'use client'

import { OrderSummaryList } from '@/components/Menu/OrderSummaryList'
import { useCart } from '@/hooks'
import { useDeliveryArea } from '@/hooks/useDeliveryArea'
import { useOrderForm } from '@/hooks/useOrderForm'
import { Order } from '@/payload-types'
import type { OrderItem } from '@/types'
import {
  calculateDeliveryCosts,
  calculateSubtotal,
  formatToEuro,
  summarizeOrderItems,
} from '@/utilities'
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
  const { customerInfo, updateCustomerInfo, clearAll, isLoaded, getSecureCartItems } = useCart()
  const { submitOrder, isSubmitting, error, isSuccess, reset } = useOrderForm()

  // Local error state for order submission
  const [orderError, setOrderError] = React.useState<string | null>(null)
  const [stepError, setStepError] = React.useState<string | null>(null)
  const [checkoutStep, setCheckoutStep] = React.useState(1)
  const [selectedTipOption, setSelectedTipOption] = React.useState<string>('0')
  const [tipAmount, setTipAmount] = React.useState(0)

  // Get stored customer info synchronously for form initialization
  const storedCustomerInfo = getStoredCustomerInfo()

  const form = useForm({
    defaultValues: storedCustomerInfo,
    onSubmit: async ({ value }) => {
      // Clear any previous errors
      setOrderError(null)

      try {
        const orderResponse = await submitOrder(
          getSecureCartItems(),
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
          tipAmount,
        )

        if (!orderResponse.success) {
          setOrderError(orderResponse.error || 'Er is een fout opgetreden')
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
  const defaultDeliveryCosts = calculateDeliveryCosts(deliveryMethod)
  const deliveryCostsForDelivery = areaData?.deliveryCosts ?? defaultDeliveryCosts
  const deliveryCosts =
    deliveryMethod === 'delivery'
      ? deliveryCostsForDelivery
      : defaultDeliveryCosts
  const freeDeliveryFrom = areaData?.freeDeliveryFrom ?? null
  const amountUntilFreeDelivery =
    freeDeliveryFrom !== null ? Math.max(0, freeDeliveryFrom - subtotal) : null
  const hasReachedFreeDelivery =
    amountUntilFreeDelivery !== null && amountUntilFreeDelivery <= 0
  const baseTotal = subtotal + deliveryCosts
  const total = baseTotal + tipAmount

  // Check if minimum order requirement is met
  const isMinOrderMet =
    deliveryMethod === 'pickup' || !areaData?.minOrder || subtotal >= areaData.minOrder
  const minOrderError =
    deliveryMethod === 'delivery' && areaData?.minOrder && subtotal < areaData.minOrder

  const formatTipAmount = (amount: number) => Math.max(0, Math.round(amount * 100) / 100)

  const applyTipPercentage = (percentage: number) => {
    const calculated = formatTipAmount((subtotal * percentage) / 100)
    setSelectedTipOption(String(percentage))
    setTipAmount(calculated)
  }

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

  const validateStep = (step: number): string | null => {
    if (step === 1) {
      if (!formValues.name.trim()) return 'Vul uw naam in.'
      if (!formValues.email.trim()) return 'Vul uw e-mailadres in.'
      if (!formValues.phone.trim()) return 'Vul uw telefoonnummer in.'
    }

    if (step === 2) {
      if (formValues.deliveryMethod === 'delivery') {
        if (!formValues.address.trim() || !formValues.houseNumber.trim()) {
          return 'Vul een volledig bezorgadres in.'
        }
        if (!formValues.postalCode.trim() || !formValues.city.trim()) {
          return 'Vul postcode en plaats in.'
        }
        if (isAreaLoading) return 'Bezorginformatie wordt nog geladen.'
        if (areaError) return areaError.message
        if (!isMinOrderMet && areaData?.minOrder) {
          return `Minimale bezorgwaarde is €${areaData.minOrder.toFixed(2)}.`
        }
      }
    }

    if (step === 3) {
      if (!formValues.paymentMethod) return 'Kies een betaalmethode.'
    }

    return null
  }

  const handleNextStep = () => {
    const validationError = validateStep(checkoutStep)
    if (validationError) {
      setStepError(validationError)
      return
    }
    setStepError(null)
    setCheckoutStep((prev) => Math.min(prev + 1, 4))
  }

  const handlePreviousStep = () => {
    setStepError(null)
    setCheckoutStep((prev) => Math.max(prev - 1, 1))
  }

  const handleStepNavigation = (targetStep: number) => {
    if (targetStep <= checkoutStep) {
      setStepError(null)
      setCheckoutStep(targetStep)
      return
    }

    for (let step = checkoutStep; step < targetStep; step += 1) {
      const validationError = validateStep(step)
      if (validationError) {
        setStepError(validationError)
        return
      }
    }

    setStepError(null)
    setCheckoutStep(targetStep)
  }

  const submitWithValidation = () => {
    if (isSubmitting || !isMinOrderMet || isAreaLoading || !!areaError) return
    form.handleSubmit()
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        e.stopPropagation()
        if (checkoutStep < 4) {
          handleNextStep()
          return
        }
        form.handleSubmit()
      }}
      className="space-y-6"
    >
      <div className="grid grid-cols-4 gap-2">
        {['Contact', 'Bezorging', 'Betaling', 'Controle'].map((label, index) => {
          const stepNumber = index + 1
          const isActive = checkoutStep === stepNumber
          const isDone = checkoutStep > stepNumber

          return (
            <button
              key={label}
              type="button"
              onClick={() => handleStepNavigation(stepNumber)}
              className={`h-9 rounded-md border text-[12px] font-medium flex items-center justify-center transition-colors ${
                isActive
                  ? 'border-primary bg-primary/10 text-primary'
                  : isDone
                    ? 'border-border bg-card text-foreground hover:bg-muted'
                    : 'border-border/70 bg-background text-muted-foreground hover:bg-muted'
              }`}
              aria-current={isActive ? 'step' : undefined}
            >
              {label}
            </button>
          )
        })}
      </div>

      {checkoutStep === 1 && (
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
      )}

      {checkoutStep === 2 && (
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
                      <Label htmlFor="delivery">
                        Bezorging
                      </Label>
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

                    const currentFormValues = {
                      name: formValues.name,
                      email: formValues.email,
                      phone: formValues.phone,
                      address: value.address,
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
                        {freeDeliveryFrom !== null && freeDeliveryFrom > 0 && (
                          <div
                            className={`rounded-md border px-3 py-2 ${
                              hasReachedFreeDelivery
                                ? 'border-green-200 bg-green-50 text-green-700 dark:border-green-900/60 dark:bg-green-900/20 dark:text-green-300'
                                : 'border-primary/20 bg-primary/5 text-foreground'
                            }`}
                          >
                            {hasReachedFreeDelivery ? (
                              <span>
                                Goed nieuws: u heeft gratis bezorging bereikt vanaf{' '}
                                <strong>{formatToEuro(freeDeliveryFrom)}</strong>.
                              </span>
                            ) : (
                              <span>
                                Nog <strong>{formatToEuro(amountUntilFreeDelivery ?? 0)}</strong> te
                                gaan voor gratis bezorging (vanaf{' '}
                                <strong>{formatToEuro(freeDeliveryFrom)}</strong>).
                              </span>
                            )}
                          </div>
                        )}
                        {minOrderError && (

                          <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
          <p className="text-red-600 dark:text-red-400 text-sm">Je bent er bijna, voeg nog {formatToEuro(areaData?.minOrder ? areaData.minOrder - subtotal : 0)} toe om aan de minimale bestelwaarde te voldoen.</p>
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
      )}

      {checkoutStep === 3 && (
        <>
          <Card>
            <CardHeader>
              <CardTitle>Betalingsmethode</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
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
          <Card className="gap-0">
            <CardHeader>
              <CardTitle>
                Tip de team
                {tipAmount > 0 && (
                  <span className="ml-2 text-green-600 dark:text-green-400">
                    (+{formatToEuro(tipAmount)})
                  </span>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground leading-relaxed">
                Niet verplicht, wel erg gewaardeerd. Hartelijk dank!
              </p>
              <div className="grid grid-cols-4 gap-2">
                {[0, 5, 10, 15].map((percentage) => (
                  <Button
                    key={percentage}
                    type="button"
                    variant={selectedTipOption === String(percentage) ? 'default' : 'outline'}
                    onClick={() => {
                      if (percentage === 0) {
                        setSelectedTipOption('0')
                        setTipAmount(0)
                        return
                      }
                      applyTipPercentage(percentage)
                    }}
                    className="h-10"
                  >
                    {percentage === 0 ? 'Geen' : `${percentage}%`}
                  </Button>
                ))}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="custom-tip">Of kies zelf een bedrag</Label>
                <Input
                  id="custom-tip"
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="0.50"
                  placeholder="Bijv. 2,50"
                  value={selectedTipOption === 'custom' ? String(tipAmount) : ''}
                  onChange={(e) => {
                    const raw = Number(e.target.value)
                    const nextAmount = Number.isFinite(raw) ? formatTipAmount(raw) : 0
                    setSelectedTipOption('custom')
                    setTipAmount(nextAmount)
                  }}
                />
              </div>
            </CardContent>
          </Card>
        </>
      )}

      {checkoutStep === 4 && (
        <>
          {/* Order Summary */}
          <Card>
            <CardHeader>
              <CardTitle>Bestellingsoverzicht</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <OrderSummaryList items={summarizeOrderItems(cartItems)} />
              <Separator />
              <div className="flex justify-between">
                <span>Subtotaal</span>
                <PriceDisplay price={subtotal} />
              </div>
              <div className="flex justify-between">
                <span>Bezorgkosten</span>
                <PriceDisplay price={deliveryCosts} />
              </div>
              {tipAmount > 0 && (
                <div className="flex justify-between">
                  <span>Fooi</span>
                  <PriceDisplay price={tipAmount} />
                </div>
              )}
              <Separator />
              <div className="flex justify-between font-semibold text-lg">
                <span>Totaal</span>
                <PriceDisplay price={total} size="lg" />
              </div>
            </CardContent>
          </Card>

        </>
      )}

      {/* Submit Buttons */}
      {orderError && !isSubmitting && (
        <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
          <p className="text-red-600 dark:text-red-400 text-sm">{orderError}</p>
        </div>
      )}
      {stepError && (
        <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
          <p className="text-red-600 dark:text-red-400 text-sm">{stepError}</p>
        </div>
      )}

      <div className="flex gap-3">
        {checkoutStep === 1 ? (
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            className="flex-1"
          >
            Terug
          </Button>
        ) : (
          <Button
            type="button"
            variant="outline"
            onClick={handlePreviousStep}
            className="flex-1"
          >
            Terug
          </Button>
        )}
        {checkoutStep < 4 ? (
          <Button type="button" onClick={handleNextStep} className="flex-1">
            Volgende stap
          </Button>
        ) : (
          <Button
            type="button"
            onClick={submitWithValidation}
            disabled={isSubmitting || !isMinOrderMet || isAreaLoading || !!areaError}
            className="flex-1"
          >
            <CreditCard />
            {isSubmitting
              ? 'Bezig...'
              : formValues.paymentMethod === 'online'
                ? 'Afrekenen'
                : 'Bestelling afronden'}
          </Button>
        )}
      </div>
    </form>
  )
}
