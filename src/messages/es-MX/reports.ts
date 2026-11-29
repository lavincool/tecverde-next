export const reports = {
  formatNumber: (number: number) => `Reporte #${number}`,
  new: {
    title: "Reportar un problema",
    description: "Avisa al personal de mantenimiento sobre una falla en el campus.",
    catalogEmptyTitle: "El catálogo aún no está listo",
    catalogEmpty: "Por el momento no hay categorías o edificios activos para recibir reportes.",
    unavailableTitle: "No pudimos cargar el formulario",
    unavailable: "El servicio de reportes no está disponible en este momento. Intenta más tarde.",
  },
  topics: {
    restroom: {
      label: "Baños",
      hint: "Papel, agua o limpieza",
      title: "Reportar un problema en los baños",
      description: "Elige qué pasa y en qué baño para que mantenimiento lo atienda pronto.",
      locationPlaceholder: "Ej. Baño de mujeres, planta baja",
      descriptionPlaceholder: "Ej. No hay papel en ningún cubículo desde la mañana.",
    },
    trash: {
      label: "Basura",
      hint: "Botes llenos o basura tirada",
      title: "Reportar basura acumulada",
      description: "Avisa cuando los botes estén llenos o haya basura fuera de su lugar.",
      locationPlaceholder: "Ej. Botes junto a la entrada principal",
      descriptionPlaceholder: "Ej. Los botes están llenos y hay bolsas en el piso.",
    },
    water: {
      label: "Agua",
      hint: "Fugas o llaves abiertas",
      title: "Reportar una fuga o falla de agua",
      description: "Dinos dónde está el problema para cerrar la fuga lo antes posible.",
      locationPlaceholder: "Ej. Bebedero del pasillo, segundo piso",
      descriptionPlaceholder: "Ej. La llave del lavabo no cierra y el agua sale sin parar.",
    },
    air: {
      label: "Aire acondicionado",
      hint: "No enfría, gotea o hace ruido",
      title: "Reportar una falla del aire acondicionado",
      description: "Dinos en qué salón o área falla el aire para que mantenimiento lo revise.",
      locationPlaceholder: "Ej. Salón A-204",
      descriptionPlaceholder: "Ej. El aire está encendido pero no enfría y gotea sobre las mesas.",
    },
  },
  form: {
    categoryLabel: "¿Qué problema encontraste?",
    categoryHint: "Elige la opción que mejor describa la situación.",
    categoryPreselectedHint: "Ya elegimos el tipo de problema. Cámbialo si no es el correcto.",
    showAllCategories: "Ver todas las categorías",
    whereTitle: "¿Dónde está?",
    detailsTitle: "Cuéntanos más",
    buildingLabel: "Edificio o zona",
    buildingPlaceholder: "Selecciona un edificio o zona",
    locationLabel: "Referencia del lugar",
    locationPlaceholder: "Ej. Baño de hombres del segundo piso, frente al salón A-204",
    locationHint: "Ayuda a mantenimiento a ubicar el punto exacto.",
    descriptionLabel: "Descripción del problema",
    descriptionPlaceholder: "Cuéntanos qué sucede o qué necesita atención.",
    descriptionHint: "Incluye detalles útiles sin agregar datos sensibles.",
    optionalTitle: "Recibir avisos por correo (opcional)",
    optionalHint:
      "Tu reporte es anónimo. Si dejas tu correo, te avisamos cuando cambie su estado y el personal podrá contactarte.",
    reporterNameLabel: "Nombre (opcional)",
    reporterNamePlaceholder: "Tu nombre",
    reporterEmailLabel: "Correo electrónico (opcional)",
    reporterEmailPlaceholder: "nombre@ejemplo.com",
    submit: "Enviar reporte",
    submitting: "Enviando reporte…",
    submitHint: "Mantenimiento lo recibe en cuanto lo envías.",
    submitAnother: "Enviar otro reporte",
    characterCount: (current: number, max: number) => `${current} / ${max}`,
    invalidForm: "Revisa los campos marcados antes de enviar.",
    unavailable: "No pudimos guardar tu reporte en este momento. Inténtalo de nuevo.",
    fieldErrors: {
      categoryId: "Selecciona una categoría válida.",
      buildingId: "Selecciona un edificio o zona válidos.",
      locationReference: "Escribe una referencia del lugar de máximo 120 caracteres.",
      description: "Describe el problema en máximo 500 caracteres.",
      reporterName: "El nombre no debe exceder 100 caracteres.",
      reporterEmail: "Escribe un correo electrónico válido.",
    },
    failures: {
      invalid_category: "La categoría seleccionada ya no está disponible. Elige otra opción.",
      invalid_building: "El edificio o zona seleccionado ya no está disponible. Elige otra opción.",
      rate_limited:
        "Has enviado varios reportes seguidos. Espera unos minutos e inténtalo de nuevo.",
    },
    success: {
      title: "¡Gracias! Reporte enviado",
      description: "Tu reporte quedó registrado y el equipo de mantenimiento ya puede consultarlo.",
      nextTitle: "¿Qué sigue?",
      next: [
        "Mantenimiento revisa tu reporte, le asigna prioridad y lo canaliza.",
        "Puedes ver su estado en «Mis reportes» desde este dispositivo.",
        "Para verlo desde otro celular o computadora, guarda tu enlace privado.",
      ],
      trackingLinkLabel: "Enlace privado de seguimiento",
      trackingLinkHint:
        "Guarda este enlace si quieres consultar el avance desde otro dispositivo o navegador. No lo compartas: quien lo tenga podrá ver tu reporte.",
      copyLink: "Copiar enlace",
      shareLink: "Guardar o enviar enlace",
      shareTitle: (number: number) => `Seguimiento del reporte #${number}`,
      copied: "Enlace copiado",
      viewReport: "Ver seguimiento",
      viewMine: "Ir a mis reportes",
      emailSent:
        "Te enviamos un correo para confirmar tu dirección. Después de confirmarla te avisaremos cuando cambie el estado.",
    },
  },
  similar: {
    title: "¿Es alguno de estos?",
    description:
      "Ya hay reportes abiertos de este tipo en el mismo lugar. Si es el mismo problema, confírmalo en lugar de enviar uno nuevo.",
    loading: "Buscando reportes parecidos…",
    confirm: "Yo también",
    confirmLabel: (location: string) => `Yo también lo vi: ${location}`,
    confirmed: "Confirmado",
    own: "Tu reporte",
    continue: "Es otro problema, continuar con mi reporte",
    done: "Gracias. Tu confirmación ayuda a priorizar la atención.",
    backHome: "Volver al inicio",
    age: (createdAt: Date, now: Date) => {
      const days = Math.floor((now.getTime() - createdAt.getTime()) / 86_400_000);
      if (days <= 0) return "Hoy";
      if (days === 1) return "Hace 1 día";
      return `Hace ${days} días`;
    },
    confirmations: (count: number) =>
      count === 0
        ? "Sin confirmaciones"
        : count === 1
          ? "1 confirmación"
          : `${count} confirmaciones`,
    results: {
      confirmed: "Gracias. Registramos tu confirmación.",
      already_confirmed: "Ya habías confirmado este reporte desde este dispositivo.",
      own_report: "Este reporte se envió desde este dispositivo.",
      not_found: "Este reporte ya fue atendido o cerrado.",
      rate_limited: "Has confirmado varios reportes seguidos. Inténtalo más tarde.",
      unavailable: "No pudimos registrar tu confirmación. Inténtalo de nuevo.",
    },
  },
  mine: {
    title: "Mis reportes",
    description:
      "Aquí aparecen los reportes que enviaste desde este dispositivo, sin necesidad de cuenta. Si usaste otro celular o computadora, abre el enlace privado que te dimos al enviarlo.",
    emptyTitle: "Aún no tienes reportes",
    empty:
      "¿Viste algo que necesita arreglo? Repórtalo en un minuto y sigue aquí su avance: abierto, en revisión, en proceso o resuelto.",
    unavailableTitle: "No pudimos cargar tus reportes",
    unavailable: "Intenta recargar la página en unos momentos.",
    newReport: "Reportar un problema",
  },
  detail: {
    title: "Detalle del reporte",
    backToMine: "Volver a mis reportes",
    backToHome: "Volver al inicio",
    newReport: "Enviar otro reporte",
    category: "Categoría",
    building: "Edificio o zona",
    location: "Ubicación",
    priority: "Prioridad",
    createdAt: "Fecha de envío",
    description: "Descripción",
    resolution: "Nota de resolución",
    timeline: "Historial de estado",
    initialEvent: "Reporte recibido",
    locationSummary: (building: string, location: string) => `${building} — ${location}`,
  },
  track: {
    title: "Seguimiento del reporte",
    description: "Consulta el estado actual de tu reporte mediante tu enlace privado.",
    invalidTitle: "No encontramos este reporte",
    invalidDescription: "Verifica que el enlace de seguimiento esté completo o solicita uno nuevo.",
  },
} as const;
