/** Sidebar-only behavior: the Settings footer entry and the native settings opener. */

const LOCALE_NS = 'dsh-my-one-dark.sidebar';
const LOCALE_DICTS = {
  zh: { settings: '设置' },
  en: { settings: 'Settings' },
  ja: { settings: '設定' },
  es: { settings: 'Configuración' },
  fr: { settings: 'Paramètres' },
  de: { settings: 'Einstellungen' },
  ru: { settings: 'Настройки' },
  pt: { settings: 'Configurações' },
};

/** The settings shell exposes its shared instance through the active slot store. */
export function registerSidebar(ctx, React) {
  const h = React.createElement;
  const SettingsFooterButton = props => h('button', {
    type: 'button',
    className: 'odpd-sidebar-settings',
    'data-odpd-sidebar-settings': '',
    'data-odpd-wide': props.wide ? 'true' : 'false',
    'aria-label': props.t('settings'),
    'aria-haspopup': 'dialog',
    onClick: () => {
      const [settings] = ctx.slots.entriesOfSlot('sidebar.settings');
      settings?.store?.create().actions.open?.();
    },
  },
  h('svg', { width: 16, height: 16, 'data-icon': 'dsw-icon-settings-outline-regular', 'aria-hidden': 'true' },
    h('use', { href: '#dsw-icon-settings-outline-regular' })),
  h('span', { className: 'odpd-sidebar-settings-label' }, props.t('settings')));

  ctx.effect(() => ctx.locale.register(LOCALE_NS, LOCALE_DICTS), 'my-one-dark: sidebar locale');
  ctx.slots.inject('sidebar.footer.action', () => ctx.slots.register({
    name: 'sidebar.footer.action',
    id: 'odpd-sidebar-settings',
    order: 0,
    locale: LOCALE_NS,
  }, SettingsFooterButton));
}
