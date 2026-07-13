import { motion } from "framer-motion";

export default function Loader() {
  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-white"
    >
      <div className="flex flex-col items-center">

        {/* Logo */}
        <motion.div
          animate={{
            scale: [0.96, 1.03, 0.96],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 400 120"
            width="170"
          >
            <g transform="translate(30 25)">
              <path
                fill="none"
                stroke="#2563EB"
                strokeWidth="8"
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M35,10 C50,10 65,25 65,45 C65,65 50,85 35,85 C20,85 5,65 5,45 C5,25 20,10 35,10 Z"
              />

              <path
                fill="none"
                stroke="#06B6D4"
                strokeWidth="8"
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15,55 Q35,75 55,55"
              />
            </g>

            <text
              x="120"
              y="72"
              fill="#12232B"
              fontFamily="Montserrat, sans-serif"
              fontSize="38"
              letterSpacing="2"
            >
              <tspan fontWeight="500">Smile</tspan>
              <tspan fill="#2563EB" fontWeight="300">
                Care
              </tspan>
            </text>
          </svg>
        </motion.div>

        {/* Text */}
        <motion.p
          className="mt-8 text-xs tracking-[0.35em] uppercase text-[#5C6B6E]"
          animate={{
            opacity: [0.3, 1, 0.3],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
          }}
        >
          Caring for your smile
        </motion.p>

        {/* Progress Line */}
        <div className="mt-8 h-[2px] w-44 overflow-hidden rounded-full bg-[#E7ECEB]">
          <motion.div
            className="h-full bg-[#C9A875]"
            initial={{ x: "-100%" }}
            animate={{ x: "100%" }}
            transition={{
              duration: 1.4,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        </div>

      </div>
    </motion.div>
  );
}