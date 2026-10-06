import { useRender } from "@/shared/hooks/use-render";
import { useMemo, useState, type CSSProperties } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Avatar, Descriptions, Empty, Rate, Skeleton } from "antd";
import { paymentOrderQueryOptions } from "@/entities/queries/payment-module/payment-order.query";
import {
  SystemDashboardPeriod,
  type SystemDashboardPeriod as DashboardPeriod,
} from "@/entities/dtos/system-dashboard-request";
import { systemDashboardQueryOptions } from "@/entities/queries/system-module/system-dashboard.query";
import type {
  InstructorDashboardContentResponse,
  InstructorDashboardEnrollmentResponse,
} from "@/entities/viewmodels/system-dashboard-response";
import { ApiErrorState } from "@/shared/components/api-error-state/api-error-state";
import { Button } from "@/shared/components/button/button";
import { Drawer } from "@/shared/components/drawer/drawer";
import { MetricCard } from "@/shared/components/metric-card/metric-card";
import type { MetricCardItem } from "@/shared/components/metric-card/metric-card-props";
import { AppSelect } from "@/shared/components/select/app-select";
import { Table, type TableProps } from "@/shared/components/table/table";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useLocaleRouter } from "@/shared/hooks/use-locale-router";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import {
  BookOpenIcon,
  ChatConversationCircleIcon,
  CircleCheckIcon,
  CreditCard01Icon,
  FileDocumentIcon,
  InfoIcon,
  StarIcon,
  UsersIcon,
} from "@/shared/icons";
import { formatDate, formatNumber } from "@/shared/lib/i18n/formatters";
import { useAuthStore } from "@/shared/stores/auth";
import styles from "./dashboard.module.scss";

const initialsOf = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => Array.from(part)[0])
    .join("")
    .toUpperCase();

const TeachingDashboardPage = () => {
  const { renderCurrency } = useRender();
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.instructorDashboard,
  });
  const { t: orderT } = useTranslationCustom({ keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.adminPaymentOrders });
  const [selectedOrderId, setSelectedOrderId] = useState(0);
  const { buildPath, language } = useLocaleRouter();
  const currentUser = useAuthStore((state) => state.currentUser);
  const [period, setPeriod] = useState<DashboardPeriod>(
    SystemDashboardPeriod.Last30Days,
  );
  const dashboardQuery = useQuery(
    systemDashboardQueryOptions.instructorOverview({ period }),
  );
  const selectedOrder = useQuery({
    ...paymentOrderQueryOptions.instructorOrderDetail(selectedOrderId),
    enabled: selectedOrderId > 0,
  });
  const dashboard = dashboardQuery.data;
  const displayName =
    currentUser?.fullName?.trim() ||
    currentUser?.userName ||
    t("fallbackInstructor");

  const periodOptions = useMemo(
    () => [
      { value: SystemDashboardPeriod.Last7Days, label: t("period.last7Days") },
      {
        value: SystemDashboardPeriod.Last30Days,
        label: t("period.last30Days"),
      },
      {
        value: SystemDashboardPeriod.CurrentYear,
        label: t("period.currentYear"),
      },
    ],
    [t],
  );

  if (dashboardQuery.isPending) {
    return (
      <div className={styles.page}>
        <Skeleton active paragraph={{ rows: 2 }} />
        <div className={styles.loadingGrid}>
          {Array.from({ length: 8 }, (_, index) => (
            <Skeleton.Node active className={styles.loadingCard} key={index} />
          ))}
        </div>
      </div>
    );
  }

  if (dashboardQuery.isError || !dashboard) {
    return (
      <ApiErrorState title={t("loadError")} description={t("loadErrorDescription")} error={dashboardQuery.error} isRetrying={dashboardQuery.isFetching} onRetry={() => void dashboardQuery.refetch()} />
    );
  }

  const changeText =
    dashboard.kpis.revenueChangePercent === null
      ? t("noComparison")
      : t("kpis.revenue.change", {
          value: `${dashboard.kpis.revenueChangePercent >= 0 ? "+" : ""}${formatNumber(dashboard.kpis.revenueChangePercent, language)}%`,
        });
  const metricItems: MetricCardItem[] = [
    {
      key: "content",
      title: t("kpis.content.title"),
      value: formatNumber(dashboard.kpis.publishedContent, language),
      valueFormat: "none",
      icon: <BookOpenIcon aria-hidden focusable={false} />,
      description: t("kpis.content.description", {
        count: dashboard.kpis.draftContent,
      }),
      tone: "info",
    },
    {
      key: "students",
      title: t("kpis.students.title"),
      value: formatNumber(dashboard.kpis.totalStudents, language),
      valueFormat: "none",
      icon: <UsersIcon aria-hidden focusable={false} />,
      description: t("kpis.students.description", {
        count: dashboard.kpis.newEnrollments,
      }),
      tone: "success",
    },
    {
      key: "revenue",
      title: t("kpis.revenue.title"),
      value: renderCurrency({
        value: dashboard.kpis.revenue,
        showUnit: true,
        options: { notation: "compact", maximumFractionDigits: 1 },
      }),
      valueFormat: "none",
      icon: <CreditCard01Icon aria-hidden focusable={false} />,
      description: changeText,
      tone: "warning",
    },
    {
      key: "rating",
      title: t("kpis.rating.title"),
      value:
        dashboard.kpis.averageRating === null
          ? "—"
          : formatNumber(dashboard.kpis.averageRating, language, {
              maximumFractionDigits: 1,
            }),
      valueFormat: "none",
      icon: <StarIcon aria-hidden focusable={false} />,
      description: t("kpis.rating.description", {
        count: dashboard.kpis.unreadMessages,
      }),
      tone: "violet",
    },
  ];

  const maxRevenue = Math.max(
    1,
    ...dashboard.performanceTrend.points.flatMap((point) => [
      point.revenue,
      point.comparisonRevenue,
    ]),
  );
  const enrollmentColumns: NonNullable<
    TableProps<InstructorDashboardEnrollmentResponse>["columns"]
  > = [
    {
      title: t("enrollments.columns.student"),
      key: "student",
      render: (_, item) => (
        <div className={styles.personCell}>
          <Avatar size={34} src={item.studentAvatarUrl || undefined}>
            {initialsOf(item.studentName)}
          </Avatar>
          <strong>{item.studentName}</strong>
        </div>
      ),
    },
    {
      title: t("enrollments.columns.content"),
      key: "content",
      render: (_, item) => (
        <div className={styles.contentCell}>
          <span>{t(`contentType.${item.contentType}`)}</span>
          <strong>{item.contentTitle}</strong>
        </div>
      ),
    },
    {
      title: t("enrollments.columns.time"),
      dataIndex: "enrolledAtUtc",
      key: "enrolledAtUtc",
      align: "right",
      width: 150,
      render: (value: string) =>
        formatDate(value, language, { dateStyle: "medium" }),
    },
    {
      title: orderT("columns.action"),
      key: "order",
      render: (_, item) => item.paymentOrderId ? (
        <Button type="link" onClick={() => { if (item.paymentOrderId) setSelectedOrderId(item.paymentOrderId); }}>{orderT("viewDetail")}</Button>
      ) : "—",
    },
  ];

  const contentPath = (item: InstructorDashboardContentResponse) =>
    item.contentType === "course"
      ? buildPath(`/courses/${item.contentId}`)
      : buildPath("/exams");

  return (
    <div className={styles.page}>
      <header className={styles.hero}>
        <div className={styles.heroCopy}>
          <p className={styles.eyebrow}>{t("eyebrow")}</p>
          <h1>{t("greeting", { name: displayName })}</h1>
          <p>{t("description")}</p>
        </div>
        <div className={styles.heroSide}>
          <Avatar
            className={styles.heroAvatar}
            size={52}
            src={currentUser?.avatarUrl || undefined}
          >
            {initialsOf(displayName)}
          </Avatar>
          <AppSelect<DashboardPeriod>
            aria-label={t("period.label")}
            className={styles.periodSelect}
            onChange={setPeriod}
            options={periodOptions}
            placeholder={t("period.placeholder")}
            showSearch={false}
            value={period}
          />
        </div>
      </header>

      <aside className={styles.dataNote}>
        <InfoIcon aria-hidden focusable={false} />
        <span>{t("dataNote")}</span>
        <time dateTime={dashboard.generatedAtUtc}>
          {t("updatedAt", {
            value: formatDate(dashboard.generatedAtUtc, language, {
              dateStyle: "short",
              timeStyle: "short",
            }),
          })}
        </time>
      </aside>

      <MetricCard columns={4} items={metricItems} minItemWidth={215} />

      <div className={styles.dashboardGrid}>
        <div className={styles.primaryColumn}>
          <section className={styles.panel}>
            <div className={styles.panelHeader}>
              <div>
                <h2>{t("performance.title")}</h2>
                <p>{t("performance.description")}</p>
              </div>
              <strong>
                {renderCurrency({ value: dashboard.performanceTrend.totalRevenue, showUnit: true })}
              </strong>
            </div>
            <div className={styles.chartLegend}>
              <span>
                <i className={styles.currentLegend} />
                {t("performance.current")}
              </span>
              <span>
                <i className={styles.comparisonLegend} />
                {t("performance.comparison")}
              </span>
            </div>
            <div className={styles.chartScroller}>
              <div
                className={styles.chartPlot}
                role="img"
                aria-label={t("performance.chartAria")}
              >
                {dashboard.performanceTrend.points.map((point) => {
                  const currentHeight = `${Math.max(2, (point.revenue / maxRevenue) * 100)}%`;
                  const comparisonHeight = `${Math.max(2, (point.comparisonRevenue / maxRevenue) * 100)}%`;
                  return (
                    <div className={styles.barGroup} key={point.bucketStartUtc}>
                      <div
                        className={styles.barTrack}
                        title={t("performance.pointTitle", {
                          revenue: renderCurrency({ value: point.revenue, showUnit: true }),
                          count: point.enrollments,
                        })}
                      >
                        <i
                          className={`${styles.chartBar} ${styles.comparisonBar}`}
                          style={
                            {
                              "--bar-height": comparisonHeight,
                            } as CSSProperties
                          }
                        />
                        <i
                          className={`${styles.chartBar} ${styles.currentBar}`}
                          style={
                            { "--bar-height": currentHeight } as CSSProperties
                          }
                        />
                      </div>
                      <b>{point.enrollments}</b>
                      <span>
                        {formatDate(
                          point.bucketStartUtc,
                          language,
                          dashboard.range.granularity === "month"
                            ? { month: "short" }
                            : { day: "2-digit", month: "2-digit" },
                        )}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
            <p className={styles.panelFoot}>{t("performance.footnote")}</p>
          </section>

          <section className={`${styles.panel} ${styles.tablePanel}`}>
            <div className={styles.panelHeader}>
              <div>
                <h2>{t("enrollments.title")}</h2>
                <p>{t("enrollments.description")}</p>
              </div>
            </div>
            {dashboard.recentEnrollments.length > 0 ? (
              <Table<InstructorDashboardEnrollmentResponse>
                columns={enrollmentColumns}
                dataSource={dashboard.recentEnrollments}
                rowKey={(item) =>
                  `${item.contentType}-${item.contentId}-${item.studentId}`
                }
                scroll={{ x: 760 }}
                size="small"
              />
            ) : (
              <Empty
                className={styles.empty}
                description={t("enrollments.empty")}
                image={Empty.PRESENTED_IMAGE_SIMPLE}
              />
            )}
          </section>
        </div>

        <div className={styles.secondaryColumn}>
          <section className={styles.panel}>
            <div className={styles.panelHeader}>
              <div>
                <h2>{t("topContent.title")}</h2>
                <p>{t("topContent.description")}</p>
              </div>
            </div>
            {dashboard.topContent.length > 0 ? (
              <div className={styles.contentList}>
                {dashboard.topContent.map((item, index) => (
                  <Link
                    className={styles.contentItem}
                    key={`${item.contentType}-${item.contentId}`}
                    to={contentPath(item)}
                  >
                    <span className={styles.rank}>{index + 1}</span>
                    <span className={styles.thumbnail}>
                      {item.thumbnailUrl ? (
                        <img alt="" src={item.thumbnailUrl} />
                      ) : item.contentType === "course" ? (
                        <BookOpenIcon aria-hidden focusable={false} />
                      ) : (
                        <FileDocumentIcon aria-hidden focusable={false} />
                      )}
                    </span>
                    <span className={styles.contentMeta}>
                      <strong>{item.title}</strong>
                      <small>
                        {t("topContent.meta", {
                          count: item.enrollments,
                          revenue: renderCurrency({ value: item.revenue, showUnit: true }),
                        })}
                      </small>
                    </span>
                    <span className={styles.rating}>
                      {item.averageRating?.toFixed(1) ?? "—"}
                      <StarIcon aria-hidden focusable={false} />
                    </span>
                  </Link>
                ))}
              </div>
            ) : (
              <Empty
                className={styles.empty}
                description={t("topContent.empty")}
                image={Empty.PRESENTED_IMAGE_SIMPLE}
              />
            )}
          </section>

          <section className={styles.panel}>
            <div className={styles.panelHeader}>
              <div>
                <h2>{t("queue.title")}</h2>
                <p>{t("queue.description")}</p>
              </div>
            </div>
            <div className={styles.queueGrid}>
              <div>
                <BookOpenIcon aria-hidden focusable={false} />
                <span>
                  <strong>{dashboard.workQueue.draftCourses}</strong>
                  <small>{t("queue.draftCourses")}</small>
                </span>
              </div>
              <div>
                <FileDocumentIcon aria-hidden focusable={false} />
                <span>
                  <strong>{dashboard.workQueue.draftExams}</strong>
                  <small>{t("queue.draftExams")}</small>
                </span>
              </div>
              <div>
                <ChatConversationCircleIcon aria-hidden focusable={false} />
                <span>
                  <strong>{dashboard.workQueue.unreadMessages}</strong>
                  <small>{t("queue.unreadMessages")}</small>
                </span>
              </div>
            </div>
          </section>
        </div>
      </div>

      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>{t("reviews.title")}</h2>
            <p>{t("reviews.description")}</p>
          </div>
        </div>
        {dashboard.recentReviews.length > 0 ? (
          <div className={styles.reviewGrid}>
            {dashboard.recentReviews.map((review) => (
              <article
                className={styles.reviewCard}
                key={`${review.contentType}-${review.id}`}
              >
                <div className={styles.reviewAuthor}>
                  <Avatar size={38} src={review.studentAvatarUrl || undefined}>
                    {initialsOf(review.studentName)}
                  </Avatar>
                  <span>
                    <strong>{review.studentName}</strong>
                    <small>{review.contentTitle}</small>
                  </span>
                  <time dateTime={review.createdAtUtc}>
                    {formatDate(review.createdAtUtc, language, {
                      dateStyle: "short",
                    })}
                  </time>
                </div>
                <Rate disabled value={review.rating} />
                <p>{review.content}</p>
              </article>
            ))}
          </div>
        ) : (
          <Empty
            className={styles.empty}
            description={t("reviews.empty")}
            image={Empty.PRESENTED_IMAGE_SIMPLE}
          />
        )}
      </section>

      <Drawer open={selectedOrderId > 0} onClose={() => setSelectedOrderId(0)} title={orderT("detailTitle")} width="min(36rem, 100vw)">
        {selectedOrder.isPending ? <Skeleton active paragraph={{ rows: 6 }} /> : selectedOrder.isError ? (
          <ApiErrorState title={orderT("loadError")} error={selectedOrder.error} isRetrying={selectedOrder.isFetching} onRetry={() => void selectedOrder.refetch()} />
        ) : selectedOrder.data ? (
          <div className={styles.orderDetail}>
            <h2>{selectedOrder.data.paymentCode}</h2>
            <Descriptions bordered size="small" column={1}>
              <Descriptions.Item label={orderT("columns.status")}>{orderT(`statuses.${selectedOrder.data.orderStatus}`)}</Descriptions.Item>
              <Descriptions.Item label={orderT("fields.buyer")}>{selectedOrder.data.buyerName || orderT("unknown")}</Descriptions.Item>
              <Descriptions.Item label={orderT("fields.created")}>{formatDate(selectedOrder.data.createdAt, language, { dateStyle: "medium", timeStyle: "short" })}</Descriptions.Item>
              <Descriptions.Item label={orderT("fields.paid")}>{selectedOrder.data.paidAt ? formatDate(selectedOrder.data.paidAt, language, { dateStyle: "medium", timeStyle: "short" }) : orderT("notAvailable")}</Descriptions.Item>
            </Descriptions>
            <h3>{orderT("products")}</h3>
            <ul>{selectedOrder.data.items.map((item) => <li key={`${item.itemType}-${item.itemId}`}><span>{orderT(item.itemType === 0 ? "course" : "exam")}: {item.title}</span><strong>{item.unitPrice === null ? orderT("legacyPrice") : renderCurrency({ value: item.unitPrice, showUnit: true })}</strong></li>)}</ul>
          </div>
        ) : null}
      </Drawer>

      <footer className={styles.scopeNote}>
        <CircleCheckIcon aria-hidden focusable={false} />
        <span>{t("scopeNote")}</span>
      </footer>
    </div>
  );
};

export default TeachingDashboardPage;
