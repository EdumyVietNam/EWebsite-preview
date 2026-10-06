import { useRender } from "@/shared/hooks/use-render";
import { useEffect, useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Descriptions, Empty, Skeleton } from "antd";
import type { Dayjs } from "dayjs";
import type { PaymentOrderStatus } from "@/entities/dtos/payment-order-management-request";
import { paymentOrderQueryOptions } from "@/entities/queries/payment-module/payment-order.query";
import type { PaymentOrderManagementSummaryResponse } from "@/entities/viewmodels/payment-order-management-response";
import { ApiErrorState } from "@/shared/components/api-error-state/api-error-state";
import { Button } from "@/shared/components/button/button";
import { AppDatePicker } from "@/shared/components/date-picker/app-date-picker";
import { Drawer } from "@/shared/components/drawer/drawer";
import { AppInput } from "@/shared/components/input/app-input";
import { AppPagination } from "@/shared/components/pagination/app-pagination";
import { AppSelect } from "@/shared/components/select/app-select";
import { Table, type TableProps } from "@/shared/components/table/table";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { PAGINATION_CONFIG } from "@/shared/constants/pagination";
import { useLocaleRouter } from "@/shared/hooks/use-locale-router";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import { formatDate } from "@/shared/lib/i18n/formatters";
import styles from "./payment-orders.module.scss";

const PAGE_SIZE = PAGINATION_CONFIG.pageSize.default;
const statuses: PaymentOrderStatus[] = ["Pending", "Paid", "Failed", "Cancelled", "Expired"];

const AdminPaymentOrdersPage = () => {
  const { renderCurrency } = useRender();
  const { t } = useTranslationCustom({ keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.adminPaymentOrders });
  const { language } = useLocaleRouter();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [keyword, setKeyword] = useState("");
  const [status, setStatus] = useState<PaymentOrderStatus | undefined>();
  const [range, setRange] = useState<[Dayjs, Dayjs] | null>(null);
  const [selectedId, setSelectedId] = useState(0);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setKeyword(search.trim());
      setPage(1);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [search]);

  const orders = useQuery({
    ...paymentOrderQueryOptions.adminOrders({
      pageNumber: page,
      pageSize: PAGE_SIZE,
      keyword: keyword || undefined,
      status,
      createdFromUtc: range?.[0].startOf("day").toDate().toISOString(),
      createdToUtc: range?.[1].add(1, "day").startOf("day").toDate().toISOString(),
    }),
    placeholderData: keepPreviousData,
  });
  const detail = useQuery({
    ...paymentOrderQueryOptions.adminOrderDetail(selectedId),
    enabled: selectedId > 0,
  });

  const columns: NonNullable<TableProps<PaymentOrderManagementSummaryResponse>["columns"]> = [
    { title: t("columns.code"), dataIndex: "paymentCode", key: "code", render: (value: string) => <strong>{value}</strong> },
    { title: t("columns.buyer"), key: "buyer", render: (_, row) => <span>{row.buyerName || t("unknown")}<small className={styles.subline}>{row.buyerEmail || row.buyerId}</small></span> },
    { title: t("columns.items"), dataIndex: "itemsCount", key: "items", align: "center" },
    { title: t("columns.total"), dataIndex: "totalAmount", key: "total", align: "right", render: (value: number) => renderCurrency({ value, showUnit: true }) },
    { title: t("columns.status"), key: "status", render: (_, row) => <span className={styles.status}>{t(`statuses.${row.orderStatus}`)}</span> },
    { title: t("columns.created"), dataIndex: "createdAt", key: "created", render: (value: string) => formatDate(value, language, { dateStyle: "short", timeStyle: "short" }) },
    { title: t("columns.action"), key: "action", render: (_, row) => <Button type="link" onClick={() => setSelectedId(row.id)}>{t("viewDetail")}</Button> },
  ];

  const order = detail.data?.order;
  const displayDate = (value: string | null | undefined) => value
    ? formatDate(value, language, { dateStyle: "medium", timeStyle: "short" })
    : t("notAvailable");

  return (
    <div className={styles.page}>
      <header><h1>{t("title")}</h1><p>{t("description")}</p></header>
      <div className={styles.filters}>
        <AppInput.Search aria-label={t("search")} placeholder={t("search")} value={search} onChange={(event) => setSearch(event.target.value)} allowClear />
        <AppSelect<PaymentOrderStatus> aria-label={t("filterStatus")} placeholder={t("filterStatus")} allowClear showSearch={false} value={status} options={statuses.map((value) => ({ value, label: t(`statuses.${value}`) }))} onChange={(value) => { setStatus(value); setPage(1); }} />
        <AppDatePicker.RangePicker aria-label={t("filterDates")} value={range} onChange={(dates) => { setRange(dates?.[0] && dates[1] ? [dates[0], dates[1]] : null); setPage(1); }} placeholder={[t("fromDate"), t("toDate")]} />
      </div>
      {orders.isError ? (
        <ApiErrorState title={t("loadError")} error={orders.error} isRetrying={orders.isFetching} onRetry={() => void orders.refetch()} />
      ) : (
        <div className={styles.tableWrap}>
          <Table<PaymentOrderManagementSummaryResponse> columns={columns} dataSource={orders.data?.records ?? []} rowKey="id" loading={orders.isPending || orders.isFetching} locale={{ emptyText: <Empty description={t("empty")} /> }} />
          <AppPagination current={page} pageSize={PAGE_SIZE} total={orders.data?.totalRecords ?? 0} onChange={(value) => setPage(value)} />
        </div>
      )}
      <Drawer open={selectedId > 0} onClose={() => setSelectedId(0)} title={t("detailTitle")} width="min(42rem, 100vw)">
        {detail.isPending ? <Skeleton active paragraph={{ rows: 8 }} /> : detail.isError ? (
          <ApiErrorState title={t("loadError")} error={detail.error} isRetrying={detail.isFetching} onRetry={() => void detail.refetch()} />
        ) : detail.data && order ? (
          <div className={styles.detail}>
            <h2>{order.paymentCode}</h2>
            <span className={styles.status}>{t(`statuses.${order.orderStatus}`)}</span>
            <Descriptions bordered size="small" column={1}>
              <Descriptions.Item label={t("fields.buyer")}>{order.buyerName || t("unknown")}</Descriptions.Item>
              <Descriptions.Item label={t("fields.email")}>{order.buyerEmail || t("notAvailable")}</Descriptions.Item>
              <Descriptions.Item label={t("fields.created")}>{displayDate(order.createdAt)}</Descriptions.Item>
              <Descriptions.Item label={t("fields.paid")}>{displayDate(order.paidAt)}</Descriptions.Item>
              <Descriptions.Item label={t("fields.expires")}>{displayDate(order.expiredAt)}</Descriptions.Item>
              <Descriptions.Item label={t("fields.cancelled")}>{displayDate(detail.data.cancelledAt)}</Descriptions.Item>
              <Descriptions.Item label={t("fields.bank")}>{detail.data.bankName || t("notAvailable")}</Descriptions.Item>
              <Descriptions.Item label={t("fields.account")}>{detail.data.accountNumber || t("notAvailable")}</Descriptions.Item>
              <Descriptions.Item label={t("fields.voucher")}>{detail.data.voucherCodeSnapshot || (detail.data.voucherId ? `#${detail.data.voucherId}` : t("notAvailable"))}</Descriptions.Item>
              <Descriptions.Item label={t("fields.subtotal")}>{renderCurrency({ value: order.subTotal, showUnit: true })}</Descriptions.Item>
              <Descriptions.Item label={t("fields.discount")}>{renderCurrency({ value: order.discountAmount, showUnit: true })}</Descriptions.Item>
              <Descriptions.Item label={t("fields.total")}>{renderCurrency({ value: order.totalAmount, showUnit: true })}</Descriptions.Item>
            </Descriptions>
            <section><h3>{t("products")}</h3>
              {!order.itemsComplete && <p className={styles.note}>{t("legacyItems")}</p>}
              {detail.data.items.length ? <ul className={styles.list}>{detail.data.items.map((item) => <li key={`${item.itemType}-${item.itemId}`}><span>{t(item.itemType === 0 ? "course" : "exam")}: {item.title}</span><strong>{item.unitPrice === null ? t("legacyPrice") : renderCurrency({ value: item.unitPrice, showUnit: true })}</strong></li>)}</ul> : <p>{t("noProducts")}</p>}
            </section>
            <section><h3>{t("transactions")}</h3>
              {detail.data.transactions.length ? <ul className={styles.transactionList}>{detail.data.transactions.map((item) => <li key={item.id}><strong>{item.gatewayTransactionId}</strong><span>{item.processStatus} · {renderCurrency({ value: item.transferAmount, showUnit: true })}</span><span>{item.gateway || t("notAvailable")} · {item.referenceCode || t("notAvailable")}</span><span>{item.content || t("notAvailable")}</span><time>{displayDate(item.transactionDate)}</time></li>)}</ul> : <p>{t("noTransactions")}</p>}
            </section>
          </div>
        ) : null}
      </Drawer>
    </div>
  );
};

export default AdminPaymentOrdersPage;
