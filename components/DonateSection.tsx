import React, { useState } from 'react';

const PRESET_AMOUNTS = [5, 10, 25, 50];
const VENMO_USERNAME = 'rocioramirezpena';

const DonateSection: React.FC = () => {
    const [selectedAmount, setSelectedAmount] = useState<number | null>(10);
    const [customAmount, setCustomAmount] = useState('');
    const [message, setMessage] = useState('');

    const handleDonate = () => {
        const finalAmount = selectedAmount !== null ? selectedAmount : parseFloat(customAmount);

        if (isNaN(finalAmount) || finalAmount <= 0) {
            alert('Por favor, introduce un monto válido para donar.');
            return;
        }

        const note = encodeURIComponent(message || `Apoyo para @${VENMO_USERNAME} ❤️`);
        const venmoUrl = `https://venmo.com/u/${VENMO_USERNAME}?txn=pay&amount=${finalAmount}&note=${note}`;
        
        window.open(venmoUrl, '_blank', 'noopener,noreferrer');
    };

    const handlePresetClick = (amount: number) => {
        setSelectedAmount(amount);
        setCustomAmount('');
    };

    const handleCustomAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setSelectedAmount(null);
        setCustomAmount(e.target.value);
    };
    
    const baseButtonClasses = "text-lg font-bold rounded-full transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-accent-purple flex-1 py-3";
    const activeClasses = "bg-slate-800 text-white shadow-lg";
    const inactiveClasses = "bg-white/60 text-slate-700 hover:bg-slate-200";


    return (
        <div className="w-full max-w-2xl mx-auto bg-white/50 backdrop-blur-sm border border-slate-200/50 rounded-2xl shadow-lg p-6 md:p-8 text-center animate-pop-in">
            <p className="text-slate-600 mb-6">Tu apoyo me permite seguir creando contenido y ayudando a más personas. ¡Cada contribución cuenta!</p>
            
            <div className="mb-6">
                <div className="flex justify-center gap-3">
                    {PRESET_AMOUNTS.map(amount => (
                         <button key={amount} onClick={() => handlePresetClick(amount)} className={`${baseButtonClasses} ${selectedAmount === amount ? activeClasses : inactiveClasses}`}>
                            ${amount}
                         </button>
                    ))}
                </div>
            </div>

            <div className="mb-6">
                <label className="sr-only" htmlFor="custom-amount">Monto Personalizado</label>
                <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-slate-500 font-bold text-lg">$</span>
                    <input 
                        type="number" 
                        id="custom-amount"
                        value={customAmount}
                        onChange={handleCustomAmountChange}
                        placeholder="Otro Monto"
                        className="w-full text-center font-bold text-lg px-4 py-3 border border-slate-300 rounded-full focus:outline-none focus:ring-2 focus:ring-accent-purple"
                    />
                </div>
            </div>

            <div className="mb-6">
                <label className="sr-only" htmlFor="donation-message">Mensaje (opcional)</label>
                <textarea 
                    id="donation-message"
                    rows={3}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Añadir un mensaje (opcional)..."
                    className="w-full px-4 py-3 border border-slate-300 rounded-2xl focus:outline-none focus:ring-2 focus:ring-accent-purple"
                />
            </div>

            <button 
                onClick={handleDonate}
                className="w-full px-6 py-4 bg-gradient-to-r from-accent-pink to-accent-purple text-white font-bold text-xl rounded-full hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-accent-purple transition-all duration-300 transform hover:scale-105"
            >
                Donar con Venmo
            </button>
        </div>
    );
};

export default DonateSection;