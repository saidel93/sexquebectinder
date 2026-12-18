import type { Metadata } from 'next'
import Link from 'next/link'
import {
  ALL_PROFILES_QUERY,
  ALL_CATEGORIES_QUERY,
  ALL_CITIES_QUERY,
  safeFetch,
  shuffle,
} from '@/lib/sanity'
import ProfileCard from '@/components/ProfileCard'
import { getTexts, makeT, fill, uiOnly } from '@/lib/texts'
import type { Profile, Categorie, Ville } from '@/lib/types'

export const dynamic = 'force-dynamic'

type SP = { cat?: string; q?: string; ville?: string }

/* ───────────────────────────────────────────── */
/* SEO                                          */
/* ───────────────────────────────────────────── */

export async function generateMetadata({ searchParams }: { searchParams: SP }): Promise<Metadata> {
  const tx = await getTexts()

  let title = fill(tx.seoAnnoncesTitle, {}, tx)
  let description = fill(tx.seoAnnoncesDescription, {}, tx)

  if (searchParams.q) {
    title = fill(tx.seoSearchTitle, { q: searchParams.q }, tx)
    description = fill(tx.seoSearchDescription, { q: searchParams.q }, tx)
  }

  return {
    title,
    description,
    alternates: { canonical: '/annonces' },
    // Filtered / search pages should not be indexed separately
    robots: searchParams.q || searchParams.cat || searchParams.ville ? { index: false, follow: true } : undefined,
  }
}

/* ───────────────────────────────────────────── */
/* PAGE                                         */
/* ───────────────────────────────────────────── */

export default async function AnnoncesPage({ searchParams }: { searchParams: SP }) {
  const [allProfiles, cats, cities, tx] = await Promise.all([
    safeFetch<Profile[]>(ALL_PROFILES_QUERY, {}, []),
    safeFetch<Categorie[]>(ALL_CATEGORIES_QUERY, {}, []),
    safeFetch<Ville[]>(ALL_CITIES_QUERY, {}, []),
    getTexts(),
  ])
  const texts = uiOnly(tx)
  const t = makeT(texts)

  let profiles = allProfiles

  if (searchParams.cat) {
    profiles = profiles.filter((p) => p.categorie?.slug?.current === searchParams.cat)
  }

  if (searchParams.ville) {
    profiles = profiles.filter((p) => p.ville?.slug?.current === searchParams.ville)
  }

  if (searchParams.q) {
    const q = searchParams.q.toLowerCase().trim()
    profiles = profiles.filter(
      (p) =>
        p.nom?.toLowerCase().includes(q) ||
        p.tagline?.toLowerCase().includes(q) ||
        p.bio?.toLowerCase().includes(q) ||
        p.categorie?.nom?.toLowerCase().includes(q) ||
        p.ville?.nom?.toLowerCase().includes(q) ||
        p.tags?.some((t) => t.toLowerCase().includes(q))
    )
  }

  profiles = shuffle(profiles)

  const activeCat = cats.find((c) => c.slug.current === searchParams.cat)
  const activeVille = cities.find((c) => c.slug.current === searchParams.ville)

  const pill = (active: boolean): React.CSSProperties => ({
    padding: '7px 14px',
    borderRadius: 50,
    background: active ? 'rgba(225,29,72,.15)' : 'rgba(255,255,255,.04)',
    border: active ? '1px solid rgba(225,29,72,.35)' : '1px solid rgba(255,255,255,.07)',
    color: active ? '#fb7185' : '#9ba3af',
    fontSize: '.82rem',
    fontWeight: 600,
    textDecoration: 'none',
    whiteSpace: 'nowrap',
  })

  const title = activeCat
    ? `${activeCat.emoji ?? ''} ${activeCat.nom}`
    : activeVille
      ? `📍 ${activeVille.nom}`
      : t('annoncesTitle')

  return (
    <div style={{ position: 'relative', zIndex: 1 }}>
      {/* HEADER */}
      <div style={{ padding: '36px 0 24px', borderBottom: '1px solid rgba(255,255,255,.06)', marginBottom: 24 }}>
        <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 20px' }}>
          <h1 style={{ fontSize: '2rem', color: 'white' }}>{title}</h1>

          <p style={{ color: '#7c8590' }}>
            {t(profiles.length === 1 ? 'countOne' : 'countMany', { count: profiles.length })}
            {searchParams.q ? ` ${t('searchFor', { q: searchParams.q })}` : ''}
          </p>
        </div>
      </div>

      <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 20px 60px' }}>
        {/* CITY FILTER */}
        {cities.length > 0 && (
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
            <Link href="/annonces" style={pill(!searchParams.ville)}>
              📍 {t('filterAllCities')}
            </Link>
            {cities.map((c) => (
              <Link key={c._id} href={`/annonces?ville=${c.slug.current}`} style={pill(searchParams.ville === c.slug.current)}>
                {c.nom}
              </Link>
            ))}
          </div>
        )}

        {/* CATEGORY FILTER */}
        {cats.length > 0 && (
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 24 }}>
            <Link href="/annonces" style={pill(!searchParams.cat)}>
              {t('annoncesAll', { count: allProfiles.length })}
            </Link>
            {cats.map((c) => (
              <Link key={c._id} href={`/annonces?cat=${c.slug.current}`} style={pill(searchParams.cat === c.slug.current)}>
                {c.emoji} {c.nom} ({c.profileCount || 0})
              </Link>
            ))}
          </div>
        )}

        {/* PROFILES */}
        {profiles.length > 0 ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(160px,1fr))', gap: 16 }}>
            {profiles.map((p) => (
              <ProfileCard key={p._id} p={p} texts={texts} />
            ))}
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '80px 0', color: '#7c8590' }}>
            {t('annoncesEmpty')}{' '}
            <Link href="/annonces" style={{ color: '#fb7185' }}>
              {t('annoncesEmptyLink')}
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
