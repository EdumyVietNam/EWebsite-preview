import { Alert, Skeleton } from "antd";
import { ProfileCollectionLayout } from "@/features/user/_components/collection/profile-collection-layout";
import { Button } from "@/shared/components/button/button";
import { AppPagination } from "@/shared/components/pagination/app-pagination";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useLocaleRouter } from "@/shared/hooks/use-locale-router";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import { formatNumber } from "@/shared/lib/i18n/formatters";
import { PaymentOrderCard } from "../_components/payment-order-card";
import {
  PAYMENT_HISTORY_PAGE_SIZE,
  usePaymentHistory,
} from "../hooks/use-payment-history";
import styles from "./history.module.scss";

const ProfilePaymentsPage = () => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.profilePayments,
  });
  const { language } = useLocaleRouter();
  const { page, setPage, now, query } = usePaymentHistory();
  const orders = query.data?.records ?? [];

  return (
    <ProfileCollectionLayout title={t("title")} description={t("description")}>
      {query.data && (
        <p className={styles.count}>
          {t("total", {
            count: formatNumber(query.data.totalRecords, language),
          })}
        </p>
      )}

      {query.isPending ? (
        <div aria-busy="true" aria-label={t("loading")} className={styles.list}>
          {Array.from({ length: 3 }, (_, index) => (
            <div className={styles.card} key={index}>
              <Skeleton active paragraph={{ rows: 3 }} />
            </div>
          ))}
        </div>
      ) : query.isError ? (
        <div className={styles.state}>
          <Alert message={t("error")} showIcon type="error" />
          <Button onClick={() => void query.refetch()}>{t("retry")}</Button>
        </div>
      ) : orders.length === 0 ? (
        <div className={styles.state}>{t("empty")}</div>
      ) : (
        <>
          <div className={styles.list}>
            {orders.map((order) => (
              <PaymentOrderCard key={order.id} now={now} order={order} />
            ))}
          </div>
          <AppPagination
            ariaLabel={t("pagination")}
            current={page}
            onChange={setPage}
            pageSize={PAYMENT_HISTORY_PAGE_SIZE}
            total={query.data?.totalRecords ?? 0}
          />
        </>
      )}
    </ProfileCollectionLayout>
  );
};

export default ProfilePaymentsPage;
