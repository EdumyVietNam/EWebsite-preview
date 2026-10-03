import { Avatar, Tooltip } from "antd";
import { NavLink } from "react-router-dom";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useLocaleRouter } from "@/shared/hooks/use-locale-router";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import {
  BookOpenIcon,
  CreditCard01Icon,
  FileCheckIcon,
  FileDocumentIcon,
  MoreGridBigIcon,
  UserCircleIcon,
  UsersGroupIcon,
} from "@/shared/icons";
import { useAuthStore } from "@/shared/stores/auth";
import styles from "./profile-sidebar.module.scss";

const initials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => Array.from(part)[0])
    .join("")
    .toLocaleUpperCase();

export const ProfileSidebar = () => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.profileOverview,
  });
  const { buildPath } = useLocaleRouter();
  const currentUser = useAuthStore((state) => state.currentUser);
  const displayName =
    currentUser?.fullName.trim() ||
    currentUser?.userName ||
    currentUser?.email ||
    "";

  return (
    <aside className={styles.sidebar}>
      <div className={styles.identity}>
        <Avatar
          aria-label={displayName}
          className={styles.avatar}
          size={{
            xs: 35,
            sm: 37,
            md: 50,
            lg: 115,
            xl: 116,
            xxl: 118,
            xxxl: 120,
          }}
          src={currentUser?.avatarUrl || undefined}
        >
          {initials(displayName)}
        </Avatar>
        <strong className={styles.name}>{displayName}</strong>
        <span className={styles.email}>{currentUser?.email}</span>
      </div>
      <nav aria-label={t("sidebar.label")} className={styles.sideNav}>
        <Tooltip
          title={t("sidebar.overview")}
          placement="top"
          mouseEnterDelay={0.1}
        >
          <NavLink
            className={({ isActive }) =>
              isActive ? styles.activeNavItem : styles.navItem
            }
            end
            to={buildPath("/profile")}
          >
            <MoreGridBigIcon aria-hidden focusable={false} />
            <span className={styles.navText}>{t("sidebar.overview")}</span>
          </NavLink>
        </Tooltip>
        <Tooltip
          title={t("sidebar.information")}
          placement="top"
          mouseEnterDelay={0.1}
        >
          <NavLink
            className={({ isActive }) =>
              isActive ? styles.activeNavItem : styles.navItem
            }
            to={buildPath("/profile/information")}
          >
            <UserCircleIcon aria-hidden focusable={false} />
            <span className={styles.navText}>{t("sidebar.information")}</span>
          </NavLink>
        </Tooltip>
        <Tooltip
          title={t("sidebar.courses")}
          placement="top"
          mouseEnterDelay={0.1}
        >
          <NavLink
            className={({ isActive }) =>
              isActive ? styles.activeNavItem : styles.navItem
            }
            to={buildPath("/profile/courses")}
          >
            <BookOpenIcon aria-hidden focusable={false} />
            <span className={styles.navText}>{t("sidebar.courses")}</span>
          </NavLink>
        </Tooltip>
        <Tooltip
          title={t("sidebar.exams")}
          placement="top"
          mouseEnterDelay={0.1}
        >
          <NavLink
            className={({ isActive }) =>
              isActive ? styles.activeNavItem : styles.navItem
            }
            to={buildPath("/profile/exams")}
          >
            <FileDocumentIcon aria-hidden focusable={false} />
            <span className={styles.navText}>{t("sidebar.exams")}</span>
          </NavLink>
        </Tooltip>
        <Tooltip
          title={t("sidebar.certificates")}
          placement="top"
          mouseEnterDelay={0.1}
        >
          <NavLink
            className={({ isActive }) =>
              isActive ? styles.activeNavItem : styles.navItem
            }
            to={buildPath("/profile/certificates")}
          >
            <FileCheckIcon aria-hidden focusable={false} />
            <span className={styles.navText}>{t("sidebar.certificates")}</span>
          </NavLink>
        </Tooltip>
        <Tooltip
          title={t("sidebar.payments")}
          placement="top"
          mouseEnterDelay={0.1}
        >
          <NavLink
            className={({ isActive }) =>
              isActive ? styles.activeNavItem : styles.navItem
            }
            to={buildPath("/profile/payments")}
          >
            <CreditCard01Icon aria-hidden focusable={false} />
            <span className={styles.navText}>{t("sidebar.payments")}</span>
          </NavLink>
        </Tooltip>
        <Tooltip
          title={t("sidebar.documents")}
          placement="top"
          mouseEnterDelay={0.1}
        >
          <NavLink
            className={({ isActive }) =>
              isActive ? styles.activeNavItem : styles.navItem
            }
            to={buildPath("/profile/documents")}
          >
            <FileCheckIcon aria-hidden focusable={false} />
            <span className={styles.navText}>{t("sidebar.documents")}</span>
          </NavLink>
        </Tooltip>
        <Tooltip
          title={t("sidebar.becomeInstructor")}
          placement="top"
          mouseEnterDelay={0.1}
        >
          <NavLink
            className={({ isActive }) =>
              isActive ? styles.activeNavItem : styles.navItem
            }
            to={buildPath("/profile/instructor-application")}
          >
            <UsersGroupIcon aria-hidden focusable={false} />
            <span className={styles.navText}>
              {t("sidebar.becomeInstructor")}
            </span>
          </NavLink>
        </Tooltip>
      </nav>
    </aside>
  );
};
