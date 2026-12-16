import React from 'react'

type HerbJsonLdProps = {
  title: string
  indications?: string | null
  recipe?: string | null
  contraindications?: string | null
  url: string
}

export function HerbJsonLd({ title, indications, recipe, contraindications, url }: HerbJsonLdProps) {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'MedicalEntity',
    name: title,
    description: indications || undefined,
    url: url,
    medicineSystem: 'Traditional Chinese Medicine', // можно заменить на 'Traditional Medicine'
    relevantSpecialty: 'Phytotherapy',
    // Дополнительные свойства, если есть
    ...(recipe && { 'recipe': recipe }),
    ...(contraindications && { 'contraindication': contraindications }),
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  )
}