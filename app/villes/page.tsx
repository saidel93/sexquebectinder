import type { Metadata } from 'next'
import Link from 'next/link'
import { ALL_CITIES_QUERY, ALL_PROFILES_QUERY, safeFetch } from '@/lib/sanity'
import { getTexts, makeT, uiOnly } from '@/lib/texts'
import type { Profile, Ville } from '@/lib/types'

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  const tx = await getTexts()
  return {
    title: tx.navVilles ? `${tx.navVilles} – ${tx.siteName}` : 'Villes',
    description: tx.villesSubtitle,
    alternates: { canonical: '/villes' },
  }
}

export default async function VillesPage() {
  const [cities, profiles, tx] = await Promise.all([
    safeFetch<Ville[]>(ALL_CITIES_QUERY, {}, []),
    safeFetch<Profile[]>(ALL_PROFILES_QUERY, {}, []),
    getTexts(),
  ])
  const texts = uiOnly(tx)
  const t = makeT(texts)

  return (
    <div style={{ maxWidth: 1000, margin: '0 auto', padding: '36px 20px 60px', position: 'relative', zIndex: 1 }}>
      <h1 style={{ fontSize: '2rem', color: 'white', marginBottom: 8 }}>📍 {t('villesTitle')}</h1>
      <p style={{ color: '#7c8590', marginBottom: 24 }}>{t('villesSubtitle')}</p>

      {cities.length > 0 ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(200px,1fr))', gap: 12 }}>
          {cities.map((c) => {
            const count = profiles.filter((p) => p.ville?.slug?.current === c.slug.current).length
            return (
              <Link
                key={c._id}
                href={`/annonces?ville=${c.slug.current}`}
                style={{
                  display: 'block',
                  padding: '14px 16px',
                  borderRadius: 12,
                  background: 'rgba(21,25,32,.95)',
                  border: '1px solid rgba(255,255,255,.07)',
                  color: 'white',
                  textDecoration: 'none',
                }}
              >
                <div style={{ fontWeight: 700 }}>{c.nom}</div>
                <div style={{ color: '#7c8590', fontSize: '.8rem', marginTop: 4 }}>
                  {t(count === 1 ? 'countOne' : 'countMany', { count })}
                </div>
              </Link>
            )
          })}
        </div>
      ) : (
        <p style={{ color: '#7c8590' }}>{t('villesEmpty')}</p>
      )}
    </div>
  )
}
