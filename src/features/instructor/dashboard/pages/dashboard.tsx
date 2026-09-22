import { Card, Typography } from 'antd'
import { SP_CONSTANT } from '@/shared/constants/localize'
import { useTranslationCustom } from '@/shared/hooks/use-translation-custom'

const TeachingDashboardPage = () => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.routes,
  })

  return (
    <Card bordered={false}>
      <Typography.Title level={2}>{t('teaching')}</Typography.Title>
    </Card>
  )
}

export default TeachingDashboardPage
