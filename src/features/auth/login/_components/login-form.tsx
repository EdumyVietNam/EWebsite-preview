import { useState, type FormEventHandler } from "react";
import type { FieldErrors, UseFormRegister } from "react-hook-form";
import { Link } from "react-router-dom";
import { Button } from "@/shared/components/button/button";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useLocaleRouter } from "@/shared/hooks/use-locale-router";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import { HideIcon, LockIcon, MailIcon, ShowIcon } from "@/shared/icons";
import type { LoginFormValues } from "../hooks/use-login";
import styles from "../pages/login.module.scss";

interface LoginFormProps {
  errors: FieldErrors<LoginFormValues>;
  isGooglePending: boolean;
  isPending: boolean;
  onGoogleLogin: () => void;
  register: UseFormRegister<LoginFormValues>;
  submit: FormEventHandler<HTMLFormElement>;
}

const GoogleIcon = () => (
  <svg
    aria-hidden
    className={styles.googleIcon}
    focusable="false"
    viewBox="0 0 24 24"
  >
    <path
      fill="#4285F4"
      d="M23.5 12.27c0-.85-.08-1.66-.22-2.45H12v4.64h6.45a5.53 5.53 0 0 1-2.4 3.63v3h3.88c2.27-2.09 3.57-5.17 3.57-8.82Z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.96-1.07 7.94-2.91l-3.88-3a7.04 7.04 0 0 1-10.54-3.7H1.52v3.1A12 12 0 0 0 12 24Z"
    />
    <path
      fill="#FBBC05"
      d="M5.52 14.39a7.2 7.2 0 0 1 0-4.78v-3.1H1.52a12 12 0 0 0 0 10.98Z"
    />
    <path
      fill="#EA4335"
      d="M12 4.8c1.76 0 3.34.6 4.58 1.8l3.44-3.44A11.97 11.97 0 0 0 1.52 6.51l4 3.1A7.2 7.2 0 0 1 12 4.8Z"
    />
  </svg>
);

export const LoginForm = ({
  errors,
  isGooglePending,
  isPending,
  onGoogleLogin,
  register,
  submit,
}: LoginFormProps) => {
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.login,
  });
  const { buildPath } = useLocaleRouter();
  const emailErrorId = errors.email ? "login-email-error" : undefined;
  const passwordErrorId = errors.password ? "login-password-error" : undefined;

  return (
    <div className={styles.formInner}>
      <div className={styles.mobileBrand}>
        <img alt="" aria-hidden src="/favicon.png" />
        <span>{t("brand.name")}</span>
      </div>

      <header className={styles.formHeading}>
        <h1>{t("title")}</h1>
        <p>{t("description")}</p>
      </header>

      <form className={styles.form} onSubmit={submit} noValidate>
        <div className={styles.field}>
          <label htmlFor="login-email">{t("fields.email")}</label>
          <div
            className={`${styles.inputWrapper} ${errors.email ? styles.inputWrapperError : ""}`}
          >
            <MailIcon aria-hidden focusable={false} />
            <input
              {...register("email")}
              id="login-email"
              type="email"
              autoComplete="email"
              aria-describedby={emailErrorId}
              aria-invalid={Boolean(errors.email)}
              placeholder={t("fields.emailPlaceholder")}
            />
          </div>
          {errors.email && (
            <p className={styles.fieldError} id={emailErrorId} role="alert">
              {errors.email.message}
            </p>
          )}
        </div>

        <div className={styles.field}>
          <label htmlFor="login-password">{t("fields.password")}</label>
          <div
            className={`${styles.inputWrapper} ${errors.password ? styles.inputWrapperError : ""}`}
          >
            <LockIcon aria-hidden focusable={false} />
            <input
              {...register("password")}
              id="login-password"
              type={isPasswordVisible ? "text" : "password"}
              autoComplete="current-password"
              aria-describedby={passwordErrorId}
              aria-invalid={Boolean(errors.password)}
              placeholder={t("fields.passwordPlaceholder")}
            />
            <button
              aria-label={
                isPasswordVisible
                  ? t("actions.hidePassword")
                  : t("actions.showPassword")
              }
              className={styles.passwordToggle}
              type="button"
              onClick={() => setIsPasswordVisible((isVisible) => !isVisible)}
            >
              {isPasswordVisible ? (
                <HideIcon aria-hidden focusable={false} />
              ) : (
                <ShowIcon aria-hidden focusable={false} />
              )}
            </button>
          </div>
          {errors.password && (
            <p className={styles.fieldError} id={passwordErrorId} role="alert">
              {errors.password.message}
            </p>
          )}
          <Link
            className={styles.forgotPasswordLink}
            to={buildPath("/forgot-password")}
          >
            {t("actions.forgotPassword")}
          </Link>
        </div>

        <Button
          appearance="primary"
          className={styles.submitButton}
          disabled={isPending}
          htmlType="submit"
        >
          {isPending ? t("actions.pending") : t("actions.submit")}
        </Button>
      </form>

      <div className={styles.divider}>
        <span>{t("divider")}</span>
      </div>

      <button
        className={styles.googleButton}
        type="button"
        disabled={isGooglePending || isPending}
        onClick={onGoogleLogin}
      >
        <GoogleIcon />
        {isGooglePending ? t("actions.googlePending") : t("actions.google")}
      </button>

      <p className={styles.signupHint}>
        {t("signupPrompt")}{" "}
        <Link to={buildPath("/register")}>{t("actions.register")}</Link>
      </p>

      <footer className={styles.formFooter}>
        <div className={styles.legalLinks}>
          <span>{t("footer.terms")}</span>
          <span>{t("footer.privacy")}</span>
        </div>
        <p>{t("footer.copyright", { year: new Date().getFullYear() })}</p>
      </footer>
    </div>
  );
};
