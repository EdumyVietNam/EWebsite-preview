import type {
  ComponentRef,
  PropsWithChildren,
  RefAttributes,
} from "react";
import {
  InputNumber as AntInputNumber,
  type InputNumberProps,
} from "antd";
import styles from "./app-input-number.module.scss";

export type AppInputNumberProps<ValueType extends string | number = number> =
  InputNumberProps<ValueType>;

export type AppInputNumberRef = ComponentRef<typeof AntInputNumber>;

const appInputNumberBase = <ValueType extends string | number = number>({
  className,
  ...props
}: PropsWithChildren<AppInputNumberProps<ValueType>> &
  RefAttributes<AppInputNumberRef>) => (
  <AntInputNumber<ValueType>
    {...props}
    className={[styles.inputNumber, className].filter(Boolean).join(" ")}
  />
);

/** Ant Design InputNumber with EDUMY typography and form-width defaults. */
export const AppInputNumber = appInputNumberBase;
