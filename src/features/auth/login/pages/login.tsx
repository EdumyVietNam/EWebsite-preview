import { useMemo } from "react";
import { Navigate } from "react-router-dom";
import { z } from "zod";
import { LanguageSwitcher } from "@/shared/components/language/change-language/ui/language-switcher";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useLocaleRouter } from "@/shared/hooks/use-locale-router";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import { CheckIcon } from "@/shared/icons";
import { LoginForm } from "../_components/login-form";
import { useGoogleLogin } from "../../google/hooks/use-google-login";
import { useLogin } from "../hooks/use-login";
import styles from "./login.module.scss";

const LoginPage = () => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.login,
  });
  const {navigate} = useLocaleRouter(); 
  const loginSchema = useMemo(
    () =>
      z.object({
        email: z.string().trim().email(t("validation.invalidEmail")),
        password: z.string().min(1, t("validation.passwordRequired")),
      }),
    [t],
  );
  const { errors, isAuthenticated, isPending, register, returnUrl, submit } =
    useLogin(loginSchema);
  const {
    isPending: isGooglePending,
    startGoogleLogin,
  } = useGoogleLogin();

  if (isAuthenticated) {
    return <Navigate to={returnUrl} replace />;
  }

  const features = [
    t("brand.features.responsive"),
    t("brand.features.personalized"),
    t("brand.features.certificate"),
  ];

  return (
    <main className={styles.shell}>
      <aside className={styles.brandPanel}>
        <div className={styles.brandLogo} onClick={() => navigate("/")}>
          <img alt="" aria-hidden src="/favicon.png" />
          <span>{t("brand.name")}</span>
        </div>

        <section className={styles.brandHero}>
          <div className={styles.eyebrow}>
            <span aria-hidden />
            {t("brand.eyebrow")}
          </div>
          <h2>{t("brand.title")}</h2>
          <p>{t("brand.description")}</p>
          <ul className={styles.featureList}>
            {features.map((feature) => (
              <li key={feature}>
                <span className={styles.featureIcon}>
                  <CheckIcon aria-hidden focusable={false} />
                </span>
                {feature}
              </li>
            ))}
          </ul>
        </section>

        <figure className={styles.testimonial}>
          <blockquote>“{t("brand.testimonial.quote")}”</blockquote>
          <figcaption>
            <span className={styles.avatar}>
              {t("brand.testimonial.initials")}
            </span>
            <span>
              <strong>{t("brand.testimonial.author")}</strong>
              <small>{t("brand.testimonial.role")}</small>
            </span>
          </figcaption>
        </figure>
      </aside>

      <section className={styles.formPanel}>
        <div className={styles.languageSwitcher}>
          <LanguageSwitcher />
        </div>
        <LoginForm
          errors={errors}
          isGooglePending={isGooglePending}
          isPending={isPending}
          onGoogleLogin={startGoogleLogin}
          register={register}
          submit={submit}
        />
      </section>
    </main>
  );
};

export default LoginPage;
