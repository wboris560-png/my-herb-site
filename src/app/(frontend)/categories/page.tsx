import type { Metadata } from 'next'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import React from 'react'
import Link from 'next/link'

export const dynamic = 'force-static'
export const revalidate = 600

export default async function CategoriesPage() {
  const payload = await getPayload({ config: configPromise })

  const categories = await payload.find({
    collection: 'categories',
    limit: 100,
    pagination: false,
  })

  return (
    <div className="pt-24 pb-24">
      <div className="container mb-16">
        <div className="prose dark:prose-invert max-w-none">
          <h1>Болезни</h1>
        </div>
      </div>

      <div className="container">
        {categories.docs.length === 0 ? (
          <p>Пока нет болезней.</p>
        ) : (
          <ul className="space-y-4">
            {categories.docs.map((category) => (
              <li key={category.id}>
                <Link href={`/categories/${category.slug}`} className="text-blue-600 hover:underline">
                  {category.title}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

export function generateMetadata(): Metadata {
  return {
    title: 'Болезни — Лечебные травы',
  }
}