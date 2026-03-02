import { CollectionConfig } from 'payload'

export const Orders: CollectionConfig = {
  slug: 'orders',
  labels: {
    singular: 'Order',
    plural: 'Orders',
  },
  admin: {
    components: {
      views: {
        list: {
          Component: '@/components/admin/KanBan',
        },
      },
    },
  },
  fields: [
    {
      name: 'orderId',
      type: 'text',
      required: true,
    },
    {
      name: 'orderDate',
      type: 'date',
      required: true,
      admin: {
        date: {
          pickerAppearance: 'timeOnly',
          timeFormat: 'HH:mm',
          displayFormat: 'HH:mm',
          timeIntervals: 15,
        },
      },
    },
    {
      name: 'customerName',
      type: 'text',
      required: true,
    },
    {
      name: 'customerEmail',
      type: 'email',
      required: true,
    },
    {
      name: 'customerPhone',
      type: 'text',
      required: true,
    },
    {
      name: 'orderItems',
      type: 'array',
      admin: {
        readOnly: true,
      },
      fields: [
        {
          name: 'menuItem',
          type: 'relationship',
          relationTo: 'menu-items',
          required: true,
          admin: {
            allowCreate: false,
          },
        },
        {
          name: 'options',
          type: 'array',
          fields: [
            {
              name: 'question',
              type: 'text',
              required: true,
            },
            {
              name: 'option',
              type: 'text',
              required: true,
            },
            {
              name: 'price',
              type: 'number',
            },
          ],
        },
        {
          name: 'customWish',
          type: 'text',
          required: false,
        },
        {
          name: 'price',
          type: 'number',
          defaultValue: 0,
          admin: {
            readOnly: true,
            description: 'Per-unit price for this item (including options)',
          },
        },
        {
          name: 'quantity',
          type: 'number',
          defaultValue: 1,
          admin: {
            readOnly: true,
            description: 'Quantity of this item',
          },
        },
      ],
    },
    {
      name: 'orderStatus',
      type: 'select',
      defaultValue: 'open',
      required: true, 
      options: [
        {
          label: 'Open',
          value: 'open',
        },
        {
          label: 'Keuken',
          value: 'kitchen',
        },
        {
          label: 'Afgerond',
          value: 'completed',
        },
        {
          label: 'Geannuleerd',
          value: 'cancelled',
        },
      ],
    },
    {
      name: 'orderTotal',
      type: 'number',
      required: true,
    },
    {
      name: 'deliveryAddress',
      type: 'text',
      required: true,
    },
    {
      name: 'deliveryDuration',
      type: 'number',
      required: false,
      admin: {
        description: 'Delivery duration in minutes. If null, order has not been accepted yet.',
      },
      validate: (value: number | null | undefined, { siblingData }: { siblingData: any }) => {
        // If deliveryDuration is set, acceptedAt must also be set
        if (value !== null && value !== undefined && !siblingData.acceptedAt) {
          return 'acceptedAt is required when deliveryDuration is set'
        }
        return true
      },
    },
    {
      name: 'acceptedAt',
      type: 'date',
      required: false,
      admin: {
        description:
          'Timestamp when the order was accepted by admin. Used to calculate actual delivery time.',
      },
      validate: (value: Date | null | undefined, { siblingData }: { siblingData: any }) => {
        // If acceptedAt is set, deliveryDuration must also be set
        if (value && (!siblingData.deliveryDuration || siblingData.deliveryDuration === null)) {
          return 'deliveryDuration is required when acceptedAt is set'
        }
        return true
      },
    },
    {
      name: 'deliveryCosts',
      type: 'number',
      required: true,
    },
    {
      name: 'tipAmount',
      type: 'number',
      required: false,
      defaultValue: 0,
    },
    {
      name: 'deliveryMethod',
      type: 'select',
      required: true,
      defaultValue: 'delivery',
      options: [
        {
          label: 'Bezorging',
          value: 'delivery',
        },
        {
          label: 'Afhalen',
          value: 'pickup',
        },
      ],
    },
    {
      name: 'paymentMethod',
      type: 'select',
      required: true,
      options: [
        {
          label: 'Online betaling',
          value: 'online',
        },
        {
          label: 'Contant betaling',
          value: 'cash',
        },
        {
          label: 'Contant met pin',
          value: 'cash_pin',
        },
      ],
    },
    {
      name: 'paymentStatus',
      type: 'select',
      defaultValue: 'not_paid',
      options: [
        {
          label: 'Betaald',
          value: 'paid',
        },
        {
          label: 'Niet betaald',
          value: 'not_paid',
        },
        {
          label: 'In behandeling',
          value: 'processing',
        },
      ],
    },
    {
      name: 'cashChangeInfo',
      type: 'text',
      required: false,
      admin: {
        description: 'Wat de klant contant bij zich heeft, zodat wisselgeld voorbereid kan worden.',
      },
    },
  ],
}
