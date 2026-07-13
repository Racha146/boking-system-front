import { useEffect, useState } from "react";
import { AnimatePresence } from "framer-motion";
import Background from "../components/Background"
import Navbar from "../components/Navbar"
import Home from "../components/Home"
import Services from "../components/Services"
import About from "../components/About"
 import Testimonials from "../components/Testimonials"
 import FAQ from "../components/Faq"
 import Contact from "../components/contact"
 import Footer from "../components/Footer"
 import Loader from "../components/Loader"
export default function Landingpage(){


    const [loading, setLoading] = useState(true);

    useEffect(() => {
      const timer = setTimeout(() => {
        setLoading(false);
      }, 1800);
  
      return () => clearTimeout(timer);
    }, []);
    return(
        <>

<AnimatePresence>
        {loading && <Loader />}
      </AnimatePresence>

      {!loading && (
        <>
         

        <Background/>
        <Navbar/>
       <Home/>
       <Services/>
       <About/>
       <Testimonials/>
       <FAQ/>
       <Contact/>
       <Footer/>
        </>
      )}

        </>
    )
}