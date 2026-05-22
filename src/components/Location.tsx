import { SectionContainer } from "./SectionContainer";

const IMAGES = [
  `${import.meta.env.BASE_URL}images/galileia_1.png`,
  `${import.meta.env.BASE_URL}images/galileia_2.png`,
  `${import.meta.env.BASE_URL}images/galileia_3.png`,
  `${import.meta.env.BASE_URL}images/galileia_4.png`,
  `${import.meta.env.BASE_URL}images/galileia_5.png`,
];

const MAP_URL = "https://www.google.com/maps/place/Esta%C3%A7%C3%A3o+Galileia/@-20.3242378,-54.5811462,18z/data=!4m6!3m5!1s0x9486c36f3d4e43c7:0x19b087ad7a869f9e!8m2!3d-20.3242378!4d-54.5811462!16s%2Fg%2F11cs4ky9yt?entry=ttu&g_ep=EgoyMDI2MDExMy4wIKXMDSoASAFQAw%3D%3D";

export const Location = () => {
  return (
    <SectionContainer id="location" className="bg-[#FAF9F6]">
      <div className="text-center mb-12">
        <h2 className="font-display text-4xl md:text-5xl text-black/80 mb-4">O Local</h2>
      </div>

      <div className="relative h-[600px] hidden md:block rounded-2xl overflow-hidden shadow-xl">
        <div className="absolute inset-0 grid grid-cols-7 gap-2 p-2 bg-white">
           {/* Left Col */}
           <div className="col-span-2 flex flex-col gap-2">
              <div className="flex-1 overflow-hidden rounded-lg"><img src={IMAGES[0]} alt="" className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" /></div>
              <div className="flex-1 overflow-hidden rounded-lg"><img src={IMAGES[3]} alt="" className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" /></div>
           </div>
           {/* Center Col */}
           <div className="col-span-3 overflow-hidden rounded-lg">
              <img src={IMAGES[1]} alt="" className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
           </div>
           {/* Right Col */}
           <div className="col-span-2 flex flex-col gap-2">
              <div className="flex-1 overflow-hidden rounded-lg"><img src={IMAGES[2]} alt="" className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" /></div>
              <div className="flex-1 overflow-hidden rounded-lg"><img src={IMAGES[4]} alt="" className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" /></div>
           </div>
        </div>
        
        {/* Floating Card */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="bg-white/90 backdrop-blur-sm p-8 rounded-2xl shadow-2xl pointer-events-auto text-center border border-white/50 max-w-sm transform hover:scale-105 transition-transform duration-300">
             <h3 className="font-display text-3xl font-bold text-primary mb-2">Estação Galileia</h3>
             <p className="font-body text-gray-700 mb-6">O cenário perfeito para o nosso sim.</p>
             <a 
               href={MAP_URL}
               target="_blank" 
               rel="noopener noreferrer"
               className="inline-block bg-primary text-white px-8 py-3 rounded-full font-bold text-sm tracking-wider hover:bg-black transition-colors"
             >
               VER NO MAPA
             </a>
          </div>
        </div>
      </div>

      {/* Mobile Layout */}
      <div className="md:hidden flex flex-col gap-4">
        <img src={IMAGES[0]} alt="" className="w-full h-48 object-cover rounded-xl" />
        <img src={IMAGES[1]} alt="" className="w-full h-48 object-cover rounded-xl" />
        <div className="bg-white p-8 rounded-xl shadow-lg text-center border border-gray-100">
             <h3 className="font-display text-3xl font-bold text-primary mb-2">Estação Galileia</h3>
             <p className="font-body text-gray-700 mb-6">O cenário perfeito para o nosso sim.</p>
             <a 
               href={MAP_URL}
               target="_blank" 
               rel="noopener noreferrer"
               className="inline-block bg-primary text-white px-8 py-3 rounded-full font-bold text-sm tracking-wider hover:bg-black transition-colors"
             >
               VER NO MAPA
             </a>
        </div>
      </div>
    </SectionContainer>
  );
};
