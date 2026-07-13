import { useState ,useEffect} from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiStar } from "react-icons/fi";




const testimonials = [
  {
    name: "Emily Carter",
    initials: "EC",
    treatment: "Invisalign & Clear Aligners",
    quote:
      "Sixteen months in and I finally smile in photos without thinking twice. The team walked me through every stage, no surprises, no pressure — just a plan that worked.",
    rating: 5,
  },
  {
    name: "James Whitfield",
    initials: "JW",
    treatment: "Dental Implants",
    quote:
      "I'd put off replacing a missing tooth for years out of nerves. They talked me through it calmly, and the result feels completely natural.",
    rating: 5,
  },
  {
    name: "Priya Nair",
    initials: "PN",
    treatment: "Cosmetic Veneers",
    quote:
      "Subtle, not fake — exactly what I asked for. They actually listened instead of pushing the biggest, whitest smile possible.",
    rating: 5,
  },
  {
    name: "Marcus Lee",
    initials: "ML",
    treatment: "General Checkups & Cleaning",
    quote:
      "First dentist visit in years that didn't feel rushed. Everything was explained clearly, and I actually left looking forward to the next one.",
    rating: 5,
  },
];

export default function Testimonials() {
  const [active, setActive] = useState(0);
  const current = testimonials[active];
  useEffect(() => {
    const interval = setInterval(() => {
      setActive((prev) => (prev + 1) % testimonials.length);
    }, 5000);
  
    return () => clearInterval(interval);
  }, []);
  return (
    <section
      id="testimonials"
      className="relative py-28 px-6 md:px-12 lg:px-24"
    >
      <div className="max-w-5xl mx-auto">

        {/* Eyebrow */}
        <div className="flex items-center gap-3 mb-8 justify-center">
          <span className="h-px w-10 bg-[#C9A875]" />
          <span className="text-xs tracking-[0.25em] uppercase text-[#5B7A73] font-semibold">
            Patient Stories
          </span>
          <span className="h-px w-10 bg-[#C9A875]" />
        </div>

        <h2 className="font-serif text-4xl lg:text-5xl leading-[1.15] text-[#12232B] text-center">
          Smiles, in their own words
        </h2>

        {/* Featured quote */}
        <div className="relative mt-16 max-w-3xl mx-auto text-center min-h-[280px] md:min-h-[220px]">
          <span
            aria-hidden="true"
            className="absolute -top-6 left-1/2 -translate-x-1/2 font-serif text-8xl text-[#C9A875]/25 select-none"
          >
            &ldquo;
          </span>

          <AnimatePresence mode="wait">
            <motion.div
              key={active}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.4, ease: "easeOut" }}
              className="relative pt-6"
            >
              <p className="font-serif italic text-2xl md:text-3xl leading-snug text-[#12232B]">
                {current.quote}
              </p>

              <div className="flex items-center justify-center gap-1 mt-6">
                {Array.from({ length: current.rating }).map((_, i) => (
                  <FiStar key={i} className="text-[#C9A875]" fill="#C9A875" size={16} />
                ))}
                5.0
              </div>

              <div className="flex items-center justify-center gap-3 mt-4">
                <span className="h-10 w-10 rounded-full bg-[#EAF3EC] text-[#6B9080] font-serif text-sm flex items-center justify-center">
                  {current.initials}
                </span>
                <div className="text-left">
                  <p className="text-sm font-medium text-[#12232B]">{current.name}</p>
                  <p className="text-xs text-[#5C6B6E]">{current.treatment}</p>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Rail — click to promote a story into the featured spot */}
        <div className="flex gap-4 mt-16 overflow-x-auto pb-4 -mx-6 px-6 md:mx-0 md:px-0 md:grid md:grid-cols-4 md:overflow-visible">
          {testimonials.map((t, i) => (
            <button
              key={t.name}
              onClick={() => setActive(i)}
              className={`text-left shrink-0 w-64 md:w-auto rounded-2xl border p-5 transition-all duration-300 ${
                active === i
                  ? "bg-white/90 border-[#C9A875] shadow-[0_15px_40px_rgba(18,35,43,0.08)]"
                  : "bg-white/50 border-[#12232B]/10 hover:border-[#12232B]/25"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span className="h-8 w-8 rounded-full bg-[#EAF3EC] text-[#6B9080] font-serif text-xs flex items-center justify-center shrink-0">
                  {t.initials}
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[#12232B] truncate">{t.name}</p>
                  <p className="text-[11px] text-[#5C6B6E] truncate">{t.treatment}</p>
                </div>
              </div>
              <p className="mt-3 text-sm text-[#5C6B6E] leading-6 line-clamp-2 font-light">
                {t.quote}
              </p>
            </button>
          ))}
        </div>

      </div>
    </section>
  );
}