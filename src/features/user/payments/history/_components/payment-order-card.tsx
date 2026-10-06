import { useRender } from '@/shared/hooks/use-render'
import type { PaymentHistoryOrderResponse } from "@/entities/viewmodels/payment-history-response";
import { Button } from "@/shared/components/button/button";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useLocaleRouter } from "@/shared/hooks/use-locale-router";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import { formatDate } from "@/shared/lib/i18n/formatters";
import styles from "../pages/history.module.scss";

const dateTimeOptions: Intl.DateTimeFormatOptions = {
  dateStyle: "medium",
  timeStyle: "short",
};

type StatusKey =
  | "Pending"
  | "Paid"
  | "Failed"
  | "Cancelled"
  | "Expired"
  | "Unknown";

const getStatusKey = (
  order: PaymentHistoryOrderResponse,
  now: number,
): StatusKey => {
  const status =
    order.orderStatus === "Pending" &&
    order.expiredAt &&
    new Date(order.expiredAt).getTime() <= now
      ? "Expired"
      : order.orderStatus;

  switch (status) {
    case "Pending":
    case "Paid":
    case "Failed":
    case "Cancelled":
    case "Expired":
      return status;
    default:
      return "Unknown";
  }
};

interface PaymentOrderCardProps {
  order: PaymentHistoryOrderResponse;
  now: number;
}

export const PaymentOrderCard = ({ order, now }: PaymentOrderCardProps) => {
  const { renderCurrency } = useRender()
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.profilePayments,
  });
  const { buildPath, language } = useLocaleRouter();
  const statusKey = getStatusKey(order, now);

  return (
    <article className={styles.card}>
      <div className={styles.cardHeader}>
        <div className={styles.orderIdentity}>
          <h2>{order.paymentCode}</h2>
          <p>
            {t("createdAt", {
              date: formatDate(order.createdAt, language, dateTimeOptions),
            })}
          </p>
        </div>
        <span className={`${styles.status} ${styles[statusKey]}`}>
          {t(`statuses.${statusKey}`)}
        </span>
      </div>

      <div className={styles.cardBody}>
        <div className={styles.products}>
          <h3>{t("products")}</h3>
          {order.items.length > 0 ? (
            <ul>
              {order.items.map((item) => (
                <li key={`${item.itemType}-${item.itemId}`}>
                  <span className={styles.itemType}>
                    {t(item.itemType === 0 ? "course" : "exam")}
                  </span>
                  <span>{item.title}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className={styles.missing}>{t("missingItems")}</p>
          )}
          {!order.itemsComplete && order.items.length > 0 && (
            <p className={styles.missing}>{t("incompleteItems")}</p>
          )}
        </div>

        <div className={styles.summary}>
          <dl>
            <div>
              <dt>{t("subtotal")}</dt>
              <dd>{renderCurrency({ value: order.subTotal, showUnit: true })}</dd>
            </div>
            <div>
              <dt>{t("discount")}</dt>
              <dd>{renderCurrency({ value: order.discountAmount, showUnit: true })}</dd>
            </div>
            <div className={styles.total}>
              <dt>{t("totalAmount")}</dt>
              <dd>{renderCurrency({ value: order.totalAmount, showUnit: true })}</dd>
            </div>
          </dl>
          {order.paidAt && (
            <p className={styles.paidAt}>
              {t("paidAt", {
                date: formatDate(order.paidAt, language, dateTimeOptions),
              })}
            </p>
          )}
          {statusKey === "Pending" && (
            <Button
              appearance="primary"
              href={`${buildPath("/cart")}?order=${encodeURIComponent(order.paymentCode)}`}
            >
              {t("reopenQr")}
            </Button>
          )}
        </div>
      </div>
    </article>
  );
};
