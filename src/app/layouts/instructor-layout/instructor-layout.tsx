import { useState } from "react";
import { Link, Outlet, useMatches } from "react-router-dom";
import { Avatar, Grid } from "antd";
import { Drawer } from "@/shared/components/drawer/drawer";
import { AppBreadcrumb } from "@/shared/components/breadcrumb/app-breadcrumb";
import { LanguageSwitcher } from "@/shared/components/language/change-language/ui/language-switcher";
import { NotificationBell } from "@/widgets/notifications/notification-bell";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useLocaleRouter } from "@/shared/hooks/use-locale-router";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import {
  BookOpenIcon,
  ChartBarVertical01Icon,
  CloseMDIcon,
  FileCheckIcon,
  FileDocumentIcon,
  House01Icon,
  ListChecklistIcon,
  MenuAlt01Icon,
  MoreGridBigIcon,
} from "@/shared/icons";
import { useAuthStore } from "@/shared/stores/auth";
import { INSTRUCTOR_NAVIGATION_ROUTE_IDS } from "@/app/router/route-config";
import {
  useLayoutNavigation,
  useRouteBreadcrumbs,
} from "@/app/router/config/route-navigation";
import type { AppRouteHandle } from "@/app/router/config/route-types";
import styles from "../_components/portal-layout.module.scss";

const initialsOf = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => Array.from(part)[0])
    .join("")
    .toLocaleUpperCase();

export const InstructorLayout = () => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const breadcrumbs = useRouteBreadcrumbs();
  const matches = useMatches();
  const routeMetadata = matches
    .map((match) => (match.handle as AppRouteHandle | undefined)?.routeMetadata)
    .filter((metadata) => metadata !== undefined)
    .at(-1);
  const isDesktop = Boolean(Grid.useBreakpoint().lg);
  const { buildPath } = useLocaleRouter();
  const { items, selectedKeys } = useLayoutNavigation(
    INSTRUCTOR_NAVIGATION_ROUTE_IDS,
  );
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.layouts,
  });
  const currentUser = useAuthStore((state) => state.currentUser);
  const displayName = currentUser
    ? currentUser.fullName?.trim() || currentUser.userName || currentUser.email
    : t("instructor.role");
  const overviewPath = items[0]?.path ?? buildPath("/instructor-panel");
  const overviewActive = selectedKeys.includes("teaching");
  const revenuePath = items.find(
    (item) => item.key === "instructor-revenue",
  )?.path;
  const revenueActive = selectedKeys.includes("instructor-revenue");
  const upcoming = t("public.comingSoon");

  const renderCourseLink = (
    routeId: "instructor-courses" | "instructor-draft-courses" | "instructor-published-courses",
    label: "allCourses" | "draftCourses" | "publishedCourses",
    Icon: typeof BookOpenIcon,
  ) => {
    const item = items.find((candidate) => candidate.key === routeId);
    if (!item) return null;
    const active = selectedKeys.includes(routeId);
    return (
      <Link
        aria-current={active ? "page" : undefined}
        className={`${styles.navLink} ${active ? styles.navLinkActive : ""}`}
        onClick={() => setDrawerOpen(false)}
        to={item.path}
      >
        <Icon aria-hidden focusable={false} />
        <span>{t(`instructor.items.${label}`)}</span>
      </Link>
    );
  };

  const renderUnavailable = (
    key:
      | "allCourses"
      | "draftCourses"
      | "publishedCourses"
      | "allExams"
      | "draftExams"
      | "publishedExams"
      | "revenueAnalytics",
    Icon: typeof BookOpenIcon,
  ) => (
    <span
      aria-disabled="true"
      className={`${styles.navLink} ${styles.navLinkDisabled}`}
      key={key}
      title={upcoming}
    >
      <Icon aria-hidden focusable={false} />
      <span>{t(`instructor.items.${key}`)}</span>
    </span>
  );

  const renderExamLink = (
    routeId: "instructor-exams" | "instructor-draft-exams" | "instructor-published-exams",
    label: "allExams" | "draftExams" | "publishedExams",
    Icon: typeof BookOpenIcon,
  ) => {
    const item = items.find((candidate) => candidate.key === routeId);
    if (!item) return null;
    const active = selectedKeys.includes(routeId);
    return <Link aria-current={active ? "page" : undefined} className={`${styles.navLink} ${active ? styles.navLinkActive : ""}`} onClick={() => setDrawerOpen(false)} to={item.path}><Icon aria-hidden focusable={false} /><span>{t(`instructor.items.${label}`)}</span></Link>;
  };

  const sidebarContent = (mobile: boolean) => (
    <div className={styles.sidebarInner}>
      <div className={styles.brandRow}>
        <Link
          className={styles.brand}
          onClick={() => setDrawerOpen(false)}
          to={buildPath("/")}
        >
          <span className={styles.brandMark}>
            <img alt="" aria-hidden src="/favicon.png" />
          </span>
          <span className={styles.brandCopy}>
            <strong>EDUMY</strong>
            <small>{t("instructor.portalLabel")}</small>
          </span>
        </Link>
        {mobile && (
          <button
            aria-label={t("closeMenu")}
            className={styles.closeButton}
            onClick={() => setDrawerOpen(false)}
            type="button"
          >
            <CloseMDIcon aria-hidden focusable={false} />
          </button>
        )}
      </div>

      <nav
        aria-label={t("instructor.navigationLabel")}
        className={styles.navigation}
      >
        <p className={styles.navCaption}>{t("instructor.workspace")}</p>
        <Link
          aria-current={overviewActive ? "page" : undefined}
          className={`${styles.navLink} ${overviewActive ? styles.navLinkActive : ""}`}
          onClick={() => setDrawerOpen(false)}
          to={overviewPath}
        >
          <MoreGridBigIcon aria-hidden focusable={false} />
          <span>{t("instructor.overview")}</span>
        </Link>

        <p className={styles.navCaption}>{t("instructor.groups.courses")}</p>
        {renderCourseLink("instructor-courses", "allCourses", BookOpenIcon)}
        {renderCourseLink("instructor-draft-courses", "draftCourses", FileDocumentIcon)}
        {renderCourseLink("instructor-published-courses", "publishedCourses", FileCheckIcon)}

        <p className={styles.navCaption}>{t("instructor.groups.exams")}</p>
        {renderExamLink("instructor-exams", "allExams", ListChecklistIcon)}
        {renderExamLink("instructor-draft-exams", "draftExams", FileDocumentIcon)}
        {renderExamLink("instructor-published-exams", "publishedExams", FileCheckIcon)}

        <p className={styles.navCaption}>
          {t("instructor.groups.assessmentAndReports")}
        </p>
        {revenuePath ? (
          <Link
            aria-current={revenueActive ? "page" : undefined}
            className={`${styles.navLink} ${revenueActive ? styles.navLinkActive : ""}`}
            onClick={() => setDrawerOpen(false)}
            to={revenuePath}
          >
            <ChartBarVertical01Icon aria-hidden focusable={false} />
            <span>{t("instructor.items.revenueAnalytics")}</span>
          </Link>
        ) : (
          renderUnavailable("revenueAnalytics", ChartBarVertical01Icon)
        )}
      </nav>

      <div className={styles.sidebarBottom}>
        <div className={styles.sidebarUser}>
          <Avatar
            className={styles.avatar}
            size={38}
            src={currentUser?.avatarUrl || undefined}
          >
            {initialsOf(displayName)}
          </Avatar>
          <div className={styles.userCopy}>
            <strong title={displayName}>{displayName}</strong>
            <span>{t("instructor.role")}</span>
          </div>
        </div>
        <Link
          className={styles.navLink}
          onClick={() => setDrawerOpen(false)}
          to={buildPath("/")}
        >
          <House01Icon aria-hidden focusable={false} />
          <span>{t("instructor.backToLearning")}</span>
        </Link>
      </div>
    </div>
  );

  return (
    <div className={styles.layout}>
      <aside
        aria-label={t("instructor.navigationLabel")}
        className={styles.sidebar}
      >
        {sidebarContent(false)}
      </aside>
      <Drawer
        closable={false}
        open={!isDesktop && drawerOpen}
        placement="left"
        rootClassName={styles.mobileDrawer}
        styles={{
          mask: { backgroundColor: "var(--instructor-drawer-mask)" },
          wrapper: { backgroundColor: "var(--instructor-sidebar-bg)" },
          section: {
            backgroundColor: "var(--instructor-sidebar-bg)",
            color: "var(--instructor-sidebar-text)",
          },
          body: {
            padding: 0,
            overflow: "hidden",
            backgroundColor: "var(--instructor-sidebar-bg)",
            color: "var(--instructor-sidebar-text)",
          },
        }}
        width="min(280px, 88vw)"
        onClose={() => setDrawerOpen(false)}
      >
        {sidebarContent(true)}
      </Drawer>

      <div className={styles.mainShell}>
        <header className={styles.topbar}>
          <button
            aria-expanded={drawerOpen && !isDesktop}
            aria-label={t("openMenu")}
            className={styles.menuButton}
            onClick={() => setDrawerOpen(true)}
            type="button"
          >
            <MenuAlt01Icon aria-hidden focusable={false} />
          </button>
          <div className={styles.headerActions}>
            <NotificationBell />
            <LanguageSwitcher />
          </div>
        </header>

        <main
          className={[
            styles.content,
            routeMetadata?.noPadding ? styles.noPadding : "",
            breadcrumbs.length === 0 ? styles.withoutBreadcrumb : "",
          ]
            .filter(Boolean)
            .join(" ")}
          id="instructor-content"
        >
          {breadcrumbs.length > 0 && (
            <div className={styles.mainBreadcrumb}>
              <AppBreadcrumb
                ariaLabel={t("instructor.breadcrumbLabel")}
                items={breadcrumbs.map(({ title, path }) => ({
                  label: title,
                  to: path,
                }))}
                variant="compact"
              />
            </div>
          )}
          <Outlet />
        </main>
        <footer className={styles.footer}>
          <div className={styles.footerInner}>
            <div className={styles.footerGrid}>
              <div className={styles.footerBrand}>
                <Link className={styles.footerLogo} to={buildPath("/")}>
                  <img alt="" aria-hidden src="/favicon.png" />
                  <span>EDUMY</span>
                </Link>
                <p>{t("instructor.footer.description")}</p>
              </div>

              <nav
                aria-label={t("instructor.footer.navigationTitle")}
                className={styles.footerColumn}
              >
                <h2>{t("instructor.footer.navigationTitle")}</h2>
                <Link to={overviewPath}>{t("instructor.overview")}</Link>
                <Link to={buildPath("/")}>{t("public.home")}</Link>
                <Link to={buildPath("/instructors")}>
                  {t("public.instructors")}
                </Link>
                <Link to={buildPath("/help-center")}>
                  {t("public.helpCenter")}
                </Link>
              </nav>

              <div className={styles.footerColumn}>
                <h2>{t("instructor.footer.supportTitle")}</h2>
                <p>{t("instructor.footer.supportDescription")}</p>
                <a
                  className={styles.supportLink}
                  href="mailto:quangnhathung2005@gmail.com"
                >
                  {t("instructor.footer.emailAction")}
                  <span>quangnhathung2005@gmail.com</span>
                </a>
              </div>
            </div>

            <div className={styles.footerBottom}>
              <span>
                {t("public.copyright", { year: new Date().getFullYear() })}
              </span>
              <span>{t("instructor.portalLabel")}</span>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
};
