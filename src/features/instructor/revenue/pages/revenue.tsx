import type { SupportedLanguage } from '@/shared/lib/i18n/languages'
import { useRender } from '@/shared/hooks/use-render'
import { useMemo, useState, type ReactNode } from 'react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { Empty, Skeleton } from 'antd'
import dayjs, { type Dayjs } from 'dayjs'
import type { InstructorReportPeriod } from '@/entities/dtos/instructor-report-request'
import { instructorReportQueryOptions } from '@/entities/queries/payment-module/instructor-report.query'
import { Button } from '@/shared/components/button/button'
import { ApiErrorState } from '@/shared/components/api-error-state/api-error-state'
import { AppDatePicker } from '@/shared/components/date-picker/app-date-picker'
import { AppInput } from '@/shared/components/input/app-input'
import { MetricCard } from '@/shared/components/metric-card/metric-card'
import type { MetricCardItem } from '@/shared/components/metric-card/metric-card-props'
import { AppPagination } from '@/shared/components/pagination/app-pagination'
import { AppSelect } from '@/shared/components/select/app-select'
import { Table, type TableProps } from '@/shared/components/table/table'
import { Tabs } from '@/shared/components/tabs/tabs'
import { SP_CONSTANT } from '@/shared/constants/localize'
import { PAGINATION_CONFIG } from '@/shared/constants/pagination'
import { useLocaleRouter } from '@/shared/hooks/use-locale-router'
import { useTranslationCustom } from '@/shared/hooks/use-translation-custom'
import {
  BookOpenIcon,
  ChartLineIcon,
  CreditCard01Icon,
  DownloadIcon,
  FileDocumentIcon,
  InfoIcon,
  ShoppingBag01Icon,
  UsersIcon,
} from '@/shared/icons'
import { formatDate, formatNumber } from '@/shared/lib/i18n/formatters'
import { RevenuePeriodChart } from '../_components/revenue-period-chart'
import styles from './revenue.module.scss'

const DATE_FORMAT = 'YYYY-MM-DD'
const PAGE_SIZE = PAGINATION_CONFIG.pageSize.default

type DatePreset = 'last7Days' | 'last30Days' | 'currentYear' | 'allTime' | 'custom'
type ContentTab = 'courses' | 'exams'
type SortMode = 'revenue' | 'enrollments' | 'title'

interface DateRange {
  fromDate: string | null
  toDate: string | null
}

interface RevenueRow {
  averageRevenue: number
  id: number
  key: string
  price: number
  title: string
  totalEnrollments: number
  totalRevenue: number
  type: ContentTab
}

const getPresetRange = (preset: DatePreset): DateRange => {
  const today = dayjs().startOf('day')

  if (preset === 'last7Days') {
    return {
      fromDate: today.subtract(6, 'day').format(DATE_FORMAT),
      toDate: today.format(DATE_FORMAT),
    }
  }
  if (preset === 'currentYear') {
    return {
      fromDate: today.startOf('year').format(DATE_FORMAT),
      toDate: today.format(DATE_FORMAT),
    }
  }
  if (preset === 'allTime') return { fromDate: null, toDate: null }

  return {
    fromDate: today.subtract(29, 'day').format(DATE_FORMAT),
    toDate: today.format(DATE_FORMAT),
  }
}

const csvCell = (value: string | number) =>
  `"${String(value).replaceAll('"', '""')}"`

const InstructorRevenuePage = () => {
  const { renderCurrency } = useRender()
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.instructorRevenue,
  })
  const { language } = useLocaleRouter()
  const [preset, setPreset] = useState<DatePreset>('last30Days')
  const [range, setRange] = useState<DateRange>(() =>
    getPresetRange('last30Days'),
  )
  const [period, setPeriod] = useState<InstructorReportPeriod>('daily')
  const [activeTab, setActiveTab] = useState<ContentTab>('courses')
  const [search, setSearch] = useState('')
  const [sortMode, setSortMode] = useState<SortMode>('revenue')
  const [page, setPage] = useState(PAGINATION_CONFIG.initialPage)

  const dateRequest = useMemo(
    () => ({ fromDate: range.fromDate, toDate: range.toDate }),
    [range.fromDate, range.toDate],
  )

  const summaryQuery = useQuery({
    ...instructorReportQueryOptions.getRevenueSummary(dateRequest),
    placeholderData: keepPreviousData,
  })
  const periodQuery = useQuery({
    ...instructorReportQueryOptions.getRevenueByPeriod({
      ...dateRequest,
      period,
    }),
    placeholderData: keepPreviousData,
  })
  const courseQuery = useQuery({
    ...instructorReportQueryOptions.getRevenueByCourse(dateRequest),
    placeholderData: keepPreviousData,
  })
  const examQuery = useQuery({
    ...instructorReportQueryOptions.getRevenueByExam(dateRequest),
    placeholderData: keepPreviousData,
  })

  const summary = summaryQuery.data
  const courses = useMemo(() => courseQuery.data ?? [], [courseQuery.data])
  const exams = useMemo(() => examQuery.data ?? [], [examQuery.data])
  const periodPoints = periodQuery.data ?? []
  const queries = [summaryQuery, periodQuery, courseQuery, examQuery]
  const isInitialLoading = queries.some((query) => query.isPending)
  const isFetching = queries.some((query) => query.isFetching)
  const hasError = queries.some((query) => query.isError)

  const presetOptions = useMemo(
    () => [
      { value: 'last7Days', label: t('filters.presets.last7Days') },
      { value: 'last30Days', label: t('filters.presets.last30Days') },
      { value: 'currentYear', label: t('filters.presets.currentYear') },
      { value: 'allTime', label: t('filters.presets.allTime') },
      { value: 'custom', label: t('filters.presets.custom') },
    ],
    [t],
  )
  const periodOptions = useMemo(
    () => [
      { value: 'daily', label: t('filters.periods.daily') },
      { value: 'weekly', label: t('filters.periods.weekly') },
      { value: 'monthly', label: t('filters.periods.monthly') },
    ],
    [t],
  )
  const sortOptions = useMemo(
    () => [
      { value: 'revenue', label: t('details.sort.revenue') },
      { value: 'enrollments', label: t('details.sort.enrollments') },
      { value: 'title', label: t('details.sort.title') },
    ],
    [t],
  )

  const pickerValue: [Dayjs, Dayjs] | null =
    range.fromDate && range.toDate
      ? [dayjs(range.fromDate), dayjs(range.toDate)]
      : null

  const applyPreset = (value: DatePreset) => {
    setPreset(value)
    if (value !== 'custom') {
      setRange(getPresetRange(value))
      setPeriod(
        value === 'currentYear' || value === 'allTime' ? 'monthly' : 'daily',
      )
      setPage(PAGINATION_CONFIG.initialPage)
    }
  }

  const changeRange = (dates: null | [Dayjs | null, Dayjs | null]) => {
    if (!dates?.[0] || !dates[1]) return
    setPreset('custom')
    setRange({
      fromDate: dates[0].format(DATE_FORMAT),
      toDate: dates[1].format(DATE_FORMAT),
    })
    const rangeDays = dates[1].diff(dates[0], 'day') + 1
    setPeriod(rangeDays <= 45 ? 'daily' : rangeDays <= 180 ? 'weekly' : 'monthly')
    setPage(PAGINATION_CONFIG.initialPage)
  }

  const courseRows = useMemo(
    () => courses.map((item): RevenueRow => ({
      averageRevenue: item.totalEnrollments > 0
        ? item.totalRevenue / item.totalEnrollments
        : 0,
      id: item.courseId,
      key: `course-${item.courseId}`,
      price: item.price,
      title: item.title,
      totalEnrollments: item.totalEnrollments,
      totalRevenue: item.totalRevenue,
      type: 'courses',
    })),
    [courses],
  )
  const examRows = useMemo(
    () => exams.map((item): RevenueRow => ({
      averageRevenue: item.totalEnrollments > 0
        ? item.totalRevenue / item.totalEnrollments
        : 0,
      id: item.examId,
      key: `exam-${item.examId}`,
      price: item.price,
      title: item.title,
      totalEnrollments: item.totalEnrollments,
      totalRevenue: item.totalRevenue,
      type: 'exams',
    })),
    [exams],
  )

  const filteredRows = useMemo(() => {
    const keyword = search.trim().toLocaleLowerCase(language)
    const rows = (activeTab === 'courses' ? courseRows : examRows)
      .filter((item) => !keyword || item.title.toLocaleLowerCase(language).includes(keyword))
      .slice()

    return rows.sort((left, right) => {
      if (sortMode === 'title') return left.title.localeCompare(right.title, language)
      if (sortMode === 'enrollments') {
        return right.totalEnrollments - left.totalEnrollments
      }
      return right.totalRevenue - left.totalRevenue
    })
  }, [activeTab, courseRows, examRows, language, search, sortMode])

  const visibleRows = filteredRows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const totalEnrollments = summary
    ? summary.totalCourseEnrollments + summary.totalExamEnrollments
    : 0
  const averageOrderValue = summary && summary.totalOrders > 0
    ? summary.totalRevenue / summary.totalOrders
    : 0

  const metrics: MetricCardItem[] = summary
    ? [
        {
          key: 'revenue',
          title: t('kpis.revenue.title'),
          value: summary.totalRevenue,
          valueFormat: 'currency',
          description: t('kpis.revenue.description'),
          icon: <CreditCard01Icon aria-hidden focusable={false} />,
          tone: 'warning',
        },
        {
          key: 'orders',
          title: t('kpis.orders.title'),
          value: formatNumber(summary.totalOrders, language),
          valueFormat: 'none',
          description: t('kpis.orders.description'),
          icon: <ShoppingBag01Icon aria-hidden focusable={false} />,
          tone: 'info',
        },
        {
          key: 'enrollments',
          title: t('kpis.enrollments.title'),
          value: formatNumber(totalEnrollments, language),
          valueFormat: 'none',
          description: t('kpis.enrollments.description', {
            courses: formatNumber(summary.totalCourseEnrollments, language),
            exams: formatNumber(summary.totalExamEnrollments, language),
          }),
          icon: <UsersIcon aria-hidden focusable={false} />,
          tone: 'success',
        },
        {
          key: 'average',
          title: t('kpis.average.title'),
          value: averageOrderValue,
          valueFormat: 'currency',
          description: t('kpis.average.description'),
          icon: <ChartLineIcon aria-hidden focusable={false} />,
          tone: 'violet',
        },
      ]
    : []

  const columns: TableProps<RevenueRow>['columns'] = [
    {
      title: t('details.columns.content'),
      key: 'content',
      render: (_, row) => (
        <div className={styles.contentCell}>
          <span className={styles.contentIcon}>
            {row.type === 'courses'
              ? <BookOpenIcon aria-hidden focusable={false} />
              : <FileDocumentIcon aria-hidden focusable={false} />}
          </span>
          <span>
            <strong title={row.title}>{row.title}</strong>
            <small>#{row.id}</small>
          </span>
        </div>
      ),
    },
    {
      title: t('details.columns.price'),
      dataIndex: 'price',
      key: 'price',
      align: 'right',
      width: 150,
      responsive: ['lg'],
      render: (value: number) => renderCurrency({ value, showUnit: true }),
    },
    {
      title: t('details.columns.enrollments'),
      dataIndex: 'totalEnrollments',
      key: 'totalEnrollments',
      align: 'right',
      width: 130,
      render: (value: number) => formatNumber(value, language),
    },
    {
      title: t('details.columns.average'),
      dataIndex: 'averageRevenue',
      key: 'averageRevenue',
      align: 'right',
      width: 160,
      responsive: ['xl'],
      render: (value: number) => renderCurrency({ value, showUnit: true }),
    },
    {
      title: t('details.columns.revenue'),
      dataIndex: 'totalRevenue',
      key: 'totalRevenue',
      align: 'right',
      width: 170,
      render: (value: number) => (
        <strong className={styles.revenueValue}>{renderCurrency({ value, showUnit: true })}</strong>
      ),
    },
  ]

  const formatPeriod = (value: string) => {
    const weekly = /^(\d{4})-W(\d{2})$/.exec(value)
    if (weekly) return t('chart.week', { week: weekly[2], year: weekly[1] })
    const monthly = /^(\d{4})-(\d{2})$/.exec(value)
    if (monthly) {
      return formatDate(
        new Date(Number(monthly[1]), Number(monthly[2]) - 1, 1),
        language,
        { month: 'short', year: '2-digit' },
      )
    }
    return formatDate(`${value}T00:00:00`, language, {
      day: '2-digit',
      month: '2-digit',
    })
  }

  const refetchAll = () => {
    queries.forEach((query) => void query.refetch())
  }

  const exportCsv = () => {
    if (!summary) return
    const rows: Array<Array<string | number>> = [
      [t('export.section'), t('export.metric'), t('export.value')],
      [t('export.summary'), t('kpis.revenue.title'), summary.totalRevenue],
      [t('export.summary'), t('kpis.orders.title'), summary.totalOrders],
      [t('export.summary'), t('kpis.enrollments.title'), totalEnrollments],
      [t('export.summary'), t('kpis.average.title'), averageOrderValue],
      [],
      [t('export.period'), t('export.courseRevenue'), t('export.examRevenue'), t('export.totalRevenue'), t('export.orders')],
      ...periodPoints.map((point) => [
        point.period,
        point.courseRevenue,
        point.examRevenue,
        point.totalRevenue,
        point.ordersCount,
      ]),
      [],
      [t('export.type'), t('export.id'), t('export.content'), t('export.price'), t('export.enrollments'), t('export.totalRevenue')],
      ...courses.map((item) => [
        t('details.tabs.courses'),
        item.courseId,
        item.title,
        item.price,
        item.totalEnrollments,
        item.totalRevenue,
      ]),
      ...exams.map((item) => [
        t('details.tabs.exams'),
        item.examId,
        item.title,
        item.price,
        item.totalEnrollments,
        item.totalRevenue,
      ]),
    ]
    const blob = new Blob(
      [`\uFEFF${rows.map((row) => row.map(csvCell).join(',')).join('\n')}`],
      { type: 'text/csv;charset=utf-8' },
    )
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    const suffix = range.fromDate && range.toDate
      ? `${range.fromDate}-${range.toDate}`
      : 'all-time'
    anchor.href = url
    anchor.download = `edumy-instructor-revenue-${suffix}.csv`
    document.body.appendChild(anchor)
    anchor.click()
    anchor.remove()
    URL.revokeObjectURL(url)
  }

  if (isInitialLoading) {
    return (
      <div className={styles.page} aria-busy="true">
        <Skeleton active paragraph={{ rows: 3 }} />
        <div className={styles.loadingGrid}>
          {Array.from({ length: 8 }, (_, index) => (
            <Skeleton.Node active className={styles.loadingCard} key={index} />
          ))}
        </div>
      </div>
    )
  }

  if (hasError || !summary) {
    return (
      <ApiErrorState title={t('loadError')} description={t('loadErrorDescription')} error={queries.find((query) => query.isError)?.error} isRetrying={queries.some((query) => query.isFetching)} onRetry={refetchAll} />
    )
  }

  return (
    <div className={styles.page} aria-busy={isFetching}>
      <header className={styles.pageHeader}>
        <div>
          <p className={styles.eyebrow}>{t('eyebrow')}</p>
          <h1>{t('title')}</h1>
          <p>{t('description')}</p>
        </div>
        <Button
          appearance="outline"
          disabled={isFetching}
          icon={<DownloadIcon aria-hidden focusable={false} />}
          onClick={exportCsv}
        >
          {t('export.action')}
        </Button>
      </header>

      <section className={styles.filters} aria-label={t('filters.label')}>
        <label>
          <span>{t('filters.preset')}</span>
          <AppSelect<DatePreset>
            onChange={applyPreset}
            options={presetOptions}
            placeholder={t('filters.presetPlaceholder')}
            showSearch={false}
            value={preset}
          />
        </label>
        <label className={styles.rangeField}>
          <span>{t('filters.range')}</span>
          <AppDatePicker.RangePicker
            allowClear={false}
            disabledDate={(date) => date.isAfter(dayjs(), 'day')}
            format={DATE_FORMAT}
            onChange={changeRange}
            placeholder={[t('filters.fromDate'), t('filters.toDate')]}
            value={pickerValue}
          />
        </label>
        <label>
          <span>{t('filters.period')}</span>
          <AppSelect<InstructorReportPeriod>
            onChange={setPeriod}
            options={periodOptions}
            placeholder={t('filters.periodPlaceholder')}
            showSearch={false}
            value={period}
          />
        </label>
        <span className={`${styles.fetchStatus} ${isFetching ? styles.fetching : ''}`} role="status">
          {isFetching ? t('updating') : t('ready')}
        </span>
      </section>

      <aside className={styles.dataNote}>
        <InfoIcon aria-hidden focusable={false} />
        <p><strong>{t('dataNote.title')}</strong>{t('dataNote.description')}</p>
      </aside>

      <MetricCard columns={4} items={metrics} minItemWidth={215} />

      <div className={styles.analyticsGrid}>
        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2>{t('chart.title')}</h2>
              <p>{t('chart.description')}</p>
            </div>
            <strong>{renderCurrency({ value: summary.totalRevenue, showUnit: true })}</strong>
          </div>
          <RevenuePeriodChart
            ariaLabel={t('chart.ariaLabel')}
            courseLabel={t('chart.course')}
            emptyLabel={t('chart.empty')}
            examLabel={t('chart.exam')}
            formatPeriod={formatPeriod}
            language={language}
            ordersLabel={t('chart.orders')}
            points={periodPoints}
          />
          <p className={styles.chartFootnote}>{t('chart.footnote')}</p>
        </section>

        <section className={`${styles.panel} ${styles.topPanel}`}>
          <div className={styles.panelHeader}>
            <div>
              <h2>{t('top.title')}</h2>
              <p>{t('top.description')}</p>
            </div>
          </div>
          <TopContentCard
            emptyLabel={t('top.courseEmpty')}
            icon={<BookOpenIcon aria-hidden focusable={false} />}
            label={t('top.course')}
            language={language}
            value={summary.topCourse}
          />
          <TopContentCard
            emptyLabel={t('top.examEmpty')}
            icon={<FileDocumentIcon aria-hidden focusable={false} />}
            label={t('top.exam')}
            language={language}
            value={summary.topExam}
          />
        </section>
      </div>

      <section className={`${styles.panel} ${styles.detailsPanel}`}>
        <div className={styles.detailsHeader}>
          <div>
            <h2>{t('details.title')}</h2>
            <p>{t('details.description')}</p>
          </div>
          <div className={styles.tableTools}>
            <AppInput.Search
              allowClear
              aria-label={t('details.searchLabel')}
              onChange={(event) => {
                setSearch(event.target.value)
                setPage(PAGINATION_CONFIG.initialPage)
              }}
              placeholder={t('details.searchPlaceholder')}
              value={search}
            />
            <AppSelect<SortMode>
              aria-label={t('details.sort.label')}
              onChange={(value) => {
                setSortMode(value)
                setPage(PAGINATION_CONFIG.initialPage)
              }}
              options={sortOptions}
              placeholder={t('details.sort.placeholder')}
              showSearch={false}
              value={sortMode}
            />
          </div>
        </div>
        <Tabs
          activeKey={activeTab}
          items={[
            {
              key: 'courses',
              label: t('details.tabs.coursesCount', { count: courses.length }),
            },
            {
              key: 'exams',
              label: t('details.tabs.examsCount', { count: exams.length }),
            },
          ]}
          onChange={(key) => {
            setActiveTab(key as ContentTab)
            setPage(PAGINATION_CONFIG.initialPage)
          }}
        />
        {filteredRows.length > 0 ? (
          <>
            <Table<RevenueRow>
              columns={columns}
              dataSource={visibleRows}
              rowKey="key"
              scroll={{ x: 760 }}
              size="small"
            />
            <AppPagination
              current={page}
              onChange={setPage}
              pageSize={PAGE_SIZE}
              total={filteredRows.length}
            />
          </>
        ) : (
          <Empty
            className={styles.empty}
            description={search.trim() ? t('details.noResults') : t('details.empty')}
            image={Empty.PRESENTED_IMAGE_SIMPLE}
          />
        )}
      </section>
    </div>
  )
}

interface TopContentCardProps {
  emptyLabel: string
  icon: ReactNode
  label: string
  language: SupportedLanguage
  value: { title: string; enrollments: number; revenue: number } | null
}

const TopContentCard = ({
  emptyLabel,
  icon,
  label,
  language,
  value,
}: TopContentCardProps) => {
  const { renderCurrency } = useRender()
  if (!value) {
    return (
      <div className={`${styles.topCard} ${styles.topCardEmpty}`}>
        <span className={styles.topIcon}>{icon}</span>
        <span><small>{label}</small><strong>{emptyLabel}</strong></span>
      </div>
    )
  }

  return (
    <article className={styles.topCard}>
      <span className={styles.topIcon}>{icon}</span>
      <span className={styles.topCopy}>
        <small>{label}</small>
        <strong title={value.title}>{value.title}</strong>
        <span>{formatNumber(value.enrollments, language)} · {renderCurrency({ value: value.revenue, showUnit: true })}</span>
      </span>
    </article>
  )
}

export default InstructorRevenuePage
