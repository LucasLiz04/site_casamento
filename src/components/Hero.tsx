import { motion } from "framer-motion";

export const Hero = () => {
  return (
    <section id="hero" className="relative h-screen w-full overflow-hidden bg-black">
      {/* Background Image */}
      <div className="absolute inset-0 w-full h-full">
        <img 
          src={`${import.meta.env.BASE_URL}images/1C5A2902.jpg`} 
          alt="Hero Background" 
          className="w-full h-full object-cover object-[15%_15%] md:object-center opacity-85"
        />
        {/* Dark Vignette Effect */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black/70" />
        <div className="absolute inset-0 bg-black/20" />
      </div>

      {/* Hero Content */}
      <div className="relative h-full flex flex-col items-center justify-center px-4">
        {/* Standard Names and Date (Enlarged as requested) */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, delay: 0.5 }}
          className="text-center"
        >
          <p className="font-body text-xs md:text-sm lg:text-base tracking-[0.6em] uppercase text-white/80 mb-12 text-shadow-sm">
            22.08.2026
          </p>
          
          <h1 className="font-display text-6xl md:text-8xl lg:text-9xl text-white tracking-tight leading-none drop-shadow-2xl">
            Rafaela <span className="font-script text-4xl md:text-6xl text-white/60 mx-2">&</span> Lucas
          </h1>
        </motion.div>
      </div>

      {/* Decorative center marker */}
      <div className="absolute bottom-12 left-0 right-0 flex justify-center items-center gap-6 text-white/40 font-body text-[10px] tracking-[0.3em] uppercase">
          <div className="w-12 h-[1px] bg-white/20" />
          <span>RL 2026</span>
          <div className="w-12 h-[1px] bg-white/20" />
      </div>
    </section>
  );
};
