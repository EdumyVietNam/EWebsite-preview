import { Link } from "react-router-dom";
import { ChevronRightMDIcon } from "@/shared/icons";
import styles from "./app-breadcrumb.module.scss";

export interface BreadcrumbItem {
  label: string;
  to?: string;
}

interface AppBreadcrumbProps {
  ariaLabel: string;
  items: readonly BreadcrumbItem[];
  variant?: "default" | "compact";
}

export const AppBreadcrumb = ({
  ariaLabel,
  items,
  variant = "default",
}: AppBreadcrumbProps) => {
  if (items.length === 0) return null;

  return (
    <nav
      aria-label={ariaLabel}
      className={`${styles.breadcrumb} ${variant === "compact" ? styles.compact : ""}`}
    >
      <ol>
        {items.map((item, index) => {
          const isCurrent = index === items.length - 1;

          return (
            <li key={`${item.label}-${index}`}>
              {index > 0 && (
                <ChevronRightMDIcon
                  aria-hidden="true"
                  className={styles.separator}
                  focusable={false}
                />
              )}
              {isCurrent || !item.to ? (
                <span aria-current={isCurrent ? "page" : undefined}>
                  {item.label}
                </span>
              ) : (
                <Link to={item.to}>{item.label}</Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
};
