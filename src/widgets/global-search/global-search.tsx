import { useEffect, useId, useRef, useState, useSyncExternalStore, type KeyboardEvent } from "react";
import { Link } from "react-router-dom";
import { Empty, Skeleton } from "antd";
import {
  GlobalSearchResultType,
  type GlobalSearchItemResponse,
} from "@/entities/viewmodels/global-search-response";
import { ApiErrorState } from "@/shared/components/api-error-state/api-error-state";
import { Button } from "@/shared/components/button/button";
import { Drawer } from "@/shared/components/drawer/drawer";
import { AppInput, type AppInputRef } from "@/shared/components/input/app-input";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import { BookOpenIcon, FileDocumentIcon, SearchMagnifyingGlassIcon } from "@/shared/icons";
import { useGlobalSearch } from "./hooks/use-global-search";
import styles from "./global-search.module.scss";

const WIDE_HEADER_QUERY = "(min-width: 1400px)";
const subscribeWideHeader = (onChange: () => void) => {
  const media = window.matchMedia(WIDE_HEADER_QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
};
const getWideHeaderSnapshot = () => window.matchMedia(WIDE_HEADER_QUERY).matches;

interface GlobalSearchProps {
  getResultPath: (item: GlobalSearchItemResponse) => string;
  onOpen?: () => void;
}

export const GlobalSearch = ({ getResultPath, onOpen }: GlobalSearchProps) => {
  const isWideHeader = useSyncExternalStore(subscribeWideHeader, getWideHeaderSnapshot, () => false);
  const [isOpen, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<AppInputRef>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  const panelId = useId();
  const { t } = useTranslationCustom({ keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.layouts });
  const search = useGlobalSearch(isOpen);

  const open = () => {
    onOpen?.();
    setOpen(true);
  };
  const close = () => {
    setOpen(false);
    search.reset();
  };

  useEffect(() => {
    if (!isOpen || !isWideHeader) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && !rootRef.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [isOpen, isWideHeader]);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      event.stopPropagation();
      close();
      if (isWideHeader) inputRef.current?.focus();
      return;
    }
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    const links = Array.from(resultsRef.current?.querySelectorAll<HTMLAnchorElement>("a") ?? []);
    if (links.length === 0) return;
    const index = links.findIndex((link) => link === document.activeElement);
    event.preventDefault();
    if (event.key === "ArrowUp" && index <= 0) inputRef.current?.focus();
    else links[Math.min(links.length - 1, event.key === "ArrowDown" ? index + 1 : index - 1)]?.focus();
  };

  const renderResults = () => {
    if (search.state === "initial") return <p className={styles.hint}>{t("public.globalSearch.initial")}</p>;
    if (search.state === "typing") return <p className={styles.hint} role="status">{t("public.globalSearch.typing")}</p>;
    if (search.state === "loading") return (
      <div aria-busy="true" aria-label={t("public.globalSearch.loading")} className={styles.loading} role="status">
        <span>{t("public.globalSearch.loading")}</span>
        <Skeleton active paragraph={{ rows: 3 }} title={false} />
      </div>
    );
    if (search.state === "error") return <ApiErrorState compact error={search.error}
      title={t("public.globalSearch.error")} onRetry={search.retry} />;
    if (search.state === "empty") return <Empty image={Empty.PRESENTED_IMAGE_SIMPLE}
      description={t("public.globalSearch.empty")} />;

    return (
      <ul aria-label={t("public.globalSearch.results")} className={styles.results}>
        {search.results.map((item) => {
          const isCourse = item.type === GlobalSearchResultType.Course;
          const Icon = isCourse ? BookOpenIcon : FileDocumentIcon;
          return (
            <li key={`${item.type}:${item.id}`}>
              <Link className={styles.item} onClick={close} to={getResultPath(item)}>
                <span aria-hidden="true" className={`${styles.thumbnail} ${isCourse ? "" : styles.examThumbnail}`}>
                  <Icon focusable={false} />
                  {item.thumbnailUrl && <img alt="" src={item.thumbnailUrl} loading="lazy"
                    onError={(event) => { event.currentTarget.hidden = true; }} />}
                </span>
                <span className={styles.itemText}>
                  <span className={styles.title}>{item.title}</span>
                  <span className={styles.typeLabel}>
                    <Icon aria-hidden focusable={false} />
                    {t(isCourse ? "public.globalSearch.course" : "public.globalSearch.exam")}
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    );
  };

  const renderInput = () => <AppInput ref={inputRef} allowClear className={styles.input}
    aria-label={t("public.search")} aria-controls={isOpen && (search.state !== "initial" || !isWideHeader) ? panelId : undefined}
    placeholder={t("public.search")} type="search" value={search.searchInput}
    prefix={<SearchMagnifyingGlassIcon aria-hidden focusable={false} />}
    onFocus={open} onChange={(event) => { open(); search.changeInput(event.target.value); }} />;

  return (
    <div className={styles.root} ref={rootRef}>
      {isWideHeader ? (
        <div onKeyDown={handleKeyDown} onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
        }}>
          {renderInput()}
          {isOpen && search.state !== "initial" && (
            <div className={styles.dropdown} id={panelId} ref={resultsRef}>
              {renderResults()}
            </div>
          )}
        </div>
      ) : (
        <Button appearance="icon" aria-label={t("public.globalSearch.open")}
          aria-expanded={isOpen} aria-haspopup="dialog" className={styles.trigger}
          icon={<SearchMagnifyingGlassIcon aria-hidden focusable={false} />} onClick={open} />
      )}
      {!isWideHeader && <Drawer open={isOpen} onClose={close} placement="top"
        title={t("public.globalSearch.heading")} size="min(36rem, 85dvh)"
        rootClassName={styles.drawer} afterOpenChange={(visible) => { if (visible) inputRef.current?.focus(); }}>
        <div className={styles.drawerContent} onKeyDown={handleKeyDown}>
          {renderInput()}
          <div className={styles.drawerResults} id={panelId} ref={resultsRef}>
            {renderResults()}
          </div>
        </div>
      </Drawer>}
    </div>
  );
};
