import { useState, useCallback, useRef } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { FiCheck, FiChevronDown } from "react-icons/fi";

const API_URL = import.meta.env.VITE_API_URL; // swap for your real route

const wilayas = [
  { id: 1, name: "Adrar" },
  { id: 2, name: "Chlef" },
  { id: 3, name: "Laghouat" },
  { id: 4, name: "Oum El Bouaghi" },
  { id: 5, name: "Batna" },
  { id: 6, name: "Béjaïa" },
  { id: 7, name: "Biskra" },
  { id: 8, name: "Béchar" },
  { id: 9, name: "Blida" },
  { id: 10, name: "Bouira" },
  { id: 11, name: "Tamanrasset" },
  { id: 12, name: "Tébessa" },
  { id: 13, name: "Tlemcen" },
  { id: 14, name: "Tiaret" },
  { id: 15, name: "Tizi Ouzou" },
  { id: 16, name: "Alger" },
  { id: 17, name: "Djelfa" },
  { id: 18, name: "Jijel" },
  { id: 19, name: "Sétif" },
  { id: 20, name: "Saïda" },
  { id: 21, name: "Skikda" },
  { id: 22, name: "Sidi Bel Abbès" },
  { id: 23, name: "Annaba" },
  { id: 24, name: "Guelma" },
  { id: 25, name: "Constantine" },
  { id: 26, name: "Médéa" },
  { id: 27, name: "Mostaganem" },
  { id: 28, name: "M'Sila" },
  { id: 29, name: "Mascara" },
  { id: 30, name: "Ouargla" },
  { id: 31, name: "Oran" },
  { id: 32, name: "El Bayadh" },
  { id: 33, name: "Illizi" },
  { id: 34, name: "Bordj Bou Arréridj" },
  { id: 35, name: "Boumerdès" },
  { id: 36, name: "El Tarf" },
  { id: 37, name: "Tindouf" },
  { id: 38, name: "Tissemsilt" },
  { id: 39, name: "El Oued" },
  { id: 40, name: "Khenchela" },
  { id: 41, name: "Souk Ahras" },
  { id: 42, name: "Tipaza" },
  { id: 43, name: "Mila" },
  { id: 44, name: "Aïn Defla" },
  { id: 45, name: "Naâma" },
  { id: 46, name: "Aïn Témouchent" },
  { id: 47, name: "Ghardaïa" },
  { id: 48, name: "Relizane" },
  { id: 49, name: "Timimoun" },
  { id: 50, name: "Bordj Badji Mokhtar" },
  { id: 51, name: "Ouled Djellal" },
  { id: 52, name: "Béni Abbès" },
  { id: 53, name: "In Salah" },
  { id: 54, name: "In Guezzam" },
  { id: 55, name: "Touggourt" },
  { id: 56, name: "Djanet" },
  { id: 57, name: "El M'Ghair" },
  { id: 58, name: "El Meniaa" },
];

const services = [
  { id: 1, name: "Consultation" },
  { id: 2, name: "Cleaning" },
  { id: 3, name: "Tooth Extraction" },
  { id: 4, name: "Dental Implant" },
];

const INITIAL_FORM = {
  prenom: "",
  nom: "",
  telephone: "",
  wilaya: "",
  service_id: "",
  message: "",
};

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

function Select({ label, options, valueKey, ...props }) {
  return (
    <label className="relative block">
      <span className="text-xs tracking-[0.15em] uppercase text-[#5B7A73] font-semibold">
        {label}
      </span>
      <div className="relative mt-2">
        <select
          className="w-full appearance-none bg-transparent border-b border-[#12232B]/20 focus:border-[#2563EB] outline-none py-2 pr-8 text-[#12232B] transition-colors duration-300"
          {...props}
        >
          <option value="" disabled>
            Select {label.toLowerCase()}
          </option>
          {options.map((opt) => (
            <option key={opt.id} value={opt[valueKey]}>
              {opt.name}
            </option>
          ))}
        </select>
        <FiChevronDown
          className="pointer-events-none absolute right-1 top-1/2 -translate-y-1/2 text-[#5C6B6E]"
          size={16}
        />
      </div>
    </label>
  );
}

export default function BookAppointment() {
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [error, setError] = useState("");
  const [agree, setAgree] = useState(false);
  const reduceMotion = useReducedMotion();

  // Prevents a slow/duplicate submit from landing after the user has
  // already moved on (e.g. double-click, or navigating away mid-request).
  const submitAbortRef = useRef(null);

  // One stable updater instead of a fresh inline arrow function + object
  // spread per field per render — fewer re-created closures, same result.
  const updateField = useCallback((key, value) => {
    setFormData((prev) => (prev[key] === value ? prev : { ...prev, [key]: value }));
  }, []);

  const handleSubmit = useCallback(
    async (e) => {
      e.preventDefault();
      setError("");

      if (!agree) {
        setError("Please accept the terms.");
        return; // stop here — don't fire the request when validation fails
      }

      submitAbortRef.current?.abort();
      const controller = new AbortController();
      submitAbortRef.current = controller;

      setLoading(true);
      try {
        const response = await fetch(`${API_URL}/rdv`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
          signal: controller.signal,
        });
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || data.errors?.[0]?.msg || "Something went wrong");
        }

        setSubmitted(true);
        setFormData(INITIAL_FORM);
        setAgree(false);
      } catch (err) {
        if (err.name === "AbortError") return;
        console.error(err);
        setError(err.message);
      } finally {
        if (submitAbortRef.current === controller) setLoading(false);
      }
    },
    [agree, formData]
  );

  const resetForm = useCallback(() => {
    setSubmitted(false);
    setError("");
  }, []);

  return (
    <section id="book-appointment" className="relative px-6 py-28 md:px-12 lg:px-24">
      <div className="max-w-2xl mx-auto">
        {/* Eyebrow */}
        <div className="flex items-center justify-center gap-3 mb-8">
          <span className="h-px w-10 bg-[#C9A875]" />
          <span className="text-xs tracking-[0.25em] uppercase text-[#5B7A73] font-semibold">
            Book Appointment
          </span>
          <span className="h-px w-10 bg-[#C9A875]" />
        </div>

        <h2 className="font-serif text-4xl lg:text-5xl leading-[1.15] text-[#12232B] text-center">
          Reserve your visit
        </h2>
        <p className="mt-4 text-[#5C6B6E] text-lg leading-8 text-center font-light max-w-md mx-auto">
          Tell us a little about you and we'll confirm your appointment
          within one business day.
        </p>
        <div className="flex items-center justify-center gap-5 mb-12">
          <div className="text-[#2563EB] font-medium">① Personal</div>
          <div className="w-10 h-px bg-slate-300" />
          <div className="text-slate-500">② Appointment</div>
          <div className="w-10 h-px bg-slate-300" />
          <div className="text-slate-500">③ Confirmation</div>
        </div>

        {/* Form card */}
        <div className="relative mt-14">
          <div className="absolute inset-0 flex items-center justify-center -z-10">
            <motion.div
              animate={reduceMotion ? {} : { scale: [1, 1.05, 1] }}
              transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
              className="w-[95%] h-[95%] rounded-[40px] bg-gradient-to-br from-[#DCEEF5] via-[#EAF3EC] to-[#F7EFE1] blur-3xl opacity-60"
            />
          </div>

          <div className="relative rounded-[32px] bg-white/70 backdrop-blur-sm border border-white shadow-[0_20px_60px_rgba(18,35,43,0.08)] p-8 md:p-10 min-h-[560px] flex flex-col justify-center">
            <AnimatePresence mode="wait">
              {submitted ? (
                <motion.div
                  key="confirmation"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.4 }}
                  className="py-12 text-center"
                >
                  <span className="mx-auto flex items-center justify-center h-14 w-14 rounded-full bg-[#EAF3EC] text-[#6B9080] mb-6">
                    <FiCheck size={22} />
                  </span>
                  <h3 className="font-serif text-2xl text-[#12232B]">
                    Appointment requested
                  </h3>
                  <p className="mt-3 text-[#5C6B6E] font-light max-w-xs mx-auto">
                    Thank you. Our team will call you shortly to confirm the
                    date and time.
                  </p>
                  <button
                    onClick={resetForm}
                    className="mt-8 text-sm font-medium text-[#12232B] border-b border-[#12232B]/20 hover:border-[#12232B] pb-1 transition-colors duration-300"
                  >
                    Book another appointment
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
                    <Field
                      label="LastName"
                      type="text"
                      placeholder="Benali"
                      required
                      value={formData.nom}
                      onChange={(e) => updateField("nom", e.target.value)}
                    />
                    <Field
                      label="FirstName"
                      type="text"
                      placeholder="Amina"
                      required
                      value={formData.prenom}
                      onChange={(e) => updateField("prenom", e.target.value)}
                    />
                  </div>

                  <Field
                    label="N° Téléphone"
                    type="tel"
                    placeholder="05 55 12 34 56"
                    required
                    value={formData.telephone}
                    onChange={(e) => updateField("telephone", e.target.value)}
                  />

                  <div className="grid sm:grid-cols-2 gap-7">
                    <Select
                      label="Wilaya"
                      options={wilayas}
                      valueKey="name"
                      required
                      defaultValue=""
                      value={formData.wilaya}
                      onChange={(e) => updateField("wilaya", e.target.value)}
                    />
                    <Select
                      label="Service"
                      valueKey="id"
                      options={services}
                      required
                      defaultValue=""
                      value={formData.service_id}
                      onChange={(e) => updateField("service_id", Number(e.target.value))}
                    />
                  </div>

                  <label className="block">
                    <span className="text-xs tracking-[0.15em] uppercase text-[#5B7A73] font-semibold">
                      Message
                    </span>
                    <textarea
                      rows={3}
                      placeholder="Anything we should know before your visit..."
                      value={formData.message}
                      onChange={(e) => updateField("message", e.target.value)}
                      className="mt-2 w-full bg-transparent border-b border-[#12232B]/20 focus:border-[#2563EB] outline-none py-2 text-[#12232B] placeholder:text-[#5C6B6E]/50 transition-colors duration-300 resize-none"
                    />
                  </label>

                  <label className="flex items-start gap-3 text-sm text-[#5C6B6E]">
                    <input
                      type="checkbox"
                      required
                      checked={agree}
                      onChange={(e) => setAgree(e.target.checked)}
                    />
                    <span>I agree to be contacted regarding my appointment.</span>
                  </label>

                  {error && (
                    <div className="px-4 py-3 mb-6 text-sm text-red-600 border border-red-200 rounded-xl bg-red-50">
                      {error}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="
                      w-full sm:w-auto
                      inline-flex
                      items-center
                      justify-center
                      gap-3
                      rounded-xl
                      bg-gradient-to-r
                      from-[#2563EB]
                      to-[#06B6D4]
                      px-8
                      py-4
                      text-white
                      font-medium
                      tracking-wide
                      shadow-[0_8px_30px_rgba(18,35,43,0.18)]
                      hover:shadow-[0_12px_40px_rgba(18,35,43,0.28)]
                      hover:-translate-y-0.5
                      transition-all
                      duration-300
                      disabled:opacity-70
                      disabled:cursor-not-allowed
                    "
                  >
                    {loading ? (
                      <>
                        <span className="w-5 h-5 border-2 rounded-full border-white/30 border-t-white animate-spin" />
                        Booking...
                      </>
                    ) : (
                      "Book Appointment"
                    )}
                  </button>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}