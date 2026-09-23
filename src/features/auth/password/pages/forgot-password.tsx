import { useMemo } from "react";
import { useMutation } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";
import { z } from "zod";
import { authMutationOptions } from "@/entities/queries/authen-module/auth.query";
import { Button } from "@/shared/components/button/button";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useLocaleRouter } from "@/shared/hooks/use-locale-router";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import { MailIcon } from "@/shared/icons";
import { AuthPageHeader } from "../../register/_components/auth-page-header";
import styles from "../../register/pages/register.module.scss";
import pageStyles from "./password.module.scss";

type FormValues = { email: string };

const ForgotPasswordPage = () => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.forgotPassword,
  });
  const { buildPath, navigate } = useLocaleRouter();
  const schema = useMemo(
    () => z.object({ email: z.string().trim().email(t("invalidEmail")) }),
    [t],
  );
  const mutation = useMutation(authMutationOptions.forgotPassword());
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: "" },
  });

  const submit = handleSubmit((values) => {
    mutation.mutate(
      { email: values.email.trim() },
      {
        onSuccess: () => navigate(buildPath("/reset-email"), { replace: true }),
      },
    );
  });

  return (
    <main className={styles.page}>
      <AuthPageHeader />
      <section className={styles.card}>
        <header className={styles.heading}>
          <h1>{t("title")}</h1>
          <p>{t("description")}</p>
        </header>
        <form className={styles.form} onSubmit={submit} noValidate>
          <div className={styles.field}>
            <label htmlFor="forgot-email">{t("email")}</label>
            <div
              className={`${styles.inputWrapper} ${errors.email ? styles.inputWrapperError : ""}`}
            >
              <MailIcon aria-hidden focusable={false} />
              <input
                {...register("email")}
                id="forgot-email"
                type="email"
                autoComplete="email"
                placeholder={t("emailPlaceholder")}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={
                  errors.email ? "forgot-email-error" : undefined
                }
              />
            </div>
            {errors.email && (
              <p
                className={styles.fieldError}
                id="forgot-email-error"
                role="alert"
              >
                {errors.email.message}
              </p>
            )}
          </div>
          <Button
            appearance="primary"
            className={styles.submitButton}
            disabled={mutation.isPending}
            htmlType="submit"
          >
            {mutation.isPending ? t("pending") : t("submit")}
          </Button>
        </form>
        <p className={pageStyles.backLink}>
          <Link to={buildPath("/login")}>{t("backToLogin")}</Link>
        </p>
      </section>
    </main>
  );
};

export default ForgotPasswordPage;
