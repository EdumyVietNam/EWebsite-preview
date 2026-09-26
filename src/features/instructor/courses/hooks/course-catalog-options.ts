import type { SubjectCategoryResponse } from "@/entities/viewmodels/subject-category-response";

export interface CourseCatalogOption {
  label: string;
  value: number;
}

export const buildSubjectCategoryOptions = (
  categories: SubjectCategoryResponse[],
): CourseCatalogOption[] => {
  const categoriesById = new Map<number, SubjectCategoryResponse>();

  const collect = (items: SubjectCategoryResponse[]) => {
    items.forEach((item) => {
      if (categoriesById.has(item.id)) return;

      categoriesById.set(item.id, item);
      if (item.parent) collect([item.parent]);
      if (item.children?.length) collect(item.children);
    });
  };

  collect(categories);

  const getLabel = (category: SubjectCategoryResponse) => {
    const names: string[] = [];
    const visited = new Set<number>();
    let current: SubjectCategoryResponse | undefined = category;

    while (current && !visited.has(current.id)) {
      visited.add(current.id);
      names.unshift(current.name);
      current = current.parentId
        ? categoriesById.get(current.parentId) ?? current.parent ?? undefined
        : undefined;
    }

    return names.join(" / ");
  };

  return Array.from(categoriesById.values())
    .map((category) => ({ label: getLabel(category), value: category.id }))
    .sort((left, right) => left.label.localeCompare(right.label, "vi"));
};
