import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/shared/components/button/button";
import { Dialog, DialogActions } from "@/shared/components/dialog/dialog";
import { AppSelect } from "@/shared/components/select/app-select";
import { ToggleSwitch } from "@/shared/components/toggle-switch/toggle-switch";
import { GeneralStatus } from "@/shared/constants";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import type { CatalogEntry, CatalogExtraField, CatalogPayload } from "./types";
import styles from "./catalog-management.module.scss";

interface CatalogEditorDialogProps<T extends CatalogEntry> {
  title: string;
  record: T | null;
  fields: readonly CatalogExtraField[];
  parentOptions: T[];
  parentCreateOnly?: boolean;
  blankDescription?: boolean;
  busy: boolean;
  onClose: () => void;
  onSave: (payload: CatalogPayload) => Promise<boolean>;
}

const schema = z.object({
  code: z.string().trim().min(1).max(50),
  name: z.string().trim().min(1).max(255),
  description: z.string(),
  status: z.union([z.literal(GeneralStatus.Active), z.literal(GeneralStatus.InActive)]),
  sortOrder: z.number().int().min(0),
  isDefault: z.boolean(),
  parentId: z.number().int().positive().nullable(),
  icon: z.string(),
  color: z.string(),
});

type FormValues = z.infer<typeof schema>;

const flattenParents = <T extends CatalogEntry>(items: T[]): CatalogEntry[] => {
  const result: CatalogEntry[] = [];
  const visited = new Set<number>();
  const visit = (item: CatalogEntry) => {
    if (visited.has(item.id)) return;
    visited.add(item.id);
    result.push(item);
    item.children?.forEach(visit);
  };
  items.forEach(visit);
  return result;
};

export const CatalogEditorDialog = <T extends CatalogEntry>({
  title, record, fields, parentOptions, parentCreateOnly, blankDescription, busy, onClose, onSave,
}: CatalogEditorDialogProps<T>) => {
  const { t } = useTranslationCustom({ keyPrefix: "pages.adminCatalog" });
  const { register, control, handleSubmit, setValue, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      code: record?.code ?? "",
      name: record?.name ?? "",
      description: record?.description ?? "",
      status: record?.status === GeneralStatus.InActive ? GeneralStatus.InActive : GeneralStatus.Active,
      sortOrder: record?.sortOrder ?? 0,
      isDefault: record?.isDefault ?? false,
      parentId: record?.parentId ?? null,
      icon: record?.icon ?? "",
      color: record?.color ?? "",
    },
  });
  const status = useWatch({ control, name: "status" });
  const isDefault = useWatch({ control, name: "isDefault" });
  const parentId = useWatch({ control, name: "parentId" });
  const allParents = flattenParents(parentOptions);
  const blockedIds = new Set<number>();
  const blockDescendants = (item: CatalogEntry) => {
    if (blockedIds.has(item.id)) return;
    blockedIds.add(item.id);
    allParents.filter((candidate) => candidate.parentId === item.id).forEach(blockDescendants);
  };
  if (record) blockDescendants(record);
  const availableParents = allParents.filter((item) => !blockedIds.has(item.id));
  const save = handleSubmit(async (values) => {
    const payload: CatalogPayload = {
      id: record?.id,
      code: values.code.trim(),
      name: values.name.trim(),
      description: values.description.trim() || (blankDescription ? "" : null),
      status: values.status,
      createdAt: record?.createdAt ?? new Date().toISOString(),
    };
    if (fields.includes("sortOrder")) payload.sortOrder = values.sortOrder;
    if (fields.includes("isDefault")) payload.isDefault = values.isDefault;
    if (fields.includes("parentId") && !(record && parentCreateOnly)) payload.parentId = values.parentId;
    if (fields.includes("icon")) payload.icon = values.icon.trim() || null;
    if (fields.includes("color")) payload.color = values.color.trim() || null;
    if (await onSave(payload)) onClose();
  });

  return (
    <Dialog footer={null} onCancel={busy ? undefined : onClose} open title={record ? t("editTitle", { name: title }) : t("createTitle", { name: title })} width={520}>
      <p className={styles.dialogIntro}>{t("formDescription")}</p>
      <form className={styles.form} noValidate onSubmit={(event) => void save(event)}>
        <div className={styles.field}>
          <label htmlFor="catalog-code">{t("columns.code")} <span aria-hidden="true">*</span></label>
          <input aria-invalid={Boolean(errors.code)} autoComplete="off" id="catalog-code" maxLength={50} placeholder={t("placeholders.code")} {...register("code")} />
          {errors.code && <small>{errors.code.type === "too_big" ? t("validation.codeTooLong") : t("validation.codeRequired")}</small>}
        </div>
        <div className={styles.field}>
          <label htmlFor="catalog-name">{t("columns.name")} <span aria-hidden="true">*</span></label>
          <input aria-invalid={Boolean(errors.name)} id="catalog-name" maxLength={255} placeholder={t("placeholders.name")} {...register("name")} />
          {errors.name && <small>{errors.name.type === "too_big" ? t("validation.nameTooLong") : t("validation.nameRequired")}</small>}
        </div>
        <div className={styles.field}>
          <label htmlFor="catalog-description">{t("columns.description")}</label>
          <textarea id="catalog-description" placeholder={t("placeholders.description")} rows={3} {...register("description")} />
        </div>
        {fields.includes("sortOrder") && <div className={styles.field}>
          <label htmlFor="catalog-sort-order">{t("columns.sortOrder")}</label>
          <input aria-invalid={Boolean(errors.sortOrder)} id="catalog-sort-order" min={0} placeholder={t("placeholders.sortOrder")} type="number" {...register("sortOrder", { valueAsNumber: true })} />
          {errors.sortOrder && <small>{t("validation.sortOrder")}</small>}
        </div>}
        {fields.includes("parentId") && !(record && parentCreateOnly) && <div className={styles.field}>
          <label htmlFor="catalog-parent">{t("columns.parentId")}</label>
          <Controller
            control={control}
            name="parentId"
            render={({ field }) => (
              <AppSelect<number>
                {...field}
                allowClear
                aria-label={t("columns.parentId")}
                className={styles.combobox}
                id="catalog-parent"
                onChange={(value) => field.onChange(value ?? null)}
                options={[
                  ...(parentId &&
                  !availableParents.some((item) => item.id === parentId)
                    ? [
                        {
                          label: record?.parent?.name ?? String(parentId),
                          value: parentId,
                        },
                      ]
                    : []),
                  ...availableParents.map((item) => ({
                    label: item.name,
                    value: item.id,
                  })),
                ]}
                placeholder={t("noParent")}
                value={field.value ?? undefined}
              />
            )}
          />
        </div>}
        {fields.includes("icon") && <div className={styles.field}><label htmlFor="catalog-icon">{t("columns.icon")}</label><input id="catalog-icon" placeholder={t("placeholders.icon")} {...register("icon")} /></div>}
        {fields.includes("color") && <div className={styles.field}><label htmlFor="catalog-color">{t("columns.color")}</label><input id="catalog-color" placeholder={t("placeholders.color")} {...register("color")} /></div>}
        {fields.includes("isDefault") && <label className={styles.switchRow}>
          <ToggleSwitch aria-label={t("columns.isDefault")} checked={isDefault} disabled={busy} onCheckedChange={(checked) => setValue("isDefault", checked, { shouldDirty: true })} />
          {t("columns.isDefault")}
        </label>}
        {record && <div className={styles.statusControl}><ToggleSwitch aria-label={t("columns.status")} checked={status === GeneralStatus.Active} disabled={busy} onCheckedChange={(checked) => setValue("status", checked ? GeneralStatus.Active : GeneralStatus.InActive, { shouldDirty: true })} /></div>}
        <DialogActions><Button disabled={busy} onClick={onClose}>{t("cancel")}</Button><Button appearance="primary" htmlType="submit" loading={busy}>{t("save")}</Button></DialogActions>
      </form>
    </Dialog>
  );
};
