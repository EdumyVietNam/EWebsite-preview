import { useRender } from "@/shared/hooks/use-render";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Skeleton } from "antd";
import { useLayoutNavigation } from "@/app/router/config/route-navigation";
import {
  SystemDashboardPeriod,
  type SystemDashboardPeriod as SystemDashboardPeriodValue,
} from "@/entities/dtos/system-dashboard-request";
import { systemDashboardQueryOptions } from "@/entities/queries/system-module/system-dashboard.query";
import type { SystemDashboardTransactionResponse } from "@/entities/viewmodels/system-dashboard-response";
import { Button } from "@/shared/components/button/button";
import { ApiErrorState } from "@/shared/components/api-error-state/api-error-state";
import { MetricCard } from "@/shared/components/metric-card/metric-card";
import type { MetricCardItem } from "@/shared/components/metric-card/metric-card-props";
import { AppSelect } from "@/shared/components/select/app-select";
import { Table, type TableProps } from "@/shared/components/table/table";
import { TransactionProcessStatus } from "@/shared/constants";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useLocaleRouter } from "@/shared/hooks/use-locale-router";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import {
  AddPlusIcon,
  ArrowRightSMIcon,
  BookOpenIcon,
  ChartBarVertical01Icon,
  CircleWarningIcon,
  ClockIcon,
  CreditCard01Icon,
  DownloadIcon,
  InfoIcon,
  LayersIcon,
  UserCheckIcon,
  UsersIcon,
} from "@/shared/icons";
import { formatDate, formatNumber } from "@/shared/lib/i18n/formatters";
import { useAuthStore } from "@/shared/stores/auth";
import { RevenueComparisonChart } from "../_components/revenue-comparison-chart";
import { RoleDistribution } from "../_components/role-distribution";
import styles from "./dashboard.module.scss";

const QUICK_ROUTE_IDS = ["admin-users", "admin-course-types", "admin-instructor-requests"] as const;

const csvCell = (value: string | number) => `"${String(value).replaceAll('"', '""')}"`;

const ManagementDashboardPage = () => {
  const { renderCurrency } = useRender();
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.adminDashboard,
  });
  const { language } = useLocaleRouter();
  const currentUser = useAuthStore((state) => state.currentUser);
  const { items: quickRoutes } = useLayoutNavigation(QUICK_ROUTE_IDS);
  const [period, setPeriod] = useState<SystemDashboardPeriodValue>(
    SystemDashboardPeriod.Last30Days,
  );
  const dashboardQuery = useQuery(systemDashboardQueryOptions.overview({ period }));
  const dashboard = dashboardQuery.data;
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "morning" : hour < 18 ? "afternoon" : "evening";
  const displayName = currentUser?.fullName?.trim() || currentUser?.userName || t("fallbackAdmin");

  const periodOptions = useMemo(
    () => [
      { value: SystemDashboardPeriod.Last7Days, label: t("period.last7Days") },
      { value: SystemDashboardPeriod.Last30Days, label: t("period.last30Days") },
      { value: SystemDashboardPeriod.CurrentYear, label: t("period.currentYear") },
    ],
    [t],
  );

  const changeDescription = (value: number | null, label: string) => (
    <span className={value !== null && value < 0 ? styles.negativeTrend : styles.positiveTrend}>
      {value === null
        ? t("noComparison")
        : `${value >= 0 ? "+" : ""}${formatNumber(value, language)}%`}
      <span>{label}</span>
    </span>
  );

  const metricItems: MetricCardItem[] = dashboard
    ? [
        {
          key: "users",
          title: t("kpis.users.title"),
          value: formatNumber(dashboard.kpis.totalUsers, language),
          valueFormat: "none",
          icon: <UsersIcon aria-hidden focusable={false} />,
          description: changeDescription(
            dashboard.kpis.newUsersChangePercent,
            t("kpis.users.description", { count: dashboard.kpis.newUsers }),
          ),
          tone: "info",
        },
        {
          key: "content",
          title: t("kpis.content.title"),
          value: formatNumber(dashboard.kpis.activeContent, language),
          valueFormat: "none",
          icon: <BookOpenIcon aria-hidden focusable={false} />,
          description: t("kpis.content.description", { count: dashboard.kpis.newContent }),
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
          description: changeDescription(
            dashboard.kpis.revenueChangePercent,
            t("kpis.revenue.description"),
          ),
          tone: "warning",
        },
        {
          key: "pending",
          title: t("kpis.pending.title"),
          value: formatNumber(dashboard.kpis.pendingActions, language),
          valueFormat: "none",
          icon: <ClockIcon aria-hidden focusable={false} />,
          description: t("kpis.pending.description", {
            count: dashboard.kpis.newPendingActionsLast24Hours,
          }),
          tone: "danger",
        },
      ]
    : [];

  const statusLabel = (status: number) => {
    const key =
      status === TransactionProcessStatus.Matched
        ? "matched"
        : status === TransactionProcessStatus.Unmatched
          ? "unmatched"
          : status === TransactionProcessStatus.AmountMismatch
            ? "amountMismatch"
            : status === TransactionProcessStatus.Duplicate
              ? "duplicate"
              : status === TransactionProcessStatus.Ignored
                ? "ignored"
                : "pending";
    return { key, label: t(`transactions.status.${key}`) };
  };

  const columns: NonNullable<TableProps<SystemDashboardTransactionResponse>["columns"]> = [
    {
      title: t("transactions.columns.transaction"),
      key: "transaction",
      width: 190,
      render: (_, transaction) => (
        <div className={styles.transactionCell}>
          <span className={styles.transactionIcon}><ArrowRightSMIcon aria-hidden focusable={false} /></span>
          <span><strong>{transaction.code}</strong><small>{transaction.gateway || t("transactions.unknownGateway")}</small></span>
        </div>
      ),
    },
    {
      title: t("transactions.columns.user"),
      key: "user",
      width: 180,
      render: (_, transaction) => (
        <div className={styles.userCell}>
          <strong>{transaction.userFullName || t("transactions.unmatchedUser")}</strong>
          {transaction.userEmail && <small>{transaction.userEmail}</small>}
        </div>
      ),
    },
    {
      title: t("transactions.columns.time"),
      dataIndex: "occurredAtUtc",
      key: "occurredAtUtc",
      width: 140,
      render: (value: string) => formatDate(value, language, { dateStyle: "short", timeStyle: "short" }),
    },
    {
      title: t("transactions.columns.amount"),
      dataIndex: "amount",
      key: "amount",
      align: "right",
      width: 140,
      render: (value: number) => <strong>{renderCurrency({ value, showUnit: true })}</strong>,
    },
    {
      title: t("transactions.columns.status"),
      dataIndex: "processStatus",
      key: "processStatus",
      align: "center",
      width: 140,
      render: (value: number) => {
        const status = statusLabel(value);
        return <span className={`${styles.status} ${styles[status.key]}`}>{status.label}</span>;
      },
    },
  ];

  const exportCsv = () => {
    if (!dashboard) return;
    const rows: Array<Array<string | number>> = [
      [t("export.metric"), t("export.value")],
      [t("kpis.users.title"), dashboard.kpis.totalUsers],
      [t("kpis.content.title"), dashboard.kpis.activeContent],
      [t("kpis.revenue.title"), dashboard.kpis.revenue],
      [t("kpis.pending.title"), dashboard.kpis.pendingActions],
      [],
      [t("export.transaction"), t("export.user"), t("export.time"), t("export.amount"), t("export.status")],
      ...dashboard.recentTransactions.map((transaction) => [
        transaction.code,
        transaction.userFullName || "",
        transaction.occurredAtUtc,
        transaction.amount,
        statusLabel(transaction.processStatus).label,
      ]),
    ];
    const blob = new Blob(
      [`\uFEFF${rows.map((row) => row.map(csvCell).join(",")).join("\n")}`],
      { type: "text/csv;charset=utf-8" },
    );
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `edumy-admin-dashboard-${period}.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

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

  const quickRoute = (id: string) => quickRoutes.find((item) => item.key === id)?.path ?? "#";

  return (
    <div className={styles.page}>
      <header className={styles.pageHeader}>
        <div>
          <p className={styles.eyebrow}>{t("eyebrow")}</p>
          <h1>{t(`greeting.${greeting}`, { name: displayName })}</h1>
          <p>{t("description")}</p>
        </div>
        <div className={styles.headerActions}>
          <AppSelect<SystemDashboardPeriodValue>
            aria-label={t("period.label")}
            className={styles.periodSelect}
            options={periodOptions}
            placeholder={t("period.placeholder")}
            showSearch={false}
            value={period}
            onChange={setPeriod}
          />
          <Button appearance="outline" icon={<DownloadIcon aria-hidden focusable={false} />} onClick={exportCsv}>
            {t("export.action")}
          </Button>
        </div>
      </header>

      <aside className={styles.dataNote}>
        <InfoIcon aria-hidden focusable={false} />
        <span>{t("dataNote")}</span>
        <time dateTime={dashboard.generatedAtUtc}>
          {t("updatedAt", {
            value: formatDate(dashboard.generatedAtUtc, language, { dateStyle: "short", timeStyle: "short" }),
          })}
        </time>
      </aside>

      <div id="content-overview"><MetricCard columns={4} items={metricItems} minItemWidth={210} /></div>

      <div className={styles.dashboardGrid}>
        <div className={styles.primaryColumn}>
          <section className={styles.panel} id="revenue-panel">
            <div className={styles.panelHeader}><div><h2>{t("revenue.title")}</h2><p>{t("revenue.description")}</p></div></div>
            <div className={styles.revenueSummary}>
              <strong>{renderCurrency({ value: dashboard.revenueTrend.totalRevenue, showUnit: true })}</strong>
              <span className={dashboard.revenueTrend.changePercent !== null && dashboard.revenueTrend.changePercent < 0 ? styles.negativeTrend : styles.positiveTrend}>
                {dashboard.revenueTrend.changePercent === null
                  ? t("noComparison")
                  : t("revenue.change", {
                      value: `${dashboard.revenueTrend.changePercent >= 0 ? "+" : ""}${formatNumber(dashboard.revenueTrend.changePercent, language)}%`,
                    })}
              </span>
            </div>
            <RevenueComparisonChart
              ariaLabel={t("revenue.chartAria")}
              comparisonLabel={t("revenue.comparison")}
              currentLabel={t("revenue.current")}
              granularity={dashboard.range.granularity}
              language={language}
              points={dashboard.revenueTrend.points}
            />
            <p className={styles.panelFoot}>{t("revenue.footnote")}</p>
          </section>

          <section className={`${styles.panel} ${styles.tablePanel}`} id="transactions-panel">
            <div className={styles.panelHeader}><div><h2>{t("transactions.title")}</h2><p>{t("transactions.description")}</p></div></div>
            <Table<SystemDashboardTransactionResponse>
              columns={columns}
              dataSource={dashboard.recentTransactions}
              rowKey="id"
              scroll={{ x: 790 }}
              size="small"
            />
          </section>
        </div>

        <div className={styles.secondaryColumn}>
          <section className={styles.panel}>
            <div className={styles.panelHeader}><div><h2>{t("queue.title")}</h2><p>{t("queue.description")}</p></div></div>
            <div className={styles.queueList}>
              <Link className={styles.queueItem} to={quickRoute("admin-instructor-requests")}>
                <span className={styles.queueIcon}><UserCheckIcon aria-hidden focusable={false} /></span>
                <span><strong>{t("queue.instructors.title")}</strong><small>{t("queue.instructors.description")}</small></span>
                <b>{formatNumber(dashboard.processingQueue.pendingInstructorRequests, language)}</b>
              </Link>
              <a className={styles.queueItem} href="#transactions-panel">
                <span className={`${styles.queueIcon} ${styles.queueDanger}`}><CircleWarningIcon aria-hidden focusable={false} /></span>
                <span><strong>{t("queue.transactions.title")}</strong><small>{t("queue.transactions.description")}</small></span>
                <b>{formatNumber(dashboard.processingQueue.unreconciledTransactions, language)}</b>
              </a>
              <a className={styles.queueItem} href="#content-overview">
                <span className={`${styles.queueIcon} ${styles.queueInfo}`}><BookOpenIcon aria-hidden focusable={false} /></span>
                <span><strong>{t("queue.content.title")}</strong><small>{t("queue.content.description")}</small></span>
                <b>{formatNumber(dashboard.processingQueue.draftContent, language)}</b>
              </a>
            </div>
          </section>

          <section className={styles.panel}>
            <div className={styles.panelHeader}><div><h2>{t("roles.title")}</h2><p>{t("roles.description")}</p></div></div>
            <RoleDistribution
              accountsLabel={t("roles.accounts")}
              ariaLabel={t("roles.ariaLabel", {
                count: dashboard.roleDistribution.reduce((sum, item) => sum + item.count, 0),
              })}
              language={language}
              roleLabels={{
                Admin: t("roles.items.Admin"),
                Instructor: t("roles.items.Instructor"),
                Maintainer: t("roles.items.Maintainer"),
                User: t("roles.items.User"),
              }}
              roles={dashboard.roleDistribution}
            />
          </section>

          <section className={styles.panel}>
            <div className={styles.panelHeader}><div><h2>{t("quick.title")}</h2><p>{t("quick.description")}</p></div></div>
            <div className={styles.quickGrid}>
              <Link to={quickRoute("admin-users")}><AddPlusIcon aria-hidden focusable={false} /><span><strong>{t("quick.users.title")}</strong><small>{t("quick.users.description")}</small></span></Link>
              <Link to={quickRoute("admin-course-types")}><LayersIcon aria-hidden focusable={false} /><span><strong>{t("quick.catalogs.title")}</strong><small>{t("quick.catalogs.description")}</small></span></Link>
              <Link to={quickRoute("admin-instructor-requests")}><UserCheckIcon aria-hidden focusable={false} /><span><strong>{t("quick.requests.title")}</strong><small>{t("quick.requests.description")}</small></span></Link>
              <a href="#revenue-panel"><ChartBarVertical01Icon aria-hidden focusable={false} /><span><strong>{t("quick.revenue.title")}</strong><small>{t("quick.revenue.description")}</small></span></a>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default ManagementDashboardPage;
