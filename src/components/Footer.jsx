import { Link } from "react-router-dom";
import { FiMapPin, FiPhone, FiMail, FiArrowUpRight } from "react-icons/fi";
import { FaInstagram, FaFacebookF, FaLinkedinIn } from "react-icons/fa";

const navLinks = ["Home", "Services", "About", "Testimonials", "FAQ", "Contact"];

const serviceLinks = [
  "General Checkups & Cleaning",
  "Teeth Whitening",
  "Invisalign & Clear Aligners",
  "Dental Implants",
];

const socials = [
  { icon: FaInstagram, label: "Instagram", href: "#" },
  { icon: FaFacebookF, label: "Facebook", href: "#" },
  { icon: FaLinkedinIn, label: "LinkedIn", href: "#" },
];

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <>
   
    <footer className="relative bg-gradient-to-b
from-[#12232B]
to-[#0B1820]">
      {/* Gold hairline, echoes the rule used at the top of every section */}
      <div className="h-px w-full bg-gradient-to-r from-transparent via-[#C9A875]/60 to-transparent" />

      <div className="px-6 pt-20 pb-10 mx-auto max-w-7xl md:px-12 lg:px-24">
        <div className="grid md:grid-cols-2 lg:grid-cols-[1.2fr_0.8fr_0.8fr_1fr] gap-12 lg:gap-8">

          {/* Brand */}
          <div>
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 120" width="150" height="45">
              <g transform="translate(30 25)">
                <path
                  fill="none" stroke="#2563EB" strokeWidth="8"
                  strokeLinecap="round" strokeLinejoin="round"
                  d="M35,10 C50,10 65,25 65,45 C65,65 50,85 35,85 C20,85 5,65 5,45 C5,25 20,10 35,10 Z"
                />
                <path
                  fill="none" stroke="#06B6D4" strokeWidth="8"
                  strokeLinecap="round" strokeLinejoin="round"
                  d="M15,55 Q35,75 55,55"
                />
              </g>
              <text x="120" y="72" fill="#F7F9F9" fontFamily="Montserrat, sans-serif" fontSize="38" letterSpacing="2">
                <tspan fontWeight="500">Smile</tspan>
                <tspan fill="#7FB8D6" fontWeight="300">Care</tspan>
              </text>
            </svg>

            <p className="mt-5 text-[#A9B8B5] leading-7 font-light max-w-xs">
            Helping people smile with confidence through thoughtful, modern dental care.
            </p>

            <div className="flex items-center gap-3 mt-7">
              {socials.map(({ icon: Icon, label, href }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  className="flex items-center justify-center h-10 w-10 rounded-full border border-white/15 text-[#A9B8B5] hover:border-[#C9A875] hover:text-[#C9A875] transition-colors duration-300"
                >
                  <Icon size={15} />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <p className="text-xs tracking-[0.2em] uppercase text-[#7FA79C] font-semibold mb-6">
              Explore
            </p>
            <ul className="space-y-3.5">
              {navLinks.map((link) => (
                <li key={link}>
                  <Link
                    to={`/#${link.toLowerCase()}`}
                    className="text-[#D8E0DE] hover:text-[#C9A875] transition-colors duration-300"
                  >
                    {link}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div>
            <p className="text-xs tracking-[0.2em] uppercase text-[#7FA79C] font-semibold mb-6">
              Services
            </p>
            <ul className="space-y-3.5">
              {serviceLinks.map((link) => (
                <li key={link}>
                  <a
                    href="#services"
                    className="text-[#D8E0DE] hover:text-[#C9A875] transition-colors duration-300"
                  >
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <p className="text-xs tracking-[0.2em] uppercase text-[#7FA79C] font-semibold mb-6">
              Contact
            </p>
            <ul className="space-y-4">
              <li className="flex items-start gap-3 text-[#D8E0DE]">
                <FiMapPin className="text-[#7FA79C] mt-0.5 shrink-0" size={16} />
                48 Harbor Lane, Suite 200
              </li>
              <li className="flex items-start gap-3 text-[#D8E0DE]">
                <FiPhone className="text-[#7FA79C] mt-0.5 shrink-0" size={16} />
                +1 (555) 214-7890
              </li>
              <li className="flex items-start gap-3 text-[#D8E0DE]">
                <FiMail className="text-[#7FA79C] mt-0.5 shrink-0" size={16} />
                hello@smilecare.com
              </li>
            </ul>

            <Link to="/rdv">
              <button className="group mt-7 inline-flex items-center gap-2 rounded-xl bg-white text-[#12232B] px-6 py-3 text-sm font-medium tracking-wide hover:shadow-[0_8px_25px_rgba(255,255,255,0.15)] hover:-translate-y-0.5 transition-all duration-300">
                Book Appointment
                <FiArrowUpRight className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-300" size={15} />
              </button>
            </Link>
          </div>

        </div>

        {/* Bottom bar */}
        <div className="flex flex-col items-center justify-between gap-4 pt-8 mt-16 border-t border-white/10 sm:flex-row">
          <p className="text-sm text-[#7FA79C]">
            © {year} SmileCare. All rights reserved.
          </p>
          <div className="flex items-center gap-6 text-sm text-[#7FA79C]">
            <a href="#" className="hover:text-[#C9A875] transition-colors duration-300">Privacy Policy</a>
            <a href="#" className="hover:text-[#C9A875] transition-colors duration-300">Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
    </>
  );
}