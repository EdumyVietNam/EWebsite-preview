import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Segmented, Skeleton } from 'antd'
import { useParams } from 'react-router-dom'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { questionApi } from '@/entities/apis/course-module/question.api'
import { questionQueryOptions } from '@/entities/queries/course-module/question.query'
import type { QuestionResponse } from '@/entities/viewmodels/question-response'
import { getApiError } from '@/shared/api/api-error'
import { courseQueryKeys } from '@/shared/api/query-keys/course-query-keys'
import { Button } from '@/shared/components/button/button'
import { ApiErrorState } from '@/shared/components/api-error-state/api-error-state'
import { AppInput } from '@/shared/components/input/app-input'
import { AppRadio } from '@/shared/components/radio/app-radio'
import { SP_CONSTANT } from '@/shared/constants/localize'
import { useLocaleRouter } from '@/shared/hooks/use-locale-router'
import { useTranslationCustom } from '@/shared/hooks/use-translation-custom'
import { AddPlusIcon, TrashEmptyIcon } from '@/shared/icons'
import { toast } from '@/shared/ui/toast/toast-store'
import styles from '../exam-management.module.scss'

interface DraftOption { id: number; content: string }

interface QuestionEditorProps {
  examId: number
  questionId: number
  source?: QuestionResponse
}

const QuestionEditor = ({ examId, questionId, source }: QuestionEditorProps) => {
  const { buildPath, navigate } = useLocaleRouter()
  const { t } = useTranslationCustom({ keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.instructorExams })
  const client = useQueryClient()
  const [content, setContent] = useState(source?.content ?? '')
  const [options, setOptions] = useState<DraftOption[]>(source?.options.map(({ id, content: option }) => ({ id, content: option })) ?? [{ id: 0, content: '' }, { id: 0, content: '' }])
  const [correctIndex, setCorrectIndex] = useState(() => Math.max(0, source?.options.findIndex((item) => item.isCorrect) ?? 0))
  const [mode, setMode] = useState<'edit' | 'preview'>('edit')
  const save = useMutation({
    mutationFn: () => questionApi.createOrUpdate({ questions: [{ id: questionId, examId, content: content.trim(), options: options.map((option, index) => ({ ...option, isCorrect: index === correctIndex })) }] }),
    onSuccess: async () => {
      await Promise.all([
        client.invalidateQueries({ queryKey: courseQueryKeys.questionLists() }),
        client.invalidateQueries({ queryKey: courseQueryKeys.instructorExamDetail(examId) }),
        client.invalidateQueries({ queryKey: courseQueryKeys.questionDetail(questionId) }),
      ])
      toast.success(t('question.saved'))
      navigate(buildPath(`/instructor-panel/exams/${examId}`))
    },
    onError: (error) => toast.error(getApiError(error).message),
  })
  const valid = content.trim().length > 0 && options.length >= 2 && options.length <= 5 && options.every((item) => item.content.trim()) && correctIndex >= 0 && correctIndex < options.length
  return <section className={styles.page}>
    <button className={styles.back} type="button" onClick={() => navigate(buildPath(`/instructor-panel/exams/${examId}`))}>← {t('question.back')}</button>
    <header className={styles.heading}><span>{questionId ? t('question.editEyebrow') : t('question.createEyebrow')}</span><h1>{questionId ? t('question.editTitle') : t('question.createTitle')}</h1><p>{t('question.description')}</p></header>
    <div className={styles.questionEditorGrid}>
      <div className={styles.formCard}>
        <div className={styles.editorToolbar}><Segmented value={mode} options={[{ label: t('question.editMode'), value: 'edit' }, { label: t('question.previewMode'), value: 'preview' }]} onChange={(value) => setMode(value as 'edit' | 'preview')} /></div>
        {mode === 'edit' ? <AppInput.TextArea className={styles.questionContent} autoSize={{ minRows: 10 }} value={content} placeholder={t('placeholders.question')} onChange={(event) => setContent(event.target.value)} /> : <div className={styles.preview}><ReactMarkdown remarkPlugins={[remarkGfm]}>{content || t('question.emptyPreview')}</ReactMarkdown></div>}
      </div>
      <aside className={styles.formCard}>
        <div className={styles.sectionTitle}><span>02</span><div><h2>{t('question.answers')}</h2><p>{t('question.answersHint')}</p></div></div>
        <AppRadio.Group className={styles.answerList} value={correctIndex} onChange={(event) => setCorrectIndex(event.target.value)}>{options.map((option, index) => <div className={styles.answerRow} key={`${option.id}-${index}`}><AppRadio value={index} /><AppInput value={option.content} placeholder={t('question.answerPlaceholder', { number: index + 1 })} onChange={(event) => setOptions((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, content: event.target.value } : item))} /><Button appearance="icon" danger aria-label={t('question.removeAnswer')} disabled={options.length <= 2} icon={<TrashEmptyIcon />} onClick={() => { setOptions((current) => current.filter((_, itemIndex) => itemIndex !== index)); setCorrectIndex((current) => current === index ? 0 : current > index ? current - 1 : current) }} /></div>)}</AppRadio.Group>
        <Button appearance="outline" icon={<AddPlusIcon />} disabled={options.length >= 5} onClick={() => setOptions((current) => [...current, { id: 0, content: '' }])}>{t('question.addAnswer')}</Button>
        <div className={styles.formActions}><Button appearance="outline" onClick={() => navigate(buildPath(`/instructor-panel/exams/${examId}`))}>{t('common.cancel')}</Button><Button appearance="primary" className={styles.primaryButton} disabled={!valid} loading={save.isPending} onClick={() => save.mutate()}>{t('common.save')}</Button></div>
      </aside>
    </div>
  </section>
}

const InstructorExamQuestionPage = () => {
  const params = useParams()
  const examId = Number(params.id)
  const questionId = Number(params.questionId ?? 0)
  const { t } = useTranslationCustom({ keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.instructorExams })
  const question = useQuery(questionQueryOptions.getById(questionId))
  if (questionId > 0 && question.isLoading) return <Skeleton active />
  if (questionId > 0 && (question.isError || !question.data)) return <ApiErrorState title={t('common.loadError')} description={question.error ? undefined : t('common.notFound')} error={question.error} isRetrying={question.isFetching} onRetry={() => void question.refetch()} />
  return <QuestionEditor examId={examId} questionId={questionId} source={question.data} />
}

export default InstructorExamQuestionPage
