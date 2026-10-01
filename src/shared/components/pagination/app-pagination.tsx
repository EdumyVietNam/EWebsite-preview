import { useEffect } from "react";
import { Pagination as AntPagination, type PaginationProps } from "antd";
import { PAGINATION_CONFIG } from "@/shared/constants/pagination";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useLocaleRouter } from "@/shared/hooks/use-locale-router";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import { formatNumber } from "@/shared/lib/i18n/formatters";
import styles from "./app-pagination.module.scss";

export interface AppPaginationProps extends PaginationProps {
  /** Accessible label for the pagination navigation landmark. */
  ariaLabel?: string;
  /** Class applied to the navigation container, not the AntD list. */
  containerClassName?: string;
}

/** The single EDUMY pagination wrapper. It preserves the complete AntD API. */
export const AppPagination = ({
  ariaLabel,
  className,
  containerClassName,
  current,
  defaultCurrent = PAGINATION_CONFIG.initialPage,
  defaultPageSize = PAGINATION_CONFIG.pageSize.default,
  hideOnSinglePage = true,
  onChange,
  pageSize,
  pageSizeOptions = PAGINATION_CONFIG.pageSizeOptions,
  responsive = true,
  showSizeChanger = false,
  showTotal,
  total = 0,
  ...props
}: AppPaginationProps) => {
  const { language } = useLocaleRouter();
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.common,
  });

  const resolvedPageSize = pageSize ?? defaultPageSize;
  const lastPage = Math.max(
    PAGINATION_CONFIG.initialPage,
    Math.ceil(total / resolvedPageSize),
  );

  useEffect(() => {
    if (current === undefined || !onChange) return;
    if (current < PAGINATION_CONFIG.initialPage) {
      onChange(PAGINATION_CONFIG.initialPage, resolvedPageSize);
      return;
    }
    // A zero total can be a temporary state while a server page is loading.
    if (total > 0 && current > lastPage) onChange(lastPage, resolvedPageSize);
  }, [current, lastPage, onChange, resolvedPageSize, total]);

  if (hideOnSinglePage && total <= resolvedPageSize) return null;

  return (
    <nav
      aria-label={ariaLabel ?? t("components.pagination.ariaLabel")}
      className={[styles.container, containerClassName].filter(Boolean).join(" ")}
    >
      <AntPagination
        {...props}
        className={[styles.pagination, className].filter(Boolean).join(" ")}
        current={current}
        defaultCurrent={current === undefined ? defaultCurrent : undefined}
        defaultPageSize={pageSize === undefined ? defaultPageSize : undefined}
        hideOnSinglePage={hideOnSinglePage}
        onChange={onChange}
        pageSize={pageSize}
        pageSizeOptions={pageSizeOptions}
        responsive={responsive}
        showSizeChanger={showSizeChanger}
        showTotal={showTotal ?? ((count, [from, to]) =>
          t("components.pagination.total", {
            from: formatNumber(from, language),
            to: formatNumber(to, language),
            total: formatNumber(count, language),
          }))}
        total={total}
      />
    </nav>
  );
};
