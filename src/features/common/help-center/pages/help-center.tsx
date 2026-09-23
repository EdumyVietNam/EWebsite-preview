import { useMemo, useRef, useState } from "react";
import type { ComponentType, SVGProps } from "react";
import { Link } from "react-router-dom";
import { AppInput } from "@/shared/components/input/app-input";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useLocaleRouter } from "@/shared/hooks/use-locale-router";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import { useAuthStore } from "@/shared/stores/auth";
import {
  ArrowRightMDIcon,
  BookOpenIcon,
  BulbIcon,
  ChevronDownIcon,
  CreditCard01Icon,
  FileCheckIcon,
  HelpIcon,
  MailIcon,
  SearchMagnifyingGlassIcon,
  SettingsIcon,
  UserCheckIcon,
  UserCircleIcon,
} from "@/shared/icons";
import styles from "./help-center.module.scss";

type TopicId =
  | "account"
  | "learning"
  | "assessment"
  | "payment"
  | "instructor"
  | "administration"
  | "ai"
  | "support";

type ArticleState = "available" | "planned";
type IconComponent = ComponentType<SVGProps<SVGSVGElement>>;

const topics: { id: TopicId; icon: IconComponent }[] = [
  { id: "account", icon: UserCircleIcon },
  { id: "learning", icon: BookOpenIcon },
  { id: "assessment", icon: FileCheckIcon },
  { id: "payment", icon: CreditCard01Icon },
  { id: "instructor", icon: UserCheckIcon },
  { id: "administration", icon: SettingsIcon },
  { id: "ai", icon: BulbIcon },
  { id: "support", icon: HelpIcon },
];

const articles = [
  { id: "register", topic: "account", state: "available" },
  { id: "activation", topic: "account", state: "available" },
  { id: "googleLogin", topic: "account", state: "available" },
  { id: "passwordReset", topic: "account", state: "available" },
  { id: "findCourse", topic: "learning", state: "planned" },
  { id: "enrollCourse", topic: "learning", state: "planned" },
  { id: "studyProgress", topic: "learning", state: "planned" },
  { id: "certificate", topic: "learning", state: "planned" },
  { id: "examAccess", topic: "assessment", state: "planned" },
  { id: "examAttempt", topic: "assessment", state: "planned" },
  { id: "examResults", topic: "assessment", state: "planned" },
  { id: "checkout", topic: "payment", state: "planned" },
  { id: "paymentIssue", topic: "payment", state: "planned" },
  { id: "becomeInstructor", topic: "instructor", state: "planned" },
  { id: "instructorReview", topic: "instructor", state: "planned" },
  { id: "createCourse", topic: "instructor", state: "planned" },
  { id: "createExam", topic: "instructor", state: "planned" },
  { id: "manageUsers", topic: "administration", state: "planned" },
  { id: "manageCatalogs", topic: "administration", state: "planned" },
  { id: "aiTutor", topic: "ai", state: "planned" },
  { id: "aiQuestions", topic: "ai", state: "planned" },
  { id: "emailNotReceived", topic: "support", state: "available" },
  { id: "loginIssue", topic: "support", state: "available" },
  { id: "contactSupport", topic: "support", state: "available" },
] as const satisfies readonly {
  id: string;
  topic: TopicId;
  state: ArticleState;
}[];

const normalizeSearch = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLocaleLowerCase()
    .trim();

const HelpCenterPage = () => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.helpCenter,
  });
  const { buildPath } = useLocaleRouter();
  const sessionStatus = useAuthStore((state) => state.sessionStatus);
  const faqRef = useRef<HTMLElement>(null);
  const [activeTopic, setActiveTopic] = useState<TopicId | "all">("all");
  const [search, setSearch] = useState("");
  const jumpToFaq = () => faqRef.current?.scrollIntoView({ block: "start" });

  const visibleArticles = useMemo(() => {
    const normalizedQuery = normalizeSearch(search);

    return articles.filter((article) => {
      if (activeTopic !== "all" && article.topic !== activeTopic) return false;
      if (!normalizedQuery) return true;

      const searchableText = [
        t(`articles.${article.id}.question`),
        t(`articles.${article.id}.answer`),
        t(`topics.${article.topic}.title`),
      ].join(" ");

      return normalizeSearch(searchableText).includes(normalizedQuery);
    });
  }, [activeTopic, search, t]);

  return (
    <div className={styles.page}>
      <div className={styles.inner}>
        <section className={styles.hero} aria-labelledby="help-center-title">
          <div className={styles.heroContent}>
            <span className={styles.eyebrow}>{t("eyebrow")}</span>
            <h1 id="help-center-title">{t("title")}</h1>
            <p>{t("description")}</p>
            <label className={styles.searchBox}>
              <SearchMagnifyingGlassIcon aria-hidden focusable={false} />
              <span className={styles.visuallyHidden}>{t("searchLabel")}</span>
              <AppInput
                onChange={(event) => setSearch(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") jumpToFaq();
                }}
                placeholder={t("searchPlaceholder")}
                type="search"
                value={search}
              />
            </label>
            {sessionStatus === "anonymous" && (
              <div className={styles.heroLinks}>
                <Link to={buildPath("/register")}>
                  {t("registerAction")}
                  <ArrowRightMDIcon aria-hidden focusable={false} />
                </Link>
                <Link to={buildPath("/login")}>{t("loginAction")}</Link>
              </div>
            )}
          </div>
          <div className={styles.heroVisual} aria-hidden="true">
            <div className={styles.visualRing} />
            <div className={styles.visualCardPrimary}>
              <BookOpenIcon focusable={false} />
              <span>{t("visualLearn")}</span>
            </div>
            <div className={styles.visualCardSecondary}>
              <FileCheckIcon focusable={false} />
              <span>{t("visualAssess")}</span>
            </div>
            <div className={styles.visualDot} />
          </div>
        </section>

        <section
          className={styles.topicsSection}
          aria-labelledby="help-topics-title"
        >
          <div className={styles.sectionHeading}>
            <div>
              <span className={styles.sectionEyebrow}>
                {t("topicsEyebrow")}
              </span>
              <h2 id="help-topics-title">{t("topicsTitle")}</h2>
              <p>{t("topicsDescription")}</p>
            </div>
          </div>
          <div className={styles.topicGrid}>
            {topics.map(({ id, icon: Icon }) => (
              <button
                aria-pressed={activeTopic === id}
                className={`${styles.topicCard} ${activeTopic === id ? styles.topicCardActive : ""}`}
                key={id}
                onClick={() => {
                  setActiveTopic(activeTopic === id ? "all" : id);
                  jumpToFaq();
                }}
                type="button"
              >
                <span className={styles.topicIcon}>
                  <Icon aria-hidden focusable={false} />
                </span>
                <span className={styles.topicText}>
                  <strong>{t(`topics.${id}.title`)}</strong>
                  <span>{t(`topics.${id}.description`)}</span>
                </span>
                <ArrowRightMDIcon
                  aria-hidden
                  className={styles.topicArrow}
                  focusable={false}
                />
              </button>
            ))}
          </div>
        </section>

        <section
          aria-labelledby="help-faq-title"
          className={styles.faqSection}
          ref={faqRef}
        >
          <div className={styles.sectionHeading}>
            <div>
              <span className={styles.sectionEyebrow}>{t("faqEyebrow")}</span>
              <h2 id="help-faq-title">{t("faqTitle")}</h2>
              <p>{t("faqDescription")}</p>
            </div>
            <span className={styles.resultCount}>
              {t("resultCount", { count: visibleArticles.length })}
            </span>
          </div>

          <div
            aria-label={t("filterLabel")}
            className={styles.filterBar}
            role="group"
          >
            <button
              aria-pressed={activeTopic === "all"}
              className={activeTopic === "all" ? styles.filterActive : ""}
              onClick={() => setActiveTopic("all")}
              type="button"
            >
              {t("allTopics")}
            </button>
            {topics.map(({ id }) => (
              <button
                aria-pressed={activeTopic === id}
                className={activeTopic === id ? styles.filterActive : ""}
                key={id}
                onClick={() => setActiveTopic(id)}
                type="button"
              >
                {t(`topics.${id}.title`)}
              </button>
            ))}
          </div>

          <div className={styles.statusNote}>
            <span className={styles.availableBadge}>{t("available")}</span>
            <span>{t("availableExplanation")}</span>
            <span className={styles.plannedBadge}>{t("planned")}</span>
            <span>{t("plannedExplanation")}</span>
          </div>

          {visibleArticles.length > 0 ? (
            <div className={styles.articleList}>
              {visibleArticles.map((article) => (
                <details className={styles.article} key={article.id}>
                  <summary>
                    <span className={styles.articleQuestion}>
                      <span className={styles.articleCategory}>
                        {t(`topics.${article.topic}.title`)}
                      </span>
                      <strong>{t(`articles.${article.id}.question`)}</strong>
                    </span>
                    <span className={styles.articleMeta}>
                      <span
                        className={
                          article.state === "available"
                            ? styles.availableBadge
                            : styles.plannedBadge
                        }
                      >
                        {t(article.state)}
                      </span>
                      <ChevronDownIcon aria-hidden focusable={false} />
                    </span>
                  </summary>
                  <div className={styles.articleAnswer}>
                    {t(`articles.${article.id}.answer`)}
                  </div>
                </details>
              ))}
            </div>
          ) : (
            <div className={styles.emptyState}>
              <SearchMagnifyingGlassIcon aria-hidden focusable={false} />
              <h3>{t("emptyTitle")}</h3>
              <p>{t("emptyDescription")}</p>
              <button
                onClick={() => {
                  setSearch("");
                  setActiveTopic("all");
                }}
                type="button"
              >
                {t("clearFilters")}
              </button>
            </div>
          )}
        </section>

        <section
          className={styles.contactSection}
          aria-labelledby="help-contact-title"
        >
          <span className={styles.contactIcon} aria-hidden="true">
            <MailIcon focusable={false} />
          </span>
          <div>
            <h2 id="help-contact-title">{t("contactTitle")}</h2>
            <p>{t("contactDescription")}</p>
            <span className={styles.contactHint}>{t("contactHint")}</span>
          </div>
          <a href="mailto:quangnhathung2005@gmail.com?subject=EDUMY%20-%20Y%C3%AAu%20c%E1%BA%A7u%20h%E1%BB%97%20tr%E1%BB%A3">
            {t("contactAction")}
            <ArrowRightMDIcon aria-hidden focusable={false} />
          </a>
        </section>
      </div>
    </div>
  );
};

export default HelpCenterPage;
