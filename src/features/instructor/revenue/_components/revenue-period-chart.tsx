import { useRender } from '@/shared/hooks/use-render'
import type { CSSProperties } from 'react'
import { Empty } from 'antd'
import type { InstructorRevenueByPeriodResponse } from '@/entities/viewmodels/instructor-report-response'
import type { SupportedLanguage } from '@/shared/lib/i18n/languages'
import { formatNumber } from '@/shared/lib/i18n/formatters'
import styles from './revenue-period-chart.module.scss'

interface RevenuePeriodChartProps {
  ariaLabel: string
  courseLabel: string
  emptyLabel: string
  examLabel: string
  formatPeriod: (period: string) => string
  language: SupportedLanguage
  ordersLabel: string
  points: readonly InstructorRevenueByPeriodResponse[]
}

export const RevenuePeriodChart = ({
  ariaLabel,
  courseLabel,
  emptyLabel,
  examLabel,
  formatPeriod,
  language,
  ordersLabel,
  points,
}: RevenuePeriodChartProps) => {
  const { renderCurrency } = useRender()
  if (points.length === 0) {
    return (
      <Empty
        className={styles.empty}
        description={emptyLabel}
        image={Empty.PRESENTED_IMAGE_SIMPLE}
      />
    )
  }

  const maximum = Math.max(
    1,
    ...points.flatMap((point) => [point.courseRevenue, point.examRevenue]),
  )

  const heightOf = (value: number) =>
    value <= 0 ? '0%' : `${Math.max(3, (value / maximum) * 100)}%`

  return (
    <figure className={styles.figure}>
      <div className={styles.legend} aria-hidden="true">
        <span><i className={styles.courseLegend} />{courseLabel}</span>
        <span><i className={styles.examLegend} />{examLabel}</span>
      </div>
      <div className={styles.scroller}>
        <div
          aria-label={ariaLabel}
          className={styles.plot}
          role="img"
        >
          {points.map((point) => {
            const label = formatPeriod(point.period)
            const title = [
              label,
              `${courseLabel}: ${renderCurrency({ value: point.courseRevenue, showUnit: true })}`,
              `${examLabel}: ${renderCurrency({ value: point.examRevenue, showUnit: true })}`,
              `${ordersLabel}: ${formatNumber(point.ordersCount, language)}`,
            ].join(' · ')

            return (
              <div className={styles.group} key={point.period} title={title}>
                <div className={styles.track}>
                  <i
                    className={`${styles.bar} ${styles.courseBar}`}
                    style={{
                      '--revenue-height': heightOf(point.courseRevenue),
                    } as CSSProperties}
                  />
                  <i
                    className={`${styles.bar} ${styles.examBar}`}
                    style={{
                      '--revenue-height': heightOf(point.examRevenue),
                    } as CSSProperties}
                  />
                </div>
                <b>{formatNumber(point.ordersCount, language)}</b>
                <span>{label}</span>
              </div>
            )
          })}
        </div>
      </div>
    </figure>
  )
}
