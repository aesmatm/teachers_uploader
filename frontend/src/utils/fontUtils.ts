import type { i18n as I18nType } from 'i18next';

export const getFontClass = (i18n: I18nType): string => {
  return i18n.language === 'ar' ? 'font-cairo' : '';
};

export const getFontStyle = (i18n: I18nType): React.CSSProperties | undefined => {
  return i18n.language === 'ar' ? { fontFamily: 'Cairo, sans-serif' } : undefined;
};




