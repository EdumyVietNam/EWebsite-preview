import { useEffect, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Alert, Empty, Form, Skeleton, Tag } from 'antd'
import { useParams } from 'react-router-dom'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import type { UpdateExamRequest } from '@/entities/dtos/update-exam-request'
import { examApi } from '@/entities/apis/course-module/exam.api'
import { examQueryOptions } from '@/entities/queries/course-module/exam.query'
import { catExamCategoryQueryOptions } from '@/entities/queries/system-module/cat-exam-category.query'
import { getApiError } from '@/shared/api/api-error'
import { Button } from '@/shared/components/button/button'
import { Dialog } from '@/shared/components/dialog/dialog'
import { AppInput } from '@/shared/components/input/app-input'
import { AppInputNumber } from '@/shared/components/input-number/app-input-number'
import { AppSelect } from '@/shared/components/select/app-select'
import { BusinessStatus, GeneralStatus } from '@/shared/constants'
import { SP_CONSTANT } from '@/shared/constants/localize'
import { useLocaleRouter } from '@/shared/hooks/use-locale-router'
import { useTranslationCustom } from '@/shared/hooks/use-translation-custom'
import { AddPlusIcon, ArrowDownMDIcon, ArrowUpMDIcon, EditPencil01Icon, TrashEmptyIcon } from '@/shared/icons'
import { toast } from '@/shared/ui/toast/toast-store'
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
  const [deleteQuestion, setDeleteQuestion] = useState<number | null>(null)
  const detail = useQuery(examQueryOptions.instructorDetail(id))
  const categories = useQuery(catExamCategoryQueryOptions.getActive())
  const exam = detail.data
  const editable = exam?.status === GeneralStatus.Active && exam.businessStatus === BusinessStatus.Draft
  const refresh = async () => client.invalidateQueries({ queryKey: ['course', 'exams'] })

  useEffect(() => {
    if (!exam) return
    form.setFieldsValue({ title: exam.title, description: exam.description, examCategoryId: exam.examCategoryId, durationMinutes: exam.durationMinutes, questionsPerAttempt: exam.questionsPerAttempt, price: exam.price, promotionPrice: exam.promotionPrice, passingScore: exam.passingScore })
  }, [exam, form])

  const update = useMutation({ mutationFn: (payload: UpdateExamRequest) => examApi.update(id, payload), onSuccess: async () => { await refresh(); toast.success(t('builder.saved')) }, onError: (error) => toast.error(getApiError(error).message) })
  const removeQuestion = useMutation({ mutationFn: (questionId: number) => import('@/entities/apis/course-module/question.api').then(({ questionApi }) => questionApi.delete(questionId)), onSuccess: async () => { setDeleteQuestion(null); await refresh(); toast.success(t('question.deleted')) }, onError: (error) => toast.error(getApiError(error).message) })
  const reorder = useMutation({ mutationFn: (ids: number[]) => examApi.reorderQuestions(id, ids), onSuccess: refresh, onError: (error) => toast.error(getApiError(error).message) })
  const transition = useMutation({ mutationFn: ({ action }: { action: 'submit' | 'withdraw' | 'draft' | 'archive' }) => action === 'submit' ? examApi.submitForReview(id) : action === 'withdraw' ? examApi.withdrawReview(id) : action === 'draft' ? examApi.moveToDraft(id) : examApi.archive(id), onSuccess: async () => { setReadiness(null); await refresh(); toast.success(t('builder.statusUpdated')) }, onError: (error) => toast.error(getApiError(error).message) })
  const upload = useMutation({ mutationFn: (file: File) => examApi.uploadThumbnail(id, file), onSuccess: () => { toast.success(t('builder.uploadAccepted')); window.setTimeout(() => void refresh(), 1800) }, onError: (error) => toast.error(getApiError(error).message) })
  const importWord = useMutation({ mutationFn: (file: File) => examApi.importQuestionsFromWord({ examId: id, file }), onSuccess: () => { toast.success(t('builder.importAccepted')); window.setTimeout(() => void refresh(), 2000) }, onError: (error) => toast.error(getApiError(error).message) })
  const importExcel = useMutation({ mutationFn: (file: File) => examApi.importQuestionsToExam(id, file), onSuccess: () => { toast.success(t('builder.importAccepted')); window.setTimeout(() => void refresh(), 2000) }, onError: (error) => toast.error(getApiError(error).message) })

  const submitNow = async () => {
    try {
      const result = await examApi.readiness(id)
      if (!result.isReady) { setReadiness(result.violations); return }
      setReadiness([])
    } catch (error) { toast.error(getApiError(error).message) }
  }
  const move = (questionId: number, direction: -1 | 1) => {
    if (!exam) return
    const ids = exam.questions.map((item) => item.questionId)
    const index = ids.indexOf(questionId); const next = index + direction
    if (index < 0 || next < 0 || next >= ids.length) return
    ;[ids[index], ids[next]] = [ids[next], ids[index]]
    reorder.mutate(ids)
  }
  const statusText = exam?.businessStatus === BusinessStatus.Draft ? t('status.draft') : exam?.businessStatus === BusinessStatus.PendingReview ? t('status.pending') : exam?.businessStatus === BusinessStatus.Published ? t('status.published') : t('status.archived')

  if (detail.isLoading) return <Skeleton active />
  if (detail.isError || !exam) return <Alert showIcon type="error" message={t('common.loadError')} description={detail.error ? getApiError(detail.error).message : t('common.notFound')} />

  return <section className={styles.page}>
    <button className={styles.back} type="button" onClick={() => navigate(buildPath('/instructor-panel/exams'))}>← {t('common.back')}</button>
    <header className={styles.builderHeader}><div><span>{t('builder.eyebrow')}</span><h1>{exam.title}</h1><p>{t('builder.summary', { bankQuestions: exam.totalQuestions, attemptQuestions: exam.questionsPerAttempt, maxScore: exam.maxScore })}</p></div><div className={styles.headerActions}><Tag color={exam.businessStatus === BusinessStatus.Published ? 'success' : exam.businessStatus === BusinessStatus.PendingReview ? 'processing' : 'default'}>{statusText}</Tag>{exam.status !== GeneralStatus.Active && <Tag color="error">{t('status.disabled')}</Tag>}</div></header>
    {exam.reviewNote && <Alert showIcon type="warning" message={t('builder.reviewNote')} description={exam.reviewNote} />}
    <div className={styles.builderGrid}>
      <div className={styles.stack}>
        <Form<UpdateExamRequest> className={styles.formCard} form={form} layout="vertical" disabled={!editable} onFinish={(values) => update.mutate(values)}>
          <div className={styles.sectionTitle}><span>01</span><div><h2>{t('builder.information')}</h2><p>{t('builder.informationHint')}</p></div></div>
          <Form.Item label={t('fields.title')} name="title" rules={[{ required: true }]}><AppInput placeholder={t('placeholders.title')} /></Form.Item>
          <Form.Item label={t('fields.description')} name="description" rules={[{ required: true }]}><AppInput.TextArea autoSize={{ minRows: 4, maxRows: 8 }} placeholder={t('placeholders.description')} /></Form.Item>
          <div className={styles.threeColumns}><Form.Item label={t('fields.category')} name="examCategoryId"><AppSelect placeholder={t('placeholders.category')} options={(categories.data ?? []).map((item) => ({ label: item.name, value: item.id }))} /></Form.Item><Form.Item label={t('fields.duration')} name="durationMinutes"><AppInputNumber min={1} placeholder={t('placeholders.duration')} /></Form.Item><Form.Item label={t('fields.questionsPerAttempt')} name="questionsPerAttempt"><AppInputNumber min={1} precision={0} placeholder={t('placeholders.questionsPerAttempt')} /></Form.Item></div>
          <div className={styles.threeColumns}><Form.Item label={t('fields.price')} name="price"><AppInputNumber min={0} /></Form.Item><Form.Item label={t('fields.promotionPrice')} name="promotionPrice"><AppInputNumber min={0} /></Form.Item><Form.Item label={t('fields.passingScore')} name="passingScore"><AppInputNumber min={0} max={10} /></Form.Item></div>
          {editable && <div className={styles.formActions}><Button appearance="primary" className={styles.primaryButton} htmlType="submit" loading={update.isPending}>{t('common.save')}</Button></div>}
        </Form>
        <div className={styles.formCard}>
          <div className={styles.sectionTitle}><span>02</span><div><h2>{t('builder.questions')}</h2><p>{t('builder.questionsHint')}</p></div></div>
          {exam.questions.length === 0 ? <div className={styles.empty}><Empty description={t('builder.noQuestions')} /></div> : <div className={styles.questionList}>{exam.questions.map((question, index) => <article className={styles.questionCard} key={question.questionId}>
            <div className={styles.questionTop}><strong>{t('question.number', { number: index + 1 })}</strong></div>
            <div className={styles.markdown}><ReactMarkdown remarkPlugins={[remarkGfm]}>{question.content}</ReactMarkdown></div>
            <div className={styles.optionList}>{question.options.map((option, optionIndex) => <div className={option.isCorrect ? styles.correctOption : undefined} key={option.id}><span>{String.fromCharCode(65 + optionIndex)}</span><p>{option.content}</p>{option.isCorrect && <Tag color="success">{t('question.correct')}</Tag>}</div>)}</div>
            {editable && <div className={styles.actions}><Button appearance="icon" aria-label={t('question.moveUp')} disabled={index === 0} icon={<ArrowUpMDIcon />} onClick={() => move(question.questionId, -1)} /><Button appearance="icon" aria-label={t('question.moveDown')} disabled={index === exam.questions.length - 1} icon={<ArrowDownMDIcon />} onClick={() => move(question.questionId, 1)} /><Button appearance="outline" icon={<EditPencil01Icon />} onClick={() => navigate(buildPath(`/instructor-panel/exams/${id}/questions/${question.questionId}`))}>{t('common.edit')}</Button><Button danger icon={<TrashEmptyIcon />} onClick={() => setDeleteQuestion(question.questionId)}>{t('common.delete')}</Button></div>}
          </article>)}</div>}
          {editable && <Button appearance="primary" className={styles.primaryButton} icon={<AddPlusIcon />} onClick={() => navigate(buildPath(`/instructor-panel/exams/${id}/questions/create`))}>{t('builder.addQuestion')}</Button>}
        </div>
      </div>
      <aside className={styles.sidebarCard}>
        <h2>{t('builder.publishTitle')}</h2><p>{t('builder.publishHint')}</p>
        <div className={styles.thumbnail}>{exam.thumbnailUrl ? <img alt="" src={exam.thumbnailUrl} /> : <span>{t('builder.noThumbnail')}</span>}</div>
        {editable && <label className={styles.fileButton}>{upload.isPending ? t('builder.uploading') : t('builder.uploadThumbnail')}<input accept="image/*" disabled={upload.isPending} type="file" onChange={(event) => { const file = event.target.files?.[0]; if (file) upload.mutate(file); event.currentTarget.value = '' }} /></label>}
        {editable && <><Button block appearance="outline" onClick={() => examApi.downloadDocxTemplate().then((blob) => downloadBlob(blob, 'exam-question-template.docx'))}>{t('builder.downloadWordTemplate')}</Button><label className={styles.fileButton}>{importWord.isPending ? t('builder.importing') : t('builder.importWord')}<input accept=".docx" disabled={importWord.isPending} type="file" onChange={(event) => { const file = event.target.files?.[0]; if (file) importWord.mutate(file); event.currentTarget.value = '' }} /></label><Button block appearance="outline" onClick={() => examApi.downloadTemplate().then((blob) => downloadBlob(blob, 'exam-question-template.xlsx'))}>{t('builder.downloadExcelTemplate')}</Button><label className={styles.fileButton}>{importExcel.isPending ? t('builder.importing') : t('builder.importExcel')}<input accept=".xlsx" disabled={importExcel.isPending} type="file" onChange={(event) => { const file = event.target.files?.[0]; if (file) importExcel.mutate(file); event.currentTarget.value = '' }} /></label></>}
        <dl className={styles.stats}><div><dt>{t('builder.totalQuestions')}</dt><dd>{exam.totalQuestions}</dd></div><div><dt>{t('builder.questionsPerAttempt')}</dt><dd>{exam.questionsPerAttempt}</dd></div><div><dt>{t('builder.maxScore')}</dt><dd>{exam.maxScore}</dd></div><div><dt>{t('fields.duration')}</dt><dd>{exam.durationMinutes}</dd></div></dl>
        {exam.businessStatus === BusinessStatus.Draft && <Button block appearance="primary" className={styles.primaryButton} disabled={!editable} onClick={submitNow}>{t('builder.submitReview')}</Button>}
        {exam.businessStatus === BusinessStatus.PendingReview && <Button block appearance="outline" loading={transition.isPending} onClick={() => transition.mutate({ action: 'withdraw' })}>{t('builder.withdraw')}</Button>}
        {exam.businessStatus === BusinessStatus.Published && <><Button block appearance="outline" onClick={() => transition.mutate({ action: 'draft' })}>{t('builder.moveDraft')}</Button><Button block danger onClick={() => transition.mutate({ action: 'archive' })}>{t('builder.archive')}</Button></>}
      </aside>
    </div>
    <Dialog open={readiness != null} title={readiness?.length === 0 ? t('readiness.readyTitle') : t('readiness.invalidTitle')} okText={readiness?.length === 0 ? t('readiness.confirm') : t('common.close')} cancelButtonProps={{ style: { display: readiness?.length === 0 ? undefined : 'none' } }} confirmLoading={transition.isPending} onCancel={() => setReadiness(null)} onOk={() => readiness?.length === 0 ? transition.mutate({ action: 'submit' }) : setReadiness(null)}>{readiness?.length === 0 ? <p>{t('readiness.readyDescription')}</p> : <ul className={styles.violations}>{readiness?.map((item) => <li key={item}>{item}</li>)}</ul>}</Dialog>
    <Dialog open={deleteQuestion != null} title={t('question.deleteTitle')} okText={t('common.delete')} okButtonProps={{ danger: true, loading: removeQuestion.isPending }} onCancel={() => setDeleteQuestion(null)} onOk={() => deleteQuestion && removeQuestion.mutate(deleteQuestion)}>{t('question.deleteDescription')}</Dialog>
  </section>
}

export default InstructorExamBuilderPage
