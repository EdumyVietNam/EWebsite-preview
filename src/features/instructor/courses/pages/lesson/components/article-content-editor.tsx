import { Button } from "@/shared/components/button/button";
import { AppInput } from "@/shared/components/input/app-input";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import { SaveIcon } from "@/shared/icons";
import styles from "../course-lesson.module.scss";

interface ArticleContentEditorProps {
  editable: boolean;
  onChange: (value: string) => void;
  onSave: () => void;
  saving: boolean;
  value: string;
}

export const ArticleContentEditor = ({
  editable,
  onChange,
  onSave,
  saving,
  value,
}: ArticleContentEditorProps) => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.instructorCourses,
  });

  return (
    <div className={styles.articleEditor}>
      <AppInput.TextArea
        disabled={!editable}
        autoSize={{ minRows: 14 }}
        placeholder={t("lesson.article.placeholder")}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
      {editable && (
        <Button
          appearance="primary"
          icon={<SaveIcon />}
          loading={saving}
          onClick={onSave}
        >
          {t("lesson.article.save")}
        </Button>
      )}
    </div>
  );
};
