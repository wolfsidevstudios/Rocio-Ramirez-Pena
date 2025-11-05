import React, { useState, useEffect } from 'react';
import CommentersSlider from './components/CommentersSlider';
import Testimonials from './components/Testimonials';
import Socials from './components/Socials';
import DonateSection from './components/DonateSection';
import ConfettiCatcher from './components/ConfettiCatcher';
import confetti from 'canvas-confetti';

const App: React.FC = () => {
  const [isCopied, setIsCopied] = useState(false);
  const profileUrl = 'https://www.tiktok.com/@rocioramirezpena';

  useEffect(() => {
    const colors = ['#ec4899', '#8b5cf6', '#ffffff'];

    const intervalId = setInterval(() => {
      // Launch confetti from a random horizontal position at the top
      confetti({
        particleCount: 4,
        angle: 90, // Firing downwards
        spread: 180, // Spread them out wide
        origin: { x: Math.random(), y: -0.1 }, // Start from random x, just off the top
        colors: colors,
        drift: Math.random() * 2 - 1, // Add a little horizontal drift
        scalar: 0.9, // Make particles a bit bigger
      });
    }, 300); // Launch more particles more frequently

    // Cleanup function to stop the confetti when the component unmounts
    return () => clearInterval(intervalId);
  }, []); // Empty dependency array ensures this runs only once on mount and cleans up on unmount


  const handleShare = () => {
    navigator.clipboard.writeText(profileUrl).then(() => {
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    });
  };

  const currentFollowers = 50000;
  const goalFollowers = 100000;
  const progressPercentage = (currentFollowers / goalFollowers) * 100;


  return (
    <div className="bg-warm-gray min-h-screen w-full flex flex-col items-center text-center p-4 sm:p-6 lg:p-8 font-sans text-slate-700 antialiased relative overflow-x-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[80vw] h-[50vh] bg-soft-peach rounded-full blur-3xl opacity-30 -z-0"></div>
      
      <div className="w-full pt-12 z-10">
        <header className="mb-12 w-full max-w-4xl mx-auto animate-fade-in">
          <h1 className="text-4xl md:text-5xl font-bold text-slate-800 tracking-tight">
            @rocioramirezpena
          </h1>
          
          <div className="mt-8 max-w-md mx-auto">
            <div className="flex justify-between items-center text-sm font-semibold text-slate-500 mb-2">
              <span>{currentFollowers.toLocaleString('es')} Seguidores</span>
              <span className="font-bold">Meta: {goalFollowers.toLocaleString('es')}</span>
            </div>
            <div className="w-full bg-slate-200 rounded-full h-3.5 overflow-hidden">
              <div
                className="bg-gradient-to-r from-accent-pink to-accent-purple h-3.5 rounded-full transition-all duration-700 ease-out"
                style={{ width: `${progressPercentage}%` }}
              ></div>
            </div>
          </div>

          <button
            onClick={handleShare}
            className="mt-8 px-6 py-3 bg-slate-800 text-white font-bold rounded-full hover:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-800 transition-all duration-200 flex items-center justify-center mx-auto space-x-2"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path d="M15 8a3 3 0 10-2.977-2.63l-4.94 2.47a3 3 0 100 4.319l4.94 2.47a3 3 0 10.895-1.789l-4.94-2.47a3.027 3.027 0 000-.74l4.94-2.47C13.456 7.68 14.19 8 15 8z" />
            </svg>
            <span>{isCopied ? '¡Enlace Copiado!' : 'Compartir Perfil'}</span>
          </button>
        </header>

        <main className="w-full flex flex-col items-center animate-fade-in" style={{animationDelay: '200ms'}}>
          <div className="mb-16 md:mb-20">
              <h2 className="text-3xl md:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-accent-pink via-red-500 to-yellow-500 animate-gradient-x tracking-tight">
                  ¡Gracias por los 50,000 seguidores!
              </h2>
              <p className="mt-4 text-lg text-slate-500">No podría haberlo hecho sin su increíble apoyo.</p>
          </div>

          <section className="w-full mb-16 md:mb-20">
              <h2 className="text-2xl md:text-3xl font-bold mb-8 md:mb-10 text-slate-800 tracking-tight">
                  Testimonios de la Comunidad
              </h2>
              <Testimonials />
          </section>

          <section className="w-full mb-16 md:mb-20">
              <h2 className="text-2xl md:text-3xl font-bold mb-8 md:mb-10 text-slate-800 tracking-tight">
                  Apoya mi Contenido
              </h2>
              <DonateSection />
          </section>

          <section className="w-full mb-16 md:mb-20">
              <h2 className="text-2xl md:text-3xl font-bold mb-8 md:mb-10 text-slate-800 tracking-tight">
                  Comentaristas de la Semana
              </h2>
              <CommentersSlider />
          </section>

          <section className="w-full mb-16 md:mb-20">
            <ConfettiCatcher />
          </section>

          <section className="w-full">
              <h2 className="text-2xl md:text-3xl font-bold mb-8 md:mb-10 text-slate-800 tracking-tight">
                  Sígueme en mis otras redes
              </h2>
              <Socials />
          </section>
        </main>

        <footer className="mt-20 text-slate-500 text-sm">
          <p>Con ❤️ para toda mi comunidad.</p>
        </footer>
      </div>
    </div>
  );
};

export default App;