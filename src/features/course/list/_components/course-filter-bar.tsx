import { useEffect, useLayoutEffect, useRef, useState, type FC } from "react";
import type { CourseTypeResponse } from "@/entities/viewmodels/course-type-response";
import type { SubjectCategoryResponse } from "@/entities/viewmodels/subject-category-response";
import type { TagResponse } from "@/entities/viewmodels/tag-response";
import { AppInput } from "@/shared/components/input/app-input";
import { AppSelect } from "@/shared/components/select/app-select";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import { CheckIcon, CloseSMIcon, ArrowReload02Icon, FilterIcon, SearchMagnifyingGlassIcon, AddPlusIcon, RemoveMinusIcon } from "@/shared/icons";
import type { CoursePricePreset, CourseSortKey } from "../hooks/use-courses";
import styles from "./course-filter-bar.module.scss";

interface CourseFilterBarProps {
  keyword: string;
  draftKeyword: string;
  onDraftKeywordChange: (value: string) => void;
  onSearch: (value?: string) => void;
  onClearKeyword: () => void;
  courseTypes: CourseTypeResponse[];
  activeCourseTypeId: number | null;
  onSelectCourseType: (id: number | null) => void;
  tags: TagResponse[];
  activeTagId: number | null;
  onSelectTag: (id: number | null) => void;
  subjectCategories: SubjectCategoryResponse[];
  activeSubjectCategoryId: number | null;
  onSelectSubjectCategory: (id: number | null) => void;
  pricePreset: CoursePricePreset;
  onSelectPricePreset: (preset: CoursePricePreset) => void;
  sort: CourseSortKey;
  onSortChange: (value: CourseSortKey) => void;
  hasActiveFilters: boolean;
  onReset: () => void;
  filtersLoading: boolean;
}

interface ChipGroupProps {
  label: string;
  items: { id: number; name: string }[];
  activeId: number | null;
  allLabel: string;
  onSelect: (id: number | null) => void;
}

const COLLAPSED_ROWS = 2;
const EXPANDED_ROWS = 3;
const EXPAND_ANIMATION_MS = 500;

const ChipGroup: FC<ChipGroupProps> = ({
  label,
  items,
  activeId,
  allLabel,
  onSelect,
}) => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.courses,
  });
  const [expanded, setExpanded] = useState(false);
  // DOM đi sau chiều cao 1 nhịp animation: đổi DOM (thêm/bớt chip ghim,
  // bật/tắt scroll) ngay lúc bấm sẽ giật layout. Đợi hết animation mới swap.
  const [shownExpanded, setShownExpanded] = useState(false);
  const [animate, setAnimate] = useState(false);
  const syncTimer = useRef<number | undefined>(undefined);
  const listRef = useRef<HTMLDivElement>(null);
  const [collapsedHeight, setCollapsedHeight] = useState(0);
  const [expandedHeight, setExpandedHeight] = useState(0);
  const [fullHeight, setFullHeight] = useState(0);
  const [collapsible, setCollapsible] = useState(false);
  const [clippedIds, setClippedIds] = useState<ReadonlySet<number>>(new Set());

  // Đo đáy hàng thật (không đoán theo công thức): thu gọn kẹp đúng 2 hàng
  // đầy theo width, xổ ra tối đa 3 hàng + cuộn. Chạy trước paint nên không chớp.
  useLayoutEffect(() => {
    const el = listRef.current;
    if (!el) return;
    const measure = () => {
      const base = el.querySelector<HTMLElement>("[data-chip]");
      if (!base) return;
      const baseTop = base.offsetTop;
      // Gom chip theo hàng thật (dung sai 2px cho zoom lẻ): hàng cao thấp
      // cỡ nào nắp cũng lấy đúng đáy thật browser vẽ ra, không cắt lửng.
      const rows: { top: number; bottom: number }[] = [];
      el.querySelectorAll<HTMLElement>('[data-kind="item"]').forEach(
        (chip) => {
          const top = chip.offsetTop - baseTop;
          const bottom = top + chip.offsetHeight;
          const row = rows.find((r) => Math.abs(r.top - top) <= 2);
          if (row === undefined) {
            rows.push({ top, bottom });
          } else {
            if (top < row.top) row.top = top;
            if (bottom > row.bottom) row.bottom = bottom;
          }
        },
      );
      rows.sort((a, b) => a.top - b.top);
      const fullH = el.scrollHeight;
      const bottomOf = (count: number) =>
        rows.length <= count ? fullH : rows[count - 1].bottom;
      const collapsedH = bottomOf(COLLAPSED_ROWS);
      const expandedH = bottomOf(EXPANDED_ROWS);
      const nextClipped = new Set<number>();
      el.querySelectorAll<HTMLElement>('[data-kind="item"]').forEach(
        (chip) => {
          const id = Number(chip.dataset.id);
          if (
            !Number.isNaN(id) &&
            chip.offsetTop - baseTop >= collapsedH - 1
          ) {
            nextClipped.add(id);
          }
        },
      );
      setCollapsedHeight((prev) => (prev === collapsedH ? prev : collapsedH));
      setExpandedHeight((prev) => (prev === expandedH ? prev : expandedH));
      setFullHeight((prev) =>
        Math.abs(prev - fullH) < 1 ? prev : fullH,
      );
      setCollapsible(rows.length > COLLAPSED_ROWS);
      setClippedIds((prev) => {
        if (
          prev.size === nextClipped.size &&
          [...prev].every((id) => nextClipped.has(id))
        ) {
          return prev;
        }
        return nextClipped;
      });
    };
    measure();
    let observer: ResizeObserver | undefined;
    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(measure);
      observer.observe(el);
    }
    window.addEventListener("resize", measure);
    document.fonts?.ready.then(measure).catch(() => undefined);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [items, activeId, shownExpanded, clippedIds]);

  useEffect(() => () => window.clearTimeout(syncTimer.current), []);

  const activeItem =
    activeId === null
      ? null
      : (items.find((item) => item.id === activeId) ?? null);
  // Thu lại vẫn ghim chip đang chọn để user thấy filter nào đang áp dụng.
  // Dùng shownExpanded (đi sau animation) để chip ghim không nhảy lúc đang mượt.
  const pinnedItem =
    !shownExpanded && activeItem !== null && clippedIds.has(activeItem.id)
      ? activeItem
      : null;
  // Quá 3 hàng mới cần hộp cuộn; lúc đó giữ gutter cả 2 trạng thái để
  // width dòng chip không đổi → không rewrap nhảy hàng khi toggle.
  const capped =
    collapsible && fullHeight > expandedHeight + 1 && expandedHeight > 0;
  // Animate đúng chiều cao thật (min(full, cap)) thay vì animate cái cap:
  // max-height animate cái cap thì phần nhìn thấy xong sớm (xổ) hoặc
  // đứng im rồi rụp cuối (thu) — chính là cảm giác giật.
  const expandedTarget =
    fullHeight > 0 ? Math.min(fullHeight, expandedHeight) : expandedHeight;

  const renderChip = (
    item: { id: number; name: string },
    state?: {
      tabIndex?: number;
      hidden?: boolean;
      kind?: "item" | "pinned";
    },
  ) => {
    const active = activeId === item.id;
    const kind = state?.kind ?? "item";
    return (
      <button
        aria-hidden={state?.hidden || undefined}
        aria-pressed={active}
        className={`${styles.chip} ${active ? styles.chipActive : ""}`}
        data-chip
        data-id={item.id}
        data-kind={kind}
        key={kind === "pinned" ? `pinned-${item.id}` : item.id}
        onClick={() => onSelect(active ? null : item.id)}
        tabIndex={state?.tabIndex}
        type="button"
      >
        {active && <CheckIcon aria-hidden focusable={false} />}
        {item.name}
      </button>
    );
  };

  const handleToggle = () => {
    const next = !expanded;
    setExpanded(next);
    // Thu lại từ hộp đang cuộn thì đưa về đầu để không kẹp giữa chừng.
    if (expanded) listRef.current?.scrollTo({ top: 0 });
    // Chiều cao animate ngay, DOM swap sau khi hết animation để không giật.
    // Transition chỉ bật trong nhịp toggle; các lần đo do resize/font set
    // số im lặng nên kéo tab không còn trạng thái nửa vời.
    window.clearTimeout(syncTimer.current);
    const reduceMotion =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setAnimate(!reduceMotion);
    syncTimer.current = window.setTimeout(
      () => {
        setShownExpanded(next);
        setAnimate(false);
      },
      reduceMotion ? 0 : EXPAND_ANIMATION_MS,
    );
  };

  return (
    <div className={styles.bottomRow}>
      <span className={styles.categoryLabel}>{label}</span>
      <button
        aria-expanded={collapsible && expanded}
        aria-label={t(expanded ? "collapseGroup" : "expandGroup", {
          name: label,
        })}
        className={styles.expandToggle}
        disabled={!collapsible}
        onClick={handleToggle}
        type="button"
      >
        {expanded ? (
          <RemoveMinusIcon aria-hidden focusable={false} />
        ) : (
          <AddPlusIcon aria-hidden focusable={false} />
        )}
      </button>
      <div
        ref={listRef}
        aria-label={label}
        role="group"
        className={`${styles.chipsFlow} ${shownExpanded && collapsible ? styles.chipsFlowExpanded : ""} ${capped ? styles.chipsFlowGutter : ""}`}
        style={
          collapsible
            ? {
                maxHeight: expanded ? expandedTarget : collapsedHeight,
                transition: animate ? "max-height .500s ease" : "none",
              }
            : undefined
        }
      >
        <button
          aria-pressed={activeId === null}
          className={`${styles.chip} ${activeId === null ? styles.chipActive : ""}`}
          data-chip
          data-kind="all"
          onClick={() => onSelect(null)}
          type="button"
        >
          {activeId === null && (
            <CheckIcon aria-hidden focusable={false} />
          )}
          {allLabel}
        </button>
        {pinnedItem !== null &&
          renderChip(pinnedItem, { kind: "pinned" })}
        {items.map((item) => {
          const clipped = !shownExpanded && clippedIds.has(item.id);
          return renderChip(item, {
            hidden: clipped,
            tabIndex: clipped ? -1 : undefined,
          });
        })}
      </div>
    </div>
  );
};

export const CourseFilterBar: FC<CourseFilterBarProps> = ({
  keyword,
  draftKeyword,
  onDraftKeywordChange,
  onSearch,
  onClearKeyword,
  courseTypes,
  activeCourseTypeId,
  onSelectCourseType,
  tags,
  activeTagId,
  onSelectTag,
  subjectCategories,
  activeSubjectCategoryId,
  onSelectSubjectCategory,
  pricePreset,
  onSelectPricePreset,
  sort,
  onSortChange,
  hasActiveFilters,
  onReset,
  filtersLoading,
}) => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.courses,
  });

  const pricePresetLabels: Record<CoursePricePreset, string> = {
    all: t("allPrices"),
    lt500: t("priceLt500"),
    from500To1m: t("price500To1m"),
    from1mTo2m: t("price1mTo2m"),
    from2mTo3m: t("price2mTo3m"),
    gt3m: t("priceGt3m"),
  };
  const sortLabels: Record<CourseSortKey, string> = {
    newest: t("sortNewest"),
    oldest: t("sortOldest"),
    priceAsc: t("sortPriceAsc"),
    priceDesc: t("sortPriceDesc"),
  };
  const findName = (items: { id: number; name: string }[], id: number) =>
    items.find((item) => item.id === id)?.name ?? null;
  const selectedCourseTypeName =
    activeCourseTypeId === null
      ? null
      : findName(courseTypes, activeCourseTypeId);
  const selectedTagName =
    activeTagId === null ? null : findName(tags, activeTagId);
  const selectedSubjectName =
    activeSubjectCategoryId === null
      ? null
      : findName(subjectCategories, activeSubjectCategoryId);
  const activeChips: { key: string; label: string; onRemove: () => void }[] = [];
  if (keyword.trim().length > 0)
    activeChips.push({
      key: "keyword",
      label: `“${keyword.trim()}”`,
      onRemove: onClearKeyword,
    });
  if (selectedCourseTypeName)
    activeChips.push({
      key: "courseType",
      label: selectedCourseTypeName,
      onRemove: () => onSelectCourseType(null),
    });
  if (selectedTagName)
    activeChips.push({
      key: "tag",
      label: selectedTagName,
      onRemove: () => onSelectTag(null),
    });
  if (selectedSubjectName)
    activeChips.push({
      key: "subject",
      label: selectedSubjectName,
      onRemove: () => onSelectSubjectCategory(null),
    });
  if (pricePreset !== "all")
    activeChips.push({
      key: "price",
      label: pricePresetLabels[pricePreset],
      onRemove: () => onSelectPricePreset("all"),
    });
  if (sort !== "newest")
    activeChips.push({
      key: "sort",
      label: sortLabels[sort],
      onRemove: () => onSortChange("newest"),
    });

  return (
    <div className={styles.filterBar}>
      <div className={styles.topRow}>
        <AppInput
          allowClear
          aria-label={t("search")}
          className={styles.search}
          onChange={(event) => {
            const next = event.target.value;
            onDraftKeywordChange(next);
            if (next === "") onSearch("");
          }}
          onPressEnter={() => onSearch()}
          placeholder={t("search")}
          prefix={<SearchMagnifyingGlassIcon aria-hidden focusable={false} />}
          type="search"
          value={draftKeyword}
        />
        <label className={styles.sortLabel}>
          <span id="course-price-label">{t("priceLevel")}</span>
          <AppSelect
            aria-labelledby="course-price-label"
            className={styles.sort}
            onChange={(value: CoursePricePreset) => onSelectPricePreset(value)}
            popupClassName={styles.sortPopup}
            placeholder={t("pricePlaceholder")}
            options={[
              { value: "all", label: t("allPrices") },
              { value: "lt500", label: t("priceLt500") },
              { value: "from500To1m", label: t("price500To1m") },
              { value: "from1mTo2m", label: t("price1mTo2m") },
              { value: "from2mTo3m", label: t("price2mTo3m") },
              { value: "gt3m", label: t("priceGt3m") },
            ]}
            value={pricePreset}
          />
        </label>
        <label className={styles.sortLabel}>
          <span id="course-sort-label">{t("sort")}</span>
          <AppSelect
            aria-labelledby="course-sort-label"
            className={styles.sort}
            onChange={(value: CourseSortKey) => onSortChange(value)}
            popupClassName={styles.sortPopup}
            placeholder={t("sortPlaceholder")}
            options={[
              { value: "newest", label: t("sortNewest") },
              { value: "oldest", label: t("sortOldest") },
              { value: "priceAsc", label: t("sortPriceAsc") },
              { value: "priceDesc", label: t("sortPriceDesc") },
            ]}
            value={sort}
          />
        </label>
      </div>

      <div aria-hidden="true" className={styles.contentDivider} />

      {filtersLoading ? (
        <div className={styles.bottomRow}>
          <span className={styles.categoryLabel}>{t("categoriesLoading")}</span>
        </div>
      ) : (
        <>
          <ChipGroup
            activeId={activeCourseTypeId}
            allLabel={t("allCategories")}
            items={courseTypes}
            label={t("categories")}
            onSelect={onSelectCourseType}
          />
          <ChipGroup
            activeId={activeTagId}
            allLabel={t("allTags")}
            items={tags}
            label={t("tags")}
            onSelect={onSelectTag}
          />
          <ChipGroup
            activeId={activeSubjectCategoryId}
            allLabel={t("allSubjects")}
            items={subjectCategories}
            label={t("subjects")}
            onSelect={onSelectSubjectCategory}
          />
        </>
      )}
      {hasActiveFilters && (
        <>
          <div aria-hidden="true" className={styles.contentDivider} />
          <div
            aria-label={t("activeFilters")}
            className={styles.activeFilters}
            role="group"
          >
          <span className={styles.activeLabel}>
            <FilterIcon aria-hidden focusable={false} />
            {t("activeFilters")}:
          </span>
          <span aria-hidden="true" className={styles.activeCount}>
            {activeChips.length}
          </span>
          {activeChips.map((chip) => (
            <span className={styles.activeChip} key={chip.key}>
              {chip.label}
              <button
                aria-label={t("removeFilter", { name: chip.label })}
                onClick={chip.onRemove}
                type="button"
              >
                <CloseSMIcon aria-hidden focusable={false} />
              </button>
            </span>
          ))}
          <button className={styles.reset} onClick={onReset} type="button">
            <ArrowReload02Icon aria-hidden focusable={false} />
            {t("resetFilters")}
          </button>
          </div>
        </>
      )}
    </div>
  );
};
