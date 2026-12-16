import type { Metadata } from 'next'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import React from 'react'
import Link from 'next/link'

export const dynamic = 'force-static'
export const revalidate = 600

export default async function HomePage() {
  const payload = await getPayload({ config: configPromise })

  // Загружаем последние травы
  const posts = await payload.find({
    collection: 'posts',
    limit: 6,
    pagination: false,
    sort: '-createdAt',
  })

  // Загружаем болезни
  const categories = await payload.find({
    collection: 'categories',
    limit: 6,
    pagination: false,
  })

  return (
    <div className="pt-24 pb-24">
      <div className="container mb-16">
        <div className="prose dark:prose-invert max-w-none">
          <h1>Лечебные травы</h1>
          <p>
            Добро пожаловать на сайт о лечебных травах. Здесь вы найдёте информацию о том,
            какие травы помогают при различных болезнях, как приготовить настои и отвары,
            и какие есть противопоказания.
          </p>
        </div>
      </div>

      <div className="container mb-16">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">Последние травы</h2>
          <Link href="/posts" className="text-blue-600 hover:underline">
            Все травы →
          </Link>
        </div>
        {posts.docs.length === 0 ? (
          <p>Пока нет трав.</p>
        ) : (
          <ul className="space-y-4">
            {posts.docs.map((post) => (
              <li key={post.id}>
                <Link href={`/posts/${post.slug}`} className="text-lg text-blue-600 hover:underline">
                  {post.title}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="container">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">Болезни</h2>
          <Link href="/categories" className="text-blue-600 hover:underline">
            Все болезни →
          </Link>
        </div>
        {categories.docs.length === 0 ? (
          <p>Пока нет болезней.</p>
        ) : (
          <ul className="space-y-4">
            {categories.docs.map((category) => (
              <li key={category.id}>
                <Link href={`/categories/${category.slug}`} className="text-lg text-blue-600 hover:underline">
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
    title: 'Лечебные травы — полезная информация',
    description: 'Сайт о лечебных травах: показания, рецепты настоев и отваров, противопоказания.',
  }
}