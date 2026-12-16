import React from 'react'

type ConditionJsonLdProps = {
  title: string
  description?: string | null
  symptoms?: string | null
  url: string
}

export function ConditionJsonLd({ title, description, symptoms, url }: ConditionJsonLdProps) {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'MedicalCondition',
    name: title,
    description: description || undefined,
    url: url,
    ...(symptoms && { 'signOrSymptom': symptoms }),
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  )
}