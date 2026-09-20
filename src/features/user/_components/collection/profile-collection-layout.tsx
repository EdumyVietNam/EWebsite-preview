import type { ReactNode } from "react";
import { ProfileSidebar } from "../navigation";
import styles from "./profile-collection-layout.module.scss";

interface ProfileCollectionLayoutProps {
  title: string;
  description: string;
  children: ReactNode;
  eyebrow?: string;
  headingAction?: ReactNode;
}

export const ProfileCollectionLayout = ({
  title,
  description,
  children,
  eyebrow,
  headingAction,
}: ProfileCollectionLayoutProps) => (
  <div className={styles.page}>
    <div className={styles.layout}>
      <ProfileSidebar />
      <section className={styles.main}>
        <header className={styles.heading}>
          <div>
            {eyebrow && <span className={styles.eyebrow}>{eyebrow}</span>}
            <h1>{title}</h1>
            <p>{description}</p>
          </div>
          {headingAction}
        </header>
        {children}
      </section>
    </div>
  </div>
);
