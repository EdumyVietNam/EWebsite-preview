import type { FC } from "react";
import type { ExamResponse } from "@/entities/viewmodels/exam-response";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import { BookOpenIcon, ShieldCheckIcon } from "@/shared/icons";
import styles from "../pages/exam-detail.module.scss";

interface ExamDetailSectionsProps {
  exam: ExamResponse;
}

export const ExamDetailSections: FC<ExamDetailSectionsProps> = ({ exam }) => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.examDetail,
  });

  return (
    <>
      <section aria-labelledby="exam-detail-about" className={styles.block}>
        <h2 id="exam-detail-about">
          <BookOpenIcon aria-hidden focusable={false} />
          {t("descriptionTitle")}
        </h2>
        <p>{exam.description ?? t("noDescription")}</p>
      </section>

      <section aria-labelledby="exam-detail-rules" className={styles.block}>
        <h2 id="exam-detail-rules">
          <ShieldCheckIcon aria-hidden focusable={false} />
          {t("rulesTitle")}
        </h2>
        <ul className={styles.rules}>
          <li>{t("ruleAutoSubmit")}</li>
          <li>{t("ruleSingleChoice")}</li>
          <li>{t("ruleReload")}</li>
          <li>{t("ruleHonest")}</li>
        </ul>
      </section>
    </>
  );
};
