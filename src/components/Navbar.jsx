import MenuIcon from '@mui/icons-material/Menu';
import CloseIcon from '@mui/icons-material/Close';
import { Link, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function Navbar() {
    const [show, setshow] = useState(false);
    const [active, setactive] = useState('home');
    const [scrolled,setScrolled]=useState(false);

    const location = useLocation();

    useEffect(() => {
      const handleScroll = () => {
        setScrolled(window.scrollY > 80);
      };
    
      window.addEventListener("scroll", handleScroll);
    
      
      handleScroll();
    
      return () => window.removeEventListener("scroll", handleScroll);
    }, []);
    
    useEffect(() => {
      const sections = document.querySelectorAll("section[id]");
    
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setactive(entry.target.id);
            }
          });
        },
        {
          root: null,
          rootMargin: "-45% 0px -45% 0px",
          threshold: 0,
        }
      );
    
      sections.forEach((section) => observer.observe(section));
    
      return () => observer.disconnect();
    }, []);
    return (
        <section className="fixed top-0 left-0 z-50 w-full px-4 py-4 md:px-10">

  <div className="flex items-center justify-between">

    {/* Logo */}
    <div>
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
    </div>

    {/* Desktop Navigation */}
    <div className="items-center hidden gap-6 md:flex">

      {/* Capsule */}
      <div
className={`
hidden
md:flex
items-center
gap-8
transition-all
duration-500

${
scrolled
?
"fixed left-1/2 top-5 -translate-x-1/2 px-8 py-3 rounded-full bg-white/65 backdrop-saturate-150 backdrop-blur-xl border border-slate-200 shadow-xl"
:
""
}
`}
>
        {["Home","Services","About","Testimonials","FAQ","Contact"].map(link=>{
          const id=link.toLowerCase();

          return(
           
            <Link
              key={id}
              to={`/#${id}`}
              onClick={()=>setactive(id)}
              className={`relative font-medium transition ${
                active===id
                  ? "text-[#2563EB]"
                  : "text-slate-700 hover:text-[#2563EB]"
              }`}
            >
              {active===id && (
                <span className="absolute left-0 -bottom-2 h-[2px] w-full rounded-full bg-[#2563EB]" />
              )}

              {link}
            </Link>
         
          );
        })}
      </div>

      {location.pathname === "/rdv" ? (
  <Link to="/">
    <button
      className="
      rounded-full
      px-5
      py-2.5
      text-white
      font-medium
      bg-gradient-to-r
      from-[#2563EB]
      to-[#06B6D4]
      transition
      duration-300
      hover:scale-105
      hover:shadow-xl
      active:scale-95
      "
    >
      ← Back Home
    </button>
  </Link>
) : (
  <Link to="/rdv">
    <button
      className="
      rounded-full
      px-5
      py-2.5
      text-white
      font-medium
      bg-gradient-to-r
      from-[#2563EB]
      to-[#06B6D4]
      transition
      duration-300
      hover:scale-105
      hover:shadow-xl
      active:scale-95
      "
    >
      Book Appointment
    </button>
  </Link>
)}

    </div>

    {/* Mobile Button */}
    <button
      onClick={()=>setshow(!show)}
      className="z-50 md:hidden"
    >
      {show ? <CloseIcon style={{color:'#2563EB'}} /> : <MenuIcon fill="#2563EB" style={{color:'#2563EB'}}  />}
    </button>

  </div>

  {/* Mobile Menu */}
  <AnimatePresence>
  {show && (

   <motion.div
   className="fixed inset-0 z-40 bg-black/20 backdrop-blur-sm md:hidden"
   initial={{ opacity: 0 }}
   animate={{ opacity: 1 }}
   exit={{ opacity: 0 }}
   transition={{ duration: 0.25 }}
   onClick={() => setshow(false)}
 >
<div className="absolute top-20 left-1/2 -translate-x-1/2 w-[92%] max-w-sm">
      <motion.div
        initial={{
            opacity: 0,
            y: -30,
            scale: 0.96,
          }}
          animate={{
            opacity: 1,
            y: 0,
            scale: 1,
          }}
          exit={{
            opacity: 0,
            y: -30,
            scale: 0.96,
          }}
          transition={{
            duration: 0.35,
            ease: "easeOut",
          }}
          onClick={(e) => e.stopPropagation()}
        className="flex flex-col gap-6 p-8 bg-white shadow-2xl rounded-3xl"
      >
        {["Home","Services","About","Testimonials","FAQ","Contact"].map((link,index)=>{
          const id=link.toLowerCase();

          return(
            
            <motion.div
            key={id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{
              delay: index * 0.07,
              duration: 0.3,
            }}
          >
            <Link
              to={`/#${id}`}
              onClick={() => {
                setshow(false);
                setactive(id);
              }}
              className={`font-medium ${
                active === id
                  ? "text-[#2563EB]"
                  : "text-slate-700"
              }`}
            >
              {link}
            </Link>
          </motion.div>
          );
        })}

{location.pathname === "/rdv" ? (
  <Link to="/">
    <button
      className="
      rounded-full
      px-5
      py-2.5
      text-white
      font-medium
      bg-gradient-to-r
      from-[#2563EB]
      to-[#06B6D4]
      transition
      duration-300
      hover:scale-105
      hover:shadow-xl
      active:scale-95
      "
    >
      ← Back Home
    </button>
  </Link>
) : (
  <Link to="/rdv">
    <button
      className="
      rounded-full
      px-5
      py-2.5
      text-white
      font-medium
      bg-gradient-to-r
      from-[#2563EB]
      to-[#06B6D4]
      transition
      duration-300
      hover:scale-105
      hover:shadow-xl
      active:scale-95
      "
    >
      Book Appointment
    </button>
  </Link>
)}

      </motion.div>
      </div>
    </motion.div>
  )}
</AnimatePresence>
</section>
    );
}