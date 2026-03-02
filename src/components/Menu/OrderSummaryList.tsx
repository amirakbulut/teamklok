import { ItemSummary } from '@/types'
import { formatToEuro } from '@/utilities/formatToEuro'

export const OrderSummaryList = ({ items }: { items: ItemSummary[] }) => {
  return (
    <div className="space-y-2.5">
      {items.map((item, index) => (
        <div
          key={index}
          className="bg-muted/50 border border-border rounded-lg px-4 py-3"
        >
          <div className="flex justify-between items-start gap-3">
            <div className="flex-1 min-w-0">
              <span className="text-base font-semibold text-foreground">
                {item.quantity}×
              </span>{' '}
              <span className="text-base font-medium text-foreground">{item.label}</span>
            </div>
            <span className="text-base font-semibold tabular-nums shrink-0">
              {formatToEuro(item.singlePrice ? item.singlePrice * item.quantity : 0)}
            </span>
          </div>

          {item.options && item.options.length > 0 && (
            <div className="mt-2 pl-4 space-y-1">
              {item.options.map((option, optionIndex) => (
                <div key={optionIndex} className="text-sm text-muted-foreground">
                  – {option.option}
                </div>
              ))}
            </div>
          )}

          {item.customWish && (
            <div className="mt-2.5 px-3 py-2 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800/30 rounded-md">
              <p className="text-[12px] font-semibold tracking-wider text-amber-800 dark:text-amber-200 mb-0.5">
                Extra wensen
              </p>
              <p className="text-[12px] text-amber-800 dark:text-amber-200">
                {item.customWish}
              </p>
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
