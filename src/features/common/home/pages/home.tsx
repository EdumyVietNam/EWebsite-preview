import { useEffect, useRef, useState, type ComponentType, type SVGProps } from "react";
import { Link } from "react-router-dom";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useLocaleRouter } from "@/shared/hooks/use-locale-router";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import {
  ArrowRightMDIcon,
  BookOpenIcon,
  ChatCircleDotsIcon,
  ChartLineIcon,
  CheckIcon,
  ChevronRightMDIcon,
  ClockIcon,
  DoubleQuotesLIcon,
  FileDocumentIcon,
  GoogleIcon,
  HuitIcon,
  MonitorPlayIcon,
  ShieldCheckIcon,
  SupabaseIcon,
  UsersGroupIcon,
  YoutubeIcon,
} from "@/shared/icons";
import styles from "./home.module.scss";

type IconComponent = ComponentType<SVGProps<SVGSVGElement>>;

const AUTO_PLAY_INTERVAL = 4_000;

const banners = [
  {
    id: "first",
    src: "https://lcmfxwrdauvzcoziyhjm.supabase.co/storage/v1/object/public/edumy.nhathungdev/private/banner_home/banner1.jpeg",
  },
  {
    id: "second",
    src: "https://lcmfxwrdauvzcoziyhjm.supabase.co/storage/v1/object/public/edumy.nhathungdev/private/banner_home/banner2.jpg",
  },
  {
    id: "third",
    src: "https://lcmfxwrdauvzcoziyhjm.supabase.co/storage/v1/object/public/edumy.nhathungdev/private/banner_home/banner3.jpg",
  },
] as const;

const benefits = [
  { id: "flexible", icon: ClockIcon },
  { id: "practical", icon: MonitorPlayIcon },
  { id: "progress", icon: ChartLineIcon },
  { id: "community", icon: UsersGroupIcon },
] as const satisfies readonly { id: string; icon: IconComponent }[];

const learningSteps = [
  { id: "discover", icon: BookOpenIcon },
  { id: "practice", icon: FileDocumentIcon },
  { id: "grow", icon: ChartLineIcon },
] as const satisfies readonly { id: string; icon: IconComponent }[];

const partners = [
  {
    id: "huit",
    name: "HUIT",
    icon: HuitIcon,
    actionPath: "https://huit.edu.vn/introduce",
    reviewImage:
      "https://huit.edu.vn/images/tin-tuc-hoat-dong/truong-dai-hoc-cong-nghiep-thuc-pham-tp-hcm-hufi-chinh-thuc-doi-ten-thanh-truong-dai-hoc-cong-thuong-tp-hcm-huit-2.jpg",
  },
  {
    id: "google",
    name: "Google",
    icon: GoogleIcon,
    actionPath: "https://about.google/products/",
    reviewImage:
      "https://cdn.pixabay.com/photo/2017/01/19/09/11/logo-google-1991840_1280.png",
  },
  {
    id: "youtube",
    name: "YouTube",
    icon: YoutubeIcon,
    actionPath: "https://about.youtube/",
    reviewImage: null,
  },
  {
    id: "supabase",
    name: "Supabase",
    icon: SupabaseIcon,
    actionPath: "https://supabase.com/support",
    reviewImage: null,
  },
] as const satisfies readonly {
  id: string;
  name: string;
  icon: IconComponent;
  actionPath: string;
  reviewImage: string | null;
}[];

const HomePage = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const pageRef = useRef<HTMLDivElement>(null);
  const { buildPath } = useLocaleRouter();
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.home,
  });

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setCurrentSlide((currentSlide + 1) % banners.length);
    }, AUTO_PLAY_INTERVAL);

    return () => window.clearTimeout(timeoutId);
  }, [currentSlide]);

  useEffect(() => {
    const page = pageRef.current;
    if (
      !page ||
      !('IntersectionObserver' in window) ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const revealTargets = page.querySelectorAll<HTMLElement>('[data-home-reveal]');
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add(styles.isVisible);
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: '0px 0px -5% 0px', threshold: 0.1 },
    );

    page.classList.add(styles.revealEnabled);
    revealTargets.forEach((target) => observer.observe(target));

    return () => {
      observer.disconnect();
      page.classList.remove(styles.revealEnabled);
      revealTargets.forEach((target) => target.classList.remove(styles.isVisible));
    };
  }, []);

  return (
    <div className={styles.page} ref={pageRef}>
      <section
        aria-label={t("carousel.label")}
        aria-roledescription="carousel"
        className={styles.carousel}
      >
        <div className={styles.slides}>
          {banners.map((banner, index) => (
            <div
              aria-hidden={index !== currentSlide}
              className={`${styles.slide} ${
                index === currentSlide ? styles.slideActive : ""
              }`}
              key={banner.id}
            >
              <img
                alt={
                  index === currentSlide
                    ? t(`carousel.slides.${banner.id}`)
                    : ""
                }
                fetchPriority={index === 0 ? "high" : "auto"}
                src={banner.src}
              />
            </div>
          ))}
        </div>

        <div className={styles.carouselShade} aria-hidden="true" />
        <div className={styles.heroInner}>
          <div className={styles.heroCopy}>
            <span className={styles.eyebrow}>{t("hero.eyebrow")}</span>
            <h1>{t("hero.title")}</h1>
            <p>{t("hero.description")}</p>
            <div className={styles.heroActions}>
              <Link
                className={styles.primaryAction}
                to={buildPath("/register")}
              >
                {t("hero.primaryAction")}
                <ArrowRightMDIcon aria-hidden focusable={false} />
              </Link>
              <Link
                className={styles.secondaryAction}
                to={buildPath("/instructors")}
              >
                {t("hero.secondaryAction")}
              </Link>
            </div>
            <span className={styles.heroTrust}>
              <ShieldCheckIcon aria-hidden focusable={false} />
              {t("hero.trust")}
            </span>
          </div>
        </div>
      </section>

      <div className={styles.content}>
        <section className={styles.stats} aria-label={t("stats.label")}>
          <div className={styles.sectionInner}>
            <div className={styles.statsGrid} data-home-reveal>
              {(
                ["courses", "learners", "instructors", "satisfaction"] as const
              ).map((id) => (
                <div className={styles.statItem} key={id}>
                  <strong>{t(`stats.${id}.value`)}</strong>
                  <span>{t(`stats.${id}.label`)}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section
          className={styles.section}
          aria-labelledby="home-benefits-title"
        >
          <div className={styles.sectionInner}>
            <div className={styles.sectionHeading} data-home-reveal>
              <span>{t("benefits.eyebrow")}</span>
              <h2 id="home-benefits-title">{t("benefits.title")}</h2>
              <p>{t("benefits.description")}</p>
            </div>
            <div className={styles.benefitGrid}>
              {benefits.map(({ id, icon: Icon }, index) => (
                <article
                  className={styles.benefitCard}
                  data-home-reveal
                  data-reveal-order={index}
                  key={id}
                >
                  <span className={styles.cardIcon}>
                    <Icon aria-hidden focusable={false} />
                  </span>
                  <h3>{t(`benefits.items.${id}.title`)}</h3>
                  <p>{t(`benefits.items.${id}.description`)}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section
          className={styles.journey}
          aria-labelledby="home-journey-title"
        >
          <div className={styles.sectionInner}>
            <div className={styles.journeyLayout}>
              <div className={styles.journeyIntro} data-home-reveal>
                <span className={styles.sectionEyebrow}>
                  {t("journey.eyebrow")}
                </span>
                <h2 id="home-journey-title">{t("journey.title")}</h2>
                <p>{t("journey.description")}</p>
                <Link to={buildPath("/register")}>
                  {t("journey.action")}
                  <ArrowRightMDIcon aria-hidden focusable={false} />
                </Link>
              </div>
              <ol className={styles.stepList}>
                {learningSteps.map(({ id, icon: Icon }, index) => (
                  <li className={styles.stepItem} data-home-reveal data-reveal-order={index} key={id}>
                    <span className={styles.stepIcon}>
                      <Icon aria-hidden focusable={false} />
                    </span>
                    <div>
                      <span className={styles.stepNumber}>
                        {t("journey.step", { number: index + 1 })}
                      </span>
                      <h3>{t(`journey.items.${id}.title`)}</h3>
                      <p>{t(`journey.items.${id}.description`)}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        <section
          className={styles.mentorSupport}
          aria-labelledby="home-mentor-title"
        >
          <div className={styles.sectionInner}>
            <div className={styles.mentorLayout}>
              <div className={styles.mentorCopy} data-home-reveal>
                <span className={styles.featureEyebrow}>{t("mentor.eyebrow")}</span>
                <h2 id="home-mentor-title">{t("mentor.title")}</h2>
                <p>{t("mentor.description")}</p>
                <ul className={styles.mentorHighlights}>
                  {(["conversation", "guidance", "confidence"] as const).map((id) => (
                    <li key={id}>
                      <CheckIcon aria-hidden focusable={false} />
                      {t(`mentor.highlights.${id}`)}
                    </li>
                  ))}
                </ul>
                <Link className={styles.mentorAction} to={buildPath("/courses")}>
                  {t("mentor.action")}
                  <ArrowRightMDIcon aria-hidden focusable={false} />
                </Link>
              </div>
              <div className={styles.mentorVisual} data-home-reveal data-reveal-order={1}>
                <span className={styles.mentorVisualRing} aria-hidden="true" />
                <img
                  alt={t("mentor.imageAlt")}
                  className={styles.mentorPortrait}
                  decoding="async"
                  height={600}
                  loading="lazy"
                  src="/chatInstructor.png"
                  width={768}
                />
                <div className={styles.mentorPrompt}>
                  <span className={styles.mentorPromptIcon}>
                    <ChatCircleDotsIcon aria-hidden focusable={false} />
                  </span>
                  <span>{t("mentor.prompt")}</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section
          className={styles.partners}
          aria-labelledby="home-partners-title"
        >
          <div className={styles.sectionInner}>
            <div className={styles.sectionHeading} data-home-reveal>
              <span>{t("partners.eyebrow")}</span>
              <h2 id="home-partners-title">{t("partners.title")}</h2>
              <p>{t("partners.description")}</p>
            </div>
            <div className={styles.partnerGrid}>
              {partners.map(({ id, name, icon: Icon }, index) => (
                <div
                  className={styles.partnerCard}
                  data-home-reveal
                  data-partner={id}
                  data-reveal-order={index}
                  key={id}
                >
                  <div className={styles.partnerLogo}>
                    <Icon aria-hidden focusable={false} />
                  </div>
                  <span className={styles.partnerName}>{name}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section
          className={styles.studentStory}
          aria-labelledby="home-student-story-title"
        >
          <div className={styles.sectionInner}>
            <div className={styles.studentStoryPanel}>
              <div className={styles.studentVisual} data-home-reveal>
                <span className={styles.studentVisualShape} aria-hidden="true" />
                <img
                  alt={t("studentStory.imageAlt")}
                  className={styles.studentPortrait}
                  decoding="async"
                  height={728}
                  loading="lazy"
                  src="/studentReport.png"
                  width={668}
                />
              </div>
              <div className={styles.studentStoryCopy} data-home-reveal data-reveal-order={1}>
                <span className={styles.featureEyebrow}>{t("studentStory.eyebrow")}</span>
                <h2 id="home-student-story-title">{t("studentStory.title")}</h2>
                <figure className={styles.studentQuote}>
                  <DoubleQuotesLIcon aria-hidden focusable={false} />
                  <blockquote>
                    <p>{t("studentStory.quote")}</p>
                  </blockquote>
                  <figcaption>{t("studentStory.credit")}</figcaption>
                </figure>
              </div>
            </div>
          </div>
        </section>

        <section
          className={styles.testimonials}
          aria-labelledby="home-testimonials-title"
        >
          <div className={styles.sectionInner}>
            <div className={styles.testimonialHeading} data-home-reveal>
              <span>{t("testimonials.eyebrow")}</span>
              <h2 id="home-testimonials-title">{t("testimonials.title")}</h2>
              <p>{t("testimonials.description")}</p>
            </div>

            <div className={styles.reviewGrid}>
              {partners.map(({ id, name, icon: Icon, actionPath, reviewImage }, index) => (
                <article
                  className={styles.reviewCard}
                  data-home-reveal
                  data-partner={id}
                  data-reveal-order={index}
                  key={id}
                >
                  <DoubleQuotesLIcon
                    aria-hidden
                    className={styles.quoteIcon}
                    focusable={false}
                  />
                  <p className={styles.reviewText}>
                    {t(`testimonials.items.${id}.review`)}
                  </p>
                  <div className={styles.reviewAuthor}>
                    <span className={styles.reviewAvatar}>
                      {reviewImage ? (
                        <img alt="" aria-hidden loading="lazy" src={reviewImage} />
                      ) : (
                        <Icon aria-hidden focusable={false} />
                      )}
                    </span>
                    <div>
                      <strong>{name}</strong>
                      <span>{t(`testimonials.items.${id}.role`)}</span>
                    </div>
                  </div>
                  <Link
                    className={styles.reviewLink}
                    to={actionPath}
                  >
                    {t(`testimonials.items.${id}.action`)}
                    <ChevronRightMDIcon aria-hidden focusable={false} />
                  </Link>
                </article>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default HomePage;
