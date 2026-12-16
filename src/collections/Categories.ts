import type { CollectionConfig } from 'payload'

import { anyone } from '../access/anyone'
import { authenticated } from '../access/authenticated'
import { slugField } from 'payload'

export const Categories: CollectionConfig = {
  slug: 'categories',
  labels: {
    singular: 'Болезнь',
    plural: 'Болезни',
  },
  access: {
    create: authenticated,
    delete: authenticated,
    read: anyone,
    update: authenticated,
  },
  admin: {
    useAsTitle: 'title',
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
    },
{
      name: 'description',
      type: 'textarea',
      label: 'Описание болезни',
      admin: {
        description: 'Краткое описание: что это за болезнь, чем характеризуется.',
      },
    },
    {
      name: 'symptoms',
      type: 'textarea',
      label: 'Симптомы',
      admin: {
        description: 'Например: кашель, насморк, повышение температуры, боль в горле.',
      },
    },
    slugField({
      position: undefined,
    }),
  ],
}
