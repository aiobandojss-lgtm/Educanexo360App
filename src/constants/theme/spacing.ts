// Sistema de espaciado consistente para EDUCANEXO360
export const spacing = {
  // Espaciado base
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 40,
  "2xl": 24,
  "3xl": 32,
  "4xl": 40,
  "5xl": 48,
  "6xl": 64,
  "7xl": 80,
  "8xl": 96,
  "9xl": 128,

  // Espaciado para componentes específicos
  component: {
    // Padding interno de contenedores
    containerPadding: 24,
    cardPadding: 20,
    smallCardPadding: 16,

    // Márgenes entre elementos
    sectionMargin: 24,
    itemMargin: 16,
    smallItemMargin: 12,

    // Espaciado de formularios
    inputMargin: 16,
    buttonMargin: 20,

    // Bottom tab y navegación
    bottomTabHeight: 65,
    bottomTabHeightIOS: 85,
    headerHeight: 60,

    // Floating Action Button
    fabMargin: 16,
    fabBottom: 80, // Para evitar solaparse con bottom tabs
  },

  // Espaciado de diseño
  layout: {
    screenPadding: 24,
    sideMargin: 20,
    listItemSpacing: 12,
    cardSpacing: 16,
    gridGap: 16,
  },
};

// Radios de borde
export const borderRadius = {
  none: 0,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  "2xl": 24,
  "3xl": 32,
  full: 9999,

  // Radios específicos para componentes
  component: {
    button: 16,
    card: 20,
    smallCard: 16,
    input: 12,
    avatar: 50, // Porcentaje del tamaño
    badge: 8,
    fab: 28,
  },
};

// Dimensiones estándar
export const dimensions = {
  // Tamaños de botones
  button: {
    small: { height: 36, paddingHorizontal: 16 },
    medium: { height: 44, paddingHorizontal: 20 },
    large: { height: 52, paddingHorizontal: 24 },
  },

  // Tamaños de inputs
  input: {
    height: 48,
    paddingHorizontal: 16,
  },

  // Tamaños de avatares
  avatar: {
    small: 32,
    medium: 40,
    large: 48,
    xl: 64,
    "2xl": 80,
  },

  // Tamaños de íconos
  icon: {
    xs: 12,
    sm: 16,
    md: 20,
    lg: 24,
    xl: 32,
    "2xl": 40,
  },

  // FAB
  fab: {
    size: 56,
    mini: 40,
  },

  // Header heights
  header: {
    default: 60,
    large: 80,
    compact: 50,
  },
};
