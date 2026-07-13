import { useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { FiMapPin, FiPhone, FiMail, FiCheck } from "react-icons/fi";

const details = [
  { icon: FiMapPin, label: "Visit Us", value: "48 Harbor Lane, Suite 200" },
  { icon: FiPhone, label: "Call Us", value: "+1 (555) 214-7890" },
  { icon: FiMail, label: "Email Us", value: "hello@smilecare.com" },
];

const hours = [
  { day: "Monday", time: "9:00 AM – 6:00 PM" },
  { day: "Tuesday", time: "9:00 AM – 6:00 PM" },
  { day: "Wednesday", time: "9:00 AM – 6:00 PM" },
  { day: "Thursday", time: "9:00 AM – 7:00 PM" },
  { day: "Friday", time: "9:00 AM – 4:00 PM" },
  { day: "Saturday", time: "10:00 AM – 2:00 PM" },
  { day: "Sunday", time: "Closed" },
];

const todayName = new Date().toLocaleDateString("en-US", { weekday: "long" });

function Field({ label, ...props }) {
  return (
    <label className="block">
      <span className="text-xs tracking-[0.15em] uppercase text-[#5B7A73] font-semibold">
        {label}
      </span>
      <input
        className="mt-2 w-full bg-transparent border-b border-[#12232B]/20 focus:border-[#2563EB] outline-none py-2 text-[#12232B] placeholder:text-[#5C6B6E]/50 transition-colors duration-300"
        {...props}
      />
    </label>
  );
}

export default function Contact() {
  const [submitted, setSubmitted] = useState(false);
  const reduceMotion = useReducedMotion();

  function handleSubmit(e) {
    e.preventDefault();
    setSubmitted(true);
  }

  return (
    <section id="contact" className="relative py-28 px-6 md:px-12 lg:px-24">
      <div className="max-w-7xl mx-auto grid lg:grid-cols-[0.8fr_1.2fr] gap-16 lg:gap-24 items-start">

        {/* LEFT — details + hours */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
        >
          <div className="flex items-center gap-3 mb-8">
            <span className="h-px w-10 bg-[#C9A875]" />
            <span className="text-xs tracking-[0.25em] uppercase text-[#5B7A73] font-semibold">
              Contact
            </span>
          </div>

          <h2 className="font-serif text-4xl lg:text-5xl leading-[1.15] text-[#12232B]">
            Let's start with
            <br />
            a conversation
          </h2>

          <p className="mt-6 text-[#5C6B6E] text-lg leading-8 max-w-sm font-light">
            Reach out with a question, or book a free consultation — either
            way, a real person will get back to you within one business day.
          </p>

          {/* Contact details */}
          <div className="mt-12 divide-y divide-[#12232B]/10 border-t border-b border-[#12232B]/10">
            {details.map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-center gap-4 py-5">
                <span className="flex items-center justify-center h-10 w-10 rounded-full bg-[#EAF3EC] text-[#6B9080] shrink-0">
                  <Icon size={16} />
                </span>
                <div>
                  <p className="text-xs uppercase tracking-wider text-[#5C6B6E]">
                    {label}
                  </p>
                  <p className="text-[#12232B] font-medium">{value}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Hours — today highlighted */}
          <div className="mt-10">
            <p className="text-xs uppercase tracking-wider text-[#5C6B6E] mb-4">
              Opening Hours
            </p>
            <div className="space-y-2">
              {hours.map(({ day, time }) => {
                const isToday = day === todayName;
                return (
                  <div
                    key={day}
                    className={`flex items-center justify-between text-sm py-1.5 ${
                      isToday ? "text-[#12232B] font-medium" : "text-[#5C6B6E]"
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      {isToday && (
                        <span className="h-1.5 w-1.5 rounded-full bg-[#C9A875]" />
                      )}
                      {day}
                    </span>
                    <span>{time}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </motion.div>

        {/* RIGHT — form */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7, ease: "easeOut", delay: 0.1 }}
          className="relative"
        >
          <div className="absolute inset-0 flex items-center justify-center -z-10">
            <motion.div
              animate={reduceMotion ? {} : { scale: [1, 1.05, 1] }}
              transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
              className="w-[90%] h-[90%] rounded-[40px] bg-gradient-to-br from-[#DCEEF5] via-[#EAF3EC] to-[#F7EFE1] blur-3xl opacity-60"
            />
          </div>

          <div className="relative rounded-[32px] bg-white/70 backdrop-blur-sm border border-white shadow-[0_20px_60px_rgba(18,35,43,0.08)] p-8 md:p-10 min-h-[480px] flex flex-col justify-center">
            <AnimatePresence mode="wait">
              {submitted ? (
                <motion.div
                  key="confirmation"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.4 }}
                  className="text-center py-12"
                >
                  <span className="mx-auto flex items-center justify-center h-14 w-14 rounded-full bg-[#EAF3EC] text-[#6B9080] mb-6">
                    <FiCheck size={22} />
                  </span>
                  <h3 className="font-serif text-2xl text-[#12232B]">
                    Message sent
                  </h3>
                  <p className="mt-3 text-[#5C6B6E] font-light max-w-xs mx-auto">
                    Thank you for reaching out. Our team will be in touch
                    within one business day.
                  </p>
                  <button
                    onClick={() => setSubmitted(false)}
                    className="mt-8 text-sm font-medium text-[#12232B] border-b border-[#12232B]/20 hover:border-[#12232B] pb-1 transition-colors duration-300"
                  >
                    Send another message
                  </button>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  onSubmit={handleSubmit}
                  className="space-y-7"
                >
                  <div className="grid sm:grid-cols-2 gap-7">
                    <Field label="Full Name" type="text" placeholder="Jane Doe" required />
                    <Field label="Phone" type="tel" placeholder="+1 (555) 000-0000" />
                  </div>

                  <Field label="Email" type="email" placeholder="jane@email.com" required />

                  <label className="block">
                    <span className="text-xs tracking-[0.15em] uppercase text-[#5B7A73] font-semibold">
                      Message
                    </span>
                    <textarea
                      rows={3}
                      placeholder="Tell us what's on your mind..."
                      className="mt-2 w-full bg-transparent border-b border-[#12232B]/20 focus:border-[#2563EB] outline-none py-2 text-[#12232B] placeholder:text-[#5C6B6E]/50 transition-colors duration-300 resize-none"
                    />
                  </label>

                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#12232B] px-8 py-4 text-white font-medium tracking-wide shadow-[0_8px_30px_rgba(18,35,43,0.18)] hover:shadow-[0_12px_40px_rgba(18,35,43,0.28)] hover:-translate-y-0.5 transition-all duration-300"
                  >
                    Send Message
                  </button>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </motion.div>

      </div>
    </section>
  );
}