import { motion, useReducedMotion } from "framer-motion";

export default function Background() {
  const reduceMotion = useReducedMotion();

  return (
    <div className="fixed inset-0 -z-10 overflow-hidden bg-[#f8fcff] dark:bg-[#07131f]">
      {/* Main Gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-sky-50 via-white to-cyan-50 dark:from-[#07131f] dark:via-[#081b2b] dark:to-[#041018]" />

      {/* Top Glow */}
      <motion.div
        className="
          absolute
          -top-24
          -left-24
          w-[380px] h-[380px]
          sm:w-[480px] sm:h-[480px]
          lg:w-[650px] lg:h-[650px]
          rounded-full
          bg-sky-300/25
          blur-[70px]
          sm:blur-[80px]
          lg:blur-[100px]
        "
        animate={
          reduceMotion
            ? {}
            : {
                x: [0, 80, 0],
                y: [0, 40, 0],
              }
        }
        transition={{
          duration: 22,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />

      {/* Bottom Glow */}
      <motion.div
        className="
          absolute
          -bottom-24
          -right-24
          w-[340px] h-[340px]
          sm:w-[450px] sm:h-[450px]
          lg:w-[600px] lg:h-[600px]
          rounded-full
          bg-cyan-300/20
          blur-[70px]
          sm:blur-[80px]
          lg:blur-[100px]
        "
        animate={
          reduceMotion
            ? {}
            : {
                x: [0, -70, 0],
                y: [0, -40, 0],
              }
        }
        transition={{
          duration: 25,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />

      {/* Center Light */}
      <motion.div
        className="
          absolute
          top-1/3
          right-1/4
          w-28 h-28
          sm:w-36 sm:h-36
          lg:w-44 lg:h-44
          rounded-full
          bg-white/70
          dark:bg-cyan-100/10
          blur-[45px]
        "
        animate={
          reduceMotion
            ? {}
            : {
                scale: [1, 1.2, 1],
                opacity: [0.3, 0.6, 0.3],
              }
        }
        transition={{
          duration: 10,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />

      {/* Soft Noise Texture */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage:
            "radial-gradient(circle at center, #000 0.6px, transparent 0.6px)",
          backgroundSize: "26px 26px",
        }}
      />
    </div>
  );
}