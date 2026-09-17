import { Link } from 'react-router-dom'
import { LanguageSwitcher } from '@/shared/components/language/change-language'
import { useLocaleRouter } from '@/shared/hooks'
import styles from '../pages/register.module.scss'

export const AuthPageHeader = () => {
  const { buildPath } = useLocaleRouter()

  return (
    <header className={styles.authHeader}>
      <Link className={styles.brand} to={buildPath('/')}>
        <img alt="" aria-hidden src="/favicon.png" />
        <span>EDUMY</span>
      </Link>
      <LanguageSwitcher />
    </header>
  )
}
