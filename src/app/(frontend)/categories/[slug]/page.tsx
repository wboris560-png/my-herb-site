import { Breadcrumbs } from '@/components/Breadcrumbs'
import type { Metadata } from 'next'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import React from 'react'
import Link from 'next/link'
import { notFound } from 'next/navigation'

export const dynamic = 'force-static'
export const revalidate = 600

type Args = {
  params: Promise<{
    slug?: string
  }>
}

export default async function CategoryPage({ params: paramsPromise }: Args) {
  const { slug = '' } = await paramsPromise
  const decodedSlug = decodeURIComponent(slug)
  const payload = await getPayload({ config: configPromise })

  // 1. Находим болезнь по slug
  const categoryResult = await payload.find({
    collection: 'categories',
    where: {
      slug: { equals: decodedSlug },
    },
    limit: 1,
    pagination: false,
  })

  const category = categoryResult.docs[0]
  if (!category) {
    notFound()
  }

  // 2. Находим все травы, у которых в поле categories есть эта болезнь
  const postsResult = await payload.find({
    collection: 'posts',
    where: {
      categories: { in: [category.id] },
    },
    limit: 100,
    pagination: false,
  })

  const herbs = postsResult.docs

  return (
    <div className="pt-24 pb-24">
      <Breadcrumbs
  items={[
    { label: 'Болезни', href: '/categories' },
    { label: category.title },
  ]}
/>
      <div className="container mb-12">
        <div className="prose dark:prose-invert max-w-none">
          <h1>{category.title}</h1>
          {category.description && <p>{category.description}</p>}
          {category.symptoms && (
            <div className="mt-4">
              <h2 className="text-xl font-bold">Симптомы</h2>
              <p className="whitespace-pre-line">{category.symptoms}</p>
            </div>
          )}
        </div>
      </div>

      <div className="container">
        <h2 className="text-2xl font-bold mb-6">Травы, которые помогают</h2>
        {herbs.length === 0 ? (
          <p>Пока нет трав, связанных с этой болезнью.</p>
        ) : (
          <ul className="space-y-4">
            {herbs.map((herb) => (
              <li key={herb.id}>
                <Link href={`/posts/${herb.slug}`} className="text-blue-600 hover:underline text-lg">
                  {herb.title}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

export async function generateMetadata({ params: paramsPromise }: Args): Promise<Metadata> {
  const { slug = '' } = await paramsPromise
  const decodedSlug = decodeURIComponent(slug)
  const payload = await getPayload({ config: configPromise })

  const categoryResult = await payload.find({
    collection: 'categories',
    where: {
      slug: { equals: decodedSlug },
    },
    limit: 1,
    pagination: false,
  })

  const category = categoryResult.docs[0]
  if (!category) {
    return { title: 'Болезнь не найдена' }
  }

  return {
    title: `${category.title} — Лечебные травы`,
  }
}