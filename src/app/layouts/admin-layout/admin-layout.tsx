import { useState } from "react";
import { Link, Outlet, useLocation, useMatches } from "react-router-dom";
import { Avatar, Grid } from "antd";
import { authApi } from "@/entities/apis/authen-module/auth.api";
import { AppBreadcrumb } from "@/shared/components/breadcrumb/app-breadcrumb";
import { Drawer } from "@/shared/components/drawer/drawer";
import { LanguageSwitcher } from "@/shared/components/language/change-language/ui/language-switcher";
import { NotificationBell } from "@/widgets/notifications/notification-bell";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useLocaleRouter } from "@/shared/hooks/use-locale-router";
import { useLogout } from "@/shared/hooks/use-logout";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import {
  ArrowUpRightSMIcon,
  ChevronDownIcon,
  CloseMDIcon,
  HeadphonesIcon,
  LogOutIcon,
  MailIcon,
  MenuAlt01Icon,
  ShieldCheckIcon,
} from "@/shared/icons";
import { useAuthStore } from "@/shared/stores/auth";
import {
  ADMIN_NAVIGATION_GROUPS,
  ADMIN_NAVIGATION_ROUTE_IDS,
} from "@/app/router/admin-navigation";
import {
  useLayoutNavigation,
  useRouteBreadcrumbs,
} from "@/app/router/config/route-navigation";
import type { AppRouteHandle } from "@/app/router/config/route-types";
import styles from "../_components/portal-layout.module.scss";
import adminStyles from "./admin-layout.module.scss";

const initialsOf = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => Array.from(part)[0])
    .join("")
    .toLocaleUpperCase();

export const AdminLayout = () => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const isDesktop = Boolean(Grid.useBreakpoint().lg);
  const location = useLocation();
  const matches = useMatches();
  const routeMetadata = matches
    .map((match) => (match.handle as AppRouteHandle | undefined)?.routeMetadata)
    .filter((metadata) => metadata !== undefined)
    .at(-1);
  const breadcrumbs = useRouteBreadcrumbs();
  const { buildPath } = useLocaleRouter();
  const { items } = useLayoutNavigation(ADMIN_NAVIGATION_ROUTE_IDS);
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.layouts,
  });
  const currentUser = useAuthStore((state) => state.currentUser);
  const { logout, isLoggingOut } = useLogout({ revokeSession: authApi.logout });
  const displayName = currentUser
    ? currentUser.fullName?.trim() || currentUser.userName || currentUser.email
    : t("admin.role");
  const overviewPath = items[0]?.path ?? buildPath("/system-admin");
  const activeItem = items
    .filter(
      ({ path }) =>
        location.pathname === path || location.pathname.startsWith(`${path}/`),
    )
    .sort((a, b) => b.path.length - a.path.length)[0];
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(
    () =>
      new Set(
        ADMIN_NAVIGATION_GROUPS.filter((group) =>
          group.items.some((item) => item.routeId === activeItem?.key),
        ).map((group) => group.key),
      ),
  );

  const toggleGroup = (key: string) => {
    setExpandedGroups((current) => {
      const next = new Set(current);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const renderNavItem = (routeId: string) => {
    const item = items.find(({ key }) => key === routeId);
    if (!item) return null;

    const active = activeItem?.key === item.key;
    return (
      <Link
        aria-current={active ? "page" : undefined}
        className={`${styles.navLink} ${active ? styles.navLinkActive : ""}`}
        key={item.key}
        onClick={() => setDrawerOpen(false)}
        to={item.path}
      >
        {item.icon}
        <span>
          {item.key === "management" ? t("admin.overview") : item.label}
        </span>
      </Link>
    );
  };

  const sidebarContent = (mobile: boolean) => (
    <div className={styles.sidebarInner}>
      <div className={styles.brandRow}>
        <Link
          className={styles.brand}
          onClick={() => setDrawerOpen(false)}
          to={overviewPath}
        >
          <span className={styles.brandMark}>
            <img alt="" aria-hidden src="/favicon.png" />
          </span>
          <span className={styles.brandCopy}>
            <strong>EDUMY</strong>
            <small>{t("admin.portalLabel")}</small>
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
        aria-label={t("admin.navigationLabel")}
        className={styles.navigation}
      >
        <p className={styles.navCaption}>{t("admin.workspace")}</p>
        {renderNavItem("management")}
        {ADMIN_NAVIGATION_GROUPS.map((group) => {
          const expanded = expandedGroups.has(group.key);
          const groupId = `admin-${mobile ? "mobile" : "desktop"}-${group.key}`;

          return (
            <div key={group.key}>
              <button
                aria-controls={groupId}
                aria-expanded={expanded}
                className={`${adminStyles.groupToggle} ${expanded ? adminStyles.groupToggleExpanded : ""}`}
                onClick={() => toggleGroup(group.key)}
                type="button"
              >
                <span>{t(`admin.groups.${group.key}`)}</span>
                <ChevronDownIcon aria-hidden focusable={false} />
              </button>
              <div hidden={!expanded} id={groupId}>
                {group.items.map((item) => {
                  const route = item.routeId
                    ? items.find(({ key }) => key === item.routeId)
                    : undefined;
                  const label = t(`admin.items.${item.key}`);

                  return route ? (
                    <Link
                      aria-current={
                        activeItem?.key === route.key ? "page" : undefined
                      }
                      className={`${styles.navLink} ${activeItem?.key === route.key ? styles.navLinkActive : ""}`}
                      key={item.key}
                      onClick={() => setDrawerOpen(false)}
                      to={route.path}
                    >
                      {item.icon}
                      <span>{label}</span>
                    </Link>
                  ) : (
                    <span
                      aria-disabled="true"
                      className={`${styles.navLink} ${styles.navLinkDisabled}`}
                      key={item.key}
                      title={t("public.comingSoon")}
                    >
                      {item.icon}
                      <span>{label}</span>
                    </span>
                  );
                })}
              </div>
            </div>
          );
        })}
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
            <span>{t("admin.role")}</span>
          </div>
        </div>
        <button
          className={`${styles.navLink} ${adminStyles.logoutButton}`}
          disabled={isLoggingOut}
          onClick={() => {
            setDrawerOpen(false);
            logout();
          }}
          type="button"
        >
          <LogOutIcon aria-hidden focusable={false} />
          <span>{isLoggingOut ? t("loggingOut") : t("logout")}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className={styles.layout}>
      <aside aria-label={t("admin.navigationLabel")} className={styles.sidebar}>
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
          id="admin-content"
        >
          {breadcrumbs.length > 0 && (
            <div className={styles.mainBreadcrumb}>
              <AppBreadcrumb
                ariaLabel={t("admin.breadcrumbLabel")}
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

        <footer className={adminStyles.footer}>
          <div className={adminStyles.footerInner}>
            <div className={adminStyles.footerHero}>
              <div className={adminStyles.heroCopy}>
                <Link className={adminStyles.footerLogo} to={buildPath("/")}>
                  <img alt="" aria-hidden src="/favicon.png" />
                  <span>EDUMY</span>
                </Link>
                <p>{t("admin.footer.description")}</p>
              </div>
              <div className={adminStyles.securityNote}>
                <ShieldCheckIcon aria-hidden focusable={false} />
                <div>
                  <strong>{t("admin.footer.securityTitle")}</strong>
                  <p>{t("admin.footer.securityDescription")}</p>
                </div>
              </div>
            </div>

            <div className={adminStyles.footerGrid}>
              <nav
                aria-label={t("admin.footer.navigationTitle")}
                className={adminStyles.footerColumn}
              >
                <h2>{t("admin.footer.navigationTitle")}</h2>
                <Link to={overviewPath}>{t("admin.overview")}</Link>
                <Link to={buildPath("/")}>{t("public.home")}</Link>
                <Link to={buildPath("/instructors")}>
                  {t("public.instructors")}
                </Link>
                <Link to={buildPath("/help-center")}>
                  {t("public.helpCenter")}
                </Link>
              </nav>

              <div className={adminStyles.footerColumn}>
                <h2>{t("admin.footer.scopeTitle")}</h2>
                <ul className={adminStyles.scopeList}>
                  {ADMIN_NAVIGATION_GROUPS.map((group) => (
                    <li key={group.key}>{t(`admin.groups.${group.key}`)}</li>
                  ))}
                </ul>
                <p className={adminStyles.scopeNote}>
                  {t("admin.footer.scopeNote")}
                </p>
              </div>

              <div className={adminStyles.footerColumn}>
                <div className={adminStyles.supportHeading}>
                  <HeadphonesIcon aria-hidden focusable={false} />
                  <h2>{t("admin.footer.supportTitle")}</h2>
                </div>
                <p>{t("admin.footer.supportDescription")}</p>
                <a
                  className={adminStyles.emailAction}
                  href="mailto:quangnhathung2005@gmail.com"
                >
                  <MailIcon aria-hidden focusable={false} />
                  <span>{t("admin.footer.emailAction")}</span>
                  <ArrowUpRightSMIcon aria-hidden focusable={false} />
                </a>
                <span className={adminStyles.emailAddress}>
                  quangnhathung2005@gmail.com
                </span>
              </div>
            </div>

            <div className={adminStyles.footerBottom}>
              <span>
                {t("public.copyright", { year: new Date().getFullYear() })}
              </span>
              <span>{t("admin.portalLabel")}</span>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
};
