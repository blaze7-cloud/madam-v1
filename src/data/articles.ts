export interface Article {
  id: string;
  title: string;
  subtitle: string;
  category: "cycle_basics" | "fertility" | "hormones" | "wellness" | "contraception";
  readTimeMinutes: number;
  summary: string;
  author: string;
  publishedDate: string;
  content: string[];
  tags: string[];
}

export const ARTICLES_DATA: Article[] = [
  {
    id: "understanding-the-4-cycle-phases",
    title: "The Four Phases of Your Menstrual Cycle",
    subtitle: "How estrogen, progesterone, and LH shape your energy, mood, and physiology throughout each month.",
    category: "cycle_basics",
    readTimeMinutes: 5,
    author: "Dr. Elena Vance, Reproductive Endocrinologist",
    publishedDate: "2026-06-15",
    tags: ["Hormones", "Cycle Basics", "Energy"],
    summary: "Your menstrual cycle is much more than just your period. Learn what happens in the Menstrual, Follicular, Ovulatory, and Luteal phases.",
    content: [
      "The menstrual cycle is an intricate biological rhythm regulated by the hypothalamic-pituitary-ovarian (HPO) axis. While society often equates the cycle solely with menstruation, bleeding is merely the first chapter in a monthly 4-phase transformation.",
      "1. Menstrual Phase (Days 1–5): Estrogen and progesterone drop to their lowest baseline levels, signaling the shedding of the uterine lining (endometrium). Rest, gentle movement, and warm, iron-rich foods support cellular recovery.",
      "2. Follicular Phase (Days 6–13): Follicle-Stimulating Hormone (FSH) stimulates ovarian follicles, and rising estradiol boosts collagen production, cognitive clarity, and physical stamina. This is typically when women report peaking energy and focus.",
      "3. Ovulatory Phase (Days 14–16): A surge in Luteinizing Hormone (LH) triggers the release of a mature ovum from the dominant follicle into the fallopian tube. Body temperature rises slightly, and cervical mucus becomes clear, stretchy, and fertile.",
      "4. Luteal Phase (Days 17–28): The collapsed follicle transforms into the corpus luteum, producing progesterone. Progesterone calms the nervous system but can cause mild fluid retention, metabolic cravings, and temperature elevation as the cycle completes."
    ]
  },
  {
    id: "fertility-window-and-ovulation-science",
    title: "The Science of the Fertile Window",
    subtitle: "Why sperm survival and cervical fluid determine your true 6-day fertile window.",
    category: "fertility",
    readTimeMinutes: 6,
    author: "Sarah Jenkins, Certified Fertility Awareness Educator",
    publishedDate: "2026-07-02",
    tags: ["Fertility", "Ovulation", "Conception"],
    summary: "An ovum is viable for only 12 to 24 hours, yet the fertile window spans 6 days. Discover why timing, cervical fluid, and sperm lifespan matter.",
    content: [
      "A common misconception is that a woman is fertile throughout her entire cycle or exclusively on the exact day of ovulation. In reality, the physiological fertile window spans approximately 6 days: the 5 days leading up to ovulation plus ovulation day itself.",
      "This window is determined by two biological variables: the lifespan of sperm in fertile cervical mucus (up to 5 days) and the lifespan of the released egg (12 to 24 hours).",
      "Cervical mucus undergoes distinct biochemical shifts as estrogen rises before ovulation. As fertile estrogen peaks, mucus shifts from dry or tacky to 'egg white' consistency—slippery, clear, and stretchy. This fertile mucus acts as a nourishing biological highway for sperm.",
      "Tracking multiple biomarkers—including calendar trends, basal body temperature shifts, and cervical fluid changes—provides vastly higher confidence than calendar prediction alone."
    ]
  },
  {
    id: "basal-body-temperature-masterclass",
    title: "Demystifying Basal Body Temperature (BBT)",
    subtitle: "How waking thermal shifts confirm that ovulation has actually occurred.",
    category: "fertility",
    readTimeMinutes: 4,
    author: "Dr. Rachel Kim, OB/GYN",
    publishedDate: "2026-05-20",
    tags: ["BBT", "Ovulation", "Biomarkers"],
    summary: "Understand how thermal tracking works, why progesterone raises resting temperature by 0.3°–0.6°C, and best practices for accurate measurement.",
    content: [
      "Basal Body Temperature (BBT) is your body's lowest resting temperature, measured immediately upon waking before any physical activity, sitting up, or drinking water.",
      "Before ovulation, estrogen keeps your basal temperature in a lower range (typically 36.1°C–36.4°C or 97.0°F–97.7°F). After ovulation occurs, the corpus luteum releases progesterone, which acts on the hypothalamus to elevate thermal set-points by 0.3°C to 0.6°C (0.5°F–1.0°F).",
      "A sustained temperature elevation for at least 3 consecutive days confirms that ovulation took place. While BBT does not predict ovulation in advance, it serves as undeniable confirmation of completed luteal transition."
    ]
  },
  {
    id: "cycle-syncing-nutrition-and-exercise",
    title: "Cycle Syncing: Nutrition & Movement",
    subtitle: "Adapting workouts and meals to fuel each phase of your hormonal cycle.",
    category: "wellness",
    readTimeMinutes: 5,
    author: "Maya Patel, Clinical Nutritionist",
    publishedDate: "2026-07-18",
    tags: ["Nutrition", "Fitness", "Cycle Syncing"],
    summary: "Work with your physiology instead of fighting it. Tailor your strength training, cardio, and macronutrients across all four cycle phases.",
    content: [
      "Cycle syncing is the practice of aligning diet, strength training, and lifestyle with the natural hormonal shifts of the menstrual cycle.",
      "Menstrual Phase: Prioritize slow resistance work, yoga, and walking. Replenish iron and zinc with leafy greens, lentils, bone broths, and dark berries.",
      "Follicular Phase: Rising estrogen enhances muscle repair and glycogen storage. Great time for high-intensity interval training (HIIT), heavy lifts, and trying new athletic challenges.",
      "Ovulatory Phase: Peak energy and cardiovascular output. Pair high-energy workouts with antioxidant-rich cruciferous vegetables (broccoli, kale) to support healthy estrogen metabolism in the liver.",
      "Luteal Phase: Higher metabolic rate requires an extra 150–300 kcal/day of complex carbohydrates (sweet potatoes, oats, quinoa) and magnesium-rich foods (pumpkin seeds, dark chocolate) to support restful sleep and steady serotonin levels."
    ]
  },
  {
    id: "understanding-pms-and-pmdd",
    title: "Decoding PMS vs. PMDD: When Symptoms Need Attention",
    subtitle: "Identifying the neurological and hormonal roots of premenstrual mood shifts.",
    category: "hormones",
    readTimeMinutes: 7,
    author: "Dr. Sophia Rivera, Reproductive Psychiatrist",
    publishedDate: "2026-04-10",
    tags: ["PMS", "PMDD", "Mental Health"],
    summary: "Learn how progesterone metabolites interact with GABA receptors, differentiate mild PMS from PMDD, and explore effective relief protocols.",
    content: [
      "Premenstrual symptoms affect over 85% of menstruating individuals to varying degrees. Understanding the biochemical causes transforms self-blame into actionable care.",
      "During the late luteal phase (5–7 days before menstruation), the abrupt drop in estrogen and progesterone triggers rapid neurochemical changes in serotonin and GABA pathways.",
      "Premenstrual Syndrome (PMS) typically manifests as mild irritability, physical bloating, food cravings, and breast tenderness that resolves within 1–2 days of flow starting.",
      "Premenstrual Dysphoric Disorder (PMDD) is a severe neurobiological sensitivity to normal hormonal fluctuations, causing acute anxiety, severe depressive episodes, or intense rage. Keeping a 3-month daily symptom log is the gold standard for clinical diagnosis and targeted treatment."
    ]
  },
  {
    id: "navigating-contraceptive-choices",
    title: "A Modern Guide to Contraceptive Methods",
    subtitle: "Comparing barrier, hormonal, copper, and fertility awareness-based options.",
    category: "contraception",
    readTimeMinutes: 8,
    author: "Dr. Amanda Cole, Women's Health Specialist",
    publishedDate: "2026-06-30",
    tags: ["Contraception", "Birth Control", "Health Choices"],
    summary: "An unbiased clinical comparison of efficacy rates, hormonal mechanisms, cycle impacts, and return-to-fertility timelines.",
    content: [
      "Choosing a contraceptive method is a personal decision that depends on individual health history, lifestyle preferences, and reproductive goals.",
      "Hormonal Methods (Combined Oral Contraceptives, Progestin-only Pills, Hormonal IUDs, Implants): Work by suppressing ovulation, thickening cervical mucus, and thinning the uterine lining. Note that bleeding on combined pills is a withdrawal bleed, not a physiological menstrual period.",
      "Non-Hormonal Methods (Copper IUD, Barrier Methods): Allow natural ovarian and hormonal cycles to continue uninterrupted. The Copper IUD creates a localized spermicidal environment without systemic hormone alteration.",
      "Fertility Awareness-Based Methods (FABMs / Symptothermal Method): When practiced with certified methodology (tracking waking BBT, cervical fluid, and cervix position daily), efficacy can reach 98%+ with perfect use. Requires daily consistency and abstinence or barrier use during the 6-day fertile window."
    ]
  }
];
