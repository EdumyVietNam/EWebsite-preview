import { useState, type FC } from "react";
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

const VISIBLE_CHIP_COUNT = 10;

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
  const collapsible = items.length > VISIBLE_CHIP_COUNT;
  const visibleItems =
    !collapsible || expanded ? items : items.slice(0, VISIBLE_CHIP_COUNT);
  const activeItem =
    activeId === null
      ? null
      : (items.find((item) => item.id === activeId) ?? null);
  // Thu lại vẫn ghim chip đang chọn để user thấy filter nào đang áp dụng.
  const pinnedItem =
    !expanded &&
    collapsible &&
    activeItem !== null &&
    !visibleItems.some((item) => item.id === activeItem.id)
      ? activeItem
      : null;

  const renderChip = (item: { id: number; name: string }) => {
    const active = activeId === item.id;
    return (
      <button
        aria-pressed={active}
        className={`${styles.chip} ${active ? styles.chipActive : ""}`}
        key={item.id}
        onClick={() => onSelect(active ? null : item.id)}
        type="button"
      >
        {active && <CheckIcon aria-hidden focusable={false} />}
        {item.name}
      </button>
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
        onClick={() => setExpanded((current) => !current)}
        type="button"
      >
        {expanded ? (
          <RemoveMinusIcon aria-hidden focusable={false} />
        ) : (
          <AddPlusIcon aria-hidden focusable={false} />
        )}
      </button>
      <div aria-label={label} className={styles.chips} role="group">
        <button
          aria-pressed={activeId === null}
          className={`${styles.chip} ${activeId === null ? styles.chipActive : ""}`}
          onClick={() => onSelect(null)}
          type="button"
        >
          {activeId === null && (
            <CheckIcon aria-hidden focusable={false} />
          )}
          {allLabel}
        </button>
        {pinnedItem !== null && renderChip(pinnedItem)}
        {visibleItems.map((item) => renderChip(item))}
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
