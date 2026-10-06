import { useQuery } from "@tanstack/react-query";
import { Skeleton } from "antd";
import { Link } from "react-router-dom";
import { ProfileSidebar } from "@/features/user/_components/navigation/profile-sidebar";
import { ProfileEmptyState } from "@/features/user/_components/feedback/profile-empty-state";
import { profileQueryOptions } from "@/entities/queries/system-module/profile.query";
import { ApiErrorState } from "@/shared/components/api-error-state/api-error-state";
import { MetricCard } from "@/shared/components/metric-card/metric-card";
import type { MetricCardItem } from "@/shared/components/metric-card/metric-card-props";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useLocaleRouter } from "@/shared/hooks/use-locale-router";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import {
  BookOpenIcon,
  FileCheckIcon,
  FileDocumentIcon,
  ShoppingCart01Icon,
} from "@/shared/icons";
import { formatDate, formatNumber } from "@/shared/lib/i18n/formatters";
import { useAuthStore } from "@/shared/stores/auth";
import styles from "./overview.module.scss";

const ProfileOverviewPage = () => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.profileOverview,
  });
  const { language, buildPath, navigate } = useLocaleRouter();
  const currentUser = useAuthStore((state) => state.currentUser);
  const { data, isPending, isError, isFetching, error, refetch } = useQuery(
    profileQueryOptions.getDashboard(),
  );
  const displayName =
    currentUser?.fullName.trim() ||
    currentUser?.userName ||
    currentUser?.email ||
    "";

  const metrics: MetricCardItem[] = data
    ? [
        {
          key: "registered-courses",
          title: t("metrics.registeredCourses"),
          value: formatNumber(data.registeredCourseCount, language),
          valueFormat: "none",
          icon: <BookOpenIcon aria-hidden focusable={false} />,
          tone: "default",
        },
        {
          key: "registered-exams",
          title: t("metrics.registeredExams"),
          value: formatNumber(data.registeredExamCount, language),
          valueFormat: "none",
          icon: <FileCheckIcon aria-hidden focusable={false} />,
          tone: "warning",
        },
        {
          key: "cart-courses",
          title: t("metrics.cartCourses"),
          value: formatNumber(data.cartCourseCount, language),
          valueFormat: "none",
          icon: <ShoppingCart01Icon aria-hidden focusable={false} />,
          tone: "info",
        },
        {
          key: "cart-exams",
          title: t("metrics.cartExams"),
          value: formatNumber(data.cartExamCount, language),
          valueFormat: "none",
          icon: <FileDocumentIcon aria-hidden focusable={false} />,
          tone: "success",
        },
      ]
    : [];

  return (
    <div className={styles.page}>
      <div className={styles.layout}>
        <ProfileSidebar />

        <section
          aria-labelledby="profile-overview-title"
          className={styles.main}
        >
          <div className={styles.heading}>
            <h1 id="profile-overview-title">
              {t("greeting", { name: displayName })}
            </h1>
            <p>{t("description")}</p>
          </div>

          {isPending ? (
            <div
              aria-busy="true"
              aria-label={t("loading")}
              className={styles.loading}
            >
              <Skeleton active paragraph={{ rows: 2 }} />
              <Skeleton active paragraph={{ rows: 5 }} />
            </div>
          ) : isError ? (
            <ApiErrorState title={t("errorTitle")} description={t("errorDescription")} error={error} isRetrying={isFetching} onRetry={() => void refetch()} />
          ) : data ? (
            <>
              <MetricCard items={metrics} columns={4} minItemWidth={180} />
              <div className={styles.recentGrid}>
                <section
                  aria-labelledby="recent-courses-title"
                  className={styles.recentCard}
                >
                  <h2 id="recent-courses-title">{t("recentCourses")}</h2>
                  {data.recentCourses.length === 0 ? (
                    <ProfileEmptyState compact kind="courses" message={t("emptyCourses")} />
                  ) : (
                    <ul className={styles.recentList}>
                      {data.recentCourses.map((course) => (
                        <li
                          className={`${styles.recentRow} ${styles.clickableRow}`}
                          key={course.courseId}
                          onClick={(event) => {
                            if (
                              (event.target as HTMLElement).closest("a")
                            )
                              return;
                            navigate(buildPath(`/courses/${course.courseId}`));
                          }}
                        >
                          <span className={styles.thumbnail}>
                            <BookOpenIcon aria-hidden focusable={false} />
                            {course.thumbnailUrl && (
                              <img
                                alt=""
                                loading="lazy"
                                onError={(event) => {
                                  event.currentTarget.hidden = true;
                                }}
                                src={course.thumbnailUrl}
                              />
                            )}
                          </span>
                          <div className={styles.rowContent}>
                            <strong title={course.title}>
                              <Link
                                to={buildPath(`/courses/${course.courseId}`)}
                                className={styles.rowLink}
                              >
                                {course.title}
                              </Link>
                            </strong>
                            <span>
                              {t("enrolledOn", {
                                date: formatDate(course.enrolledAt, language),
                              })}
                            </span>
                            <div
                              aria-label={t("progress", {
                                value: Math.min(
                                  100,
                                  Math.max(0, course.progress),
                                ),
                              })}
                              className={styles.progress}
                              role="img"
                            >
                              <span
                                style={{
                                  width: `${Math.min(100, Math.max(0, course.progress))}%`,
                                }}
                              />
                            </div>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>

                <section
                  aria-labelledby="recent-exams-title"
                  className={styles.recentCard}
                >
                  <h2 id="recent-exams-title">{t("recentExams")}</h2>
                  {data.recentExams.length === 0 ? (
                    <ProfileEmptyState compact kind="exams" message={t("emptyExams")} />
                  ) : (
                    <ul className={styles.recentList}>
                      {data.recentExams.map((exam) => (
                        <li
                          className={`${styles.recentRow} ${styles.clickableRow}`}
                          key={exam.examId}
                          onClick={(event) => {
                            if (
                              (event.target as HTMLElement).closest("a")
                            )
                              return;
                            navigate(buildPath(`/exams/${exam.examId}`));
                          }}
                        >
                          <span className={styles.thumbnail}>
                            <FileDocumentIcon aria-hidden focusable={false} />
                            {exam.thumbnailUrl && (
                              <img
                                alt=""
                                loading="lazy"
                                onError={(event) => {
                                  event.currentTarget.hidden = true;
                                }}
                                src={exam.thumbnailUrl}
                              />
                            )}
                          </span>
                          <div className={styles.rowContent}>
                            <strong title={exam.title}>
                              <Link
                                to={buildPath(`/exams/${exam.examId}`)}
                                className={styles.rowLink}
                              >
                                {exam.title}
                              </Link>
                            </strong>
                            <span>
                              {t("examMeta", {
                                date: formatDate(exam.enrolledAt, language),
                                minutes: formatNumber(
                                  exam.durationMinutes,
                                  language,
                                ),
                              })}
                            </span>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              </div>
            </>
          ) : null}
        </section>
      </div>
    </div>
  );
};

export default ProfileOverviewPage;
