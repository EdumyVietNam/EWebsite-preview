import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Alert, Avatar, Dropdown } from "antd";
import { instructorRequestQueryOptions } from "@/entities/queries/system-module/instructor-request.query";
import { permissionMutationOptions } from "@/entities/queries/authen-module/permission.query";
import type { InstructorRequestPaginationResponse } from "@/entities/viewmodels/instructor-request-response";
import { getApiError } from "@/shared/api/api-error";
import { Button } from "@/shared/components/button/button";
import { AppInput } from "@/shared/components/input/app-input";
import { AppPagination } from "@/shared/components/pagination/app-pagination";
import { Table, type TableProps } from "@/shared/components/table/table";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { PAGINATION_CONFIG } from "@/shared/constants/pagination";
import { useLocaleRouter } from "@/shared/hooks/use-locale-router";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import {
  CheckIcon,
  CloseCircleIcon,
  FileSearchIcon,
  MoreVerticalIcon,
  SearchMagnifyingGlassIcon,
} from "@/shared/icons";
import { formatDate, formatNumber } from "@/shared/lib/i18n/formatters";
import { toast } from "@/shared/ui/toast/toast-store";
import { InstructorRequestDecisionDialog } from "../_components/dialog/instructor-request-decision-dialog";
import { InstructorRequestDetailDrawer } from "../_components/drawer/instructor-request-detail-drawer";
import {
  InstructorRequestStatus,
  type InstructorRequestDecision,
} from "../_components/request-status";
import { InstructorRequestStatusBadge } from "../_components/status/instructor-request-status-badge";
import styles from "./instructor-requests.module.scss";

const PAGE_SIZE = PAGINATION_CONFIG.pageSize.default;
const SEARCH_DEBOUNCE_MS = 350;

interface DecisionTarget {
  decision: InstructorRequestDecision;
  request: InstructorRequestPaginationResponse;
}

const applicantNameOf = (request: InstructorRequestPaginationResponse) =>
  request.user?.fullName?.trim() ||
  request.userFullName?.trim() ||
  request.user?.email?.trim() ||
  request.userEmail?.trim() ||
  request.userId;

const AdminInstructorRequestsPage = () => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.adminInstructorRequests,
  });
  const { language } = useLocaleRouter();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(PAGINATION_CONFIG.initialPage);
  const [searchInput, setSearchInput] = useState("");
  const [keyword, setKeyword] = useState("");
  const [detail, setDetail] =
    useState<InstructorRequestPaginationResponse | null>(null);
  const [decisionTarget, setDecisionTarget] = useState<DecisionTarget | null>(
    null,
  );

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setPage(PAGINATION_CONFIG.initialPage);
      setKeyword(searchInput.trim());
    }, SEARCH_DEBOUNCE_MS);
    return () => window.clearTimeout(timeout);
  }, [searchInput]);

  const listQuery = useQuery(
    instructorRequestQueryOptions.pagination({
      pageNumber: page,
      pageSize: PAGE_SIZE,
      keyword: keyword || null,
    }),
  );
  const approveMutation = useMutation(
    permissionMutationOptions.confirmInstructor(queryClient),
  );
  const rejectMutation = useMutation(
    permissionMutationOptions.rejectInstructor(queryClient),
  );
  const records = listQuery.data?.records ?? [];
  const total = listQuery.data?.totalRecords ?? 0;
  const deciding = approveMutation.isPending || rejectMutation.isPending;

  const openDecision = (
    request: InstructorRequestPaginationResponse,
    decision: InstructorRequestDecision,
  ) => {
    if (request.requestStatus !== InstructorRequestStatus.Pending) return;
    setDecisionTarget({ request, decision });
  };

  const submitDecision = async () => {
    if (!decisionTarget) return;
    try {
      if (decisionTarget.decision === "approve") {
        await approveMutation.mutateAsync(decisionTarget.request.id);
      } else {
        await rejectMutation.mutateAsync(decisionTarget.request.id);
      }
      toast.success(t(`decision.${decisionTarget.decision}.success`));
      setDecisionTarget(null);
      setDetail(null);
    } catch (error) {
      toast.error(getApiError(error).message);
    }
  };

  const columns: NonNullable<
    TableProps<InstructorRequestPaginationResponse>["columns"]
  > = [
    {
      title: t("columns.ordinal"),
      key: "ordinal",
      width: 28,
      align: "center",
      render: (_, __, index) => (page - 1) * PAGE_SIZE + index + 1,
    },
    {
      title: t("columns.applicant"),
      key: "applicant",
      width: 180,
      render: (_, request) => {
        const name = applicantNameOf(request);
        const email = request.user?.email || request.userEmail || "-";
        return (
          <div className={styles.applicantCell}>
            <Avatar
              className={styles.avatar}
              size={38}
              src={
                request.user?.avatarUrl || request.userAvatarUrl || undefined
              }
            >
              {name.charAt(0).toLocaleUpperCase()}
            </Avatar>
            <div>
              <strong title={name}>{name}</strong>
              <span title={email}>{email}</span>
            </div>
          </div>
        );
      },
    },
    {
      title: t("columns.request"),
      key: "request",
      width: 190,
      render: (_, request) => (
        <div className={styles.requestCell}>
          <strong title={request.name ?? undefined}>
            {request.name?.trim() || "-"}
          </strong>
          <span title={request.code ?? undefined}>
            {request.code?.trim() || "-"}
          </span>
        </div>
      ),
    },
    {
      title: t("columns.documents"),
      key: "documents",
      width: 105,
      align: "center",
      render: (_, request) => (
        <span className={styles.documentCount}>
          {formatNumber(request.user?.documents.length ?? 0, language)}
        </span>
      ),
    },
    {
      title: t("columns.submittedAt"),
      dataIndex: "createdAt",
      key: "createdAt",
      width: 132,
      align: "center",
      render: (value: string) =>
        value && !Number.isNaN(Date.parse(value))
          ? formatDate(value, language)
          : "-",
    },
    {
      title: t("columns.status"),
      dataIndex: "requestStatus",
      key: "requestStatus",
      width: 130,
      align: "center",
      render: (status: number) => (
        <InstructorRequestStatusBadge status={status} />
      ),
    },
    {
      title: "",
      key: "actions",
      width: 66,
      align: "center",
      render: (_, request) => {
        const pending =
          request.requestStatus === InstructorRequestStatus.Pending;
        const name = applicantNameOf(request);
        return (
          <Dropdown
            menu={{
              items: [
                {
                  key: "view",
                  icon: <FileSearchIcon aria-hidden focusable={false} />,
                  label: t("actions.view"),
                },
                {
                  key: "approve",
                  disabled: !pending,
                  icon: <CheckIcon aria-hidden focusable={false} />,
                  label: t("actions.approve"),
                },
                {
                  key: "reject",
                  danger: true,
                  disabled: !pending,
                  icon: <CloseCircleIcon aria-hidden focusable={false} />,
                  label: t("actions.reject"),
                },
              ],
              onClick: ({ key }) => {
                if (key === "view") setDetail(request);
                if (key === "approve") openDecision(request, "approve");
                if (key === "reject") openDecision(request, "reject");
              },
            }}
            placement="bottomRight"
            trigger={["click"]}
          >
            <Button
              appearance="icon"
              aria-label={t("actions.menu", { name })}
              className={styles.menuButton}
            >
              <MoreVerticalIcon aria-hidden focusable={false} />
            </Button>
          </Dropdown>
        );
      },
    },
  ];

  return (
    <main className={styles.page}>
      <header className={styles.heading}>
        <h1>{t("title")}</h1>
        <p>{t("description")}</p>
      </header>

      <section aria-label={t("title")} className={styles.panel}>
        <div className={styles.toolbarRow}>
          <strong className={styles.tableMeta}>
            {t("total", { total: formatNumber(total, language) })}
          </strong>
          <div className={styles.searchField}>
            <SearchMagnifyingGlassIcon aria-hidden focusable={false} />
            <AppInput
              aria-label={t("searchPlaceholder")}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder={t("searchPlaceholder")}
              type="search"
              value={searchInput}
            />
          </div>
        </div>

        {listQuery.isError && (
          <div className={styles.errorState}>
            <Alert message={t("loadError")} showIcon type="error" />
            <Button onClick={() => void listQuery.refetch()}>
              {t("retry")}
            </Button>
          </div>
        )}

        <div className={styles.tableFrame}>
          <Table<InstructorRequestPaginationResponse>
            columns={columns}
            dataSource={records}
            fillHeight
            loading={listQuery.isPending || listQuery.isFetching}
            locale={{ emptyText: t("empty") }}
            rowKey="id"
            scroll={{ x: "max-content" }}
            tableLayout="fixed"
          />
          <AppPagination
            current={page}
            onChange={setPage}
            pageSize={PAGE_SIZE}
            total={total}
          />
        </div>
      </section>

      <InstructorRequestDetailDrawer
        busy={deciding}
        onClose={() => setDetail(null)}
        onDecision={(decision) => {
          if (detail) openDecision(detail, decision);
        }}
        request={detail}
      />
      {decisionTarget && (
        <InstructorRequestDecisionDialog
          busy={deciding}
          decision={decisionTarget.decision}
          onCancel={() => setDecisionTarget(null)}
          onConfirm={() => void submitDecision()}
          request={decisionTarget.request}
        />
      )}
    </main>
  );
};

export default AdminInstructorRequestsPage;
