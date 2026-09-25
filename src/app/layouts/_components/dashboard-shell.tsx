import { useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { Grid, Layout, Menu, Typography } from "antd";
import { AppBreadcrumb } from "@/shared/components/breadcrumb/app-breadcrumb";
import { Button } from "@/shared/components/button/button";
import { Drawer } from "@/shared/components/drawer/drawer";
import { LanguageSwitcher } from "@/shared/components/language/change-language/ui/language-switcher";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useLocaleRouter } from "@/shared/hooks/use-locale-router";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import {
  useLayoutNavigation,
  useRouteBreadcrumbs,
} from "@/app/router/config/route-navigation";
import styles from "./dashboard-shell.module.scss";

interface DashboardShellProps {
  navigationRouteIds: readonly string[];
  portalTitle: string;
  children: ReactNode;
}

export const DashboardShell = ({
  navigationRouteIds,
  portalTitle,
  children,
}: DashboardShellProps) => {
  const [collapsed, setCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const screens = Grid.useBreakpoint();
  const isDesktop = Boolean(screens.lg);
  const { buildPath } = useLocaleRouter();
  const { items, selectedKeys, navigateTo } =
    useLayoutNavigation(navigationRouteIds);
  const breadcrumbs = useRouteBreadcrumbs();
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.layouts,
  });

  const menu = (
    <Menu
      className={styles.menu}
      mode="inline"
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
      {isDesktop && (
        <Layout.Sider
          className={styles.sider}
          collapsed={collapsed}
          collapsedWidth={80}
          theme="light"
          width={240}
        >
          <Link className={styles.brand} to={buildPath("/")}>
            {collapsed ? "E" : "Edumy"}
          </Link>
          <Typography.Text
            className={`${styles.portalTitle} ${collapsed ? styles.portalTitleCollapsed : ""}`}
          >
            {portalTitle}
          </Typography.Text>
          {menu}
        </Layout.Sider>
      )}

      <Drawer
        className={styles.drawer}
        open={!isDesktop && drawerOpen}
        placement="left"
        title="Edumy"
        width={280}
        onClose={() => setDrawerOpen(false)}
      >
        {menu}
      </Drawer>

      <Layout>
        <Layout.Header className={styles.header}>
          <div className={styles.headerStart}>
            <Button
              appearance="icon"
              aria-label={
                isDesktop && !collapsed ? t("closeMenu") : t("openMenu")
              }
              onClick={() =>
                isDesktop
                  ? setCollapsed((value) => !value)
                  : setDrawerOpen(true)
              }
            >
              {isDesktop ? (collapsed ? ">" : "<") : "☰"}
            </Button>
          </div>
          <LanguageSwitcher />
        </Layout.Header>

        <Layout.Content className={styles.content}>
          {breadcrumbs.length > 0 && (
            <div className={styles.mainBreadcrumb}>
              <AppBreadcrumb
                ariaLabel={portalTitle}
                items={breadcrumbs.map((item) => ({
                  label: item.title,
                  to: item.path,
                }))}
                variant="compact"
              />
            </div>
          )}
          {children}
        </Layout.Content>
      </Layout>
    </Layout>
  );
};
