import { motion, useReducedMotion } from "framer-motion";
import { Link } from "react-router-dom";
import { FiArrowRight, FiShield, FiStar } from "react-icons/fi";
import doctorImg from "../assets/images/doctor.jpg";

export default function Home() {
  const reduceMotion = useReducedMotion();

  return (
    <section
      id="home"
      className="relative flex items-center min-h-screen px-6 pb-20 overflow-hidden md:px-12 lg:px-24 pt-36"
    >
      <div className="max-w-7xl mx-auto w-full grid lg:grid-cols-[1.1fr_0.9fr] gap-16 lg:gap-24 items-center">

        {/* LEFT */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
        >
          {/* Eyebrow */}
          <div className="flex items-center gap-3 mb-8">
            <span className="h-px w-10 bg-[#C9A875]" />
            <span className="text-xs tracking-[0.25em] uppercase text-[#5B7A73] font-semibold">
              Trusted, Modern Dental Care
            </span>
          </div>

          {/* Title */}
          <h1 className="font-serif text-5xl lg:text-6xl xl:text-7xl leading-[1.1] text-[#12232B]">
            Your smile,
            <span className="relative inline-block italic text-[#2563EB] mt-1">
              &nbsp;crafted with care
              <svg
                className="absolute left-0 w-full -bottom-2"
                height="10"
                viewBox="0 0 220 10"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <path
                  d="M2,8 Q55,2 110,6 T218,4"
                  stroke="#C9A875"
                  strokeWidth="3"
                  fill="none"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </h1>

          {/* Description */}
          <p className="mt-8 text-[#5C6B6E] text-lg leading-8 max-w-lg font-light">
            Gentle, personalized treatments delivered with advanced technology
            and a calm, unhurried touch — because a healthy smile should feel
            like an experience, not a chore.
          </p>

          {/* Buttons */}
          <div className="flex flex-wrap items-center gap-6 mt-10">
            <Link to="/rdv">
              <button className="group inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#06B6D4] px-8 py-4 text-white font-medium tracking-wide shadow-[0_8px_30px_rgba(18,35,43,0.18)] hover:shadow-[0_12px_40px_rgba(18,35,43,0.28)] hover:-translate-y-0.5 transition-all duration-300">
                Book Appointment
                <FiArrowRight className="transition-transform duration-300 group-hover:translate-x-1" />
              </button>
            </Link>

            <a
              href="#services"
              className="group inline-flex items-center gap-2 text-[#12232B] font-medium pb-1 border-b border-[#12232B]/20 hover:border-[#12232B] transition-colors duration-300"
            >
              Explore Services
              <FiArrowRight size={14} className="transition-transform duration-300 group-hover:translate-x-1" />
            </a>
          </div>

          {/* Stats */}
          <div className="flex items-center gap-8 mt-16 pt-8 border-t border-[#12232B]/10">
            <div>
              <h3 className="font-serif text-3xl text-[#12232B]">1,200+</h3>
              <p className="text-xs uppercase tracking-wider text-[#5C6B6E] mt-1">
                Happy Patients
              </p>
            </div>

            <div className="h-10 w-px bg-[#12232B]/10" />

            <div>
              <h3 className="font-serif text-3xl text-[#12232B] flex items-center gap-1.5">
                4.9 <FiStar className="text-[#C9A875]" fill="#C9A875" size={18} />
              </h3>
              <p className="text-xs uppercase tracking-wider text-[#5C6B6E] mt-1">
                Average Rating
              </p>
            </div>

            <div className="h-10 w-px bg-[#12232B]/10" />

            <div>
              <h3 className="font-serif text-3xl text-[#12232B]">10+</h3>
              <p className="text-xs uppercase tracking-wider text-[#5C6B6E] mt-1">
                Years Experience
              </p>
            </div>
          </div>
        </motion.div>

        {/* RIGHT */}
        <motion.div
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="relative flex justify-center"
        >
          {/* Soft halo behind portrait — signature detail */}
          <div className="absolute inset-0 flex items-center justify-center -z-10">
            <div className="w-[420px] h-[420px] rounded-full bg-gradient-to-br from-[#DCEEF5] via-[#EAF3EC] to-[#F7EFE1] blur-3xl opacity-80" />
          </div>

          {/* Portrait Card */}
          <div className="relative rounded-[32px] bg-white/70 backdrop-blur-sm border border-white shadow-[0_20px_60px_rgba(18,35,43,0.08)] p-3 w-full max-w-md">
            <div className="rounded-[24px] overflow-hidden bg-gradient-to-b from-[#F3F7F6] to-[#EAF1EF]">
              <img
                src={doctorImg}
                alt="Dentist"
                className="object-contain w-full"
              />
            </div>

            <div className="px-4 py-6">
              <h3 className="font-serif text-xl text-[#12232B]">
                Healthy Smiles, Naturally
              </h3>
              <p className="mt-2 text-sm text-[#5C6B6E] leading-6">
                Gentle treatments and modern technology, from a team that
                treats you like family.
              </p>
            </div>
          </div>

          {/* Single floating badge */}
          <motion.div
            animate={reduceMotion ? {} : { y: [0, -10, 0] }}
            transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -bottom-6 -left-6 rounded-2xl bg-white/90 backdrop-blur-md border border-white px-6 py-4 shadow-[0_15px_40px_rgba(18,35,43,0.1)]"
          >
            <div className="flex items-center gap-3">
              <div className="h-11 w-11 rounded-full bg-[#EAF3EC] flex items-center justify-center shrink-0">
                <FiShield className="text-[#6B9080]" />
              </div>
              <div>
                <p className="text-xs text-[#5C6B6E]">Patient Satisfaction</p>
                <p className="font-serif text-2xl text-[#12232B] leading-tight">98%</p>
              </div>
            </div>
          </motion.div>
        </motion.div>

      </div>
    </section>
  );
}
