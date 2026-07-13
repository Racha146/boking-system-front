import { motion, useReducedMotion } from "framer-motion";
import { FiArrowUpRight } from "react-icons/fi";

const services = [
  {
    number: "01",
    name: "General Checkups & Cleaning",
    description:
      "Comprehensive exams and gentle cleanings to keep your smile healthy year-round.",
    tag: "45 min",
  },
  {
    number: "02",
    name: "Teeth Whitening",
    description:
      "Brighten your smile safely with enamel-friendly, dentist-supervised whitening.",
    tag: "60 min",
  },
  {
    number: "03",
    name: "Invisalign & Clear Aligners",
    description:
      "Straighten your teeth discreetly with custom, virtually invisible aligners.",
    tag: "Consultation",
    popular: true,
  },
  {
    number: "04",
    name: "Dental Implants",
    description:
      "Permanent, natural-looking replacements for missing teeth, built to last.",
    tag: "Multi-visit",
  },
  {
    number: "05",
    name: "Cosmetic Veneers",
    description:
      "Refine the shape, size, and shade of your teeth for a flawless finish.",
    tag: "2 visits",
  },
  {
    number: "06",
    name: "Emergency Care",
    description:
      "Same-day appointments for urgent dental pain, injuries, or breakages.",
    tag: "Same-day",
  },
];

export default function Services() {
  const reduceMotion = useReducedMotion();

  return (
    <section
      id="services"
      className="relative py-28 px-6 md:px-12 lg:px-24"
    >
      <div className="max-w-7xl mx-auto grid lg:grid-cols-[0.8fr_1.2fr] gap-16 lg:gap-20">

        {/* LEFT — intro column, sticky on desktop */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="lg:sticky lg:top-32 h-fit"
        >
          <div className="flex items-center gap-3 mb-8">
            <span className="h-px w-10 bg-[#C9A875]" />
            <span className="text-xs tracking-[0.25em] uppercase text-[#5B7A73] font-semibold">
              Our Services
            </span>
          </div>

          <h2 className="font-serif text-4xl lg:text-5xl leading-[1.15] text-[#12232B]">
            Care, tailored
            <br />
            to every smile
          </h2>

          <p className="mt-6 text-[#5C6B6E] text-lg leading-8 max-w-sm font-light">
            Six core treatments, delivered with the same unhurried attention
            — from a routine cleaning to a full smile transformation.
          </p>

          {/* Decorative quote card */}
          <div className="relative mt-12 max-w-sm">
            <div className="absolute -inset-3 -z-10 flex items-center justify-center">
              <motion.div
                animate={reduceMotion ? {} : { scale: [1, 1.06, 1] }}
                transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
                className="w-full h-full rounded-[28px] bg-gradient-to-br from-[#EAF3EC] to-[#F7EFE1] blur-2xl opacity-70"
              />
            </div>
            <div className="rounded-2xl bg-white/70 backdrop-blur-sm border border-white shadow-[0_15px_40px_rgba(18,35,43,0.06)] p-6">
              <p className="font-serif italic text-lg text-[#12232B] leading-snug">
                &ldquo;Every plan starts with a relaxed, no-rush consultation.&rdquo;
              </p>
              <p className="mt-3 text-xs tracking-wider uppercase text-[#5B7A73]">
                Our approach to care
              </p>
            </div>
          </div>
        </motion.div>

        {/* RIGHT — service menu */}
        <div className="divide-y divide-[#12232B]/10 border-t border-b border-[#12232B]/10">
          {services.map((service, i) => (
            <motion.a
              key={service.number}
              href="#contact"
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.5, delay: i * 0.06, ease: "easeOut" }}
              className="group relative flex items-start gap-6 py-7 px-2 -mx-2 rounded-xl transition-colors duration-300 hover:bg-white
hover:shadow-lg"
            >
              <span className="font-serif text-4xl
font-light
tracking-tight text-[#12232B]/25 group-hover:text-[#C9A875] transition-colors duration-300 w-8 shrink-0 pt-1">
                {service.number}
              </span>

              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <h3 className="font-serif text-2xl text-[#12232B]">
                    {service.name}
                  </h3>
                  {service.popular && (
                    <span className="text-[10px] tracking-wider uppercase font-semibold text-[#8A6D3B] bg-[#F3E9D4] px-2.5 py-1 rounded-full">
                      Most Requested
                    </span>
                  )}
                </div>
                <p className="mt-2 text-[#5C6B6E] leading-6 max-w-xl font-light">
                  {service.description}
                </p>
              </div>

              <div className="flex items-center gap-3 shrink-0 pt-1">
                <span className="text-sm text-[#5C6B6E] whitespace-nowrap">
                  {service.tag}
                </span>
                <span className="flex items-center justify-center h-9 w-9 rounded-full border border-[#12232B]/15 text-[#12232B] group-hover:bg-[#12232B] group-hover:text-white group-hover:border-[#12232B] transition-all duration-300">
                  <FiArrowUpRight className="group-hover:rotate-45 transition-transform duration-300" size={16} />
                </span>
              </div>
            </motion.a>
          ))}
        </div>

      </div>
    </section>
  );
}