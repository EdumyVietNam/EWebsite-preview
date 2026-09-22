import { Card, Typography } from 'antd'
import { SP_CONSTANT } from '@/shared/constants/localize'
import { useTranslationCustom } from '@/shared/hooks/use-translation-custom'

const ManagementDashboardPage = () => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.routes,
  })

  return (
    <Card bordered={false}>
      <Typography.Title level={2}>{t('management')}</Typography.Title>
    </Card>
  )
}

export default ManagementDashboardPage
