import { motion, useReducedMotion } from "framer-motion";
import teamImg from "../assets/images/team.jpg";

const milestones = [
  { year: "2014", label: "Clinic founded" },
  { year: "2018", label: "Second location opened" },
  { year: "2022", label: "Digital imaging introduced" },
  { year: "2024", label: "1,200+ smiles transformed" },
];

const values = [
  "Patient-first",
  "Evidence-based",
  "Unhurried care",
];

export default function About() {
  const reduceMotion = useReducedMotion();

  return (
    <section
      id="about"
      className="relative py-28 px-6 md:px-12 lg:px-24"
    >
      <div className="max-w-7xl mx-auto grid lg:grid-cols-[0.85fr_1.15fr] gap-16 lg:gap-24 items-start">

        {/* LEFT — portrait */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="relative lg:sticky lg:top-32"
        >
          <div className="absolute inset-0 flex items-center justify-center -z-10">
            <div className="w-[380px] h-[380px] rounded-full bg-gradient-to-br from-[#EAF3EC] via-[#F7EFE1] to-[#DCEEF5] blur-3xl opacity-70" />
          </div>

          <div className="relative rounded-[32px] bg-white/70 backdrop-blur-sm border border-white shadow-[0_20px_60px_rgba(18,35,43,0.08)] p-3 max-w-md">
            <div className="rounded-[24px] overflow-hidden bg-gradient-to-b from-[#F3F7F6] to-[#EAF1EF]">
              <img
                src={teamImg}
                alt="Our dental team"
                className="w-full object-contain"
              />
            </div>
          </div>

          {/* Founder quote, echoes the Services quote card */}
          <motion.div
            animate={reduceMotion ? {} : { y: [0, -8, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            className="relative mt-6 max-w-md rounded-2xl bg-white/90 backdrop-blur-md border border-white shadow-[0_15px_40px_rgba(18,35,43,0.08)] p-6"
          >
            <p className="font-serif italic text-lg text-[#12232B] leading-snug">
              &ldquo;We built the practice we always wished existed for our own
              families.&rdquo;
            </p>
            <p className="mt-3 text-xs tracking-wider uppercase text-[#5B7A73]">
              Dr. Sarah Bennett, Founder
            </p>
          </motion.div>
        </motion.div>

        {/* RIGHT — story */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.7, ease: "easeOut", delay: 0.1 }}
        >
          <div className="flex items-center gap-3 mb-8">
            <span className="h-px w-10 bg-[#C9A875]" />
            <span className="text-xs tracking-[0.25em] uppercase text-[#5B7A73] font-semibold">
              About Us
            </span>
          </div>

          <h2 className="font-serif text-4xl lg:text-5xl leading-[1.15] text-[#12232B]">
            A practice built
            <br />
            around trust
          </h2>

          <p className="mt-6 text-[#5C6B6E] text-lg leading-8 max-w-xl font-light">
            What started as a single chair in 2014 has grown into a practice
            trusted by over a thousand families — without losing the thing
            that mattered most from day one: time. Every visit here is
            unhurried, every plan explained in plain language, every patient
            treated like the only one on the schedule.
          </p>

          {/* Values row — simple text, no icon grid */}
          <div className="flex flex-wrap items-center gap-x-8 gap-y-3 mt-10">
            {values.map((value, i) => (
              <div key={value} className="flex items-center gap-8">
                <span className="text-sm font-medium text-[#12232B] tracking-wide">
                  {value}
                </span>
                {i < values.length - 1 && (
                  <span className="h-1.5 w-1.5 rounded-full bg-[#C9A875]" />
                )}
              </div>
            ))}
          </div>

          {/* Milestones — genuine timeline, order carries real information */}
          <div className="mt-16">
            <div className="relative pl-8 border-l border-[#12232B]/15 space-y-10">
              {milestones.map((m, i) => (
                <motion.div
                  key={m.year}
                  initial={{ opacity: 0, x: -12 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.6 }}
                  transition={{ duration: 0.5, delay: i * 0.08, ease: "easeOut" }}
                  className="relative"
                >
                  <span className="absolute -left-[35px] top-1 h-3 w-3 rounded-full bg-[#C9A875] ring-4 ring-[#F7EFE1]" />
                  <span className="font-serif text-2xl text-[#12232B]">
                    {m.year}
                  </span>
                  <p className="mt-1 text-[#5C6B6E] font-light">{m.label}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>

      </div>
    </section>
  );
}
