import { motion } from "framer-motion";
import { SectionContainer } from "./SectionContainer";

const IMAGES = [
  "1C5A2784.jpg",
  "1C5A2797.jpg",
  "1C5A2842.jpg",
  "1C5A2846.jpg",
  "1C5A2847.jpg",
  "1C5A2903.jpg",
  "1C5A3113.jpg",
  "1C5A3268.jpg",
  "1C5A3424.jpg",
  "1C5A3481.jpg",
  "1C5A3513.jpg",
  "1C5A3653.jpg",
];

export const Gallery = () => {
  return (
    <SectionContainer id="gallery" className="py-24 bg-white overflow-hidden">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="font-display text-4xl md:text-5xl text-gray-900 mb-4">Momentos</h2>
          <div className="w-12 h-1 bg-primary mx-auto" />
        </div>

        <div className="relative grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-8">
          {IMAGES.map((img, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ 
                duration: 0.8, 
                delay: (index % 4) * 0.1,
                ease: "easeOut"
              }}
              className="relative aspect-[3/4] overflow-hidden rounded-lg shadow-sm group"
              style={{
                // Subtle random-ish rotation and offset for "scattered" feel
                rotate: `${(index % 3 - 1) * 2}deg`,
                translateY: (index % 2) * 20
              }}
            >
              <img
                src={`${import.meta.env.BASE_URL}images/${img}`}
                alt={`Moment ${index}`}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-500" />
            </motion.div>
          ))}
        </div>
      </div>
    </SectionContainer>
  );
};
