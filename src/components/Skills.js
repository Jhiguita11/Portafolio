import { motion } from "framer-motion";
import {
  SiUnrealengine, SiUnity, SiBlender, SiAutodesk,
  SiJavascript, SiReact, SiHtml5, SiCss3,
  SiGithub, SiGitlab, SiAdobephotoshop, SiAdobepremierepro,
  SiAdobeaftereffects, SiBlueprint, SiMysql, SiPostgresql,
  SiCplusplus, SiPython, SiDocker, SiPhp, SiNodedotjs, SiTypescript, SiTwinmotion,
  SiNextdotjs, SiTailwindcss, SiSupabase, SiThreedotjs, SiVite,
  SiGithubactions, SiAframe, SiClaude, SiOpenai, SiFramer,
} from "react-icons/si";
import { BiServer } from "react-icons/bi";
import {
  IoCodeSlashOutline, IoHardwareChipOutline, IoGameControllerOutline,
  IoCubeOutline, IoFilmOutline,
} from "react-icons/io5";
import { useLanguage } from "../LanguageContext";
import "./Skills.css";

const sk = (name, Icon, brand) => ({ name, icon: <Icon />, brand });

const CATEGORIES = [
  {
    key: "code",
    area: "code",
    icon: <IoCodeSlashOutline />,
    title: { es: "Programación", en: "Programming" },
    subgroups: [
      {
        title: { es: "Lenguajes", en: "Languages" },
        skills: [
          sk("JavaScript", SiJavascript, "#f7df1e"),
          sk("TypeScript", SiTypescript, "#3b82f6"),
          sk("Python", SiPython, "#ffd43b"),
          sk("C++", SiCplusplus, "#659ad2"),
          sk("PHP", SiPhp, "#a5a8e6"),
          sk("Blueprint", SiBlueprint, "#60a5fa"),
        ],
      },
      {
        title: { es: "Frontend", en: "Frontend" },
        skills: [
          sk("React", SiReact, "#61dafb"),
          sk("Next.js", SiNextdotjs, "#ffffff"),
          sk("Framer", SiFramer, "#0099ff"),
          sk("Tailwind CSS", SiTailwindcss, "#38bdf8"),
          sk("Vite", SiVite, "#a78bfa"),
          sk("Three.js", SiThreedotjs, "#ffffff"),
          sk("WebXR / AR", SiAframe, "#ef2d5e"),
          sk("HTML", SiHtml5, "#e34f26"),
          sk("CSS", SiCss3, "#2965f1"),
        ],
      },
      {
        title: { es: "Backend y datos", en: "Backend & data" },
        skills: [
          sk("Node.js", SiNodedotjs, "#5fa04e"),
          sk("Supabase", SiSupabase, "#3ecf8e"),
          sk("PostgreSQL", SiPostgresql, "#699eca"),
          sk("MySQL", SiMysql, "#4f9bc4"),
          sk("SQL Server", BiServer, "#e05252"),
        ],
      },
      {
        title: { es: "DevOps y control de versiones", en: "DevOps & version control" },
        skills: [
          sk("GitHub", SiGithub, "#ffffff"),
          sk("GitHub Actions", SiGithubactions, "#2088ff"),
          sk("GitLab", SiGitlab, "#fc6d26"),
          sk("Docker", SiDocker, "#2496ed"),
        ],
      },
    ],
  },
  {
    key: "ai",
    area: "ai",
    highlight: true,
    compact: true,
    icon: <IoHardwareChipOutline />,
    title: { es: "Manejo de IA", en: "AI Tools" },
    skills: [
      sk("Claude", SiClaude, "#d97757"),
      sk("Codex", SiOpenai, "#10a37f"),
    ],
  },
  {
    key: "games",
    area: "games",
    compact: true,
    icon: <IoGameControllerOutline />,
    title: { es: "Desarrollo de juegos", en: "Game Development" },
    skills: [
      sk("Unreal Engine", SiUnrealengine, "#ffffff"),
      sk("Unity", SiUnity, "#ffffff"),
    ],
  },
  {
    key: "3d",
    area: "threed",
    icon: <IoCubeOutline />,
    title: { es: "3D / Animación", en: "3D / Animation" },
    skills: [
      sk("Blender", SiBlender, "#f5792a"),
      sk("3ds Max", SiAutodesk, "#0696d7"),
      sk("Twinmotion", SiTwinmotion, "#ffffff"),
    ],
  },
  {
    key: "edit",
    area: "edit",
    icon: <IoFilmOutline />,
    title: { es: "Edición", en: "Editing" },
    skills: [
      sk("Photoshop", SiAdobephotoshop, "#31a8ff"),
      sk("Premiere Pro", SiAdobepremierepro, "#9999ff"),
      sk("After Effects", SiAdobeaftereffects, "#9999ff"),
    ],
  },
];

const countOf = (cat) =>
  cat.subgroups
    ? cat.subgroups.reduce((n, g) => n + g.skills.length, 0)
    : cat.skills.length;

const cardVariants = {
  hidden: { opacity: 0, y: 28 },
  visible: (i) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.08, duration: 0.5, ease: "easeOut" },
  }),
};

function Chip({ skill }) {
  return (
    <div className="sk-chip" style={{ "--brand": skill.brand }}>
      <span className="sk-chip__icon">{skill.icon}</span>
      <span className="sk-chip__name">{skill.name}</span>
    </div>
  );
}

function Tile({ skill }) {
  return (
    <div className="sk-tile" style={{ "--brand": skill.brand }}>
      <span className="sk-tile__icon">{skill.icon}</span>
      <span className="sk-tile__name">{skill.name}</span>
    </div>
  );
}

export default function Skills() {
  const { t, lang } = useLanguage();
  const total = CATEGORIES.reduce((n, c) => n + countOf(c), 0);
  const toolsWord = lang === "es" ? "herramientas" : "tools";

  return (
    <section className="skills-section">
      <div className="skills-orb skills-orb--1" aria-hidden="true" />
      <div className="skills-orb skills-orb--2" aria-hidden="true" />

      <div className="skills-header">
        <motion.span
          className="skills-eyebrow"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
        >
          {lang === "es" ? "Stack tecnológico" : "Tech stack"} · {total} {toolsWord}
        </motion.span>
        <motion.h2
          className="skills-main-title"
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.05 }}
        >
          {t.skills.title}
        </motion.h2>
        <motion.div
          className="skills-divider"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 0.6, delay: 0.15 }}
        />
      </div>

      <div className="sk-bento">
        {CATEGORIES.map((cat, i) => (
          <motion.article
            key={cat.key}
            className={`sk-card sk-card--${cat.area}${cat.highlight ? " sk-card--highlight" : ""}`}
            custom={i}
            variants={cardVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.05 }}
          >
            <header className="sk-card__head">
              <span className="sk-card__icon">{cat.icon}</span>
              <h3 className="sk-card__title">{cat.title[lang]}</h3>
              <span className="sk-card__count">
                {countOf(cat)} {toolsWord}
              </span>
            </header>

            {cat.subgroups ? (
              <div className="sk-subgroups">
                {cat.subgroups.map((g) => (
                  <div className="sk-subgroup" key={g.title.en}>
                    <h4 className="sk-subgroup__title">{g.title[lang]}</h4>
                    <div className="sk-chips">
                      {g.skills.map((s) => <Chip key={s.name} skill={s} />)}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className={`sk-tiles${cat.compact ? " sk-tiles--row" : ""}`}>
                {cat.skills.map((s) => <Tile key={s.name} skill={s} />)}
              </div>
            )}
          </motion.article>
        ))}
      </div>
    </section>
  );
}
