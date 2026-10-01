import type { FC } from "react";
import type { ColumnsType } from "antd/es/table";
import type { ExamAttemptResponse } from "@/entities/viewmodels/exam-attempt-response";
import { Button } from "@/shared/components/button/button";
import { Table } from "@/shared/components/table/table";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useLocaleRouter } from "@/shared/hooks/use-locale-router";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import { formatDate, formatNumber } from "@/shared/lib/i18n/formatters";
import styles from "../pages/exam-history.module.scss";

interface HistoryTableProps {
  attempts: ExamAttemptResponse[];
  onView: (attemptId: number) => void;
  onContinue: (attemptId: number) => void;
}

export const HistoryTable: FC<HistoryTableProps> = ({
  attempts,
  onView,
  onContinue,
}) => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.examHistory,
  });
  const { language } = useLocaleRouter();
  const na = t("notAvailable");

  const columns: ColumnsType<ExamAttemptResponse> = [
    {
      key: "startAt",
      dataIndex: "startAt",
      title: t("colDate"),
      render: (value: ExamAttemptResponse["startAt"]) =>
        formatDate(value, language, {
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        }),
    },
    {
      key: "submitAt",
      dataIndex: "submitAt",
      title: t("colSubmitted"),
      render: (value: ExamAttemptResponse["submitAt"]) =>
        value === null
          ? na
          : formatDate(value, language, {
              day: "2-digit",
              month: "2-digit",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            }),
    },
    {
      key: "score",
      dataIndex: "score",
      title: t("colScore"),
      align: "center",
      render: (_: unknown, record: ExamAttemptResponse) =>
        record.score === null
          ? na
          : `${formatNumber(record.score, language)}${
              record.totalQuestions !== null
                ? `/${formatNumber(record.totalQuestions, language)}`
                : ""
            }`,
    },
    {
      key: "totalCorrect",
      dataIndex: "totalCorrect",
      title: t("colCorrect"),
      align: "center",
      render: (value: ExamAttemptResponse["totalCorrect"]) =>
        value === null ? na : formatNumber(value, language),
    },
    {
      key: "status",
      dataIndex: "submitAt",
      title: t("colStatus"),
      render: (value: ExamAttemptResponse["submitAt"]) => (
        <span
          className={
            value === null ? styles.statusPending : styles.statusDone
          }
        >
          {value === null ? t("notSubmitted") : t("submitted")}
        </span>
      ),
    },
    {
      key: "actions",
      title: t("colAction"),
      align: "center",
      render: (_: unknown, record: ExamAttemptResponse) => {
        // Unsubmitted attempts have no result to view (BE returns 400
        // exam_attempt_not_submitted). They resume the exact attempt via
        // CreatePaper IsNew false + AttemptId; expired ones auto-submit and
        // return 410, handled on the take page.
        if (record.submitAt === null) {
          return (
            <Button appearance="primary" size="small" onClick={() => onContinue(record.id)}>
              {t("continue")}
            </Button>
          );
        }
        return (
          <Button
            appearance="outline"
            size="small"
            onClick={() => onView(record.id)}
          >
            {t("view")}
          </Button>
        );
      },
    },
  ];

  return (
    <div className={styles.tableScroll}>
      <Table<ExamAttemptResponse>
        columns={columns}
        dataSource={attempts}
        rowKey="id"
      />
    </div>
  );
};
