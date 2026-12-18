'use client'

import { useMemo, useState } from 'react'
import SwipeDeck, { type SwipeCard } from './SwipeDeck'
import { makeT, type UiTexts } from '@/lib/fill'

export type CityOption = { slug: string; nom: string; count: number }
type Gender = 'femme' | 'homme' | 'tous'

const AGES = Array.from({ length: 63 }, (_, i) => i + 18) // 18 → 80

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: '.72rem',
  color: '#7c8590',
  marginBottom: 4,
  textTransform: 'uppercase',
  letterSpacing: '.04em',
}

const selectStyle: React.CSSProperties = {
  width: '100%',
  padding: '9px 10px',
  borderRadius: 10,
  background: '#151920',
  border: '1px solid rgba(255,255,255,.1)',
  color: 'white',
  fontSize: '.9rem',
}

/**
 * Home page: filters (gender, city, age range) on top of the swipe deck.
 * Filtering happens in the browser, so changing a filter is instant.
 */
export default function SwipeHome({
  cards,
  cities,
  texts,
}: {
  cards: SwipeCard[]
  cities: CityOption[]
  texts: UiTexts
}) {
  const t = makeT(texts)
  const [gender, setGender] = useState<Gender>('femme')
  const [city, setCity] = useState('')
  const [ageMin, setAgeMin] = useState(18)
  const [ageMax, setAgeMax] = useState(80)

  const filtered = useMemo(
    () =>
      cards.filter(
        (c) =>
          (gender === 'tous' || c.genre === gender) &&
          (!city || c.citySlug === city) &&
          (c.age === undefined || (c.age >= ageMin && c.age <= ageMax))
      ),
    [cards, gender, city, ageMin, ageMax]
  )

  // Changing any filter restarts the deck from the first profile
  const deckKey = `${gender}|${city}|${ageMin}|${ageMax}`

  const reset = () => {
    setGender('femme')
    setCity('')
    setAgeMin(18)
    setAgeMax(80)
  }

  return (
    <div>
      {/* FILTERS */}
      <div
        style={{
          maxWidth: 520,
          margin: '0 auto 18px',
          background: 'rgba(21,25,32,.95)',
          border: '1px solid rgba(255,255,255,.07)',
          borderRadius: 14,
          padding: 14,
        }}
      >
        <div style={{ color: 'white', fontWeight: 700, marginBottom: 10, fontSize: '.95rem' }}>
          🎛️ {t('filterTitle')}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <div>
            <label style={labelStyle} htmlFor="f-gender">{t('filterGender')}</label>
            <select id="f-gender" style={selectStyle} value={gender} onChange={(e) => setGender(e.target.value as Gender)}>
              <option value="femme">{t('filterWomen')}</option>
              <option value="homme">{t('filterMen')}</option>
              <option value="tous">{t('filterAll')}</option>
            </select>
          </div>

          <div>
            <label style={labelStyle} htmlFor="f-city">{t('filterCity')}</label>
            <select id="f-city" style={selectStyle} value={city} onChange={(e) => setCity(e.target.value)}>
              <option value="">{t('filterAllCities')}</option>
              {cities.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.nom} ({c.count})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label style={labelStyle} htmlFor="f-agemin">{t('filterAgeMin')}</label>
            <select
              id="f-agemin"
              style={selectStyle}
              value={ageMin}
              onChange={(e) => {
                const v = Number(e.target.value)
                setAgeMin(v)
                if (v > ageMax) setAgeMax(v)
              }}
            >
              {AGES.map((a) => (
                <option key={a} value={a}>{a}</option>
              ))}
            </select>
          </div>

          <div>
            <label style={labelStyle} htmlFor="f-agemax">{t('filterAgeMax')}</label>
            <select
              id="f-agemax"
              style={selectStyle}
              value={ageMax}
              onChange={(e) => {
                const v = Number(e.target.value)
                setAgeMax(v)
                if (v < ageMin) setAgeMin(v)
              }}
            >
              {AGES.map((a) => (
                <option key={a} value={a}>{a}</option>
              ))}
            </select>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginTop: 12, flexWrap: 'wrap' }}>
          <span style={{ color: '#9ba3af', fontSize: '.8rem' }}>
            {filtered.length === 1 ? t('filterCountOne') : t('filterCount', { count: filtered.length })}
          </span>
          <button
            type="button"
            onClick={reset}
            style={{
              background: 'rgba(255,255,255,.05)',
              border: '1px solid rgba(255,255,255,.1)',
              color: 'white',
              borderRadius: 10,
              padding: '6px 12px',
              fontSize: '.8rem',
              cursor: 'pointer',
            }}
          >
            {t('filterReset')}
          </button>
        </div>
      </div>

      {/* DECK */}
      {filtered.length > 0 ? (
        <SwipeDeck key={deckKey} cards={filtered} totalProfiles={cards.length} texts={texts} />
      ) : (
        <div style={{ textAlign: 'center', padding: '40px 0', color: '#7c8590' }}>
          <div style={{ fontSize: '2.2rem', marginBottom: 8 }}>🔎</div>
          <p>{t('filterNoResult')}</p>
        </div>
      )}
    </div>
  )
}
