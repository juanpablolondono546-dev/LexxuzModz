import { AppState } from '../types';

export const PRESET_IMAGES = [
  {
    label: 'Óptica Precisión',
    url: '/src/assets/images/panel_precision_core_1797462082942.jpg',
  },
  {
    label: 'Motor Rendimiento',
    url: '/src/assets/images/panel_fps_optimizer_1797462084748.jpg',
  },
  {
    label: 'Escudo Seguridad',
    url: '/src/assets/images/panel_security_vault_1797462082508.jpg',
  },
  {
    label: 'Control Macro',
    url: '/src/assets/images/panel_tactical_macro_1797462082473.jpg',
  },
  {
    label: 'Hardware Showcase',
    url: '/src/assets/images/hero_panel_showcase_1797462083151.jpg',
  },
  {
    label: 'Infraestructura Cloud',
    url: '/src/assets/images/ad_banner_hosting_1797462083476.jpg',
  },
];

export const DEFAULT_APP_STATE: AppState = {
  settings: {
    storeName: 'LEXXUZ',
    welcomeEnabled: true,
    welcomeTitle: 'Bienvenidos a LexxuzModzs',
    heroHeadline: 'Paneles digitales de precisión para entornos competitivos.',
    heroSubheadline:
      'Licencias verificadas, actualizaciones constantes y activación directa con soporte técnico prioritario.',
    badgeType: 'blue',
    adminPassword: 'admin123',
    supportWhatsApp: '573027240958',
    nequiHolder: 'Juan Londoño',
    nequiNumber: '302 724 0958',
    globalModes: {
      maintenance: {
        enabled: false,
        message:
          'Estamos aplicando mejoras programadas en la infraestructura de entrega y validación de licencias. Volveremos en pocos minutos.',
      },
      serverDisabled: {
        enabled: false,
        message:
          'Los servidores centrales de autenticación se encuentran temporalmente desactivados por mantenimiento técnico.',
      },
      appDisabled: {
        enabled: false,
        message:
          'El acceso público a la plataforma ha sido pausado temporalmente por el administrador.',
      },
    },
    monetization: {
      adsEnabled: true,
      adblockDetectorEnabled: true,
      simulateAdblock: false,
      banners: [
        {
          id: 'banner-main',
          enabled: true,
          sponsor: 'Patrocinado · CloudNode Latam',
          title: 'Servidores dedicados NVMe con baja latencia en Colombia y Miami',
          description:
            'Protección DDoS incluida y despliegue inmediato para comunidades y proyectos privados.',
          ctaLabel: 'Explorar planes',
          ctaUrl: 'https://example.com',
          imageUrl: '/src/assets/images/ad_banner_hosting_1797462083476.jpg',
        },
      ],
    },
  },
  panels: [
    {
      id: 'panel-core-x',
      title: 'Core Precision X',
      description:
        'Panel de calibración avanzada con perfiles dinámicos, baja latencia de respuesta y guardado rápido en la nube.',
      category: 'Control',
      version: 'v4.2',
      price: 65000,
      imageUrl: '/src/assets/images/panel_precision_core_1797462082942.jpg',
      downloadUrl: 'https://example.com/descargas/core-precision-x',
      serverActive: true,
      featured: true,
    },
    {
      id: 'panel-fps-ultra',
      title: 'Velocity FPS Engine',
      description:
        'Optimización profunda de procesos en segundo plano, prioridad de red y estabilización de frametime sin sobrecarga.',
      category: 'Rendimiento',
      version: 'v3.8',
      price: 45000,
      imageUrl: '/src/assets/images/panel_fps_optimizer_1797462084748.jpg',
      downloadUrl: 'https://example.com/descargas/velocity-fps',
      serverActive: true,
      featured: true,
    },
    {
      id: 'panel-vault-shield',
      title: 'Aegis HWID Vault',
      description:
        'Módulo de protección de identidad de sistema, limpieza de rastros temporales y verificación cifrada de sesiones.',
      category: 'Seguridad',
      version: 'v2.9',
      price: 85000,
      imageUrl: '/src/assets/images/panel_security_vault_1797462082508.jpg',
      downloadUrl: 'https://example.com/descargas/aegis-vault',
      serverActive: true,
      featured: false,
    },
    {
      id: 'panel-macro-studio',
      title: 'Tactile Macro Suite',
      description:
        'Editor visual de secuencias por milisegundos con perfiles intercambiables mediante atajos de teclado personalizados.',
      category: 'Utilidad',
      version: 'v5.0',
      price: 52000,
      imageUrl: '/src/assets/images/panel_tactical_macro_1797462082473.jpg',
      downloadUrl: 'https://example.com/descargas/tactile-macro',
      serverActive: true,
      featured: false,
    },
  ],
  updates: [
    {
      id: 'upd-1',
      title: 'Actualización de motor y estabilidad de red',
      version: 'v4.2.1',
      date: '2026-12-15',
      changes:
        'Se optimizó la sincronización de perfiles en Core Precision X, se redujo el consumo de memoria en un 18% y se añadió reconexión automática ante cortes breves.',
      durationSeconds: 12,
      buttons: [
        { id: 'btn-1', label: 'Ver cambios', action: 'updates' },
        { id: 'btn-2', label: 'Entendido', action: 'dismiss' },
      ],
    },
    {
      id: 'upd-2',
      title: 'Parche de compatibilidad Windows 11 24H2',
      version: 'v3.8.0',
      date: '2026-12-10',
      changes:
        'Compatibilidad completa en Velocity FPS Engine y Tactile Macro Suite con las últimas compilaciones del sistema y nuevo selector de perfiles rápidos.',
      durationSeconds: 10,
      buttons: [{ id: 'btn-3', label: 'Entendido', action: 'dismiss' }],
    },
  ],
  orders: [
    {
      id: 'ORD-9041',
      panelId: 'panel-core-x',
      panelTitle: 'Core Precision X',
      amount: 65000,
      buyerName: 'Mateo Vargas',
      buyerContact: '+57 311 482 9012',
      paymentMethod: 'Nequi',
      reference: 'M8492014',
      status: 'Aprobado',
      createdAt: '2026-12-15T14:22:00',
    },
    {
      id: 'ORD-9042',
      panelId: 'panel-fps-ultra',
      panelTitle: 'Velocity FPS Engine',
      amount: 45000,
      buyerName: 'Sofía Restrepo',
      buyerContact: 'sofia.r@correo.co',
      paymentMethod: 'Tarjeta',
      reference: 'VISA •••• 4821',
      status: 'Pendiente',
      createdAt: '2026-12-16T11:05:00',
    },
  ],
  blurredAds: [
    {
      id: 'blur-ad-1',
      enabled: true,
      placement: 'inline',
      kicker: 'COMUNICADO OFICIAL · LEXXUZ',
      title: 'Nuevos paneles activos con entrega inmediata',
      texts: [
        'Todos los módulos cuentan con soporte técnico directo y actualizaciones automáticas.',
        'Puedes editar este anuncio, agregar más líneas de texto o crear nuevos fondos difuminados desde tu Panel de Admin.',
      ],
      blurLevel: 'xl',
      accentColor: '#38bdf8',
      imageUrl: '/src/assets/images/hero_panel_showcase_1797462083151.jpg',
      buttonLabel: 'Ver catálogo',
      buttonUrl: '#catalogo',
      createdAt: '2026-12-16',
    },
  ],
  bans: [],
  usernameBans: [],
  visitors: [],
  supportTickets: [],
  activeAnnouncement: null,
  builderProject: {
    title: 'Menú Flotante LEXXUZ v1',
    isFloatingMode: true,
    apkName: 'LEXXUZ_Menu_v4.apk',
    apkUrl: 'https://www.mediafire.com/file/lexxuz_menu_v4.apk/file',
    activeSheetId: 'sheet-1',
    sheets: [
      {
        id: 'sheet-1',
        name: 'Hoja 1',
        elements: [
          {
            id: 'el-1',
            type: 'text',
            label: 'Encabezado',
            textValue: 'Acceso al Panel LEXXUZ',
            bindingPath: 'texto.titulo.principal',
          },
          {
            id: 'el-2',
            type: 'access_user',
            label: 'Usuario',
            textValue: '',
            placeholder: 'Ingresa tu usuario...',
            bindingPath: 'texto.acceso.user.type',
          },
          {
            id: 'el-3',
            type: 'access_key',
            label: 'Key de Licencia',
            textValue: '',
            placeholder: 'LEXXUZ-XXXX-XXXX',
            bindingPath: 'texto.acceso.key.type',
          },
          {
            id: 'el-4',
            type: 'button',
            label: 'Validar Acceso',
            textValue: 'Validar User y Key',
            bindingPath: 'accion.validar.acceso',
            scriptAction: 'validateAccess',
            targetSheetId: 'sheet-2',
          },
        ],
      },
      {
        id: 'sheet-2',
        name: 'Hoja 2',
        elements: [
          {
            id: 'el-5',
            type: 'text',
            label: 'Título Hoja 2',
            textValue: 'Controles del Menú Flotante',
            bindingPath: 'texto.hoja2.titulo',
          },
          {
            id: 'el-6',
            type: 'bar',
            label: 'Sensibilidad / Potencia',
            textValue: '75',
            valueNumber: 75,
            bindingPath: 'barra.potencia.valor',
            accentColor: '#38bdf8',
          },
          {
            id: 'el-7',
            type: 'switch',
            label: 'Activar optimización en vivo',
            textValue: 'Activado',
            valueBoolean: true,
            bindingPath: 'opcion.optimizacion.activa',
          },
          {
            id: 'el-8',
            type: 'apk_button',
            label: 'Descargar APK (MediaFire)',
            textValue: 'Descargar LEXXUZ_Menu_v4.apk',
            url: 'https://www.mediafire.com/file/lexxuz_menu_v4.apk/file',
            bindingPath: 'enlace.apk.mediafire',
          },
        ],
      },
    ],
  },
  scripts: [
    {
      id: 'scr-1',
      name: 'Menú Flotante APK + Validación Key',
      language: 'JavaScript',
      apkUrl: 'https://www.mediafire.com/file/lexxuz_menu_v4.apk/file',
      floatingEnabled: true,
      updatedAt: '2026-12-16',
      code: `// Script generado por LEXXUZ Builder
const acceso = {
  userPath: "texto.acceso.user.type",
  keyPath: "texto.acceso.key.type",
  apkMediaFire: "https://www.mediafire.com/file/lexxuz_menu_v4.apk/file"
};

function validarCredenciales(user, key) {
  return user.trim().length > 0 && key.startsWith("LEXXUZ-");
}`,
    },
  ],
  accessKeys: [
    {
      id: 'key-1',
      user: 'vip_carlos',
      key: 'LEXXUZ-8492-PRO',
      assignedPanel: 'Core Precision X',
      expiresAt: '2027-03-15',
      active: true,
      userBinding: 'texto.acceso.user.type',
      keyBinding: 'texto.acceso.key.type',
    },
    {
      id: 'key-2',
      user: 'demo_user',
      key: 'LEXXUZ-2026-TEST',
      assignedPanel: 'LEXXUZ_Menu_v4.apk',
      expiresAt: '2026-12-31',
      active: true,
      userBinding: 'texto.acceso.user.type',
      keyBinding: 'texto.acceso.key.type',
    },
  ],
  showFloatingMenuOnStore: false,
};
