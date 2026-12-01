export const common = {
  appName: "TecVerde",
  campus: "Tec campus Matamoros",
  skipLink: "Saltar al contenido",
  goHome: "Volver al inicio",
  retry: "Intentar de nuevo",
  loading: "Cargando",
  separator: " · ",
  home: {
    title: "Cuidemos nuestro campus",
    description:
      "Avisa a mantenimiento de una falla en el campus en un minuto, o ayuda a que los animales que viven aquí encuentren hogar.",
    trustLabel: "Así de fácil",
    trust: {
      noAccount: "Sin crear cuenta",
      anonymous: "Anónimo si lo prefieres",
      quick: "Listo en un minuto",
    },
    report: "Reportar un problema",
    adopt: "Adoptar un animal",
    quickTitle: "Reporte rápido",
    quickDescription: "Toca el tipo de problema y te llevamos directo al formulario.",
    quickOther: {
      label: "Otro problema",
      hint: "Luminarias, mobiliario, áreas verdes y más",
    },
    mine: "¿Ya enviaste un reporte? Consulta su estado",
    how: {
      title: "¿Cómo funciona?",
      description: "Sin registros ni trámites. Así llega tu reporte a quien puede resolverlo.",
      steps: [
        {
          title: "Cuéntanos qué pasa",
          body: "Elige el problema y el edificio, y agrega una referencia del lugar. Si puedes, sube una foto.",
        },
        {
          title: "Mantenimiento lo atiende",
          body: "El equipo recibe tu reporte al momento, le asigna prioridad y lo canaliza con la persona responsable.",
        },
        {
          title: "Sigue el avance",
          body: "Consulta el estado en «Mis reportes» desde este dispositivo. Si dejas tu correo, te avisamos cuando cambie.",
        },
      ],
    },
    adoptCallout: {
      title: "Ayúdalos a encontrar hogar",
      description:
        "En el campus viven perros y gatos que buscan familia. Conoce a los que están en adopción o publica el perfil de uno que lo necesite; el equipo de moderación revisa cada publicación.",
      browse: "Ver animales",
      post: "Publicar un animal",
    },
    postPet: "¿Conoces a un animal del campus que necesita hogar? Publícalo",
    faq: {
      title: "Preguntas frecuentes",
      items: [
        {
          question: "¿Necesito crear una cuenta?",
          answer:
            "No. Cualquier persona puede reportar un problema o solicitar una adopción sin registrarse. Las cuentas son solo para el personal del campus.",
        },
        {
          question: "¿Mi reporte es anónimo?",
          answer:
            "Sí, a menos que decidas dejar tu nombre o correo. Esos datos solo los ve el personal autorizado y nunca se publican.",
        },
        {
          question: "¿Cómo sé si ya atendieron mi reporte?",
          answer:
            "Abre «Mis reportes» desde el mismo dispositivo o usa el enlace privado que te damos al enviarlo. Si dejaste tu correo y lo confirmaste, te avisamos cuando cambie el estado.",
        },
        {
          question: "Alguien ya reportó el mismo problema, ¿qué hago?",
          answer:
            "Al elegir el problema y el edificio te mostramos los reportes abiertos parecidos. Toca «Yo también» para sumarte en lugar de enviar uno nuevo; así mantenimiento sabe que afecta a más personas.",
        },
        {
          question: "¿Cómo adopto a un animal?",
          answer:
            "Elige un animal en la galería y toca «Quiero adoptar». Después de confirmar tu correo, la persona que lo publicó y el equipo de moderación reciben tu solicitud y te contactan.",
        },
        {
          question: "¿Puedo reportar una emergencia?",
          answer:
            "No. TecVerde es para fallas de mantenimiento y limpieza. Si alguien está en riesgo, avisa de inmediato a seguridad del campus.",
        },
      ],
    },
  },
  footer: {
    label: "Enlaces del pie de página",
    tagline: "Hecho para la comunidad del Tec campus Matamoros.",
    privacy: "Aviso de privacidad",
    staff: "Acceso del personal",
  },
  verify: {
    title: "Confirma tu correo",
    description: "Confirma que este correo te pertenece para recibir avisos de TecVerde.",
    confirm: "Confirmar mi correo",
    pending: "Confirmando…",
    invalidTitle: "Este enlace ya no es válido",
    invalid: "El enlace venció o ya se usó. Si necesitas otro, vuelve a enviar el formulario.",
    unavailable: "No pudimos confirmar tu correo en este momento. Inténtalo de nuevo.",
    done: {
      verify_report_email: "Listo. Te avisaremos por correo cuando cambie el estado de tu reporte.",
      verify_pet_post:
        "Listo. Tu publicación pasó a revisión del equipo de moderación. Te avisaremos por correo cuando se publique.",
      verify_adoption_request:
        "Listo. Enviamos tu solicitud a la persona que publicó al animal y al equipo de moderación.",
    },
  },
  offline: {
    title: "Sin conexión",
    description:
      "No hay conexión a internet. Revisa tu red e inténtalo de nuevo. Las páginas que ya visitaste pueden seguir disponibles.",
    retry: "Reintentar",
  },
  install: {
    title: "Instala TecVerde",
    ios: "En iPhone, toca Compartir y luego «Agregar a inicio» para usar TecVerde como app.",
    dismiss: "Ocultar",
  },
  push: {
    enable: "Activar notificaciones",
    disable: "Desactivar notificaciones",
    enabled: "Notificaciones activas en este navegador.",
    denied: "Las notificaciones están bloqueadas. Actívalas en la configuración del navegador.",
    unsupported:
      "Este navegador no admite notificaciones. En iPhone, instala TecVerde en tu pantalla de inicio.",
    failed: "No pudimos activar las notificaciones. Inténtalo de nuevo.",
    reporterHint: "Recibe un aviso en este dispositivo cuando cambie el estado de tus reportes.",
    staffTitle: "Notificaciones del navegador",
    staffHint: "Recibe avisos de nuevos reportes o publicaciones pendientes según tu rol.",
    reportUpdate: (number: number, status: string) => ({
      title: `Reporte #${number}`,
      body: `Tu reporte cambió a «${status}».`,
    }),
    newReport: (number: number, category: string) => ({
      title: "Nuevo reporte",
      body: `Reporte #${number}: ${category}`,
    }),
    pendingPost: (name: string) => ({
      title: "Publicación pendiente",
      body: `La publicación de ${name} espera revisión.`,
    }),
  },
  telegram: {
    newReportHeading: (number: number) => `Nuevo reporte #${number}`,
    categoryLabel: "Categoría",
    priorityLabel: "Prioridad",
    locationLabel: "Ubicación",
    descriptionLabel: "Descripción",
    photosLabel: "Fotos",
    photosCount: (count: number) => (count === 1 ? "1 foto adjunta" : `${count} fotos adjuntas`),
    photosPreviewCount: (count: number) => `${count} fotos adjuntas (se muestra la primera)`,
    openReport: "Abrir reporte",
    linkLabel: "Enlace",
  },
  ui: {
    title: "Galería de componentes",
    description: "Estados y componentes de TecVerde.",
    reports: "Estados de reportes",
    pets: "Estados de adopción",
    empty: "Estado vacío",
    loading: "Estado de carga",
  },
} as const;
