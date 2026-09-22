import type { ReactNode } from "react";
import { ProfileSidebar } from "../navigation/profile-sidebar";
import styles from "./profile-collection-layout.module.scss";

interface ProfileCollectionLayoutProps {
  title: string;
  description: string;
  children: ReactNode;
  headingAction?: ReactNode;
}

export const ProfileCollectionLayout = ({
  title,
  description,
  children,
  headingAction,
}: ProfileCollectionLayoutProps) => (
  <div className={styles.page}>
    <div className={styles.layout}>
      <ProfileSidebar />
      <section className={styles.main}>
        <header className={styles.heading}>
          <div>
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
