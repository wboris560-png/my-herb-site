import { Breadcrumbs } from '@/components/Breadcrumbs'
import type { Metadata } from 'next'

import { RelatedPosts } from '@/blocks/RelatedPosts/Component'
import { PayloadRedirects } from '@/components/PayloadRedirects'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { draftMode } from 'next/headers'
import React, { cache } from 'react'
import RichText from '@/components/RichText'

import type { Post } from '@/payload-types'

import { PostHero } from '@/heros/PostHero'
import { generateMeta } from '@/utilities/generateMeta'
import PageClient from './page.client'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { HerbJsonLd } from '@/components/HerbJsonLd'

export async function generateStaticParams() {
  const payload = await getPayload({ config: configPromise })
  const posts = await payload.find({
    collection: 'posts',
    draft: false,
    limit: 1000,
    overrideAccess: false,
    pagination: false,
    select: {
      slug: true,
    },
  })

  // Отбрасываем записи без слага, чтобы не ломать сборку
  const params = posts.docs
    .filter((post) => typeof post.slug === 'string' && post.slug.length > 0)
    .map(({ slug }) => {
      return { slug: slug as string }
    })

  return params
}

type Args = {
  params: Promise<{
    slug?: string
  }>
}

export default async function Post({ params: paramsPromise }: Args) {
  const { isEnabled: draft } = await draftMode()
  const { slug = '' } = await paramsPromise
  // Decode to support slugs with special characters
  const decodedSlug = decodeURIComponent(slug)
  const url = '/posts/' + decodedSlug
  const post = await queryPostBySlug({ slug: decodedSlug })

  if (!post) return <PayloadRedirects url={url} />

  return (
  <article className="pt-16 pb-16">
    <HerbJsonLd
      title={post.title}
      indications={post.indications}
      recipe={post.recipe}
      contraindications={post.contraindications}
      url={`${process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'}/posts/${post.slug}`}
    />
    <PageClient />

      {/* Allows redirects for valid pages too */}
      <PayloadRedirects disableNotFound url={url} />

      {draft && <LivePreviewListener />}

      <PostHero post={post} />
      <Breadcrumbs
  items={[
    { label: 'Травы', href: '/posts' },
    { label: post.title },
  ]}
/>

      {post.gallery && post.gallery.length > 0 && (
        <>
          {/* Обложка — первое фото крупно */}
          {(() => {
            const firstImage = post.gallery[0]?.image
            if (!firstImage || typeof firstImage !== 'object') return null
            return (
              <div className="mx-auto mt-8 px-4" style={{ maxWidth: '28rem' }}>
                <img
                  src={firstImage.url || ''}
                  alt={firstImage.alt || 'Главное фото травы'}
                  className="w-full max-h-[500px] object-cover rounded-lg shadow"
                />
              </div>
            )
          })()}

          {/* Галерея — остальные фото (со второго) */}
          {post.gallery.length > 1 && (
            <div className="container max-w-[48rem] mx-auto mt-8 px-4">
              <div className="flex flex-wrap justify-center gap-4">
                {post.gallery.slice(1).map((item, index) => {
                  const image = item.image
                  if (!image || typeof image !== 'object') return null
                  return (
                    <div key={index} className="rounded-lg overflow-hidden shadow w-48">
                      <img
                        src={image.url || ''}
                        alt={image.alt || 'Фото травы'}
                        className="w-full h-48 object-cover"
                      />
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </>
      )}
      <div className="flex flex-col items-center gap-4 pt-8">
        <div className="container px-4">
          <RichText className="max-w-[48rem] mx-auto" data={post.content} enableGutter={false} />
          
           {post.indications && (
            <div className="max-w-[48rem] mx-auto mt-8 px-4">
              <h2 className="text-2xl font-bold mb-2">Показания к применению</h2>
              <p className="whitespace-pre-line">{post.indications}</p>
            </div>
          )}

          {post.recipe && (
            <div className="max-w-[48rem] mx-auto mt-8 px-4">
              <h2 className="text-2xl font-bold mb-2">Рецепт (настой, отвар)</h2>
              <p className="whitespace-pre-line">{post.recipe}</p>
            </div>
          )}

          {post.contraindications && (
            <div className="max-w-[48rem] mx-auto mt-8 px-4">
              <h2 className="text-2xl font-bold mb-2">Противопоказания</h2>
              <p className="whitespace-pre-line">{post.contraindications}</p>
            </div>
          )}
           {post.categories && post.categories.length > 0 && (
            <div className="max-w-[48rem] mx-auto mt-8 px-4">
              <h2 className="text-2xl font-bold mb-2">Помогает при</h2>
              <ul className="list-disc list-inside space-y-1">
                {post.categories.map((category, index) => {
                  if (typeof category === 'object' && category !== null) {
                    return (
                      <li key={index}>
                        <a
                          href={`/categories/${category.slug}`}
                          className="text-blue-600 hover:underline"
                        >
                          {category.title}
                        </a>
                      </li>
                    )
                  }
                  return null
                })}
              </ul>
            </div>
          )}
          {post.relatedPosts && post.relatedPosts.length > 0 && (
            <RelatedPosts
              className="mt-12 max-w-[52rem] lg:grid lg:grid-cols-subgrid col-start-1 col-span-3 grid-rows-[2fr]"
              docs={post.relatedPosts.filter((post) => typeof post === 'object')}
            />
          )}
        </div>
      </div>
    </article>
  )
}

export async function generateMetadata({ params: paramsPromise }: Args): Promise<Metadata> {
  const { slug = '' } = await paramsPromise
  // Decode to support slugs with special characters
  const decodedSlug = decodeURIComponent(slug)
  const post = await queryPostBySlug({ slug: decodedSlug })

  return generateMeta({ doc: post })
}

const queryPostBySlug = cache(async ({ slug }: { slug: string }) => {
  const { isEnabled: draft } = await draftMode()

  const payload = await getPayload({ config: configPromise })

  const result = await payload.find({
    collection: 'posts',
    draft,
    limit: 1,
    overrideAccess: draft,
    pagination: false,
    where: {
      slug: {
        equals: slug,
      },
    },
  })

  return result.docs?.[0] || null
})
