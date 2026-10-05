import { useEffect, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Alert, Checkbox, Descriptions, Empty, Form, Skeleton, Tag } from 'antd'
import { examMutationOptions, examQueryOptions } from '@/entities/queries/course-module/exam.query'
import type { CreatorResponse } from '@/entities/viewmodels/creator-response'
import { getApiError } from '@/shared/api/api-error'
import { courseQueryKeys } from '@/shared/api/query-keys/course-query-keys'
import { Button } from '@/shared/components/button/button'
import { ApiErrorState } from '@/shared/components/api-error-state/api-error-state'
import { Dialog } from '@/shared/components/dialog/dialog'
import { AppInput } from '@/shared/components/input/app-input'
import { AppPagination } from '@/shared/components/pagination/app-pagination'
import { AppSelect } from '@/shared/components/select/app-select'
import { BusinessStatus, GeneralStatus } from '@/shared/constants'
import { SP_CONSTANT } from '@/shared/constants/localize'
import { PAGINATION_CONFIG } from '@/shared/constants/pagination'
import { useTranslationCustom } from '@/shared/hooks/use-translation-custom'
import { SearchMagnifyingGlassIcon } from '@/shared/icons'
import { toast } from '@/shared/ui/toast/toast-store'
import styles from './exams.module.scss'

const PAGE_SIZE = PAGINATION_CONFIG.pageSize.default

type SortKey = 'latest' | 'titleAsc' | 'titleDesc'

const formatCreatorLabel = (creator: Pick<CreatorResponse, 'creatorName' | 'email' | 'creatorId'>): string => {
  const name = creator.creatorName?.trim() ? creator.creatorName : (creator.email ?? creator.creatorId)
  return creator.email && creator.creatorName?.trim() ? `${creator.creatorName} (${creator.email})` : name
}

const sortToRequest = (sort: SortKey): { sortBy: string; isDescending: boolean } => {
  switch (sort) {
    case 'titleAsc':
      return { sortBy: 'title', isDescending: false }
    case 'titleDesc':
      return { sortBy: 'title', isDescending: true }
    case 'latest':
    default:
      return { sortBy: 'submittedAt', isDescending: true }
  }
}

const AdminExamsPage = () => {
  const { t } = useTranslationCustom({ keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.adminExams })
  const queryClient = useQueryClient()
  const [page, setPage] = useState(1); const [search, setSearch] = useState(''); const [keyword, setKeyword] = useState('')
  const [status, setStatus] = useState<number | null>(BusinessStatus.PendingReview)
  const [creatorId, setCreatorId] = useState<string | null>(null)
  const [selectedCreator, setSelectedCreator] = useState<CreatorResponse | null>(null)
  const [creatorSearch, setCreatorSearch] = useState(''); const [creatorKeyword, setCreatorKeyword] = useState('')
  const [sort, setSort] = useState<SortKey>('latest')
  const [includeAttached, setIncludeAttached] = useState(true)
  const [selectedId, setSelectedId] = useState<number | null>(null); const [rejecting, setRejecting] = useState(false)
  const [form] = Form.useForm<{ note: string }>()
  const labels: Record<number, string> = { [BusinessStatus.PendingReview]: t('status.pending'), [BusinessStatus.Published]: t('status.published'), [BusinessStatus.Draft]: t('status.draft'), [BusinessStatus.Archived]: t('status.archived') }
  useEffect(() => { const timer = window.setTimeout(() => { setPage(1); setKeyword(search.trim()) }, 350); return () => window.clearTimeout(timer) }, [search])
  useEffect(() => { const timer = window.setTimeout(() => { setCreatorKeyword(creatorSearch.trim()) }, 300); return () => window.clearTimeout(timer) }, [creatorSearch])
  const creators = useQuery(examQueryOptions.creators({ keyword: creatorKeyword || null, take: 50 }))
  const sortRequest = sortToRequest(sort)
  const list = useQuery(examQueryOptions.reviewPagination({ pageNumber: page, pageSize: PAGE_SIZE, keyword: keyword || null, businessStatus: status as 0 | 1 | 2 | 3 | null, creatorId: creatorId || null, sortBy: sortRequest.sortBy, isDescending: sortRequest.isDescending, includeAttached }))
  const detail = useQuery(examQueryOptions.getReviewById(selectedId ?? 0))
  const approveMutation = useMutation(examMutationOptions.approve(queryClient))
  const rejectMutation = useMutation(examMutationOptions.reject(queryClient))
  const activationMutation = useMutation(examMutationOptions.setActivation(queryClient))
  const refreshDetail = async (id: number | null) => {
    if (id != null) {
      await queryClient.invalidateQueries({ queryKey: courseQueryKeys.adminExamReviewDetail(id) })
    }
  }
  const hasActiveFilter = keyword !== '' || creatorId != null || status != null || !includeAttached
  const clearFilters = () => {
    setPage(1); setSearch(''); setKeyword(''); setCreatorId(null); setSelectedCreator(null); setCreatorSearch(''); setCreatorKeyword('')
    setStatus(null); setSort('latest'); setIncludeAttached(true); setSelectedId(null)
  }
  const selectedFromList = (creators.data ?? []).find((creator) => creator.creatorId === creatorId)
  const pinnedCreator = creatorId != null && !selectedFromList ? selectedCreator : null
  const creatorOptions = [
    { value: null as string | null, label: t('creatorAll') },
    ...(creators.data ?? []).map((creator) => ({ value: creator.creatorId as string | null, label: formatCreatorLabel(creator) })),
    ...(pinnedCreator && pinnedCreator.creatorId === creatorId
      ? [{ value: pinnedCreator.creatorId as string | null, label: formatCreatorLabel(pinnedCreator) }]
      : []),
  ]
  const exam = detail.data
  const records = list.data?.records ?? []
  return <section className={styles.page}>
    <header className={styles.header}><div><span>{t('eyebrow')}</span><h1>{t('title')}</h1><p>{t('description')}</p></div><div className={styles.summary}><strong>{list.data?.totalRecords ?? 0}</strong><span>{status == null ? t('status.all') : labels[status]}</span></div></header>
    <div className={styles.toolbar}>
      <div className={styles.toolbarSearch}>
      <AppInput allowClear prefix={<SearchMagnifyingGlassIcon />} placeholder={t('search')} value={search} onChange={(event) => setSearch(event.target.value)} />
      <Button appearance="outline" onClick={clearFilters} disabled={!hasActiveFilter}>{t('clearFilters')}</Button>
      </div>
      <div className={styles.toolbarFilters}>
      <AppSelect allowClear showSearch={false} value={status} onChange={(value) => { setPage(1); setSelectedId(null); setStatus(value ?? null) }} placeholder={t('status.all')} options={[{ value: null as number | null, label: t('status.all') }, ...Object.entries(labels).map(([value, label]) => ({ value: Number(value) as number | null, label }))]} />
      <AppSelect<string | null> allowClear showSearch value={creatorId} onSearch={setCreatorSearch} onChange={(value) => { setPage(1); setSelectedId(null); setCreatorId(value ?? null); if (value == null) { setSelectedCreator(null) } else { const found = (creators.data ?? []).find((creator) => creator.creatorId === value); if (found) setSelectedCreator(found) } }} placeholder={t('creatorPlaceholder')} loading={creators.isFetching} options={creatorOptions} />
      <AppSelect<SortKey> showSearch={false} value={sort} onChange={(value) => { setPage(1); setSort(value ?? 'latest') }} placeholder={t('sortPlaceholder')} options={[{ value: 'latest' as SortKey, label: t('sortLatest') }, { value: 'titleAsc' as SortKey, label: t('sortTitleAsc') }, { value: 'titleDesc' as SortKey, label: t('sortTitleDesc') }]} />
      <span className={styles.toolbarCheck}><Checkbox checked={includeAttached} onChange={(event) => { setPage(1); setIncludeAttached(event.target.checked) }}>{t('includeAttached')}</Checkbox></span>
      </div>
    </div>
    {list.isLoading ? <div className={styles.list}><Skeleton active /><Skeleton active /></div> : list.isError ? <ApiErrorState title={t('loadError')} error={list.error} isRetrying={list.isFetching} onRetry={() => void list.refetch()} /> : records.length === 0 ? <div className={styles.empty}><Empty description={t(hasActiveFilter ? 'emptyFiltered' : 'empty')} /></div> : <div className={styles.list}>{records.map((item) => <button className={styles.row} key={item.id} type="button" onClick={() => { setSelectedId(item.id); setRejecting(false) }}><div className={styles.cover}>{item.thumbnailUrl ? <img alt="" src={item.thumbnailUrl} /> : 'EXAM'}</div><div className={styles.info}><strong>{item.title}</strong><span>{item.creatorName || item.instructorName || item.creatorId} · {t('questions', { count: item.totalQuestions })} · {item.courseName || item.courseTitle || t('standaloneExam')}</span><p>{item.description || t('missingDescription')}</p></div><div className={styles.rowState}><Tag color={item.businessStatus === BusinessStatus.PendingReview ? 'processing' : item.businessStatus === BusinessStatus.Published ? 'success' : 'default'}>{labels[item.businessStatus]}</Tag>{item.status !== GeneralStatus.Active && <Tag color="error">{t('status.disabled')}</Tag>}</div></button>)}</div>}
    {!list.isError && <AppPagination current={page} pageSize={PAGE_SIZE} total={list.data?.totalRecords ?? 0} onChange={setPage} />}    <Dialog width={900} footer={null} open={selectedId != null} title={t('review.title')} onCancel={() => { setSelectedId(null); setRejecting(false) }}>
      {detail.isLoading ? <Skeleton active /> : detail.isError ? <ApiErrorState compact error={detail.error} isRetrying={detail.isFetching} onRetry={() => void detail.refetch()} /> : !exam ? <ApiErrorState compact isRetrying={detail.isFetching} onRetry={() => void detail.refetch()} /> : <div className={styles.review}>
        <div className={styles.reviewHero}>{exam.thumbnailUrl && <img alt="" src={exam.thumbnailUrl} />}<div><Tag>{labels[exam.businessStatus]}</Tag><h2>{exam.title}</h2><p>{exam.description}</p></div></div>
        <Descriptions bordered size="small" column={{ xs: 1, sm: 2 }} items={[{ key: 'creator', label: t('review.creator'), children: exam.creatorName || exam.instructorName || exam.creatorId }, { key: 'course', label: t('review.course'), children: exam.courseName || exam.courseTitle || t('standalone') }, { key: 'category', label: t('review.category'), children: exam.examCategoryName || '—' }, { key: 'duration', label: t('review.duration'), children: t('review.minutes', { count: exam.durationMinutes }) }, { key: 'questionsPerAttempt', label: t('review.questionsPerAttempt'), children: exam.questionsPerAttempt }, { key: 'maxScore', label: t('review.maxScore'), children: exam.maxScore }, { key: 'passing', label: t('review.passing'), children: exam.passingScore ?? 0 }]} />
        <div className={styles.questions}>{exam.questions.map((question, index) => <article key={question.questionId}><strong>{t('review.question', { number: index + 1 })}</strong><p>{question.content}</p><ul>{question.options.map((option) => <li className={option.isCorrect ? styles.correct : undefined} key={option.id}>{option.content}{option.isCorrect ? ` — ${t('review.correct')}` : ''}</li>)}</ul></article>)}</div>
        {exam.reviewNote && <Alert showIcon type="warning" message={t('review.previousNote')} description={exam.reviewNote} />}
        {rejecting ? <Form form={form} layout="vertical" onFinish={({ note }) => rejectMutation.mutate({ id: exam.id, note }, { onSuccess: async () => { await refreshDetail(exam.id); setSelectedId(null); setRejecting(false); form.resetFields(); toast.success(t('toasts.rejected')) }, onError: (error) => toast.error(getApiError(error).message) })}><Form.Item label={t('review.rejectReason')} name="note" rules={[{ required: true, message: t('review.rejectRequired') }]}><AppInput.TextArea autoSize={{ minRows: 3 }} placeholder={t('review.rejectPlaceholder')} /></Form.Item><div className={styles.actions}><Button onClick={() => setRejecting(false)}>{t('review.cancel')}</Button><Button danger htmlType="submit" loading={rejectMutation.isPending}>{t('review.confirmReject')}</Button></div></Form> : <div className={styles.actions}>{exam.businessStatus === BusinessStatus.PendingReview && <><Button danger onClick={() => setRejecting(true)}>{t('review.reject')}</Button><Button appearance="primary" className={styles.primaryButton} loading={approveMutation.isPending} onClick={() => approveMutation.mutate(exam.id, { onSuccess: async () => { await refreshDetail(exam.id); setSelectedId(null); toast.success(t('toasts.approved')) }, onError: (error) => toast.error(getApiError(error).message) })}>{t('review.approve')}</Button></>}<Button appearance="outline" loading={activationMutation.isPending} onClick={() => activationMutation.mutate({ id: exam.id, active: exam.status !== GeneralStatus.Active }, { onSuccess: async (updated) => { await refreshDetail(exam.id); toast.success(t(updated.status === GeneralStatus.Active ? 'toasts.activated' : 'toasts.deactivated')) }, onError: (error) => toast.error(getApiError(error).message) })}>{exam.status === GeneralStatus.Active ? t('review.deactivate') : t('review.activate')}</Button></div>}
      </div>}
    </Dialog>
  </section>
}

export default AdminExamsPage
