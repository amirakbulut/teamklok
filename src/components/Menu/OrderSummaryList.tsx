import { ItemSummary } from '@/types'
import { formatToEuro } from '@/utilities/formatToEuro'

export const OrderSummaryList = ({ items }: { items: ItemSummary[] }) => {
  return (
    <div className="space-y-3">
      {items.map((item, index) => (
        <div
          key={index}
          className="bg-muted border border-border/30 rounded-lg px-3 py-2 transition-colors"
        >
          <div className="flex justify-between gap-3">
            <div className="flex-1">
              <div className="font-medium">
                {item.quantity} x {item.label}
              </div>
            </div>
            <div className="text-primary font-medium">
              {formatToEuro(item.singlePrice ? item.singlePrice * item.quantity : 0)}
            </div>
          </div>
          <div className="flex justify-between gap-3">
            <div className="flex-1">
              {item.options && item.options.length > 0 && (
                <ul className="list-none list-inside p-0 pt-2">
                  {item.options.map((option, optionIndex) => (
                    <li key={optionIndex} className="pl-4 mb-2 rounded text-foreground italic">
                      - {option.option}
                      {item.customWish && optionIndex === (item.options?.length ?? 0) - 1 && (
                        <div className="mt-4 px-3 py-2 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800/30 rounded-md not-italic">
                          {/* <AlertCircle className="h-4 w-4 text-amber-600 dark:text-amber-400 mt-0.5 shrink-0" /> */}
                          <p className="text-sm font-medium text-amber-800 dark:text-amber-200 mb-0.5">
                            Extra wensen
                          </p>
                          <p className="text-sm text-amber-800 dark:text-amber-200">
                            {item.customWish}
                          </p>
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
