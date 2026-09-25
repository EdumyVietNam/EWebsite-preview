import { useRef } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { Avatar } from "antd";
import { Controller, useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { catOccupationQueryOptions } from "@/entities/queries/system-module/cat-occupation.query";
import { catLevelQueryOptions } from "@/entities/queries/system-module/cat-level.query";
import { catProvinceQueryOptions } from "@/entities/queries/system-module/cat-province.query";
import { profileApi } from "@/entities/apis/system-module/profile.api";
import { profileMutationOptions } from "@/entities/queries/system-module/profile.query";
import { ProfileSidebar } from "@/features/user/_components/navigation/profile-sidebar";
import { Button } from "@/shared/components/button/button";
import { AppSelect } from "@/shared/components/select/app-select";
import { getApiError } from "@/shared/api/api-error";
import { authQueryKeys } from "@/shared/api/query-keys/auth-query-keys";
import { Gender, type Gender as GenderValue } from "@/shared/constants";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import { CameraIcon } from "@/shared/icons";
import type { CurrentUser } from "@/shared/auth/types";
import { useAuthStore } from "@/shared/stores/auth";
import { toast } from "@/shared/ui/toast/toast-store";
import styles from "./information.module.scss";

const allowedImageTypes = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/bmp",
]);
const AVATAR_PROFILE_REFRESH_DELAY_MS = 2_000;
const AVATAR_UPLOAD_TIMEOUT_MS = 120_000;

const initials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => Array.from(part)[0])
    .join("")
    .toLocaleUpperCase();

interface ProfileFormValues {
  fullName: string;
  dateOfBirth: string;
  gender: string;
  address: string;
  provinceId: string;
  wardId: string;
  occupationId: string;
  levelId: string;
}

const getFormValues = (user: CurrentUser | null): ProfileFormValues => ({
  fullName: user?.fullName ?? "",
  dateOfBirth: user?.dateOfBirth?.slice(0, 10) ?? "",
  gender: user?.gender == null ? "" : String(user.gender),
  address: user?.address ?? "",
  provinceId:
    user?.provinceId == null
      ? ""
      : String(user.province?.parentId ?? user.provinceId),
  wardId: user?.province?.parentId == null ? "" : String(user.provinceId),
  occupationId: user?.occupationId == null ? "" : String(user.occupationId),
  levelId: user?.levelId == null ? "" : String(user.levelId),
});

const isValidDate = (value: string) => {
  if (!value) return true;
  const date = new Date(`${value}T00:00:00.000Z`);
  return (
    !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
  );
};

const ProfileInformationPage = () => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.profileInformation,
  });
  const currentUser = useAuthStore((state) => state.currentUser);
  const queryClient = useQueryClient();
  const inputRef = useRef<HTMLInputElement>(null);
  const avatarMutation = useMutation(profileMutationOptions.uploadAvatar());
  const updateMutation = useMutation(
    profileMutationOptions.update(queryClient),
  );
  const provinceQuery = useQuery(catProvinceQueryOptions.getActive());
  const occupationQuery = useQuery(catOccupationQueryOptions.getActive());
  const levelQuery = useQuery(catLevelQueryOptions.getActive());
  const displayName =
    currentUser?.fullName.trim() ||
    currentUser?.userName ||
    currentUser?.email ||
    "";
  const schema = z.object({
    fullName: z
      .string()
      .trim()
      .min(1, t("validation.fullNameRequired"))
      .max(150, t("validation.fullNameTooLong")),
    dateOfBirth: z.string().refine(isValidDate, t("validation.invalidDate")),
    gender: z
      .string()
      .refine((value) => value === "" || ["0", "1", "2"].includes(value)),
    address: z.string(),
    provinceId: z.string(),
    wardId: z.string(),
    occupationId: z.string(),
    levelId: z.string(),
  });
  const {
    register,
    control,
    handleSubmit,
    setValue,
    formState: { errors, isDirty },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(schema),
    values: getFormValues(currentUser),
  });
  const selectedProvinceId = useWatch({ control, name: "provinceId" });
  const provinceOptions =
    provinceQuery.data?.filter((province) => province.parentId === null) ?? [];
  const wardOptions =
    provinceOptions.find(
      (province) => province.id === Number(selectedProvinceId),
    )?.children ?? [];
  const occupationOptions =
    occupationQuery.data
      ?.filter((occupation) => occupation.parentId === null)
      .flatMap((occupation) => [occupation, ...(occupation.children ?? [])]) ??
    [];
  const levelOptions = levelQuery.data ?? [];

  const save = handleSubmit(async (values) => {
    if (!currentUser) return;
    const payload = {
      fullName: values.fullName.trim(),
      dateOfBirth: values.dateOfBirth
        ? `${values.dateOfBirth}T00:00:00.000Z`
        : null,
      gender:
        values.gender === "" ? null : (Number(values.gender) as GenderValue),
      address: values.address.trim() || null,
      provinceId: values.wardId
        ? Number(values.wardId)
        : values.provinceId
          ? Number(values.provinceId)
          : null,
      occupationId: values.occupationId ? Number(values.occupationId) : null,
      levelId: values.levelId ? Number(values.levelId) : null,
    };

    try {
      const response = await updateMutation.mutateAsync(payload);
      const nextUser: CurrentUser = {
        ...currentUser,
        ...response,
        province:
          response.provinceId === currentUser.provinceId
            ? currentUser.province
            : null,
        occupation:
          response.occupationId === currentUser.occupationId
            ? currentUser.occupation
            : null,
        level:
          response.levelId === currentUser.levelId ? currentUser.level : null,
      };
      useAuthStore.getState().completeAuthentication(nextUser);
      queryClient.setQueryData(authQueryKeys.currentUser(), nextUser);
      toast.success(t("saved"));
      try {
        const refreshedUser = await profileApi.getCurrent();
        useAuthStore.getState().completeAuthentication(refreshedUser);
        queryClient.setQueryData(authQueryKeys.currentUser(), refreshedUser);
      } catch {
        // Keep the confirmed update response if refreshing the catalog objects fails.
      }
    } catch (error) {
      toast.error(getApiError(error).message);
    }
  });

  const uploadAvatar = async (file: File | undefined) => {
    if (!file) return;
    if (!allowedImageTypes.has(file.type) || file.size === 0) {
      toast.error(t("avatarInvalid"));
      return;
    }
    const uploadedUserId = useAuthStore.getState().currentUser?.id;
    try {
      await avatarMutation.mutateAsync({
        file,
        timeout: AVATAR_UPLOAD_TIMEOUT_MS,
      });
      if (
        !uploadedUserId ||
        useAuthStore.getState().currentUser?.id !== uploadedUserId
      )
        return;
      toast.success(t("avatarQueued"));
      setTimeout(async () => {
        if (useAuthStore.getState().currentUser?.id !== uploadedUserId) return;
        try {
          const refreshedUser = await profileApi.getCurrent();
          if (useAuthStore.getState().currentUser?.id !== uploadedUserId)
            return;
          useAuthStore.getState().completeAuthentication(refreshedUser);
          queryClient.setQueryData(authQueryKeys.currentUser(), refreshedUser);
          window.location.reload();
        } catch (error) {
          if (useAuthStore.getState().currentUser?.id === uploadedUserId) {
            toast.error(getApiError(error).message);
          }
        }
      }, AVATAR_PROFILE_REFRESH_DELAY_MS);
    } catch (error) {
      toast.error(getApiError(error).message);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.layout}>
        <ProfileSidebar />
        <section
          aria-labelledby="profile-information-title"
          className={styles.main}
        >
          <div className={styles.heading}>
            <h1 id="profile-information-title">{t("title")}</h1>
            <p>{t("description")}</p>
          </div>

          <div className={styles.card}>
            <div className={styles.avatarBlock}>
              <input
                accept="image/jpeg,image/png,image/webp,image/bmp"
                aria-label={t("avatarChoose")}
                className={styles.fileInput}
                disabled={avatarMutation.isPending}
                onChange={(event) => {
                  uploadAvatar(event.target.files?.[0]);
                  event.target.value = "";
                }}
                ref={inputRef}
                type="file"
              />
              <button
                aria-label={t("avatarChoose")}
                className={styles.avatarButton}
                disabled={avatarMutation.isPending}
                onClick={() => inputRef.current?.click()}
                type="button"
              >
                <Avatar
                  className={styles.avatar}
                  size={92}
                  src={currentUser?.avatarUrl || undefined}
                >
                  {initials(displayName)}
                </Avatar>
                <span className={styles.avatarEdit}>
                  <CameraIcon aria-hidden focusable={false} />
                </span>
              </button>
              <div className={styles.avatarInfo}>
                <h2>{t("avatarTitle")}</h2>
                <p>
                  {avatarMutation.isPending
                    ? t("avatarUploading")
                    : t("avatarHint")}
                </p>
              </div>
            </div>
            <div className={styles.cardHeading}>
              <h2>{t("formTitle")}</h2>
              <p>{t("formDescription")}</p>
            </div>
            <form onSubmit={save}>
              <div className={styles.formGrid}>
                <label className={styles.fullWidth}>
                  <span>{t("fullName")} *</span>
                  <input
                    aria-invalid={Boolean(errors.fullName)}
                    {...register("fullName")}
                    autoComplete="name"
                    placeholder={t("fullNamePlaceholder")}
                  />
                  {errors.fullName && (
                    <small className={styles.fieldError} role="alert">
                      {errors.fullName.message}
                    </small>
                  )}
                </label>
                <label>
                  <span>{t("dateOfBirth")}</span>
                  <input
                    aria-invalid={Boolean(errors.dateOfBirth)}
                    {...register("dateOfBirth")}
                    placeholder={t("dateOfBirthPlaceholder")}
                    type="date"
                  />
                  {errors.dateOfBirth && (
                    <small className={styles.fieldError} role="alert">
                      {errors.dateOfBirth.message}
                    </small>
                  )}
                </label>
                <label>
                  <span>{t("gender")}</span>
                  <Controller
                    control={control}
                    name="gender"
                    render={({ field }) => (
                      <AppSelect<string>
                        {...field}
                        allowClear
                        aria-label={t("gender")}
                        className={styles.combobox}
                        onChange={(value) => field.onChange(value ?? "")}
                        options={[
                          {
                            label: t("genderMale"),
                            value: String(Gender.Male),
                          },
                          {
                            label: t("genderFemale"),
                            value: String(Gender.Female),
                          },
                          {
                            label: t("genderOther"),
                            value: String(Gender.Other),
                          },
                        ]}
                        placeholder={t("genderPlaceholder")}
                        value={field.value || undefined}
                      />
                    )}
                  />
                </label>
                <label className={styles.fullWidth}>
                  <span>{t("address")}</span>
                  <input
                    {...register("address")}
                    autoComplete="street-address"
                    placeholder={t("addressPlaceholder")}
                  />
                </label>
                <label>
                  <span>{t("province")}</span>
                  <Controller
                    control={control}
                    name="provinceId"
                    render={({ field }) => (
                      <AppSelect<string>
                        {...field}
                        allowClear
                        aria-label={t("province")}
                        className={styles.combobox}
                        disabled={
                          provinceQuery.isPending || provinceQuery.isError
                        }
                        loading={provinceQuery.isPending}
                        onChange={(value) => {
                          field.onChange(value ?? "");
                          setValue("wardId", "", { shouldDirty: true });
                        }}
                        options={[
                          ...(currentUser?.provinceId != null &&
                          currentUser.province?.parentId == null &&
                          !provinceOptions.some(
                            (item) => item.id === currentUser.provinceId,
                          )
                            ? [
                                {
                                  label:
                                    currentUser.province?.name ||
                                    `#${currentUser.provinceId}`,
                                  value: String(currentUser.provinceId),
                                },
                              ]
                            : []),
                          ...provinceOptions.map((item) => ({
                            label: item.name || `#${item.id}`,
                            value: String(item.id),
                          })),
                        ]}
                        placeholder={t("provincePlaceholder")}
                        value={field.value || undefined}
                      />
                    )}
                  />
                </label>
                <label>
                  <span>{t("ward")}</span>
                  <Controller
                    control={control}
                    name="wardId"
                    render={({ field }) => (
                      <AppSelect<string>
                        {...field}
                        allowClear
                        aria-label={t("ward")}
                        className={styles.combobox}
                        disabled={
                          !selectedProvinceId ||
                          provinceQuery.isPending ||
                          provinceQuery.isError
                        }
                        onChange={(value) => field.onChange(value ?? "")}
                        options={[
                          ...(currentUser?.province?.parentId != null &&
                          !wardOptions.some(
                            (item) => item.id === currentUser.provinceId,
                          )
                            ? [
                                {
                                  label:
                                    currentUser.province.name ||
                                    `#${currentUser.province.id}`,
                                  value: String(currentUser.province.id),
                                },
                              ]
                            : []),
                          ...wardOptions.map((item) => ({
                            label: item.name || `#${item.id}`,
                            value: String(item.id),
                          })),
                        ]}
                        placeholder={t("wardPlaceholder")}
                        value={field.value || undefined}
                      />
                    )}
                  />
                </label>
                <label>
                  <span>{t("occupation")}</span>
                  <Controller
                    control={control}
                    name="occupationId"
                    render={({ field }) => (
                      <AppSelect<string>
                        {...field}
                        allowClear
                        aria-label={t("occupation")}
                        className={styles.combobox}
                        disabled={
                          occupationQuery.isPending || occupationQuery.isError
                        }
                        loading={occupationQuery.isPending}
                        onChange={(value) => field.onChange(value ?? "")}
                        options={[
                          ...(currentUser?.occupationId != null &&
                          !occupationOptions.some(
                            (item) => item.id === currentUser.occupationId,
                          )
                            ? [
                                {
                                  label:
                                    currentUser.occupation?.name ||
                                    `#${currentUser.occupationId}`,
                                  value: String(currentUser.occupationId),
                                },
                              ]
                            : []),
                          ...occupationOptions.map((item) => ({
                            label: item.name || `#${item.id}`,
                            value: String(item.id),
                          })),
                        ]}
                        placeholder={t("occupationPlaceholder")}
                        value={field.value || undefined}
                      />
                    )}
                  />
                </label>
                <label>
                  <span>{t("level")}</span>
                  <Controller
                    control={control}
                    name="levelId"
                    render={({ field }) => (
                      <AppSelect<string>
                        {...field}
                        allowClear
                        aria-label={t("level")}
                        className={styles.combobox}
                        disabled={levelQuery.isPending || levelQuery.isError}
                        loading={levelQuery.isPending}
                        onChange={(value) => field.onChange(value ?? "")}
                        options={[
                          ...(currentUser?.levelId != null &&
                          !levelOptions.some(
                            (item) => item.id === currentUser.levelId,
                          )
                            ? [
                                {
                                  label:
                                    currentUser.level?.name ||
                                    `#${currentUser.levelId}`,
                                  value: String(currentUser.levelId),
                                },
                              ]
                            : []),
                          ...levelOptions.map((item) => ({
                            label: item.name || `#${item.id}`,
                            value: String(item.id),
                          })),
                        ]}
                        placeholder={t("levelPlaceholder")}
                        value={field.value || undefined}
                      />
                    )}
                  />
                </label>
              </div>
              {(provinceQuery.isError ||
                occupationQuery.isError ||
                levelQuery.isError) && (
                <p className={styles.catalogNote}>{t("catalogUnavailable")}</p>
              )}
              <div className={styles.actions}>
                <Button
                  appearance="primary"
                  disabled={!currentUser || !isDirty}
                  htmlType="submit"
                  loading={updateMutation.isPending}
                >
                  {updateMutation.isPending ? t("saving") : t("save")}
                </Button>
              </div>
            </form>
          </div>

          <div className={`${styles.card} ${styles.accountCard}`}>
            <h2>{t("accountTitle")}</h2>
            <p>{t("accountDescription")}</p>
            <div className={styles.accountGrid}>
              <div>
                <span>{t("email")}</span>
                <strong>{currentUser?.email || t("notProvided")}</strong>
              </div>
              <div>
                <span>{t("phone")}</span>
                <strong>{currentUser?.phoneNumber || t("notProvided")}</strong>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default ProfileInformationPage;
