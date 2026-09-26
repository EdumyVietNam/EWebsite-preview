import { useRef, useState, type ReactNode } from "react";
import type { TextAreaRef } from "antd/es/input/TextArea";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Button } from "@/shared/components/button/button";
import { AppInput } from "@/shared/components/input/app-input";
import { Tabs } from "@/shared/components/tabs/tabs";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import {
  BoldIcon,
  CodeIcon,
  DoubleQuotesLIcon,
  HeadingH2Icon,
  ItalicIcon,
  LinkIcon,
  ListOrderedIcon,
  ListUnorderedIcon,
  SaveIcon,
} from "@/shared/icons";
import styles from "../course-lesson.module.scss";

interface ArticleContentEditorProps {
  editable: boolean;
  onChange: (value: string) => void;
  onSave: () => void;
  saving: boolean;
  value: string;
}

type ToolbarAction =
  | "heading"
  | "bold"
  | "italic"
  | "bulletList"
  | "orderedList"
  | "quote"
  | "code"
  | "link";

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
  const editorRef = useRef<TextAreaRef>(null);
  const [mode, setMode] = useState<"edit" | "preview">(
    editable ? "edit" : "preview",
  );
  const activeMode = editable ? mode : "preview";

  const updateSelection = (
    transform: (selection: string) => {
      content: string;
      selectionEnd: number;
      selectionStart: number;
    },
  ) => {
    const textarea = editorRef.current?.resizableTextArea?.textArea;
    const start = textarea?.selectionStart ?? value.length;
    const end = textarea?.selectionEnd ?? value.length;
    const result = transform(value.slice(start, end));
    onChange(
      `${value.slice(0, start)}${result.content}${value.slice(end)}`,
    );
    window.requestAnimationFrame(() => {
      editorRef.current?.focus();
      editorRef.current?.resizableTextArea?.textArea.setSelectionRange(
        start + result.selectionStart,
        start + result.selectionEnd,
      );
    });
  };

  const wrapSelection = (
    prefix: string,
    suffix: string,
    placeholder: string,
  ) =>
    updateSelection((selection) => {
      const content = selection || placeholder;
      return {
        content: `${prefix}${content}${suffix}`,
        selectionStart: prefix.length,
        selectionEnd: prefix.length + content.length,
      };
    });

  const prefixLines = (prefix: string | ((index: number) => string)) =>
    updateSelection((selection) => {
      const content = selection || t("lesson.article.samples.text");
      const formatted = content
        .split("\n")
        .map((line, index) =>
          `${typeof prefix === "function" ? prefix(index) : prefix}${line}`,
        )
        .join("\n");
      return {
        content: formatted,
        selectionStart: 0,
        selectionEnd: formatted.length,
      };
    });

  const applyToolbarAction = (action: ToolbarAction) => {
    switch (action) {
      case "heading":
        prefixLines("## ");
        break;
      case "bold":
        wrapSelection("**", "**", t("lesson.article.samples.text"));
        break;
      case "italic":
        wrapSelection("*", "*", t("lesson.article.samples.text"));
        break;
      case "bulletList":
        prefixLines("- ");
        break;
      case "orderedList":
        prefixLines((index) => `${index + 1}. `);
        break;
      case "quote":
        prefixLines("> ");
        break;
      case "code":
        wrapSelection("`", "`", t("lesson.article.samples.code"));
        break;
      case "link":
        wrapSelection(
          "[",
          "](https://example.com)",
          t("lesson.article.samples.link"),
        );
        break;
    }
  };

  const toolbarItems: Array<{
    action: ToolbarAction;
    icon: ReactNode;
    label: string;
  }> = [
    {
      action: "heading",
      icon: <HeadingH2Icon />,
      label: t("lesson.article.toolbar.heading"),
    },
    {
      action: "bold",
      icon: <BoldIcon />,
      label: t("lesson.article.toolbar.bold"),
    },
    {
      action: "italic",
      icon: <ItalicIcon />,
      label: t("lesson.article.toolbar.italic"),
    },
    {
      action: "bulletList",
      icon: <ListUnorderedIcon />,
      label: t("lesson.article.toolbar.bulletList"),
    },
    {
      action: "orderedList",
      icon: <ListOrderedIcon />,
      label: t("lesson.article.toolbar.orderedList"),
    },
    {
      action: "quote",
      icon: <DoubleQuotesLIcon />,
      label: t("lesson.article.toolbar.quote"),
    },
    {
      action: "code",
      icon: <CodeIcon />,
      label: t("lesson.article.toolbar.code"),
    },
    {
      action: "link",
      icon: <LinkIcon />,
      label: t("lesson.article.toolbar.link"),
    },
  ];

  const editor = (
    <div className={styles.markdownEditor}>
      <div
        aria-label={t("lesson.article.toolbar.label")}
        className={styles.markdownToolbar}
        role="toolbar"
      >
        {toolbarItems.map((item) => (
          <button
            aria-label={item.label}
            disabled={!editable}
            key={item.label}
            title={item.label}
            type="button"
            onClick={() => applyToolbarAction(item.action)}
            onMouseDown={(event) => event.preventDefault()}
          >
            {item.icon}
          </button>
        ))}
      </div>
      <AppInput.TextArea
        ref={editorRef}
        className={styles.markdownTextarea}
        disabled={!editable}
        autoSize={{ minRows: 18, maxRows: 32 }}
        placeholder={t("lesson.article.placeholder")}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (editable && (event.ctrlKey || event.metaKey) && event.key === "s") {
            event.preventDefault();
            onSave();
          }
        }}
      />
    </div>
  );

  const preview = (
    <div className={styles.markdownPreview}>
      {value.trim() ? (
        <Markdown
          remarkPlugins={[remarkGfm]}
          components={{
            a: ({ children, ...props }) => (
              <a {...props} rel="noopener noreferrer" target="_blank">
                {children}
              </a>
            ),
          }}
        >
          {value}
        </Markdown>
      ) : (
        <div className={styles.markdownEmpty}>
          {t("lesson.article.previewEmpty")}
        </div>
      )}
    </div>
  );

  return (
    <div className={styles.articleEditor}>
      <Tabs
        activeKey={activeMode}
        rootClassName={styles.articleTabs}
        items={[
          {
            key: "edit",
            label: t("lesson.article.editTab"),
            disabled: !editable,
            children: editor,
          },
          {
            key: "preview",
            label: t("lesson.article.previewTab"),
            children: preview,
          },
        ]}
        onChange={(key) => setMode(key as "edit" | "preview")}
      />
      <div className={styles.articleFooter}>
        <span>{t("lesson.article.markdownHint")}</span>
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
    </div>
  );
};
