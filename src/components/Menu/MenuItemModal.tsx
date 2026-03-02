'use client'

import type { MenuItem } from '@/payload-types'
import type { CalculatedOrderItem, KeuzemenuOption, KeuzemenuSelection } from '@/types'
import { formatToEuro } from '@/utilities'
import { useState } from 'react'
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Checkbox,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
  FieldTitle,
  Input,
  PriceDisplay,
  QuantitySelector,
  RadioGroup,
  RadioGroupItem,
  Textarea,
} from '..'

interface MenuItemModalProps {
  item: MenuItem | null
  isOpen: boolean
  onClose: () => void
  onAddToCart: (orderItem: CalculatedOrderItem) => void
}

export const MenuItemModal = ({ item, isOpen, onClose, onAddToCart }: MenuItemModalProps) => {
  const [quantity, setQuantity] = useState(1)
  const [customWishes, setCustomWishes] = useState('')
  const [options, setOptions] = useState<KeuzemenuSelection[]>([])
  const [validationErrors, setValidationErrors] = useState<Set<string>>(new Set())

  // Use cart hook for price summary - MUST be called before any early returns
  // const { getPriceSummary } = useCart()

  // TODO:do something like this instead of calculations below
  // const priceSummary = getPriceSummary({
  //   menuItem: item,
  //   quantity,
  //   customWishes,
  //   options,
  // })

  // Calculate values after hooks but before early return
  const itemTotal = item ? quantity * item.price : 0
  const optionsTotal = options.reduce(
    (total, selection) => total + (selection.price || 0) * quantity,
    0,
  )
  const lineTotal = itemTotal + optionsTotal

  const orderItem: CalculatedOrderItem | null = item
    ? {
        menuItem: item,
        quantity,
        customWishes,
        options,
        itemTotal,
        optionsTotal,
        lineTotal,
      }
    : null

  // Early return after all hooks and calculations
  if (!item) return null

  const handleClose = () => {
    setQuantity(1)
    setCustomWishes('')
    setOptions([])
    setValidationErrors(new Set())
    onClose()
  }

  const handleAddToCart = () => {
    if (!item) return

    // Validate required single-choice keuzemenu questions
    const keuzemenuQuestions = getKeuzemenuQuestions()
    const requiredQuestions = keuzemenuQuestions.filter((q) => q.questionType === 'radio')
    const errors = new Set<string>()

    for (const question of requiredQuestions) {
      const hasSelection = options.some((s) => s.questionId === question.id)
      if (!hasSelection) {
        errors.add(question.id)
      }
    }

    if (errors.size > 0) {
      setValidationErrors(errors)
      return
    }

    // Clear any previous errors
    setValidationErrors(new Set())

    if (orderItem) {
      onAddToCart(orderItem)
      handleClose()
    }
  }

  const handleRadioSelection = (
    questionId: string,
    question: string,
    selectedOption: KeuzemenuOption,
  ) => {
    setOptions((prev) => {
      // Remove any existing selection for this question
      const filtered = prev.filter((selection) => selection.questionId !== questionId)

      // Add the new selection
      return [
        ...filtered,
        {
          questionId,
          question,
          option: selectedOption.label,
          price: selectedOption.price,
        },
      ]
    })

    // Clear validation error for this question
    setValidationErrors((prev) => {
      const newErrors = new Set(prev)
      newErrors.delete(questionId)
      return newErrors
    })
  }

  const handleCheckboxSelection = (
    questionId: string,
    question: string,
    selectedOption: KeuzemenuOption,
    checked: boolean,
  ) => {
    setOptions((prev) => {
      if (checked) {
        // Add the new option as a separate selection
        return [
          ...prev,
          {
            questionId,
            question,
            option: selectedOption.label,
            price: selectedOption.price,
          },
        ]
      } else {
        // Remove only this specific option
        return prev.filter(
          (selection) =>
            !(selection.questionId === questionId && selection.option === selectedOption.label),
        )
      }
    })
  }

  const handleTextInput = (questionId: string, question: string, textValue: string) => {
    setOptions((prev) => {
      // Remove any existing selection for this question
      const filtered = prev.filter((selection) => selection.questionId !== questionId)

      // Add the new text input if not empty
      if (textValue.trim()) {
        return [
          ...filtered,
          {
            questionId,
            question,
            option: textValue.trim(),
            price: null, // Text inputs typically don't have prices
          },
        ]
      }

      return filtered
    })
  }

  const getKeuzemenuQuestions = (): Array<{
    id: string
    question: string
    questionType: 'radio' | 'checkbox' | 'text'
    options: KeuzemenuOption[]
  }> => {
    if (!item?.keuzemenus) return []

    const questions: Array<{
      id: string
      question: string
      questionType: 'radio' | 'checkbox' | 'text'
      options: KeuzemenuOption[]
    }> = []

    item.keuzemenus.forEach((keuzemenu) => {
      if (typeof keuzemenu === 'object' && keuzemenu.Vragen?.questions) {
        keuzemenu.Vragen.questions.forEach((q) => {
          if (q && typeof q === 'object') {
            questions.push({
              id: q.id || `${keuzemenu.id}-${q.question}`,
              question: q.question,
              questionType: q.questionType || 'radio',
              options: q.options || [],
            })
          }
        })
      }
    })

    return questions
  }

  if (!item) return null

  const keuzemenuQuestions = getKeuzemenuQuestions()

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent
        className="max-w-none sm:max-w-xl h-[100dvh] sm:h-auto max-h-[100dvh] sm:max-h-[90vh] rounded-none sm:rounded-2xl overflow-y-auto border-none md:border"
        onOpenAutoFocus={(event) => event.preventDefault()}
      >
        <DialogHeader>
          <DialogTitle className="text-2xl">{item.title}</DialogTitle>
          <DialogDescription>{item.description}</DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Quantity Selector */}
          <QuantitySelector value={quantity} onChange={setQuantity} min={1} />

          {/* Keuzemenu Questions */}
          {keuzemenuQuestions.map((question) => {
            const hasError = validationErrors.has(question.id)

            if (question.questionType === 'text') {
              return (
                <Field key={question.id} data-invalid={hasError}>
                  <FieldLabel htmlFor={`${question.id}-text`}>{question.question}</FieldLabel>
                  <Input
                    id={`${question.id}-text`}
                    placeholder={question.question}
                    value={
                      (options.find((s) => s.questionId === question.id)?.option as string) || ''
                    }
                    onChange={(e) =>
                      handleTextInput(question.id, question.question, e.target.value)
                    }
                  />
                  <FieldError>{hasError && 'Vul een waarde in voor deze vraag'}</FieldError>
                </Field>
              )
            }

            if (question.questionType === 'radio') {
              return (
                <FieldSet key={question.id} data-invalid={hasError}>
                  <FieldLegend>
                    {question.question}
                    <span className="text-red-500 ml-1">*</span>
                  </FieldLegend>
                  <RadioGroup
                    value={(() => {
                      const selection = options.find((s) => s.questionId === question.id)
                      if (selection && typeof selection.option === 'string') {
                        const option = question.options.find((o) => o.label === selection.option)
                        return option?.id?.toString() || ''
                      }
                      return ''
                    })()}
                    onValueChange={(value: string) => {
                      const selectedOption = question.options.find(
                        (o) => o.id?.toString() === value,
                      )
                      if (selectedOption) {
                        handleRadioSelection(question.id, question.question, selectedOption)
                      }
                    }}
                  >
                    {question.options.map((option) => (
                      <Field key={option.id} orientation="horizontal">
                        <RadioGroupItem
                          value={option.id?.toString() || ''}
                          id={`${question.id}-${option.id}`}
                        />
                        <FieldLabel htmlFor={`${question.id}-${option.id}`} className="font-normal">
                          {option.label}
                          {option.price && option.price > 0 && (
                            <span className="text-sm text-muted-foreground">
                              {formatToEuro(option.price)}
                            </span>
                          )}
                        </FieldLabel>
                      </Field>
                    ))}
                  </RadioGroup>
                  <FieldError>{hasError && 'Selecteer een optie'}</FieldError>
                </FieldSet>
              )
            }

            // Checkbox type
            return (
              <FieldGroup key={question.id}>
                <FieldSet data-invalid={hasError}>
                  <FieldLegend>{question.question}</FieldLegend>
                  <FieldGroup className="flex flex-row flex-wrap gap-2 **:data-[slot=checkbox]:rounded-full **:data-[slot=field]:gap-2 **:data-[slot=field]:overflow-hidden **:data-[slot=field]:px-2.5 **:data-[slot=field]:py-2 **:data-[slot=field]:rounded-full *:data-[slot=field-label]:w-fit">
                    {question.options.map((option) => {
                      const isChecked = options.some(
                        (s) => s.questionId === question.id && s.option === option.label,
                      )

                      return (
                        <FieldLabel key={option.id} htmlFor={`${question.id}-${option.id}`}>
                          <Field orientation="horizontal">
                            <Checkbox
                              id={`${question.id}-${option.id}`}
                              checked={isChecked}
                              onCheckedChange={(checked) => {
                                handleCheckboxSelection(
                                  question.id,
                                  question.question,
                                  option,
                                  checked as boolean,
                                )
                              }}
                              className="-ml-6 -translate-x-2 transition-all duration-100 group-has-data-[state=checked]/field-label:ml-0 group-has-data-[state=checked]/field-label:translate-x-0"
                            />
                            <FieldTitle>
                              {option.label}
                              {/* {option.price && option.price > 0 && (
                                <span className="ml-2 text-sm text-muted-foreground">
                                  {formatToEuro(option.price)}
                                </span>
                              )} */}
                            </FieldTitle>
                          </Field>
                        </FieldLabel>
                      )
                    })}
                  </FieldGroup>
                  <FieldError>{hasError && 'Selecteer een optie'}</FieldError>
                </FieldSet>
              </FieldGroup>
            )
          })}

          {/* Custom Wishes */}
          <Field>
            <FieldLabel htmlFor="customWishes">Speciale wensen (optioneel)</FieldLabel>
            <Textarea
              id="customWishes"
              placeholder="Bijvoorbeeld: zonder ui, extra pittig, etc."
              value={customWishes}
              onChange={(e) => setCustomWishes(e.target.value)}
              rows={3}
            />
          </Field>

          {/* Price Summary */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Samenvatting</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex justify-between">
                <span>
                  {orderItem!.quantity}× {orderItem!.menuItem.title}
                </span>
                <PriceDisplay price={orderItem!.itemTotal} />
              </div>
              {orderItem!.options.map((option, index) => (
                <div key={index} className="flex justify-between">
                  <span className="text-muted-foreground">
                    {orderItem!.quantity}× {option.option}
                  </span>
                  <PriceDisplay
                    price={option.price ? option.price * orderItem!.quantity : 0}
                    variant="muted"
                    size="sm"
                  />
                </div>
              ))}
              <div className="border-t pt-2 mt-2 flex justify-between font-semibold text-lg">
                <span>Totaal</span>
                <PriceDisplay price={orderItem!.lineTotal} size="lg" />
              </div>
            </CardContent>
          </Card>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleClose}>
            Annuleren
          </Button>
          <Button onClick={handleAddToCart}>Toevoegen aan bestelling</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
