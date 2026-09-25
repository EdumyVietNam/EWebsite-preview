import { Button, type ButtonProps } from "@/shared/components/button/button";
import { ArrowLeftMDIcon } from "@/shared/icons";
import styles from "./course-back-button.module.scss";

export const CourseBackButton = ({
  children,
  className,
  icon = <ArrowLeftMDIcon aria-hidden focusable={false} />,
  ...props
}: ButtonProps) => (
  <Button
    {...props}
    className={[styles.button, className].filter(Boolean).join(" ")}
    icon={icon}
    type="text"
  >
    {children}
  </Button>
);
