import { useCallback, useEffect, useRef, useState, type CSSProperties, type Key, type ReactNode } from 'react'
import { Card } from 'antd'
import { useLocaleRouter } from '@/shared/hooks/use-locale-router'
import { useTranslationCustom } from '@/shared/hooks/use-translation-custom'
import { formatNumber } from '@/shared/lib/i18n/formatters'
import { SP_CONSTANT } from '@/shared/constants/localize'
import { ChevronLeftIcon, ChevronRightIcon } from '@/shared/icons'
import styles from './metric-card.module.scss'

export type MetricCardTone = 'default' | 'success' | 'info' | 'danger' | 'violet' | 'warning'
export type MetricCardValueFormat = 'auto' | 'currency' | 'none'

export interface MetricCardItem {
  key: Key
  title: ReactNode
  value: ReactNode
  description?: ReactNode
  icon?: ReactNode
  currencyProps?: Intl.NumberFormatOptions
  valueFormat?: MetricCardValueFormat
  tone?: MetricCardTone
}

export interface MetricCardProps {
  items: readonly MetricCardItem[]
  columns?: number
  gap?: number
  minItemWidth?: number
}

const nativeTitle = (value: ReactNode) =>
  typeof value === 'string' || typeof value === 'number' ? String(value) : undefined

const numericValue = (value: ReactNode) => {
  if (typeof value === 'number') return Number.isFinite(value) ? value : undefined
  if (typeof value !== 'string' || !value.trim()) return undefined
  const parsed = Number(value.trim())
  return Number.isFinite(parsed) ? parsed : undefined
}

export const MetricCard = ({ items, columns = 4, gap = 16, minItemWidth = 220 }: MetricCardProps) => {
  const trackRef = useRef<HTMLDivElement>(null)
  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(false)
  const { language } = useLocaleRouter()
  const { t } = useTranslationCustom({ keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.common })

  const updateScrollState = useCallback(() => {
    const track = trackRef.current
    if (!track) return
    setCanScrollLeft(track.scrollLeft > 1)
    setCanScrollRight(track.scrollLeft < track.scrollWidth - track.clientWidth - 1)
  }, [])

  useEffect(() => {
    const track = trackRef.current
    if (!track) return
    updateScrollState()
    const observer = new ResizeObserver(updateScrollState)
    observer.observe(track)
    track.addEventListener('scroll', updateScrollState, { passive: true })
    return () => {
      observer.disconnect()
      track.removeEventListener('scroll', updateScrollState)
    }
  }, [items, updateScrollState])

  const scroll = (direction: -1 | 1) => {
    const track = trackRef.current
    if (!track) return
    const firstCard = track.firstElementChild as HTMLElement | null
    track.scrollBy({ left: direction * ((firstCard?.offsetWidth ?? minItemWidth) + gap), behavior: 'smooth' })
  }

  const style = {
    '--mc-item-width': `calc((100% - ${Math.max(0, gap) * (Math.max(1, columns) - 1)}px) / ${Math.max(1, columns)})`,
    '--mc-gap': `${Math.max(0, gap)}px`,
    '--mc-min-item-width': `${Math.max(1, minItemWidth)}px`,
  } as CSSProperties

  return (
    <div className={styles.root} style={style}>
      <div className={styles.track} ref={trackRef}>
        {items.map(({ key, title, value, description, icon, currencyProps, valueFormat = 'auto', tone = 'default' }) => {
          const number = numericValue(value)
          const useCurrency = valueFormat === 'currency' || (valueFormat === 'auto' && typeof value === 'number')
          const displayValue = useCurrency && number !== undefined
            ? formatNumber(number, language, { style: 'currency', currency: 'VND', ...currencyProps })
            : value

          return (
            <Card key={key} className={`${styles.item} ${styles[tone]}`}>
              <div className={styles.heading}>
                {icon && <span className={styles.icon}>{icon}</span>}
                <span className={styles.title} title={nativeTitle(title)}>{title}</span>
              </div>
              <span className={styles.value}>{displayValue}</span>
              {description != null && <span className={styles.description} title={nativeTitle(description)}>{description}</span>}
            </Card>
          )
        })}
      </div>
      {canScrollLeft && (
        <button aria-label={t('components.metricCard.scrollLeft')} className={`${styles.arrow} ${styles.arrowLeft}`} onClick={() => scroll(-1)} type="button">
          <ChevronLeftIcon aria-hidden focusable={false} />
        </button>
      )}
      {canScrollRight && (
        <button aria-label={t('components.metricCard.scrollRight')} className={`${styles.arrow} ${styles.arrowRight}`} onClick={() => scroll(1)} type="button">
          <ChevronRightIcon aria-hidden focusable={false} />
        </button>
      )}
    </div>
  )
}
