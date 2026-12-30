export const TOPIC_CATEGORIES = [
  {
    id: "speed-up",
    label: "Speed-Up Calculation",
    topics: [
      { id: "tables", title: "Tables", link: "/tables", icon: "table_chart", specimen: "7 × 8", status: "live" },
      { id: "squares", title: "Squares", link: "/squares", icon: "exposure", specimen: "29²", status: "live" },
      { id: "cubes", title: "Cubes", link: "/cubes", icon: "view_in_ar", specimen: "12³", status: "live" },
      { id: "square-roots", title: "Square Roots", link: "/square-roots", icon: "functions", specimen: "√169", status: "live" },
      { id: "cube-roots", title: "Cube Roots", link: "/cube-roots", icon: "calculate", specimen: "∛729", status: "live" },
      { id: "addition", title: "Addition", link: "/addition", icon: "add", specimen: "48 + 37", status: "live" },
      { id: "subtraction", title: "Subtraction", link: "/subtraction", icon: "remove", specimen: "92 − 47", status: "live" },
      { id: "multiplication", title: "Multiplication", link: "/multiplication", icon: "close", specimen: "17 × 14", status: "live" },
      { id: "division", title: "Division", link: "/division", icon: "percent", specimen: "144 ÷ 12", status: "live" },
      { id: "fractions", title: "Fractions & %", link: "/fractions", icon: "pie_chart", specimen: "1/7 = %", status: "live" },
      { id: "divisibility", title: "Divisibility Rules", link: "/divisibility", icon: "fact_check", specimen: "÷ 11", status: "live" },
      { id: "unit-digit", title: "Unit Digit", link: "/unit-digit", icon: "pin", specimen: "7²³", status: "live" },
      { id: "speed-challenge", title: "2-Min Challenge", link: "/speed-challenge", icon: "bolt", specimen: "02:00", status: "live" },
    ],
  },
  {
    id: "quant",
    label: "Quantitative Aptitude",
    topics: [
      { id: "number-system", title: "Number System", link: "/quantitativecards/number-system", icon: "123", status: "coming-soon" },
      { id: "power-indices", title: "Power, Indices & Surds", link: "/quantitativecards/power-indices", icon: "superscript", status: "coming-soon" },
      { id: "simplification", title: "Simplification", link: "/quantitativecards/simplification", icon: "calculate", specimen: "a + b×c", status: "live" },
      { id: "algebra", title: "Algebra", link: "/quantitativecards/algebra", icon: "speed_1_2x", status: "coming-soon" },
      { id: "quadratic-equation", title: "Quadratic Equation", link: "/quantitativecards/quadratic-equation", icon: "science", status: "coming-soon" },
      { id: "lcm-hcf", title: "LCM HCF", link: "/quantitativecards/lcm-hcf", icon: "ruler", status: "coming-soon" },
      { id: "percentage", title: "Percentage", link: "/quantitativecards/percentage", icon: "percent", status: "coming-soon" },
      { id: "profit", title: "Profit & Loss", link: "/quantitativecards/profit", icon: "trending_up", status: "coming-soon" },
      { id: "discount", title: "Discount", link: "/quantitativecards/discount", icon: "sell", status: "coming-soon" },
      { id: "simple-interest", title: "Simple Interest", link: "/quantitativecards/simple-interest", icon: "attach_money", status: "coming-soon" },
      { id: "compound-interest", title: "Compound Interest", link: "/quantitativecards/compound-interest", icon: "monetization_on", status: "coming-soon" },
      { id: "ratio", title: "Ratio & Proportion", link: "/quantitativecards/ratio", icon: "compare_arrows", status: "coming-soon" },
      { id: "age", title: "Age", link: "/quantitativecards/age", icon: "hourglass_empty", status: "coming-soon" },
      { id: "partnership", title: "Partnership", link: "/quantitativecards/partnership", icon: "group", status: "coming-soon" },
      { id: "mixture", title: "Mixture & Alligation", link: "/quantitativecards/mixture", icon: "filter_alt", status: "coming-soon" },
      { id: "time-work", title: "Time & Work", link: "/quantitativecards/time-work", icon: "timer", status: "coming-soon" },
      { id: "work-wages", title: "Work and Wages", link: "/quantitativecards/work-wages", icon: "payments", status: "coming-soon" },
      { id: "pipes-cistern", title: "Pipes & Cistern", link: "/quantitativecards/pipes-cistern", icon: "water_drop", status: "coming-soon" },
      { id: "time-distance", title: "Time & Distance", link: "/quantitativecards/time-distance", icon: "directions", status: "coming-soon" },
      { id: "race", title: "Race", link: "/quantitativecards/race", icon: "flag", status: "coming-soon" },
      { id: "average", title: "Average", link: "/quantitativecards/average", icon: "assessment", status: "coming-soon" },
      { id: "average-speed", title: "Average Speed", link: "/quantitativecards/average-speed", icon: "speed", status: "coming-soon" },
      { id: "boat-stream", title: "Boat & Stream", link: "/quantitativecards/boat-stream", icon: "directions_boat", status: "coming-soon" },
      { id: "trigonometry", title: "Trigonometry", link: "/quantitativecards/trigonometry", icon: "change_history", status: "coming-soon" },
      { id: "circular-measurement", title: "Circular Measurement of Angle", link: "/quantitativecards/circular-measurement", icon: "settings_ethernet", status: "coming-soon" },
      { id: "maximum-minimum", title: "Maximum and Minimum", link: "/quantitativecards/maximum-minimum", icon: "trending_down", status: "coming-soon" },
      { id: "height-distance", title: "Height & Distance", link: "/quantitativecards/height-distance", icon: "signal_cellular_alt", status: "coming-soon" },
      { id: "co-ordinate-geometry", title: "Co-ordinate Geometry", link: "/quantitativecards/co-ordinate-geometry", icon: "scatter_plot", status: "coming-soon" },
      { id: "geometry", title: "Geometry", link: "/quantitativecards/geometry", icon: "hexagon", status: "coming-soon" },
      { id: "mensuration-2d", title: "Mensuration-2D", link: "/quantitativecards/mensuration-2d", icon: "crop_square", status: "coming-soon" },
      { id: "mensuration-3d", title: "Mensuration-3D", link: "/quantitativecards/mensuration-3d", icon: "deployed_code", status: "coming-soon" },
      { id: "probability", title: "Probability", link: "/quantitativecards/probability", icon: "casino", status: "coming-soon" },
      { id: "data-interpretation", title: "Data Interpretation", link: "/quantitativecards/data-interpretation", icon: "analytics", status: "coming-soon" },
      { id: "statistics", title: "Statistics", link: "/quantitativecards/statistics", icon: "bar_chart", status: "coming-soon" },
    ],
  },
  {
    id: "reasoning",
    label: "Reasoning",
    topics: [
      { id: "syllogisms", title: "Syllogisms", link: "/syllogisms", icon: "psychology", status: "coming-soon" },
      { id: "analogies", title: "Analogies", link: "/analogies", icon: "compare", status: "coming-soon" },
      { id: "patterns", title: "Pattern Recognition", link: "/patterns", icon: "grid_view", status: "coming-soon" },
      { id: "sudoku", title: "Sudoku", link: "/sudoku", icon: "view_module", status: "coming-soon" },
    ],
  },
  {
    id: "english",
    label: "English Comprehension",
    topics: [
      { id: "vocabulary", title: "Vocabulary", link: "/vocabulary", icon: "menu_book", status: "coming-soon" },
      { id: "grammar", title: "Grammar", link: "/grammar", icon: "edit_note", status: "coming-soon" },
      { id: "reading", title: "Reading Comprehension", link: "/reading", icon: "chrome_reader_mode", status: "coming-soon" },
      { id: "synonyms", title: "Synonyms & Antonyms", link: "/synonyms", icon: "swap_horiz", status: "coming-soon" },
    ],
  },
  {
    id: "general-awareness",
    label: "General Awareness",
    topics: [
      { id: "current", title: "Current Affairs", link: "/current", icon: "event_note", status: "coming-soon" },
      { id: "history", title: "History", link: "/history", icon: "history_edu", status: "coming-soon" },
      { id: "geography", title: "Geography", link: "/geography", icon: "public", status: "coming-soon" },
      { id: "science", title: "Science", link: "/science", icon: "science", status: "coming-soon" },
    ],
  },
];

export const ALL_TOPICS = TOPIC_CATEGORIES.flatMap((category) =>
  category.topics.map((topic) => ({
    ...topic,
    categoryId: category.id,
    categoryLabel: category.label,
  }))
);

export const COMING_SOON_TOPICS = ALL_TOPICS.filter(
  (topic) => topic.status === "coming-soon" && topic.link !== "/quantitativecards/number-system"
);

/**
 * Filter topics matching query, prioritizing live topics over coming-soon topics.
 */
export const searchTopics = (query, limit = 5) => {
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) return [];

  return ALL_TOPICS.filter((topic) =>
    topic.title.toLowerCase().includes(trimmed)
  )
    .sort((a, b) => {
      if (a.status !== b.status) {
        return a.status === "live" ? -1 : 1;
      }
      const aStarts = a.title.toLowerCase().startsWith(trimmed);
      const bStarts = b.title.toLowerCase().startsWith(trimmed);
      if (aStarts !== bStarts) {
        return aStarts ? -1 : 1;
      }
      return a.title.localeCompare(b.title);
    })
    .slice(0, limit);
};
