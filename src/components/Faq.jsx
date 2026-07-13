import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { FiPlus } from "react-icons/fi";
import { Link } from "react-router-dom";

const faqs = [
  {
    question: "Do you accept dental insurance?",
    answer:
      "Yes — we work with most major insurance providers and will help you understand your coverage before any treatment begins, so there are no surprises on your bill.",
  },
  {
    question: "How often should I come in for a checkup?",
    answer:
      "Most patients do well with a checkup and cleaning every six months. If you have ongoing treatment or specific concerns, we'll suggest a schedule tailored to you.",
  },
  {
    question: "Is teeth whitening safe for my enamel?",
    answer:
      "Our whitening treatments are dentist-supervised and formulated to protect enamel. We'll assess your teeth first to recommend the gentlest effective option.",
  },
  {
    question: "How long does Invisalign treatment usually take?",
    answer:
      "It varies by case, but most patients complete treatment in 12 to 18 months. We'll give you a personalized estimate at your consultation, with progress checked along the way.",
  },
  {
    question: "What should I do in a dental emergency?",
    answer:
      "Call us right away — we hold same-day slots for urgent pain, injuries, or breakages. If it's after hours, our voicemail includes guidance for immediate next steps.",
  },
  {
    question: "Do you see children as well as adults?",
    answer:
      "Yes, we welcome patients of all ages. Our team takes extra care to make young patients' first visits calm and comfortable, building good habits early.",
  },
];

function FaqItem({ faq, isOpen, onToggle }) {
  return (
    <div className="border-b border-[#12232B]/10 py-6">
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between gap-6 text-left group"
        aria-expanded={isOpen}
      >
        <span className="font-serif text-xl md:text-2xl text-[#12232B] group-hover:text-[#2563EB] transition-colors duration-300">
          {faq.question}
        </span>
        <span
          className={`flex items-center justify-center h-9 w-9 rounded-full border border-[#12232B]/15 text-[#12232B] shrink-0 transition-all duration-300 ${
            isOpen ? "bg-[#12232B] text-white border-[#12232B] rotate-45" : ""
          }`}
        >
          <FiPlus size={16} />
        </span>
      </button>

      <div
        className="grid transition-all duration-300 ease-in-out"
        style={{ gridTemplateRows: isOpen ? "1fr" : "0fr" }}
      >
        <div className="overflow-hidden">
          <p className="pt-4 pr-12 text-[#5C6B6E] leading-7 font-light max-w-2xl">
            {faq.answer}
          </p>
        </div>
      </div>
    </div>
  );
}

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState(0);
  const reduceMotion = useReducedMotion();

  return (
    <section id="faq" className="relative py-28 px-6 md:px-12 lg:px-24">
      <div className="max-w-7xl mx-auto grid lg:grid-cols-[0.8fr_1.2fr] gap-16 lg:gap-24 items-start">

        {/* LEFT — intro + contact card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="lg:sticky lg:top-32"
        >
          <div className="flex items-center gap-3 mb-8">
            <span className="h-px w-10 bg-[#C9A875]" />
            <span className="text-xs tracking-[0.25em] uppercase text-[#5B7A73] font-semibold">
              FAQ
            </span>
          </div>

          <h2 className="font-serif text-4xl lg:text-5xl leading-[1.15] text-[#12232B]">
            Answers, before
            <br />
            you even ask
          </h2>

          <p className="mt-6 text-[#5C6B6E] text-lg leading-8 max-w-sm font-light">
            The questions we hear most, answered plainly. Can't find yours?
            We're a message away.
          </p>

          <div className="relative mt-12 max-w-sm">
            <div className="absolute -inset-3 -z-10 flex items-center justify-center">
              <motion.div
                animate={reduceMotion ? {} : { scale: [1, 1.06, 1] }}
                transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
                className="w-full h-full rounded-[28px] bg-gradient-to-br from-[#DCEEF5] to-[#F7EFE1] blur-2xl opacity-70"
              />
            </div>
            <div className="rounded-2xl bg-white/70 backdrop-blur-sm border border-white shadow-[0_15px_40px_rgba(18,35,43,0.06)] p-6">
              <p className="font-serif text-lg text-[#12232B] leading-snug">
                Still have questions?
              </p>
              <p className="mt-2 text-sm text-[#5C6B6E] leading-6">
                Book a free consultation and we'll walk you through anything
                on your mind.
              </p>
              <Link to="/rdv">
                <button className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#12232B] px-6 py-3 text-white text-sm font-medium tracking-wide shadow-[0_8px_25px_rgba(18,35,43,0.18)] hover:shadow-[0_12px_35px_rgba(18,35,43,0.28)] hover:-translate-y-0.5 transition-all duration-300">
                  Book a Consultation
                </button>
              </Link>
            </div>
          </div>
        </motion.div>

        {/* RIGHT — accordion */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7, ease: "easeOut", delay: 0.1 }}
          className="border-t border-[#12232B]/10"
        >
          {faqs.map((faq, i) => (
            <FaqItem
              key={faq.question}
              faq={faq}
              isOpen={openIndex === i}
              onToggle={() => setOpenIndex(openIndex === i ? -1 : i)}
            />
          ))}
        </motion.div>

      </div>
    </section>
  );
}