import { ConfigProvider, theme } from "antd";
import type { FC, ReactNode } from "react";
import {
  ColorTokens,
  ControlTokens,
  TypographyTokens,
} from "@/shared/constants/design-tokens";

interface ThemeProviderProps {
  children: ReactNode;
}

export const ThemeProvider: FC<ThemeProviderProps> = ({ children }) => (
  <ConfigProvider
    theme={{
      algorithm: theme.defaultAlgorithm,
      token: {
        colorPrimary: ColorTokens.primary[500],
        colorInfo: ColorTokens.info[500],
        colorSuccess: ColorTokens.success[500],
        colorWarning: ColorTokens.warning[500],
        colorError: ColorTokens.error[500],
        colorText: ColorTokens.text.primary,
        colorTextSecondary: ColorTokens.text.secondary,
        colorTextPlaceholder: ColorTokens.text.placeholder,
        colorTextDisabled: ColorTokens.text.disabled,
        colorBgBase: ColorTokens.background.primary,
        colorBgContainer: ColorTokens.surface.default,
        colorBgContainerDisabled: ColorTokens.surface.disabled,
        colorBorder: ColorTokens.border.default,
        colorBorderSecondary: ColorTokens.border.light,
        colorPrimaryHover: ColorTokens.primary[400],
        colorPrimaryActive: ColorTokens.primary[600],
        fontFamily: TypographyTokens.fontFamily.sans,
        fontSize: TypographyTokens.body.normal.regular.fontSize,
        lineHeight: 1.4,
        fontWeightStrong: TypographyTokens.fontWeight.bold,
        borderRadius: ControlTokens.borderRadius,
        borderRadiusLG: ControlTokens.borderRadius,
        controlHeight: ControlTokens.height.medium,
        controlHeightSM: ControlTokens.height.small,
        controlHeightLG: ControlTokens.height.large,
        controlOutlineWidth: ControlTokens.focusRingWidth,
        fontSizeHeading1: TypographyTokens.heading.h1.fontSize,
        fontSizeHeading2: TypographyTokens.heading.h2.fontSize,
        fontSizeHeading3: TypographyTokens.heading.h3.fontSize,
        fontSizeHeading4: TypographyTokens.heading.h4.fontSize,
        fontSizeHeading5: TypographyTokens.heading.h5.fontSize,
        lineHeightHeading1: 1.1,
        lineHeightHeading2: 1.1,
        lineHeightHeading3: 1.1,
        lineHeightHeading4: 1.1,
        lineHeightHeading5: 1.1,
      },
      components: {
        Input: {
          activeBorderColor: ColorTokens.border.focus,
          activeShadow: `0 0 0 ${ControlTokens.focusRingWidth}px ${ColorTokens.primary[100]}`,
          errorActiveShadow: `0 0 0 ${ControlTokens.focusRingWidth}px ${ColorTokens.error[100]}`,
          hoverBorderColor: ColorTokens.border.strong,
          paddingInline: ControlTokens.paddingInline,
          warningActiveShadow: `0 0 0 ${ControlTokens.focusRingWidth}px ${ColorTokens.warning[100]}`,
        },
        Select: {
          activeBorderColor: ColorTokens.border.focus,
          activeOutlineColor: ColorTokens.primary[100],
          hoverBorderColor: ColorTokens.border.strong,
          multipleItemBg: ColorTokens.surface.hover,
          multipleItemBorderColor: ColorTokens.border.default,
          optionActiveBg: ColorTokens.surface.hover,
          optionSelectedBg: ColorTokens.surface.active,
          optionSelectedColor: ColorTokens.text.primary,
          optionSelectedFontWeight: TypographyTokens.fontWeight.regular,
        },
        DatePicker: {
          activeBorderColor: ColorTokens.border.focus,
          activeShadow: `0 0 0 ${ControlTokens.focusRingWidth}px ${ColorTokens.primary[100]}`,
          errorActiveShadow: `0 0 0 ${ControlTokens.focusRingWidth}px ${ColorTokens.error[100]}`,
          hoverBorderColor: ColorTokens.border.strong,
          paddingInline: ControlTokens.paddingInline,
          warningActiveShadow: `0 0 0 ${ControlTokens.focusRingWidth}px ${ColorTokens.warning[100]}`,
        },
        Radio: {
          buttonCheckedBg: ColorTokens.surface.active,
          buttonSolidCheckedActiveBg: ColorTokens.primary[600],
          buttonSolidCheckedBg: ColorTokens.primary[500],
          buttonSolidCheckedHoverBg: ColorTokens.primary[400],
        },
        Switch: {
          handleBg: ColorTokens.surface.default,
          trackHeight: ControlTokens.switch.height,
          trackHeightSM: ControlTokens.switch.heightSmall,
          trackMinWidth: ControlTokens.switch.minWidth,
          trackMinWidthSM: ControlTokens.switch.minWidthSmall,
        },
      },
    }}
  >
    {children}
  </ConfigProvider>
);
