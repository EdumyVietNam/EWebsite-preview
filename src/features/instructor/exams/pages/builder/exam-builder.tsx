import { useEffect, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Alert, Form, Skeleton, Tag } from 'antd'
import { useParams } from 'react-router-dom'
import type { UpdateExamRequest } from '@/entities/dtos/update-exam-request'
import { examApi } from '@/entities/apis/course-module/exam.api'
import { examQueryOptions } from '@/entities/queries/course-module/exam.query'
import { catExamCategoryQueryOptions } from '@/entities/queries/system-module/cat-exam-category.query'
import { getApiError } from '@/shared/api/api-error'
import { courseQueryKeys } from '@/shared/api/query-keys/course-query-keys'
import { Button } from '@/shared/components/button/button'
import { ApiErrorState } from '@/shared/components/api-error-state/api-error-state'
import { Dialog } from '@/shared/components/dialog/dialog'
import { AppInput } from '@/shared/components/input/app-input'
import { AppInputNumber } from '@/shared/components/input-number/app-input-number'
import { AppSelect } from '@/shared/components/select/app-select'
import { BusinessStatus, GeneralStatus } from '@/shared/constants'
import { SP_CONSTANT } from '@/shared/constants/localize'
import { useLocaleRouter } from '@/shared/hooks/use-locale-router'
import { useTranslationCustom } from '@/shared/hooks/use-translation-custom'
import { toast } from '@/shared/ui/toast/toast-store'
import { MIN_EXAM_PRICE, validateExamPromotion } from '../../hooks/exam-pricing'
import { ExamQuestionBank } from './components/exam-question-bank'
import { useCourseJobTracker } from './hooks/use-course-job-tracker'
import styles from '../exam-management.module.scss'

const downloadBlob = (blob: Blob, name: string) => {
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a'); anchor.href = url; anchor.download = name; anchor.click(); URL.revokeObjectURL(url)
}

const InstructorExamBuilderPage = () => {
  const id = Number(useParams().id)
  const { buildPath, navigate } = useLocaleRouter()
  const { t } = useTranslationCustom({ keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.instructorExams })
  const client = useQueryClient()
  const [form] = Form.useForm<UpdateExamRequest>()
  const [readiness, setReadiness] = useState<string[] | null>(null)
  const [thumbnailJobId, setThumbnailJobId] = useState('')
  const [importJobId, setImportJobId] = useState('')
  const [importKind, setImportKind] = useState<'word' | 'excel' | null>(null)
  const detail = useQuery(examQueryOptions.instructorDetail(id))
  const categories = useQuery(catExamCategoryQueryOptions.getActive())
  const exam = detail.data
  const editable = exam?.status === GeneralStatus.Active && exam.businessStatus === BusinessStatus.Draft
  const refresh = async () => client.invalidateQueries({ queryKey: courseQueryKeys.exams() })

  useEffect(() => {
    if (!exam) return
    form.setFieldsValue({ title: exam.title, description: exam.description, examCategoryId: exam.examCategoryId, durationMinutes: exam.durationMinutes, questionsPerAttempt: exam.questionsPerAttempt, price: exam.price, promotionPrice: exam.promotionPrice, passingScore: exam.passingScore })
  }, [exam, form])

  const update = useMutation({ mutationFn: (payload: UpdateExamRequest) => examApi.update(id, payload), onSuccess: async () => { await refresh(); toast.success(t('builder.saved')) }, onError: (error) => toast.error(getApiError(error).message) })
  const transition = useMutation({ mutationFn: ({ action }: { action: 'submit' | 'withdraw' | 'draft' | 'archive' }) => action === 'submit' ? examApi.submitForReview(id) : action === 'withdraw' ? examApi.withdrawReview(id) : action === 'draft' ? examApi.moveToDraft(id) : examApi.archive(id), onSuccess: async () => { setReadiness(null); await refresh(); toast.success(t('builder.statusUpdated')) }, onError: (error) => toast.error(getApiError(error).message) })
  const upload = useMutation({
    mutationFn: (file: File) => examApi.uploadThumbnail(id, file),
    onSuccess: (response) => {
      const jobId = response.jobId?.trim()
      if (!jobId) {
        toast.error(t('builder.thumbnailMissingJob'))
        return
      }
      setThumbnailJobId(jobId)
      toast.success(t('builder.uploadAccepted'))
    },
    onError: (error) => toast.error(getApiError(error).message),
  })
  const importWord = useMutation({
    mutationFn: (file: File) => examApi.importQuestionsFromWord({ examId: id, file }),
    onSuccess: (response) => {
      const jobId = response.jobId?.trim()
      if (!jobId) {
        toast.error(t('builder.importMissingJob'))
        return
      }
      setImportKind('word')
      setImportJobId(jobId)
      toast.success(t('builder.importAccepted'))
    },
    onError: (error) => toast.error(getApiError(error).message),
  })
  const importExcel = useMutation({
    mutationFn: (file: File) => examApi.importQuestionsToExam(id, file),
    onSuccess: (response) => {
      const jobId = response.data?.jobId?.trim()
      if (!jobId) {
        toast.error(t('builder.importMissingJob'))
        return
      }
      setImportKind('excel')
      setImportJobId(jobId)
      toast.success(t('builder.importAccepted'))
    },
    onError: (error) => toast.error(getApiError(error).message),
  })

  const thumbnailJob = useCourseJobTracker({
    jobId: thumbnailJobId,
    onCompleted: async () => {
      await client.invalidateQueries({
        queryKey: courseQueryKeys.instructorExamDetail(id),
      })
      setThumbnailJobId('')
      toast.success(t('builder.thumbnailUpdated'))
    },
    onFailed: (message) => {
      setThumbnailJobId('')
      toast.error(message?.trim() || t('builder.thumbnailFailed'))
    },
    onTrackingError: (error) => {
      setThumbnailJobId('')
      toast.error(getApiError(error).message || t('builder.trackingFailed'))
    },
  })
  const importJob = useCourseJobTracker({
    jobId: importJobId,
    onCompleted: async () => {
      await Promise.all([
        client.invalidateQueries({ queryKey: courseQueryKeys.instructorExamDetail(id) }),
        client.invalidateQueries({ queryKey: courseQueryKeys.questionLists() }),
        client.invalidateQueries({ queryKey: courseQueryKeys.examReadiness(id) }),
      ])
      setImportJobId('')
      setImportKind(null)
      toast.success(t('builder.importCompleted'))
    },
    onFailed: (message) => {
      setImportJobId('')
      setImportKind(null)
      toast.error(message?.trim() || t('builder.importFailed'))
    },
    onTrackingError: (error) => {
      setImportJobId('')
      setImportKind(null)
      toast.error(getApiError(error).message || t('builder.trackingFailed'))
    },
  })

  const submitNow = async () => {
    try {
      const result = await examApi.readiness(id)
      if (!result.isReady) { setReadiness(result.violations); return }
      setReadiness([])
    } catch (error) { toast.error(getApiError(error).message) }
  }
  const statusText = exam?.businessStatus === BusinessStatus.Draft ? t('status.draft') : exam?.businessStatus === BusinessStatus.PendingReview ? t('status.pending') : exam?.businessStatus === BusinessStatus.Published ? t('status.published') : t('status.archived')
  const thumbnailBusy = upload.isPending || thumbnailJob.isTracking
  const importBusy = importWord.isPending || importExcel.isPending || importJob.isTracking

  if (detail.isLoading) return <Skeleton active />
  if (detail.isError || !exam) return <ApiErrorState title={t('common.loadError')} description={detail.error ? undefined : t('common.notFound')} error={detail.error} isRetrying={detail.isFetching} onRetry={() => void detail.refetch()} />

  const isCourseExam = exam.courseId != null || exam.lessonId != null
  return <section className={styles.page}>
    <button className={styles.back} type="button" onClick={() => navigate(buildPath('/instructor-panel/exams'))}>← {t('common.back')}</button>
    <header className={styles.builderHeader}><div><span>{t('builder.eyebrow')}</span><h1>{exam.title}</h1><p>{t('builder.summary', { bankQuestions: exam.totalQuestions, attemptQuestions: exam.questionsPerAttempt, maxScore: exam.maxScore })}</p></div><div className={styles.headerActions}><Tag color={exam.businessStatus === BusinessStatus.Published ? 'success' : exam.businessStatus === BusinessStatus.PendingReview ? 'processing' : 'default'}>{statusText}</Tag>{exam.status !== GeneralStatus.Active && <Tag color="error">{t('status.disabled')}</Tag>}{isCourseExam ? <Tag color="blue">{exam.courseTitle ? t('list.attachedCourse', { title: exam.courseTitle }) : t('list.courseExam')}</Tag> : <Tag>{t('list.standaloneExam')}</Tag>}</div></header>
    {exam.reviewNote && <Alert showIcon type="warning" message={t('builder.reviewNote')} description={exam.reviewNote} />}
    <div className={styles.builderGrid}>
      <div className={styles.stack}>
        <Form<UpdateExamRequest> className={styles.formCard} form={form} layout="vertical" disabled={!editable} onFinish={(values) => update.mutate(values)}>
          <div className={styles.sectionTitle}><span>01</span><div><h2>{t('builder.information')}</h2><p>{t('builder.informationHint')}</p></div></div>
          <Form.Item label={t('fields.title')} name="title" rules={[{ required: true }]}><AppInput placeholder={t('placeholders.title')} /></Form.Item>
          <Form.Item label={t('fields.description')} name="description" rules={[{ required: true }]}><AppInput.TextArea autoSize={{ minRows: 4, maxRows: 8 }} placeholder={t('placeholders.description')} /></Form.Item>
          <div className={styles.threeColumns}><Form.Item label={t('fields.category')} name="examCategoryId"><AppSelect placeholder={t('placeholders.category')} options={(categories.data ?? []).map((item) => ({ label: item.name, value: item.id }))} /></Form.Item><Form.Item label={t('fields.duration')} name="durationMinutes"><AppInputNumber min={1} placeholder={t('placeholders.duration')} /></Form.Item><Form.Item label={t('fields.questionsPerAttempt')} name="questionsPerAttempt"><AppInputNumber min={1} precision={0} placeholder={t('placeholders.questionsPerAttempt')} /></Form.Item></div>
          <div className={styles.threeColumns}><Form.Item label={t('fields.price')} name="price" rules={[{ required: true, message: t('validation.priceRequired') }, { type: 'number', min: MIN_EXAM_PRICE, message: t('validation.priceMin') }]}><AppInputNumber disabled={isCourseExam} min={0} /></Form.Item><Form.Item dependencies={['price']} label={t('fields.promotionPrice')} name="promotionPrice" rules={[({ getFieldValue }) => ({ validator(_, value) { const error = validateExamPromotion(getFieldValue('price'), value); if (error === 'notAllowed') return Promise.reject(new Error(t('validation.promotionNotAllowed'))); if (error === 'invalid') return Promise.reject(new Error(t('validation.promotionInvalid'))); return Promise.resolve(); } })]}><AppInputNumber disabled={isCourseExam} min={0} /></Form.Item><Form.Item label={t('fields.passingScore')} name="passingScore"><AppInputNumber min={0} max={10} /></Form.Item></div>
          {editable && <div className={styles.formActions}><Button appearance="primary" className={styles.primaryButton} htmlType="submit" loading={update.isPending}>{t('common.save')}</Button></div>}
        </Form>
        <ExamQuestionBank key={id} editable={editable} examId={id} />
      </div>
      <aside className={styles.sidebarCard}>
        <h2>{t('builder.publishTitle')}</h2><p>{t('builder.publishHint')}</p>
        <div className={styles.thumbnail}>{exam.thumbnailUrl ? <img alt="" src={exam.thumbnailUrl} /> : <span>{t('builder.noThumbnail')}</span>}</div>
        {editable && <label className={styles.fileButton}>{thumbnailBusy ? t('builder.uploading') : t('builder.uploadThumbnail')}<input accept="image/*" disabled={thumbnailBusy} type="file" onChange={(event) => { const file = event.target.files?.[0]; if (file) upload.mutate(file); event.currentTarget.value = '' }} /></label>}
        {thumbnailJob.isTracking && <div className={styles.jobStatus}><Tag color="processing">{thumbnailJob.progress?.status === 'Processing' ? t('builder.jobProcessing') : t('builder.jobPending')}</Tag><span>{t('builder.thumbnailJob')}</span></div>}
        {editable && <><Button block appearance="outline" onClick={() => examApi.downloadDocxTemplate().then((blob) => downloadBlob(blob, 'exam-question-template.docx'))}>{t('builder.downloadWordTemplate')}</Button><label className={styles.fileButton}>{importBusy ? t('builder.importing') : t('builder.importWord')}<input accept=".docx" disabled={importBusy} type="file" onChange={(event) => { const file = event.target.files?.[0]; if (file) importWord.mutate(file); event.currentTarget.value = '' }} /></label><Button block appearance="outline" onClick={() => examApi.downloadTemplate().then((blob) => downloadBlob(blob, 'exam-question-template.xlsx'))}>{t('builder.downloadExcelTemplate')}</Button><label className={styles.fileButton}>{importBusy ? t('builder.importing') : t('builder.importExcel')}<input accept=".xlsx" disabled={importBusy} type="file" onChange={(event) => { const file = event.target.files?.[0]; if (file) importExcel.mutate(file); event.currentTarget.value = '' }} /></label></>}
        {importJob.isTracking && <div className={styles.jobStatus}><Tag color="processing">{importJob.progress?.status === 'Processing' ? t('builder.jobProcessing') : t('builder.jobPending')}</Tag><span>{importKind === 'word' ? t('builder.wordImportJob') : t('builder.excelImportJob')}</span></div>}
        <dl className={styles.stats}><div><dt>{t('builder.totalQuestions')}</dt><dd>{exam.totalQuestions}</dd></div><div><dt>{t('builder.questionsPerAttempt')}</dt><dd>{exam.questionsPerAttempt}</dd></div><div><dt>{t('builder.maxScore')}</dt><dd>{exam.maxScore}</dd></div><div><dt>{t('fields.duration')}</dt><dd>{exam.durationMinutes}</dd></div></dl>
        {!isCourseExam && exam.businessStatus === BusinessStatus.Draft && <Button block appearance="primary" className={styles.primaryButton} disabled={!editable} onClick={submitNow}>{t('builder.submitReview')}</Button>}
        {!isCourseExam && exam.businessStatus === BusinessStatus.PendingReview && <Button block appearance="outline" loading={transition.isPending} onClick={() => transition.mutate({ action: 'withdraw' })}>{t('builder.withdraw')}</Button>}
        {exam.businessStatus === BusinessStatus.Published && <><Button block appearance="outline" onClick={() => transition.mutate({ action: 'draft' })}>{t('builder.moveDraft')}</Button><Button block danger onClick={() => transition.mutate({ action: 'archive' })}>{t('builder.archive')}</Button></>}
      </aside>
    </div>
    <Dialog open={readiness != null} title={readiness?.length === 0 ? t('readiness.readyTitle') : t('readiness.invalidTitle')} okText={readiness?.length === 0 ? t('readiness.confirm') : t('common.close')} cancelButtonProps={{ style: { display: readiness?.length === 0 ? undefined : 'none' } }} confirmLoading={transition.isPending} onCancel={() => setReadiness(null)} onOk={() => readiness?.length === 0 ? transition.mutate({ action: 'submit' }) : setReadiness(null)}>{readiness?.length === 0 ? <p>{t('readiness.readyDescription')}</p> : <ul className={styles.violations}>{readiness?.map((item) => <li key={item}>{item}</li>)}</ul>}</Dialog>
  </section>
}

export default InstructorExamBuilderPage
