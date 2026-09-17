import { useState } from "react";
import { Link, Outlet } from "react-router-dom";
import {
  Avatar,
  Button,
  Drawer,
  Dropdown,
  Grid,
  Layout,
  Menu,
  type MenuProps,
} from "antd";
import { authApi } from "@/entities";
import { LanguageSwitcher } from "@/shared/components/language/change-language";
import { SP_CONSTANT } from "@/shared/constants/localize";
import {
  useLocaleRouter,
  useLogout,
  useTranslationCustom,
} from "@/shared/hooks";
import { ChevronDownIcon, LogOutIcon } from "@/shared/icons";
import { useAuthStore } from "@/shared/stores";
import { USER_NAVIGATION_ROUTE_IDS } from "@/app/router/route-config";
import { useLayoutNavigation } from "@/app/router/config/route-navigation";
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
  const screens = Grid.useBreakpoint();
  const isDesktop = Boolean(screens.md);
  const { buildPath } = useLocaleRouter();
  const { items, selectedKeys, navigateTo } = useLayoutNavigation(
    USER_NAVIGATION_ROUTE_IDS,
  );
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.layouts,
  });
  const currentUser = useAuthStore((state) => state.currentUser);
  const sessionStatus = useAuthStore((state) => state.sessionStatus);
  const { logout, isLoggingOut } = useLogout({
    revokeSession: authApi.logout,
  });
  const isAuthenticated =
    sessionStatus === "authenticated" && currentUser !== null;
  const displayName = currentUser
    ? currentUser.fullName?.trim() || currentUser.userName || currentUser.email
    : "";
  const accountItems: MenuProps["items"] = [
    {
      key: "logout",
      icon: <LogOutIcon aria-hidden focusable={false} />,
      label: isLoggingOut ? t("loggingOut") : t("logout"),
      disabled: isLoggingOut,
      onClick: logout,
    },
  ];

  const menu = (
    <Menu
      mode={isDesktop ? "horizontal" : "inline"}
      selectedKeys={selectedKeys}
      items={items.map(({ key, label, icon }) => ({ key, label, icon }))}
      onClick={({ key }) => {
        navigateTo(key);
        setDrawerOpen(false);
      }}
    />
  );

  return (
    <Layout className={styles.shell}>
      <Layout.Header className={styles.header}>
        <div className={styles.headerInner}>
          <Link className={styles.brand} to={buildPath("/")}>
            Edumy
          </Link>
          {isDesktop && <nav className={styles.navigation}>{menu}</nav>}
          <div className={styles.actions}>
            <LanguageSwitcher />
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
                    size={34}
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
            {!isDesktop && (
              <Button
                aria-label={t("openMenu")}
                type="text"
                onClick={() => setDrawerOpen(true)}
              >
                ☰
              </Button>
            )}
          </div>
        </div>
      </Layout.Header>

      <Drawer
        open={!isDesktop && drawerOpen}
        placement="right"
        title="Edumy"
        width={280}
        onClose={() => setDrawerOpen(false)}
      >
        {menu}
      </Drawer>

      <Layout.Content className={styles.content}>
        <Outlet />
      </Layout.Content>
      <Layout.Footer className={styles.footer}>
        © {new Date().getFullYear()} {t("copyright")}
      </Layout.Footer>
    </Layout>
  );
};
