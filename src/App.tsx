import { Routes, Route, Link } from "react-router-dom";
import { Layout } from "./components/Layout";
import { Countdown } from "./components/Countdown";
import { Hero } from "./components/Hero";
import { RSVP } from "./components/RSVP";
import { Gifts } from "./components/Gifts";
import { Location } from "./components/Location";
import { Guestbook } from "./components/Guestbook";
import { SaveTheDate } from "./components/SaveTheDate";
import { Gallery } from "./components/Gallery";
import { BeautySalons } from "./components/BeautySalons";
import { PixPaymentPage } from "./components/PixPaymentPage";
import { VirtualInvitation } from "./components/VirtualInvitation";

function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/save-the-date" element={<SaveTheDatePage />} />
      <Route path="/pix" element={<PixPaymentPage />} />
      <Route path="/convite/:token" element={<VirtualInvitation />} />
    </Routes>
  );
}

const HomePage = () => {
  return (
    <Layout>
      <Hero />
      <Gallery />
      <Countdown />
      <RSVP />
      <Gifts />
      <Location />
      <BeautySalons />
      <Guestbook />
    </Layout>
  );
};

const SaveTheDatePage = () => {
   return (
      <div className="font-body relative">
         <SaveTheDate />
         <div className="fixed top-8 right-8 z-50">
            <Link to="/" className="inline-block bg-white/80 backdrop-blur-md px-6 py-2 rounded-full shadow-lg font-bold hover:bg-white text-primary transition-all text-sm uppercase tracking-wider border border-primary/20">
               Voltar ao Início
            </Link>
         </div>
      </div>
   );
};


export default App;
