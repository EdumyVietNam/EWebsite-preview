import { useEffect, useMemo, type ReactNode } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Alert } from "antd";
import { useQuery } from "@tanstack/react-query";
import { Controller, useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { catProvinceQueryOptions } from "@/entities/queries/system-module/cat-province.query";
import type { RegisterRequest } from "@/entities/dtos/register-request";
import type { UpdateUserRequest } from "@/entities/dtos/update-user-request";
import type { UserResponse } from "@/entities/viewmodels/user-response";
import { Button } from "@/shared/components/button/button";
import { Dialog, DialogActions } from "@/shared/components/dialog/dialog";
import { AppSelect } from "@/shared/components/select/app-select";
import { ToggleSwitch } from "@/shared/components/toggle-switch/toggle-switch";
import { Gender, GeneralStatus } from "@/shared/constants";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import styles from "./users.module.scss";

export type UserEditorState =
  | { mode: "create" }
  | { mode: "edit"; record: UserResponse };

interface UserEditorDialogProps {
  editor: UserEditorState;
  busy: boolean;
  onClose: () => void;
  onCreate: (payload: RegisterRequest) => Promise<boolean>;
  onUpdate: (userId: string, payload: UpdateUserRequest) => Promise<boolean>;
}

interface FormValues {
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  dateOfBirth: string;
  gender: string;
  provinceId: string;
  wardId: string;
  address: string;
  status: typeof GeneralStatus.Active | typeof GeneralStatus.InActive;
}

export const UserEditorDialog = ({
  editor,
  busy,
  onClose,
  onCreate,
  onUpdate,
}: UserEditorDialogProps) => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.adminUsers,
  });
  const record = editor.mode === "edit" ? editor.record : null;
  const provinceQuery = useQuery({
    ...catProvinceQueryOptions.getActive(),
    enabled: editor.mode === "create",
  });
  const provinceOptions = useMemo(
    () => (provinceQuery.data ?? []).filter((item) => item.parentId === null),
    [provinceQuery.data],
  );

  const schema = z
    .object({
      firstName: z.string(),
      lastName: z.string(),
      fullName: z.string(),
      email: z.string(),
      password: z.string(),
      confirmPassword: z.string(),
      dateOfBirth: z.string(),
      gender: z.string(),
      provinceId: z.string(),
      wardId: z.string(),
      address: z.string(),
      status: z.union([
        z.literal(GeneralStatus.Active),
        z.literal(GeneralStatus.InActive),
      ]),
    })
    .superRefine((values, context) => {
      const addError = (path: keyof FormValues, message: string) =>
        context.addIssue({ code: "custom", path: [path], message });
      if (record) {
        if (!values.fullName.trim())
          addError("fullName", t("validation.fullNameRequired"));
      } else {
        if (!values.firstName.trim())
          addError("firstName", t("validation.firstNameRequired"));
        if (!values.lastName.trim())
          addError("lastName", t("validation.lastNameRequired"));
        if (!z.email().safeParse(values.email.trim()).success)
          addError("email", t("validation.emailInvalid"));
        if (values.provinceId && !values.wardId)
          addError("wardId", t("validation.wardRequired"));
      }
      if ((!record || values.password) && values.password.length < 8) {
        addError("password", t("validation.passwordShort"));
      }
      if (values.password && values.password !== values.confirmPassword) {
        addError("confirmPassword", t("validation.passwordMismatch"));
      }
      if (
        values.dateOfBirth &&
        values.dateOfBirth > new Date().toISOString().slice(0, 10)
      ) {
        addError("dateOfBirth", t("validation.futureDate"));
      }
    });

  const {
    register,
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      firstName: "",
      lastName: "",
      fullName: record?.fullName ?? "",
      email: record?.email ?? "",
      password: "",
      confirmPassword: "",
      dateOfBirth: record?.dateOfBirth?.slice(0, 10) ?? "",
      gender: record?.gender == null ? "" : String(record.gender),
      provinceId: "",
      wardId: "",
      address: "",
      status:
        record?.status === GeneralStatus.InActive
          ? GeneralStatus.InActive
          : GeneralStatus.Active,
    },
  });
  const provinceId = useWatch({ control, name: "provinceId" });
  const status = useWatch({ control, name: "status" });
  const wardOptions =
    provinceOptions.find((item) => String(item.id) === provinceId)?.children ??
    [];

  useEffect(() => {
    setValue("wardId", "");
  }, [provinceId, setValue]);

  const save = handleSubmit(async (values) => {
    const dateOfBirth = values.dateOfBirth
      ? `${values.dateOfBirth}T00:00:00.000Z`
      : null;
    const gender = values.gender
      ? (Number(values.gender) as (typeof Gender)[keyof typeof Gender])
      : null;
    const success = record
      ? await onUpdate(record.id, {
          fullName: values.fullName.trim(),
          dateOfBirth,
          gender,
          status: values.status,
          ...(values.password ? { password: values.password } : {}),
        })
      : await onCreate({
          firstName: values.firstName.trim(),
          lastName: values.lastName.trim(),
          email: values.email.trim(),
          password: values.password,
          dateOfBirth,
          gender,
          wardId: values.wardId ? Number(values.wardId) : null,
          address: values.address.trim() || null,
        });
    if (success) onClose();
  });

  const field = (name: keyof FormValues, label: string, input: ReactNode) => (
    <div className={styles.field}>
      <label htmlFor={`admin-user-${name}`}>{label}</label>
      {input}
      {errors[name] && <small role="alert">{errors[name]?.message}</small>}
    </div>
  );

  return (
    <Dialog
      footer={null}
      onCancel={busy ? undefined : onClose}
      open
      title={t(record ? "editTitle" : "createTitle")}
      width={600}
    >
      <p className={styles.dialogIntro}>
        {t(record ? "editIntro" : "createIntro")}
      </p>
      <form
        className={styles.form}
        noValidate
        onSubmit={(event) => void save(event)}
      >
        {record ? (
          field(
            "fullName",
            t("fields.fullName"),
            <input
              id="admin-user-fullName"
              autoComplete="name"
              placeholder={t("placeholders.fullName")}
              aria-invalid={Boolean(errors.fullName)}
              {...register("fullName")}
            />,
          )
        ) : (
          <div className={styles.twoColumns}>
            {field(
              "lastName",
              t("fields.lastName"),
              <input
                id="admin-user-lastName"
                autoComplete="family-name"
                placeholder={t("placeholders.lastName")}
                aria-invalid={Boolean(errors.lastName)}
                {...register("lastName")}
              />,
            )}
            {field(
              "firstName",
              t("fields.firstName"),
              <input
                id="admin-user-firstName"
                autoComplete="given-name"
                placeholder={t("placeholders.firstName")}
                aria-invalid={Boolean(errors.firstName)}
                {...register("firstName")}
              />,
            )}
          </div>
        )}
        {!record &&
          field(
            "email",
            t("fields.email"),
            <input
              id="admin-user-email"
              autoComplete="email"
              type="email"
              placeholder={t("placeholders.email")}
              aria-invalid={Boolean(errors.email)}
              {...register("email")}
            />,
          )}
        <div className={styles.twoColumns}>
          {field(
            "dateOfBirth",
            t("fields.dateOfBirth"),
            <input
              id="admin-user-dateOfBirth"
              type="date"
              max={new Date().toISOString().slice(0, 10)}
              placeholder={t("placeholders.dateOfBirth")}
              aria-invalid={Boolean(errors.dateOfBirth)}
              {...register("dateOfBirth")}
            />,
          )}
          {field(
            "gender",
            t("fields.gender"),
            <Controller
              control={control}
              name="gender"
              render={({ field: controllerField }) => (
                <AppSelect<string>
                  {...controllerField}
                  allowClear
                  aria-label={t("fields.gender")}
                  className={styles.combobox}
                  id="admin-user-gender"
                  onChange={(value) => controllerField.onChange(value ?? "")}
                  options={[
                    {
                      label: t("gender.other"),
                      value: String(Gender.Other),
                    },
                    {
                      label: t("gender.male"),
                      value: String(Gender.Male),
                    },
                    {
                      label: t("gender.female"),
                      value: String(Gender.Female),
                    },
                  ]}
                  placeholder={t("gender.none")}
                  value={controllerField.value || undefined}
                />
              )}
            />,
          )}
        </div>
        {!record && (
          <>
            <div className={styles.twoColumns}>
              {field(
                "provinceId",
                t("fields.province"),
                <Controller
                  control={control}
                  name="provinceId"
                  render={({ field: controllerField }) => (
                    <AppSelect<string>
                      {...controllerField}
                      allowClear
                      aria-label={t("fields.province")}
                      className={styles.combobox}
                      disabled={
                        provinceQuery.isPending || provinceQuery.isError
                      }
                      id="admin-user-provinceId"
                      loading={provinceQuery.isPending}
                      onChange={(value) =>
                        controllerField.onChange(value ?? "")
                      }
                      options={provinceOptions.map((item) => ({
                        label: item.name,
                        value: String(item.id),
                      }))}
                      placeholder={t("provincePlaceholder")}
                      value={controllerField.value || undefined}
                    />
                  )}
                />,
              )}
              {field(
                "wardId",
                t("fields.ward"),
                <Controller
                  control={control}
                  name="wardId"
                  render={({ field: controllerField }) => (
                    <AppSelect<string>
                      {...controllerField}
                      allowClear
                      aria-invalid={Boolean(errors.wardId)}
                      aria-label={t("fields.ward")}
                      className={styles.combobox}
                      disabled={
                        !provinceId ||
                        provinceQuery.isPending ||
                        provinceQuery.isError
                      }
                      id="admin-user-wardId"
                      onChange={(value) =>
                        controllerField.onChange(value ?? "")
                      }
                      options={wardOptions.map((item) => ({
                        label: item.name,
                        value: String(item.id),
                      }))}
                      placeholder={t("wardPlaceholder")}
                      status={errors.wardId ? "error" : undefined}
                      value={controllerField.value || undefined}
                    />
                  )}
                />,
              )}
            </div>
            {provinceQuery.isError && (
              <Alert
                message={t("provinceError")}
                showIcon
                type="warning"
                action={
                  <Button onClick={() => void provinceQuery.refetch()}>
                    {t("retry")}
                  </Button>
                }
              />
            )}
            {field(
              "address",
              t("fields.address"),
              <input
                id="admin-user-address"
                autoComplete="street-address"
                placeholder={t("placeholders.address")}
                {...register("address")}
              />,
            )}
          </>
        )}
        <div className={styles.twoColumns}>
          {field(
            "password",
            t(record ? "fields.newPassword" : "fields.password"),
            <input
              id="admin-user-password"
              autoComplete="new-password"
              type="password"
              placeholder={t(
                record ? "placeholders.newPassword" : "placeholders.password",
              )}
              aria-invalid={Boolean(errors.password)}
              {...register("password")}
            />,
          )}
          {field(
            "confirmPassword",
            t("fields.confirmPassword"),
            <input
              id="admin-user-confirmPassword"
              autoComplete="new-password"
              type="password"
              placeholder={t("placeholders.confirmPassword")}
              aria-invalid={Boolean(errors.confirmPassword)}
              {...register("confirmPassword")}
            />,
          )}
        </div>
        {record && (
          <>
            <p className={styles.formHint}>{t("passwordHint")}</p>
            <div className={styles.statusRow}>
              <ToggleSwitch
                aria-label={t("fields.status")}
                checked={status === GeneralStatus.Active}
                disabled={busy}
                onCheckedChange={(checked) =>
                  setValue(
                    "status",
                    checked ? GeneralStatus.Active : GeneralStatus.InActive,
                    { shouldDirty: true },
                  )
                }
              />
              <span>
                {t(
                  status === GeneralStatus.Active
                    ? "status.active"
                    : "status.inactive",
                )}
              </span>
            </div>
          </>
        )}
        <DialogActions>
          <Button disabled={busy} onClick={onClose}>
            {t("cancel")}
          </Button>
          <Button appearance="primary" htmlType="submit" loading={busy}>
            {t(record ? "save" : "create")}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};
