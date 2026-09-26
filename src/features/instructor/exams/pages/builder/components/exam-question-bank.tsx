import { useEffect, useState } from 'react'
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import { Alert, Empty, Skeleton, Tag } from 'antd'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { examApi } from '@/entities/apis/course-module/exam.api'
import {
  questionMutationOptions,
  questionQueryOptions,
} from '@/entities/queries/course-module/question.query'
import { getApiError } from '@/shared/api/api-error'
import { courseMutationKeys } from '@/shared/api/query-keys/course-mutation-keys'
import { courseQueryKeys } from '@/shared/api/query-keys/course-query-keys'
import { Button } from '@/shared/components/button/button'
import { Dialog } from '@/shared/components/dialog/dialog'
import { AppInput } from '@/shared/components/input/app-input'
import { AppPagination } from '@/shared/components/pagination/app-pagination'
import { PAGINATION_CONFIG } from '@/shared/constants/pagination'
import { SP_CONSTANT } from '@/shared/constants/localize'
import { useLocaleRouter } from '@/shared/hooks/use-locale-router'
import { useTranslationCustom } from '@/shared/hooks/use-translation-custom'
import {
  AddPlusIcon,
  ArrowDownMDIcon,
  ArrowUpMDIcon,
  EditPencil01Icon,
  SearchMagnifyingGlassIcon,
  TrashEmptyIcon,
} from '@/shared/icons'
import { toast } from '@/shared/ui/toast/toast-store'
import styles from '../../exam-management.module.scss'

const PAGE_SIZE = 5
const SEARCH_DEBOUNCE_MS = 350

interface ExamQuestionBankProps {
  editable: boolean
  examId: number
}

export const ExamQuestionBank = ({ editable, examId }: ExamQuestionBankProps) => {
  const { buildPath, navigate } = useLocaleRouter()
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.instructorExams,
  })
  const queryClient = useQueryClient()
  const [page, setPage] = useState(PAGINATION_CONFIG.initialPage)
  const [search, setSearch] = useState('')
  const [keyword, setKeyword] = useState('')
  const [deleteQuestionId, setDeleteQuestionId] = useState<number | null>(null)

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setKeyword(search.trim())
      setPage(PAGINATION_CONFIG.initialPage)
    }, SEARCH_DEBOUNCE_MS)

    return () => window.clearTimeout(timeout)
  }, [search])

  const questions = useQuery({
    ...questionQueryOptions.pagination({
      examId,
      keyword: keyword || null,
      pageNumber: page,
      pageSize: PAGE_SIZE,
    }),
    placeholderData: keepPreviousData,
  })
  const removeQuestion = useMutation(questionMutationOptions.delete(queryClient))
  const moveQuestion = useMutation({
    mutationKey: courseMutationKeys.exams.moveQuestion(),
    mutationFn: ({
      questionId,
      direction,
    }: {
      questionId: number
      direction: -1 | 1
    }) => examApi.moveQuestion(examId, questionId, direction),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: courseQueryKeys.questionLists() }),
        queryClient.invalidateQueries({
          queryKey: courseQueryKeys.instructorExamDetail(examId),
        }),
      ])
    },
    onError: (error) => toast.error(getApiError(error).message),
  })

  const records = questions.data?.records ?? []
  const totalRecords = questions.data?.totalRecords ?? 0
  const canReorder = editable && keyword.length === 0

  return (
    <div className={styles.formCard}>
      <div className={styles.sectionTitle}>
        <span>02</span>
        <div>
          <h2>{t('builder.questions')}</h2>
          <p>{t('builder.questionsHint')}</p>
        </div>
      </div>

      <div className={styles.questionToolbar}>
        <AppInput
          allowClear
          prefix={<SearchMagnifyingGlassIcon aria-hidden focusable={false} />}
          value={search}
          placeholder={t('builder.searchQuestions')}
          onChange={(event) => setSearch(event.target.value)}
        />
        <span>{t('builder.questionTotal', { count: totalRecords })}</span>
      </div>

      <div aria-busy={questions.isFetching}>
        {questions.isLoading ? (
          <div className={styles.questionState}>
            <Skeleton active paragraph={{ rows: 5 }} />
          </div>
        ) : questions.isError ? (
          <Alert
            showIcon
            type="error"
            message={t('builder.questionLoadError')}
            description={getApiError(questions.error).message}
            action={
              <Button appearance="outline" onClick={() => void questions.refetch()}>
                {t('common.retry')}
              </Button>
            }
          />
        ) : records.length === 0 ? (
          <div className={styles.empty}>
            <Empty description={keyword ? t('builder.noMatchingQuestions') : t('builder.noQuestions')} />
          </div>
        ) : (
          <div className={styles.questionList}>
            {records.map((question, index) => {
              const position =
                question.sortOrder ?? (page - 1) * PAGE_SIZE + index + 1
              const movingThisQuestion =
                moveQuestion.isPending &&
                moveQuestion.variables?.questionId === question.id

              return (
                <article className={styles.questionCard} key={question.id}>
                  <div className={styles.questionTop}>
                    <strong>{t('question.number', { number: position })}</strong>
                  </div>
                  <div className={styles.markdown}>
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {question.content}
                    </ReactMarkdown>
                  </div>
                  <div className={styles.optionList}>
                    {question.options.map((option, optionIndex) => (
                      <div
                        className={option.isCorrect ? styles.correctOption : undefined}
                        key={option.id}
                      >
                        <span>{String.fromCharCode(65 + optionIndex)}</span>
                        <p>{option.content}</p>
                        {option.isCorrect && (
                          <Tag color="success">{t('question.correct')}</Tag>
                        )}
                      </div>
                    ))}
                  </div>
                  {editable && (
                    <div className={styles.actions}>
                      {canReorder && (
                        <>
                          <Button
                            appearance="icon"
                            aria-label={t('question.moveUp')}
                            disabled={
                              movingThisQuestion ||
                              moveQuestion.isPending ||
                              position <= 1
                            }
                            icon={<ArrowUpMDIcon />}
                            onClick={() =>
                              moveQuestion.mutate({ questionId: question.id, direction: -1 })
                            }
                          />
                          <Button
                            appearance="icon"
                            aria-label={t('question.moveDown')}
                            disabled={
                              movingThisQuestion ||
                              moveQuestion.isPending ||
                              position >= totalRecords
                            }
                            icon={<ArrowDownMDIcon />}
                            onClick={() =>
                              moveQuestion.mutate({ questionId: question.id, direction: 1 })
                            }
                          />
                        </>
                      )}
                      <Button
                        appearance="outline"
                        icon={<EditPencil01Icon />}
                        onClick={() =>
                          navigate(
                            buildPath(
                              `/instructor-panel/exams/${examId}/questions/${question.id}`,
                            ),
                          )
                        }
                      >
                        {t('common.edit')}
                      </Button>
                      <Button
                        danger
                        icon={<TrashEmptyIcon />}
                        onClick={() => setDeleteQuestionId(question.id)}
                      >
                        {t('common.delete')}
                      </Button>
                    </div>
                  )}
                </article>
              )
            })}
          </div>
        )}
      </div>

      <AppPagination
        current={page}
        pageSize={PAGE_SIZE}
        total={totalRecords}
        onChange={(nextPage) => setPage(nextPage)}
      />

      {editable && (
        <Button
          appearance="primary"
          className={styles.primaryButton}
          icon={<AddPlusIcon />}
          onClick={() =>
            navigate(buildPath(`/instructor-panel/exams/${examId}/questions/create`))
          }
        >
          {t('builder.addQuestion')}
        </Button>
      )}

      <Dialog
        open={deleteQuestionId != null}
        title={t('question.deleteTitle')}
        okText={t('common.delete')}
        okButtonProps={{ danger: true, loading: removeQuestion.isPending }}
        onCancel={() => setDeleteQuestionId(null)}
        onOk={() => {
          if (deleteQuestionId == null) return
          removeQuestion.mutate(deleteQuestionId, {
            onSuccess: () => {
              setDeleteQuestionId(null)
              toast.success(t('question.deleted'))
            },
            onError: (error) => toast.error(getApiError(error).message),
          })
        }}
      >
        {t('question.deleteDescription')}
      </Dialog>
    </div>
  )
}
