import { SP_CONSTANT } from "@/shared/constants/localize";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import styles from "../course-editor.module.scss";

export const PublishingGuide = () => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.instructorCourses,
  });

  return (
    <aside className={styles.guide}>
      <strong>{t("create.guide.title")}</strong>
      <ol>
        <li className={styles.current}>{t("create.guide.information")}</li>
        <li>{t("create.guide.sections")}</li>
        <li>{t("create.guide.lessons")}</li>
        <li>{t("create.guide.review")}</li>
      </ol>
      <p>{t("create.guide.description")}</p>
    </aside>
  );
};
