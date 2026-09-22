import type { ComponentType, SVGProps } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { AuthRole } from '@/shared/auth/types'
import { hasRole } from '@/shared/auth/authorization'
import { SP_CONSTANT } from '@/shared/constants/localize'
import { useLocaleRouter } from '@/shared/hooks/use-locale-router'
import { useTranslationCustom } from '@/shared/hooks/use-translation-custom'
import {
  ArrowRightMDIcon,
  BookOpenIcon,
  ChartLineIcon,
  CheckIcon,
  ChevronDownIcon,
  FileCheckIcon,
  FileDocumentIcon,
  ShieldCheckIcon,
  UserAddIcon,
  UsersGroupIcon,
} from '@/shared/icons'
import { useAuthStore } from '@/shared/stores/auth'
import styles from './instructors.module.scss'

type IconComponent = ComponentType<SVGProps<SVGSVGElement>>

const benefits = [
  { id: 'course', icon: BookOpenIcon },
  { id: 'assessment', icon: FileCheckIcon },
  { id: 'progress', icon: ChartLineIcon },
  { id: 'community', icon: UsersGroupIcon },
] as const satisfies readonly { id: string; icon: IconComponent }[]

const steps = [
  { id: 'account', icon: UserAddIcon },
  { id: 'profile', icon: FileDocumentIcon },
  { id: 'review', icon: ShieldCheckIcon },
  { id: 'teach', icon: BookOpenIcon },
] as const satisfies readonly { id: string; icon: IconComponent }[]

const capabilities = ['curriculum', 'questionBank', 'feedback'] as const
const questions = ['requirements', 'approval', 'application'] as const

const InstructorsPage = () => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.instructors,
  })
  const { buildPath } = useLocaleRouter()
  const sessionStatus = useAuthStore((state) => state.sessionStatus)
  const roles = useAuthStore((state) => state.roles)
  const isAuthenticated = sessionStatus === 'authenticated'

  if (sessionStatus !== 'anonymous' && !isAuthenticated) {
    return <div className={styles.loading}>{t('loading')}</div>
  }

  if (isAuthenticated && hasRole(roles, AuthRole.Instructor)) {
    return <Navigate replace to={buildPath('/instructor-panel')} />
  }

  return (
    <div className={styles.page}>
      <section className={styles.hero} aria-labelledby="instructors-title">
        <div className={styles.heroInner}>
          <div className={styles.heroCopy}>
            <span className={styles.eyebrow}>{t('eyebrow')}</span>
            <h1 id="instructors-title">{t('title')}</h1>
            <p>{t('description')}</p>
            <div className={styles.heroActions}>
              {isAuthenticated ? (
                <Link
                  className={styles.primaryAction}
                  to={buildPath('/profile/instructor-application')}
                >
                  {t('contactAction')}
                  <ArrowRightMDIcon aria-hidden focusable={false} />
                </Link>
              ) : (
                <Link className={styles.primaryAction} to={buildPath('/register')}>
                  {t('registerAction')}
                  <ArrowRightMDIcon aria-hidden focusable={false} />
                </Link>
              )}
              <a className={styles.secondaryAction} href="#instructor-process">
                {t('processAction')}
              </a>
            </div>
            <div className={styles.heroNote}>
              <ShieldCheckIcon aria-hidden focusable={false} />
              <span>{t('heroNote')}</span>
            </div>
          </div>
          <div className={styles.heroVisual} aria-hidden="true">
            <div className={styles.visualHalo} />
            <div className={styles.visualMainCard}>
              <span className={styles.visualSymbol}>
                <BookOpenIcon focusable={false} />
              </span>
              <span>{t('visualCourse')}</span>
              <div className={styles.visualCoursePreview}>
                <strong>{t('visualCourseSample')}</strong>
                <span>{t('visualCourseContents')}</span>
              </div>
            </div>
            <div className={styles.visualSmallCard}>
              <FileCheckIcon focusable={false} />
              <span>{t('visualAssessment')}</span>
            </div>
            <div className={styles.visualAvatar}>
              <UsersGroupIcon focusable={false} />
            </div>
          </div>
        </div>
      </section>

      <div className={styles.inner}>
        <section className={styles.section} aria-labelledby="benefits-title">
          <div className={styles.sectionHeading}>
            <span className={styles.sectionEyebrow}>{t('benefitsEyebrow')}</span>
            <h2 id="benefits-title">{t('benefitsTitle')}</h2>
            <p>{t('benefitsDescription')}</p>
          </div>
          <div className={styles.benefitGrid}>
            {benefits.map(({ id, icon: Icon }) => (
              <article className={styles.benefitCard} key={id}>
                <span className={styles.cardIcon}>
                  <Icon aria-hidden focusable={false} />
                </span>
                <h3>{t(`benefits.${id}.title`)}</h3>
                <p>{t(`benefits.${id}.description`)}</p>
              </article>
            ))}
          </div>
        </section>

        <section
          className={`${styles.section} ${styles.processSection}`}
          id="instructor-process"
          aria-labelledby="process-title"
        >
          <div className={styles.sectionHeading}>
            <span className={styles.sectionEyebrow}>{t('processEyebrow')}</span>
            <h2 id="process-title">{t('processTitle')}</h2>
            <p>{t('processDescription')}</p>
          </div>
          <ol className={styles.stepsGrid}>
            {steps.map(({ id, icon: Icon }, index) => (
              <li className={styles.stepCard} key={id}>
                <span className={styles.stepNumber}>
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className={styles.stepIcon}>
                  <Icon aria-hidden focusable={false} />
                </span>
                <h3>{t(`steps.${id}.title`)}</h3>
                <p>{t(`steps.${id}.description`)}</p>
              </li>
            ))}
          </ol>
          <p className={styles.processNote}>{t('processNote')}</p>
        </section>

        <section className={styles.workspace} aria-labelledby="workspace-title">
          <div className={styles.workspaceIntro}>
            <span className={styles.sectionEyebrow}>{t('workspaceEyebrow')}</span>
            <h2 id="workspace-title">{t('workspaceTitle')}</h2>
            <p>{t('workspaceDescription')}</p>
            <span className={styles.plannedBadge}>{t('plannedBadge')}</span>
          </div>
          <div className={styles.capabilityList}>
            {capabilities.map((id) => (
              <div className={styles.capability} key={id}>
                <span><CheckIcon aria-hidden focusable={false} /></span>
                <div>
                  <strong>{t(`capabilities.${id}.title`)}</strong>
                  <p>{t(`capabilities.${id}.description`)}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className={styles.section} aria-labelledby="faq-title">
          <div className={styles.sectionHeading}>
            <span className={styles.sectionEyebrow}>{t('faqEyebrow')}</span>
            <h2 id="faq-title">{t('faqTitle')}</h2>
          </div>
          <div className={styles.faqList}>
            {questions.map((id) => (
              <details className={styles.faqItem} key={id}>
                <summary>
                  {t(`faq.${id}.question`)}
                  <ChevronDownIcon aria-hidden focusable={false} />
                </summary>
                <p>{t(`faq.${id}.answer`)}</p>
              </details>
            ))}
          </div>
        </section>

        <section className={styles.finalCta} aria-labelledby="instructor-cta-title">
          <div>
            <span className={styles.sectionEyebrow}>{t('ctaEyebrow')}</span>
            <h2 id="instructor-cta-title">{t('ctaTitle')}</h2>
            <p>{t('ctaDescription')}</p>
          </div>
          <div className={styles.finalActions}>
            {isAuthenticated ? (
              <Link to={buildPath('/profile/instructor-application')}>
                <FileDocumentIcon aria-hidden focusable={false} />
                {t('contactAction')}
              </Link>
            ) : (
              <Link to={buildPath('/register')}>
                <UserAddIcon aria-hidden focusable={false} />
                {t('registerAction')}
              </Link>
            )}
            <Link to={buildPath('/help-center')}>{t('helpAction')}</Link>
          </div>
        </section>
      </div>
    </div>
  )
}

export default InstructorsPage
