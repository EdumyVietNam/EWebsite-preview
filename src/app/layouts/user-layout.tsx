import { useState } from "react";
import { Link, Outlet } from "react-router-dom";
import { Button, Drawer, Grid, Layout, Menu } from "antd";
import { LanguageSwitcher } from "@/shared/components/language/change-language";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useLocaleRouter, useTranslationCustom } from "@/shared/hooks";
import { USER_NAVIGATION_ROUTE_IDS } from "@/app/router/route-config";
import { useLayoutNavigation } from "@/app/router/config/route-navigation";
import styles from "./user-layout.module.scss";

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
