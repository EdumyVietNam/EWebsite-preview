import { useState, type CSSProperties } from "react";
import { ApiError } from "@/shared/api/api-error";
import { AppBreadcrumb } from "@/shared/components/breadcrumb/app-breadcrumb";
import { ApiErrorState } from "@/shared/components/api-error-state/api-error-state";
import { Button } from "@/shared/components/button/button";
import { AppCheckbox } from "@/shared/components/checkbox/app-checkbox";
import { AppDatePicker } from "@/shared/components/date-picker/app-date-picker";
import { Dialog } from "@/shared/components/dialog/dialog";
import { Drawer } from "@/shared/components/drawer/drawer";
import { AppInput } from "@/shared/components/input/app-input";
import { AppInputNumber } from "@/shared/components/input-number/app-input-number";
import { MetricCard } from "@/shared/components/metric-card/metric-card";
import { AppPagination } from "@/shared/components/pagination/app-pagination";
import { AppRadio } from "@/shared/components/radio/app-radio";
import { AppSelect } from "@/shared/components/select/app-select";
import { AppSwitch } from "@/shared/components/switch/app-switch";
import { Table } from "@/shared/components/table/table";
import type { TableProps } from "@/shared/components/table/table";
import { Tabs } from "@/shared/components/tabs/tabs";
import { ToggleSwitch } from "@/shared/components/toggle-switch/toggle-switch";
import {
  BellIcon,
  BookOpenIcon,
  ChartLineIcon,
  SearchMagnifyingGlassIcon,
  UsersIcon,
} from "@/shared/icons";
import {
  ColorTokens,
  ControlTokens,
  TypographyTokens,
} from "@/shared/constants/design-tokens";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useLocaleRouter } from "@/shared/hooks/use-locale-router";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import { toast } from "@/shared/ui/toast/toast-store";
import styles from "./typography.module.scss";

const colorGroups = [
  ["primary", ColorTokens.primary],
  ["secondary", ColorTokens.secondary],
  ["neutral", ColorTokens.neutral],
  ["success", ColorTokens.success],
  ["warning", ColorTokens.warning],
  ["error", ColorTokens.error],
  ["info", ColorTokens.info],
  ["background", ColorTokens.background],
  ["surface", ColorTokens.surface],
  ["text", ColorTokens.text],
  ["border", ColorTokens.border],
] as const;

const sectionIds = [
  "colors",
  "typography",
  "buttons",
  "forms",
  "components",
  "feedback",
] as const;

const typographySamples = [
  ...Object.entries(TypographyTokens.heading).map(([name, token]) => ({
    name: `heading.${name}`,
    sample: "Build knowledge that moves you forward",
    token,
  })),
  ...Object.entries(TypographyTokens.body).flatMap(([size, weights]) =>
    Object.entries(weights).map(([weight, token]) => ({
      name: `body.${size}.${weight}`,
      sample:
        "A consistent type scale makes learning content easier to scan and understand.",
      token,
    })),
  ),
];

interface PreviewRow {
  key: string;
  component: string;
  source: string;
  status: string;
}

const previewRows: PreviewRow[] = [
  { key: "1", component: "AppInput", source: "antd/Input", status: "" },
  {
    key: "2",
    component: "AppInputNumber",
    source: "antd/InputNumber",
    status: "",
  },
  { key: "3", component: "AppSelect", source: "antd/Select", status: "" },
  {
    key: "4",
    component: "AppDatePicker",
    source: "antd/DatePicker",
    status: "",
  },
];

const TypographyPage = () => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.typography,
  });
  const { buildPath } = useLocaleRouter();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [switchChecked, setSwitchChecked] = useState(true);
  const [legacySwitchChecked, setLegacySwitchChecked] = useState(true);
  const [radioValue, setRadioValue] = useState("student");
  const [paginationPage, setPaginationPage] = useState(2);
  const [previewRetrying, setPreviewRetrying] = useState(false);

  const tableColumns: TableProps<PreviewRow>["columns"] = [
    { title: t("demo.component"), dataIndex: "component", key: "component" },
    { title: t("demo.source"), dataIndex: "source", key: "source" },
    {
      title: t("demo.status"),
      dataIndex: "status",
      key: "status",
      render: (value: string) => <span className={styles.status}>{value}</span>,
    },
  ];

  return (
    <div className={styles.page}>
      <header className={styles.hero}>
        <div className={styles.heroInner}>
          <span className={styles.eyebrow}>{t("eyebrow")}</span>
          <h1>{t("title")}</h1>
          <p>{t("description")}</p>
          <div className={styles.heroMeta}>
            <code>/typography</code>
            <span>{TypographyTokens.fontFamily.sans}</span>
          </div>
        </div>
      </header>

      <nav aria-label={t("navigation")} className={styles.catalogNav}>
        <div className={styles.catalogNavInner}>
          {sectionIds.map((section) => (
            <a href={`#${section}`} key={section}>
              {t(`sections.${section}.title`)}
            </a>
          ))}
        </div>
      </nav>

      <main className={styles.content}>
        <section className={styles.section} id="colors">
          <div className={styles.sectionHeading}>
            <span>01</span>
            <div>
              <h2>{t("sections.colors.title")}</h2>
              <p>{t("sections.colors.description")}</p>
            </div>
          </div>
          <div className={styles.colorGroups}>
            {colorGroups.map(([groupName, tokens]) => (
              <article className={styles.tokenPanel} key={groupName}>
                <h3>{groupName}</h3>
                <div className={styles.swatchGrid}>
                  {Object.entries(tokens).map(([name, value]) => (
                    <div className={styles.swatch} key={name}>
                      <span
                        aria-label={`${groupName}.${name}: ${value}`}
                        className={styles.swatchColor}
                        style={{ background: value }}
                      />
                      <span className={styles.swatchMeta}>
                        <strong>{name}</strong>
                        <code>{value}</code>
                      </span>
                    </div>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className={styles.section} id="typography">
          <div className={styles.sectionHeading}>
            <span>02</span>
            <div>
              <h2>{t("sections.typography.title")}</h2>
              <p>{t("sections.typography.description")}</p>
            </div>
          </div>
          <div className={styles.typePanel}>
            <div className={styles.fontSummary}>
              <span>Aa</span>
              <div>
                <strong>Inter</strong>
                <code>{TypographyTokens.fontFamily.sans}</code>
              </div>
            </div>
            <div className={styles.typeList}>
              {typographySamples.map(({ name, sample, token }) => (
                <div className={styles.typeRow} key={name}>
                  <div className={styles.typeMeta}>
                    <strong>{name}</strong>
                    <span>
                      {token.fontSize}px / {token.lineHeight}px /{" "}
                      {token.fontWeight}
                    </span>
                  </div>
                  <p
                    style={
                      {
                        fontSize: token.fontSize,
                        fontWeight: token.fontWeight,
                        lineHeight: `${token.lineHeight}px`,
                      } as CSSProperties
                    }
                  >
                    {sample}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className={styles.section} id="buttons">
          <div className={styles.sectionHeading}>
            <span>03</span>
            <div>
              <h2>{t("sections.buttons.title")}</h2>
              <p>{t("sections.buttons.description")}</p>
            </div>
          </div>
          <div className={styles.componentPanel}>
            <div className={styles.previewHeader}>
              <h3>Button</h3>
              <code>@/shared/components/button/button</code>
            </div>
            <div className={styles.buttonRows}>
              <div className={styles.previewRow}>
                <Button appearance="primary">{t("demo.primary")}</Button>
                <Button appearance="secondary">{t("demo.secondary")}</Button>
                <Button appearance="outline">{t("demo.outline")}</Button>
                <Button>{t("demo.native")}</Button>
              </div>
              <div className={styles.previewRow}>
                <Button appearance="primary" disabled>
                  {t("demo.disabled")}
                </Button>
                <Button appearance="primary" loading>
                  {t("demo.loading")}
                </Button>
                <Button
                  appearance="icon"
                  aria-label={t("demo.notifications")}
                  badgeCount={8}
                  icon={<BellIcon aria-hidden focusable={false} />}
                />
                <Button
                  appearance="icon"
                  aria-label={t("demo.search")}
                  icon={
                    <SearchMagnifyingGlassIcon aria-hidden focusable={false} />
                  }
                />
              </div>
            </div>
          </div>
        </section>

        <section className={styles.section} id="forms">
          <div className={styles.sectionHeading}>
            <span>04</span>
            <div>
              <h2>{t("sections.forms.title")}</h2>
              <p>{t("sections.forms.description")}</p>
            </div>
          </div>
          <div className={styles.previewGrid}>
            <article className={styles.componentPanel}>
              <div className={styles.previewHeader}>
                <h3>AppInput</h3>
                <code>{ControlTokens.height.medium}px</code>
              </div>
              <div className={styles.controlStack}>
                <AppInput placeholder={t("demo.inputPlaceholder")} />
                <AppInput
                  prefix={<SearchMagnifyingGlassIcon aria-hidden />}
                  placeholder={t("demo.withPrefix")}
                />
                <AppInput.Password placeholder={t("demo.password")} />
                <AppInput.Search
                  enterButton
                  placeholder={t("demo.searchPlaceholder")}
                />
                <AppInput status="error" placeholder={t("demo.errorState")} />
                <AppInput disabled placeholder={t("demo.disabledState")} />
                <AppInput.TextArea placeholder={t("demo.textArea")} rows={3} />
                <AppInput.OTP aria-label={t("demo.otp")} length={4} />
                <AppInputNumber
                  aria-label={t("demo.numberInput")}
                  min={0}
                  placeholder={t("demo.numberInput")}
                />
              </div>
            </article>

            <article className={styles.componentPanel}>
              <div className={styles.previewHeader}>
                <h3>AppSelect · AppDatePicker</h3>
                <code>searchable combobox</code>
              </div>
              <div className={styles.controlStack}>
                <AppSelect
                  allowClear
                  className={styles.control}
                  options={[
                    { label: t("demo.student"), value: "student" },
                    { label: t("demo.instructor"), value: "instructor" },
                  ]}
                  placeholder={t("demo.selectPlaceholder")}
                />
                <AppSelect
                  className={styles.control}
                  mode="multiple"
                  options={[
                    { label: "React", value: "react" },
                    { label: "TypeScript", value: "typescript" },
                    { label: "Design system", value: "design-system" },
                  ]}
                  placeholder={t("demo.multiSelect")}
                />
                <AppDatePicker
                  className={styles.control}
                  placeholder={t("demo.pickDate")}
                />
                <AppDatePicker.RangePicker
                  className={styles.control}
                  placeholder={[t("demo.startDate"), t("demo.endDate")]}
                />
              </div>
            </article>

            <article className={styles.componentPanel}>
              <div className={styles.previewHeader}>
                <h3>Selection controls</h3>
                <code>Checkbox · Radio · Switch</code>
              </div>
              <div className={styles.selectionStack}>
                <AppCheckbox defaultChecked>{t("demo.checkbox")}</AppCheckbox>
                <AppCheckbox disabled>{t("demo.disabledState")}</AppCheckbox>
                <AppCheckbox.Group
                  defaultValue={["ui"]}
                  options={[
                    { label: "UI", value: "ui" },
                    { label: "UX", value: "ux" },
                    { label: "API", value: "api" },
                  ]}
                />
                <AppRadio.Group
                  onChange={(event) =>
                    setRadioValue(String(event.target.value))
                  }
                  value={radioValue}
                >
                  <AppRadio value="student">{t("demo.student")}</AppRadio>
                  <AppRadio value="instructor">{t("demo.instructor")}</AppRadio>
                </AppRadio.Group>
                <label className={styles.inlineControl}>
                  <AppSwitch
                    checked={switchChecked}
                    onChange={setSwitchChecked}
                  />
                  <span>{t("demo.appSwitch")}</span>
                </label>
                <label className={styles.inlineControl}>
                  <ToggleSwitch
                    aria-label={t("demo.legacySwitch")}
                    checked={legacySwitchChecked}
                    onCheckedChange={setLegacySwitchChecked}
                  />
                  <span>{t("demo.legacySwitch")}</span>
                </label>
              </div>
            </article>
          </div>
        </section>

        <section className={styles.section} id="components">
          <div className={styles.sectionHeading}>
            <span>05</span>
            <div>
              <h2>{t("sections.components.title")}</h2>
              <p>{t("sections.components.description")}</p>
            </div>
          </div>
          <div className={styles.componentStack}>
            <article className={styles.componentPanel}>
              <div className={styles.previewHeader}>
                <h3>ApiErrorState</h3>
                <code>query feedback · retry</code>
              </div>
              <div className={styles.errorStatePreview}>
                <ApiErrorState
                  onRetry={() => setPreviewRetrying(true)}
                  isRetrying={previewRetrying}
                />
                <Button onClick={() => setPreviewRetrying(false)}>
                  {t("demo.reset")}
                </Button>
                <ApiErrorState
                  compact
                  error={new ApiError({
                    kind: "network",
                    message: t("demo.apiErrorDescription"),
                    requestId: "DEMO-123",
                  })}
                  onRetry={() => setPreviewRetrying(true)}
                  isRetrying={previewRetrying}
                />
              </div>
            </article>
            <article className={styles.componentPanel}>
              <div className={styles.previewHeader}>
                <h3>AppBreadcrumb</h3>
                <code>navigation</code>
              </div>
              <AppBreadcrumb
                ariaLabel={t("demo.breadcrumb")}
                items={[
                  { label: t("demo.home"), to: buildPath("/") },
                  { label: t("title") },
                ]}
                variant="compact"
              />
            </article>

            <article className={styles.componentPanel}>
              <div className={styles.previewHeader}>
                <h3>Tabs</h3>
                <code>compound API</code>
              </div>
              <Tabs
                items={[
                  {
                    key: "overview",
                    label: t("demo.overview"),
                    children: (
                      <p className={styles.tabContent}>
                        {t("demo.tabOverview")}
                      </p>
                    ),
                  },
                  {
                    key: "api",
                    label: "API",
                    children: (
                      <p className={styles.tabContent}>{t("demo.tabApi")}</p>
                    ),
                  },
                  {
                    key: "accessibility",
                    label: "Accessibility",
                    children: (
                      <p className={styles.tabContent}>
                        {t("demo.tabAccessibility")}
                      </p>
                    ),
                  },
                ]}
              />
            </article>

            <article className={styles.componentPanel}>
              <div className={styles.previewHeader}>
                <h3>MetricCard</h3>
                <code>data display</code>
              </div>
              <MetricCard
                columns={3}
                items={[
                  {
                    key: "courses",
                    title: t("demo.courses"),
                    value: 24,
                    valueFormat: "none",
                    icon: <BookOpenIcon aria-hidden />,
                    tone: "info",
                  },
                  {
                    key: "learners",
                    title: t("demo.learners"),
                    value: 1280,
                    valueFormat: "none",
                    icon: <UsersIcon aria-hidden />,
                    tone: "success",
                  },
                  {
                    key: "completion",
                    title: t("demo.completion"),
                    value: "86%",
                    icon: <ChartLineIcon aria-hidden />,
                    tone: "warning",
                  },
                ]}
              />
            </article>

            <article className={styles.componentPanel}>
              <div className={styles.previewHeader}>
                <h3>Table</h3>
                <code>generic records</code>
              </div>
              <Table<PreviewRow>
                columns={tableColumns}
                dataSource={previewRows.map((row) => ({
                  ...row,
                  status: t("demo.ready"),
                }))}
                scroll={{}}
                size="small"
              />
            </article>

            <article className={styles.componentPanel}>
              <div className={styles.previewHeader}>
                <h3>AppPagination</h3>
                <code>server pagination</code>
              </div>
              <AppPagination
                current={paginationPage}
                onChange={setPaginationPage}
                total={96}
              />
            </article>
          </div>
        </section>

        <section className={styles.section} id="feedback">
          <div className={styles.sectionHeading}>
            <span>06</span>
            <div>
              <h2>{t("sections.feedback.title")}</h2>
              <p>{t("sections.feedback.description")}</p>
            </div>
          </div>
          <div className={styles.componentPanel}>
            <div className={styles.previewHeader}>
              <h3>Dialog · Drawer · Toast</h3>
              <code>interactive preview</code>
            </div>
            <div className={styles.previewRow}>
              <Button appearance="outline" onClick={() => setDialogOpen(true)}>
                {t("demo.openDialog")}
              </Button>
              <Button appearance="outline" onClick={() => setDrawerOpen(true)}>
                {t("demo.openDrawer")}
              </Button>
              <Button
                appearance="primary"
                onClick={() => toast.success(t("demo.successToast"))}
              >
                {t("demo.success")}
              </Button>
              <Button danger onClick={() => toast.error(t("demo.errorToast"))}>
                {t("demo.error")}
              </Button>
            </div>
          </div>
        </section>
      </main>

      <Dialog
        open={dialogOpen}
        title={t("demo.dialogTitle")}
        onCancel={() => setDialogOpen(false)}
        onOk={() => setDialogOpen(false)}
      >
        <p>{t("demo.dialogBody")}</p>
      </Dialog>
      <Drawer
        open={drawerOpen}
        title={t("demo.drawerTitle")}
        onClose={() => setDrawerOpen(false)}
      >
        <p>{t("demo.drawerBody")}</p>
      </Drawer>
    </div>
  );
};

export default TypographyPage;
