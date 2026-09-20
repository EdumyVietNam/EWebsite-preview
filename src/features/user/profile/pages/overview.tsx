import { useQuery } from "@tanstack/react-query";
import { Alert, Avatar, Skeleton } from "antd";
import { Link } from "react-router-dom";
import { profileQueryOptions } from "@/entities";
import { Button, MetricCard, type MetricCardItem } from "@/shared/components";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useLocaleRouter, useTranslationCustom } from "@/shared/hooks";
import {
  BookOpenIcon,
  CreditCard01Icon,
  FileCheckIcon,
  FileDocumentIcon,
  MoreGridBigIcon,
  ShoppingCart01Icon,
  UserCircleIcon,
  UsersGroupIcon,
} from "@/shared/icons";
import { formatDate, formatNumber } from "@/shared/lib/i18n";
import { useAuthStore } from "@/shared/stores";
import styles from "./overview.module.scss";

const initials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => Array.from(part)[0])
    .join("")
    .toLocaleUpperCase();

const ProfileOverviewPage = () => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.profileOverview,
  });
  const { language, buildPath } = useLocaleRouter();
  const currentUser = useAuthStore((state) => state.currentUser);
  const { data, isPending, isError, refetch } = useQuery(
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

  const unavailableItems = [
    {
      key: "information",
      icon: <UserCircleIcon aria-hidden focusable={false} />,
    },
    { key: "courses", icon: <BookOpenIcon aria-hidden focusable={false} /> },
    { key: "exams", icon: <FileDocumentIcon aria-hidden focusable={false} /> },
    {
      key: "payments",
      icon: <CreditCard01Icon aria-hidden focusable={false} />,
    },
    { key: "documents", icon: <FileCheckIcon aria-hidden focusable={false} /> },
  ] as const;

  return (
    <div className={styles.page}>
      <div className={styles.layout}>
        <aside className={styles.sidebar}>
          <div className={styles.identity}>
            <Avatar
              aria-label={displayName}
              className={styles.avatar}
              size={{ xs: 40, sm: 40, md: 40, lg: 72 }}
              src={currentUser?.avatarUrl || undefined}
            >
              {initials(displayName)}
            </Avatar>
            <strong className={styles.name}>{displayName}</strong>
            <span className={styles.email}>{currentUser?.email}</span>
          </div>
          <nav aria-label={t("sidebar.label")} className={styles.sideNav}>
            <Link
              aria-current="page"
              className={styles.activeNavItem}
              title={t("sidebar.overview")}
              to={buildPath("/profile")}
            >
              <MoreGridBigIcon aria-hidden focusable={false} />
              <span className={styles.navText}>{t("sidebar.overview")}</span>
            </Link>
            {unavailableItems.map(({ key, icon }) => (
              <span
                className={styles.disabledNavItem}
                key={key}
                title={`${t(`sidebar.${key}`)} — ${t("comingSoon")}`}
              >
                {icon}
                <span className={styles.navText}>{t(`sidebar.${key}`)}</span>
              </span>
            ))}
            <Link
              className={styles.navItem}
              title={t("sidebar.becomeInstructor")}
              to={buildPath("/instructors")}
            >
              <UsersGroupIcon aria-hidden focusable={false} />
              <span className={styles.navText}>{t("sidebar.becomeInstructor")}</span>
            </Link>
          </nav>
        </aside>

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
            <div className={styles.error}>
              <Alert
                description={t("errorDescription")}
                message={t("errorTitle")}
                showIcon
                type="error"
              />
              <Button onClick={() => void refetch()}>{t("retry")}</Button>
            </div>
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
                    <p className={styles.empty}>{t("emptyCourses")}</p>
                  ) : (
                    <ul className={styles.recentList}>
                      {data.recentCourses.map((course) => (
                        <li className={styles.recentRow} key={course.courseId}>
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
                            <strong title={course.title}>{course.title}</strong>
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
                    <p className={styles.empty}>{t("emptyExams")}</p>
                  ) : (
                    <ul className={styles.recentList}>
                      {data.recentExams.map((exam) => (
                        <li className={styles.recentRow} key={exam.examId}>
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
                            <strong title={exam.title}>{exam.title}</strong>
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
