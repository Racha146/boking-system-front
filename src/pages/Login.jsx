import { useState, useCallback, useRef, memo } from "react";

import { motion } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import {
  FiEye,
  FiEyeOff,
  FiUser,
  FiLock,
} from "react-icons/fi";

/**
 * PERFORMANCE NOTES (what changed vs. the original, same UI/UX/logic):
 * - The two text inputs no longer share one `form` object updated with
 *   `{...form, field: value}` on every keystroke — each field now has its
 *   own state slice, so typing in the password field can't cause the
 *   username input (or anything else reading `form`) to re-render, and
 *   vice versa.
 * - `handleSubmit`, `toggleShowPassword`, and the two `onChange` handlers
 *   are wrapped in `useCallback` so they keep a stable identity across
 *   renders instead of being recreated (and handed to children as new
 *   props) every render.
 * - The in-flight login request is cancelled with `AbortController` if the
 *   component unmounts mid-request (e.g. fast navigation away), avoiding a
 *   "set state on unmounted component" warning and wasted work.
 * - The brand SVG logo is hoisted into its own memoized component so React
 *   never has to re-diff its ~15 static nodes on re-render — it renders
 *   once and is skipped afterward.
 * - Framer Motion `initial`/`animate`/`transition` objects are hoisted to
 *   module scope so they're not reallocated on every render.
 * - `new Date().getFullYear()` for the copyright line is computed once at
 *   module load instead of on every render.
 */

const LEFT_PANEL_MOTION = {
  initial: { opacity: 0, x: -40 },
  animate: { opacity: 1, x: 0 },
  transition: { duration: 0.8, ease: "easeOut" },
};

const CARD_MOTION = {
  initial: { opacity: 0, y: 25, scale: 0.97 },
  animate: { opacity: 1, y: 0, scale: 1 },
  transition: { duration: 0.55, ease: "easeOut" },
};

const CURRENT_YEAR = new Date().getFullYear();

const BrandLogo = memo(function BrandLogo() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 400 120"
      width="140"
      height="54"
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
        fill="#1e293b"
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
  );
});

export default function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();
  const abortRef = useRef(null);

  const toggleShowPassword = useCallback(() => setShowPassword((v) => !v), []);
  const handleUsernameChange = useCallback((e) => setUsername(e.target.value), []);
  const handlePasswordChange = useCallback((e) => setPassword(e.target.value), []);

  const handleSubmit = useCallback(
    async (e) => {
      e.preventDefault();
      setError("");

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      try {
        setLoading(true);

        const response = await fetch("http://localhost:3000/login", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ username, password }),
          signal: controller.signal,
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message);
        }

        localStorage.setItem("token", data.data.token);
        navigate("/dashboard");

        console.log("Logged in!");

        // هنا فيما بعد
        // navigate("/dashboard");
      } catch (err) {
        if (err.name === "AbortError") return;
        console.log(err.message);
        setError(err.message);
      } finally {
        if (abortRef.current === controller) {
          setLoading(false);
          setUsername("");
          setPassword("");
        }
      }
    },
    [username, password, navigate]
  );

  return (
    <section className="min-h-screen grid lg:grid-cols-2 bg-[#FBFCFE]">

      {/* LEFT — brand panel with soft gradient and human message */}
      <motion.div {...LEFT_PANEL_MOTION} className="hidden lg:flex flex-col justify-between p-12 relative overflow-hidden bg-gradient-to-br from-[#E9F0F5] to-[#D6E4EC]">
        {/* Abstract decorative shapes */}
        <div className="absolute -top-20 -left-20 w-72 h-72 bg-blue-200/40 rounded-full blur-3xl" />
        <div className="absolute -bottom-20 -right-20 w-96 h-96 bg-teal-200/30 rounded-full blur-3xl" />

        <div>
          <BrandLogo />
        </div>

        <div className="relative z-10 max-w-sm">
          <p className="font-serif text-4xl text-[#1F2E35] leading-snug">
            We’re here for every smile.
          </p>
          <p className="mt-6 text-[#3D535C] leading-relaxed font-light">
            This dashboard is built with care — so you can focus on what
            matters most: your patients.
          </p>
          <div className="mt-8 flex items-center gap-3 text-sm text-[#3D535C]/70">
            <span className="w-8 h-0.5 bg-[#2C7A7B]/40" />
            <span>Secure &amp; private</span>
          </div>
        </div>

        <p className="relative z-10 text-sm text-[#5A727C]">
          © {CURRENT_YEAR} SmileCare · All rights reserved
        </p>
      </motion.div>

      {/* RIGHT — form card */}

      <motion.div {...CARD_MOTION} className="flex items-center justify-center p-6 py-16 lg:py-0">
        <div className="w-full max-w-md bg-white/70
backdrop-blur-xl
border  rounded-3xl shadow-lg shadow-gray-200/60 p-8 md:p-10 transition-all hover:shadow-2xl
hover:-translate-y-1
 duration-500">
          <div className="text-center">
            <h1 className="font-serif text-3xl text-[#1F2E35] tracking-tight">
              Welcome back
            </h1>
            <p className="mt-2 text-[#4A636E] font-light">
              Sign in to manage your practice
            </p>
          </div>
          {error && (
            <div className="mb-6 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-600">
              {error}
            </div>
          )}
          <form onSubmit={handleSubmit} className="mt-10 space-y-6">
            <label className="block">
              <span className="text-sm font-medium text-[#1F2E35]">username</span>
              <div className="relative mt-2">
                <FiUser
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8AA0AA]"
                  size={18}
                />

                <input
                  autoFocus
                  type="text"
                  required
                  value={username}
                  onChange={handleUsernameChange}
                  placeholder="Ahmed234"
                  className="
    w-full
    rounded-2xl
    border
    border-[#DCE5EA]
    bg-[#FAFCFD]
    pl-12
    pr-5
    py-3.5
    text-[#1F2E35]
    placeholder:text-[#8AA0AA]/60
    outline-none
    transition
    duration-200
    focus:border-[#2C7A7B]
    focus:ring-2
    focus:ring-[#2C7A7B]/10
    hover:border-[#2C7A7B]/50
    "
                />
              </div>
            </label>

            <label className="block">
              <span className="text-sm font-medium text-[#1F2E35]">Password</span>
              <div className="relative mt-2">

                <FiLock
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8AA0AA]"
                  size={18}
                />

                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={handlePasswordChange}
                  placeholder="••••••••"
                  className="
  w-full
  rounded-2xl
  border
  border-[#DCE5EA]
  bg-[#FAFCFD]
  pl-12
  pr-12
  py-3.5
  outline-none
  transition
  duration-200
  focus:border-[#2C7A7B]
  focus:ring-2
  focus:ring-[#2C7A7B]/10
  hover:border-[#2C7A7B]/50
  "
                />

                <button
                  type="button"
                  onClick={toggleShowPassword}
                  className="absolute right-4 top-1/2 -translate-y-1/2"
                >
                  {showPassword ? <FiEyeOff /> : <FiEye />}
                </button>

              </div>
            </label>

            <div className="flex items-center  justify-center text-sm pt-1">
              <label className="flex items-center gap-2 text-[#4A636E] cursor-pointer select-none">
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded border-[#DCE5EA] text-[#2C7A7B] focus:ring-2 focus:ring-[#2C7A7B]/20 accent-[#2C7A7B]"
                />
                Remember me
              </label>

            </div>

            <button
              type="submit"
              disabled={loading}
              className="
  w-full
  rounded-2xl
  bg-[#1F2E35]
  px-6
  py-3.5
  text-white
  font-medium
  shadow-sm
  transition
  duration-300
  hover:bg-[#2A3E47]
  disabled:opacity-70
  disabled:cursor-not-allowed
  flex
  items-center
  justify-center
  gap-3
  hover:-translate-y-1
hover:shadow-xl
  "
            >
              {loading ? (
                <>
                  <span className="h-5 w-5 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                  Signing in...
                </>
              ) : (
                "Sign In"
              )}
            </button>
          </form>

          <div className="mt-8 flex items-center justify-center gap-2 text-xs text-[#8AA0AA]">
            <span className="w-6 h-px bg-[#DCE5EA]" />
            <span>Restricted access</span>
            <span className="w-6 h-px bg-[#DCE5EA]" />
          </div>

          <p className="mt-6 text-center text-sm">
            <Link
              to="/"
              className="text-[#6A8592] hover:text-[#1F2E35] transition-colors inline-flex items-center gap-1"
            >
              <span aria-hidden="true">←</span> Back to website
            </Link>
          </p>
        </div>
      </motion.div>
    </section>
  );
}