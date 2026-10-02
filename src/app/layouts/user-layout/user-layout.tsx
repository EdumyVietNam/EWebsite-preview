import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { generatePath, Link, NavLink, Outlet, useLocation, useMatches } from "react-router-dom";
import { Avatar, Dropdown, Grid, type MenuProps } from "antd";
import { authApi } from "@/entities/apis/authen-module/auth.api";
import { enrollmentQueryOptions } from "@/entities/queries/course-module/enrollment.query";
import { AppBreadcrumb } from "@/shared/components/breadcrumb/app-breadcrumb";
import { Button } from "@/shared/components/button/button";
import { Drawer } from "@/shared/components/drawer/drawer";
import { LanguageSwitcher } from "@/shared/components/language/change-language/ui/language-switcher";
import { NotificationBell } from "@/widgets/notifications/notification-bell";
import { GlobalSearch } from "@/widgets/global-search/global-search";
import { GlobalSearchResultType, type GlobalSearchItemResponse } from "@/entities/viewmodels/global-search-response";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useLocaleRouter } from "@/shared/hooks/use-locale-router";
import { useLogout } from "@/shared/hooks/use-logout";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import {
  ChevronDownIcon,
  LogOutIcon,
  MailIcon,
  MenuAlt01Icon,
  ShoppingCart01Icon,
  UserCircleIcon,
} from "@/shared/icons";
import { useAuthStore } from "@/shared/stores/auth";
import type { AppRouteHandle } from "@/app/router/config/route-types";
import { useRouteBreadcrumbs } from "@/app/router/config/route-navigation";
import { getAppRouteById, getAppRoutePath } from "@/app/router/route-config";
import styles from "./user-layout.module.scss";

const getUserInitials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => Array.from(part)[0])
    .join("")
    .toLocaleUpperCase();

export const UserLayout = () => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const location = useLocation();
  const breadcrumbs = useRouteBreadcrumbs();
  const matches = useMatches();
  const routeMetadata = matches
    .map((match) => (match.handle as AppRouteHandle | undefined)?.routeMetadata)
    .filter((metadata) => metadata !== undefined)
    .at(-1);
  const hasLeftSide = routeMetadata?.leftSide ?? false;
  const hasRightSide = routeMetadata?.rightSide ?? false;
  const screens = Grid.useBreakpoint();
  const isDesktop = Boolean(screens.xl);
  const { buildPath } = useLocaleRouter();
  const getSearchResultPath = (item: GlobalSearchItemResponse) => {
    const routeId = item.type === GlobalSearchResultType.Course ? "course-detail" : "exam-detail";
    const route = getAppRouteById(routeId);
    if (!route) throw new Error(`Missing route: ${routeId}`);
    return buildPath(generatePath(getAppRoutePath(route), { id: String(item.id) }));
  };
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.layouts,
  });
  const currentUser = useAuthStore((state) => state.currentUser);
  const sessionStatus = useAuthStore((state) => state.sessionStatus);
  const { logout, isLoggingOut } = useLogout({ revokeSession: authApi.logout });
  const isAuthenticated =
    sessionStatus === "authenticated" && currentUser !== null;
  const cartQuery = useQuery({
    ...enrollmentQueryOptions.getCart(),
    enabled: isAuthenticated,
  });
  const displayName = currentUser
    ? currentUser.fullName?.trim() || currentUser.userName || currentUser.email
    : "";
  const accountItems: MenuProps["items"] = [
    {
      key: "profile",
      icon: <UserCircleIcon aria-hidden focusable={false} />,
      label: <Link to={buildPath("/profile")}>{t("profile")}</Link>,
    },
    { type: "divider" },
    {
      key: "logout",
      icon: <LogOutIcon aria-hidden focusable={false} />,
      label: isLoggingOut ? t("loggingOut") : t("logout"),
      disabled: isLoggingOut,
      onClick: logout,
    },
  ];

  const renderNavigation = (mobile = false) => (
    <nav
      aria-label={t("public.navigationLabel")}
      className={mobile ? styles.drawerNavigation : styles.navigation}
    >
      <NavLink
        className={({ isActive }) =>
          `${styles.navLink} ${isActive ? styles.navLinkActive : ""}`
        }
        end
        onClick={() => setDrawerOpen(false)}
        to={buildPath("/")}
      >
        {t("public.home")}
      </NavLink>
      <NavLink
        className={({ isActive }) =>
          `${styles.navLink} ${isActive ? styles.navLinkActive : ""}`
        }
        onClick={() => setDrawerOpen(false)}
        to={buildPath("/courses")}
      >
        {t("public.courses")}
      </NavLink>
      <NavLink
        className={({ isActive }) =>
          `${styles.navLink} ${isActive ? styles.navLinkActive : ""}`
        }
        onClick={() => setDrawerOpen(false)}
        to={buildPath("/exams")}
      >
        {t("public.exams")}
      </NavLink>
      <NavLink
        className={({ isActive }) =>
          `${styles.navLink} ${isActive ? styles.navLinkActive : ""}`
        }
        onClick={() => setDrawerOpen(false)}
        to={buildPath("/instructors")}
      >
        {t("public.instructors")}
      </NavLink>
      <NavLink
        className={({ isActive }) =>
          `${styles.navLink} ${isActive ? styles.navLinkActive : ""}`
        }
        onClick={() => setDrawerOpen(false)}
        to={buildPath("/help-center")}
      >
        {t("public.helpCenter")}
      </NavLink>
    </nav>
  );

  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <Link className={styles.brand} to={buildPath("/")}>
            <img alt="" aria-hidden src="/favicon.png" />
            <span>EDUMY</span>
          </Link>

          {renderNavigation()}

          <div className={styles.actions}>
            <GlobalSearch key={location.key} getResultPath={getSearchResultPath}
              onOpen={() => setDrawerOpen(false)} />

            <div className={styles.quickActions}>
              <Button
                appearance="icon"
                aria-label={t("public.cart")}
                badgeCount={
                  isAuthenticated ? cartQuery.data?.totalItems : undefined
                }
                href={buildPath("/cart")}
                icon={<ShoppingCart01Icon aria-hidden focusable={false} />}
              />
            </div>
            <div className={styles.notificationAction}>
              <NotificationBell />
            </div>

            <div className={styles.desktopLanguage}>
              <LanguageSwitcher />
            </div>

            {isAuthenticated ? (
              <Dropdown
                menu={{ items: accountItems }}
                placement="bottomRight"
                trigger={["click"]}
              >
                <button
                  aria-label={t("accountMenu", { name: displayName })}
                  className={styles.accountTrigger}
                  type="button"
                >
                  <Avatar
                    className={styles.avatar}
                    size={32}
                    src={currentUser.avatarUrl || undefined}
                  >
                    {getUserInitials(displayName)}
                  </Avatar>
                  <span className={styles.userName}>{displayName}</span>
                  <ChevronDownIcon
                    aria-hidden
                    className={styles.accountChevron}
                    focusable={false}
                  />
                </button>
              </Dropdown>
            ) : (
              <Link className={styles.loginLink} to={buildPath("/login")}>
                {t("login")}
              </Link>
            )}

            <button
              aria-expanded={drawerOpen && !isDesktop}
              aria-label={t("openMenu")}
              className={styles.menuTrigger}
              onClick={() => setDrawerOpen(true)}
              type="button"
            >
              <MenuAlt01Icon aria-hidden focusable={false} />
            </button>
          </div>
        </div>
      </header>

      <Drawer
        className={styles.mobileDrawer}
        open={!isDesktop && drawerOpen}
        placement="right"
        title={
          <Link
            className={styles.brand}
            onClick={() => setDrawerOpen(false)}
            to={buildPath("/")}
          >
            <img alt="" aria-hidden src="/favicon.png" />
            <span>EDUMY</span>
          </Link>
        }
        width="min(340px, 100vw)"
        onClose={() => setDrawerOpen(false)}
      >
        <div className={styles.drawerBody}>
          {renderNavigation(true)}
          <div className={styles.drawerDivider} />
          <LanguageSwitcher />
          {isAuthenticated ? (
            <>
              <Link
                className={styles.drawerProfile}
                onClick={() => setDrawerOpen(false)}
                to={buildPath("/profile")}
              >
                <UserCircleIcon aria-hidden focusable={false} />
                {t("profile")}
              </Link>
              <button
                className={styles.drawerLogout}
                disabled={isLoggingOut}
                onClick={() => {
                  setDrawerOpen(false);
                  logout();
                }}
                type="button"
              >
                <LogOutIcon aria-hidden focusable={false} />
                {isLoggingOut ? t("loggingOut") : t("logout")}
              </button>
            </>
          ) : (
            <Link
              className={styles.drawerLogin}
              onClick={() => setDrawerOpen(false)}
              to={buildPath("/login")}
            >
              {t("login")}
            </Link>
          )}
        </div>
      </Drawer>

      <main className={styles.content}>
        {breadcrumbs.length > 0 && (
          <div className={styles.mainBreadcrumb}>
            <AppBreadcrumb
              ariaLabel={t("public.breadcrumbLabel")}
              items={breadcrumbs.map(({ title, path }) => ({
                label: title,
                to: path,
              }))}
              variant="compact"
            />
          </div>
        )}
        <div
          className={[
            styles.contentGrid,
            routeMetadata?.noPadding ? styles.noPadding : "",
            hasLeftSide && hasRightSide
              ? styles.withBothSides
              : hasLeftSide
                ? styles.withLeftSide
                : hasRightSide
                  ? styles.withRightSide
                  : "",
          ]
            .filter(Boolean)
            .join(" ")}
        >
          {hasLeftSide && (
            <aside className={styles.leftSide}>
              {routeMetadata?.leftSideContent}
            </aside>
          )}
          <div className={styles.mainColumn}>
            <Outlet />
          </div>
          {hasRightSide && (
            <aside className={styles.rightSide}>
              {routeMetadata?.rightSideContent}
            </aside>
          )}
        </div>
      </main>

      <footer className={styles.footer}>
        <div className={styles.footerMain}>
          <div className={styles.footerBrand}>
            <Link className={styles.footerLogo} to={buildPath("/")}>
              <img alt="" aria-hidden src="/favicon.png" />
              <span>EDUMY</span>
            </Link>
            <p>{t("public.footerDescription")}</p>
            <div className={styles.socials}>
              {(["f", "▶", "Z", "♪"] as const).map((symbol, index) => (
                <span
                  className={styles.socialPlaceholder}
                  key={symbol}
                  title={`${["Facebook", "YouTube", "Zalo", "TikTok"][index]} — ${t("public.comingSoon")}`}
                >
                  {symbol}
                </span>
              ))}
              <a
                aria-label={t("public.email")}
                className={styles.socialLink}
                href="mailto:quangnhathung2005@gmail.com"
              >
                <MailIcon aria-hidden focusable={false} />
              </a>
            </div>
          </div>

          <div className={styles.footerColumn}>
            <h2>{t("public.aboutTitle")}</h2>
            <ul>
              {(["about", "careers", "guide"] as const).map((key) => (
                <li key={key}>
                  <span title={t("public.comingSoon")}>
                    {t(`public.${key}`)}
                  </span>
                </li>
              ))}
              <li>
                <Link to={buildPath("/instructors")}>
                  {t("public.partnership")}
                </Link>
              </li>
            </ul>
          </div>

          <div className={styles.footerColumn}>
            <h2>{t("public.coursesTitle")}</h2>
            <ul>
              {(["web", "it", "ai", "languages", "softSkills"] as const).map(
                (key) => (
                  <li key={key}>
                    <span title={t("public.comingSoon")}>
                      {t(`public.${key}`)}
                    </span>
                  </li>
                ),
              )}
            </ul>
          </div>

          <div className={styles.footerColumn}>
            <h2>{t("public.supportTitle")}</h2>
            <ul>
              <li>
                <Link to={buildPath("/help-center")}>
                  {t("public.helpCenter")}
                </Link>
              </li>
              {(["faq", "terms", "privacy", "refund"] as const).map((key) => (
                <li key={key}>
                  <span title={t("public.comingSoon")}>
                    {t(`public.${key}`)}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className={styles.footerColumn}>
            <h2>{t("public.contactTitle")}</h2>
            <ul className={styles.contactList}>
              <li>
                <span aria-hidden>📍</span>
                <span>{t("public.address")}</span>
              </li>
              <li>
                <span aria-hidden>📞</span>
                <a href="tel:+84838557433">0838 557 433</a>
              </li>
              <li>
                <span aria-hidden>✉️</span>
                <a href="mailto:quangnhathung2005@gmail.com">
                  quangnhathung2005@gmail.com
                </a>
              </li>
              <li>
                <span aria-hidden>🌐</span>
                <Link to={buildPath("/")}>production.nhathungdev.site</Link>
              </li>
            </ul>
          </div>
        </div>

        <div className={styles.footerBottom}>
          <div className={styles.footerBottomInner}>
            <span>
              {t("public.copyright", { year: new Date().getFullYear() })}
            </span>
            <Link to={buildPath("/help-center")}>{t("public.helpCenter")}</Link>
          </div>
        </div>
      </footer>
    </div>
  );
};
