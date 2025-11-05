import React, { useState, useRef, useEffect, useCallback } from 'react';

// Game constants
const GAME_DURATION = 20; // in seconds
const CATCHER_WIDTH = 140; // Made wider
const CATCHER_HEIGHT = 15;
const CATCHER_RADIUS = 10;
const CONFETTI_RADIUS = 8; // Larger "balls"
const REGULAR_CONFETTI_COLOR = ['#ec4899', '#8b5cf6', '#a78bfa']; // pink, purple, light-purple
const GOLDEN_CONFETTI_COLOR = '#facc15'; // yellow-400
const GOLDEN_CONFETTI_CHANCE = 0.05; // 5% chance
const CATCHER_SMOOTHING_FACTOR = 0.15; // Easing factor for smoother movement

interface ConfettiPiece {
    x: number;
    y: number;
    speed: number;
    color: string;
    isGolden: boolean;
}

const ConfettiCatcher: React.FC = () => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [gameState, setGameState] = useState<'idle' | 'countdown' | 'playing' | 'gameOver'>('idle');
    const [score, setScore] = useState(0);
    const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
    const [countdown, setCountdown] = useState(3);
    const [isCopied, setIsCopied] = useState(false);

    const gameLoopRef = useRef<number>();
    const confettiRef = useRef<ConfettiPiece[]>([]);
    const catcherXRef = useRef<number>(0);
    const targetCatcherXRef = useRef<number>(0); // For smooth movement

    const draw = useCallback(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Clear canvas
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Draw catcher (rounded rectangle)
        ctx.fillStyle = '#475569'; // slate-600
        const catcherY = canvas.height - CATCHER_HEIGHT;
        ctx.beginPath();
        ctx.moveTo(catcherXRef.current + CATCHER_RADIUS, catcherY);
        ctx.arcTo(catcherXRef.current + CATCHER_WIDTH, catcherY, catcherXRef.current + CATCHER_WIDTH, catcherY + CATCHER_HEIGHT, CATCHER_RADIUS);
        ctx.arcTo(catcherXRef.current + CATCHER_WIDTH, catcherY + CATCHER_HEIGHT, catcherXRef.current, catcherY + CATCHER_HEIGHT, CATCHER_RADIUS);
        ctx.arcTo(catcherXRef.current, catcherY + CATCHER_HEIGHT, catcherXRef.current, catcherY, CATCHER_RADIUS);
        ctx.arcTo(catcherXRef.current, catcherY, catcherXRef.current + CATCHER_WIDTH, catcherY, CATCHER_RADIUS);
        ctx.closePath();
        ctx.fill();

        // Draw confetti balls
        confettiRef.current.forEach(c => {
            ctx.beginPath();
            ctx.arc(c.x, c.y, CONFETTI_RADIUS, 0, Math.PI * 2);
            ctx.fillStyle = c.color;
            ctx.fill();
        });
    }, []);

    const gameLoop = useCallback(() => {
        // Smoothly move catcher towards target position
        catcherXRef.current += (targetCatcherXRef.current - catcherXRef.current) * CATCHER_SMOOTHING_FACTOR;
        
        // Add new confetti
        if (Math.random() < 0.25) { // Control spawn rate
            const isGolden = Math.random() < GOLDEN_CONFETTI_CHANCE;
            confettiRef.current.push({
                x: CONFETTI_RADIUS + Math.random() * (canvasRef.current!.width - CONFETTI_RADIUS * 2),
                y: -CONFETTI_RADIUS,
                speed: 1.5 + Math.random() * 2, // Slower speed
                color: isGolden ? GOLDEN_CONFETTI_COLOR : REGULAR_CONFETTI_COLOR[Math.floor(Math.random() * REGULAR_CONFETTI_COLOR.length)],
                isGolden,
            });
        }

        // Update and check collisions
        const newConfetti: ConfettiPiece[] = [];
        let scoreToAdd = 0;
        confettiRef.current.forEach(c => {
            c.y += c.speed;
            const canvas = canvasRef.current!;
            if (c.y - CONFETTI_RADIUS < canvas.height) {
                // Collision detection
                if (c.y + CONFETTI_RADIUS >= canvas.height - CATCHER_HEIGHT &&
                    c.x > catcherXRef.current &&
                    c.x < catcherXRef.current + CATCHER_WIDTH) {
                    scoreToAdd += c.isGolden ? 10 : 1;
                } else {
                    newConfetti.push(c);
                }
            }
        });

        if(scoreToAdd > 0) setScore(prev => prev + scoreToAdd);
        confettiRef.current = newConfetti;

        draw();
        gameLoopRef.current = requestAnimationFrame(gameLoop);
    }, [draw]);

    const startGame = () => {
        setScore(0);
        setTimeLeft(GAME_DURATION);
        setCountdown(3);
        confettiRef.current = [];
        setGameState('countdown');
    };
    
    // Countdown effect
    useEffect(() => {
        if (gameState !== 'countdown') return;

        if (countdown > 0) {
            const timer = setTimeout(() => setCountdown(c => c - 1), 1000);
            return () => clearTimeout(timer);
        } else {
            setGameState('playing');
        }
    }, [gameState, countdown]);

    // Main game timer and loop handler
    useEffect(() => {
        if (gameState !== 'playing') {
            cancelAnimationFrame(gameLoopRef.current!);
            return;
        }

        gameLoopRef.current = requestAnimationFrame(gameLoop);

        const timer = setInterval(() => {
            setTimeLeft(t => {
                if (t <= 1) {
                    setGameState('gameOver');
                    clearInterval(timer);
                    return 0;
                }
                return t - 1;
            });
        }, 1000);

        return () => {
            clearInterval(timer);
            cancelAnimationFrame(gameLoopRef.current!);
        };
    }, [gameState, gameLoop]);
    
    // Controls
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const initialX = canvas.width / 2 - CATCHER_WIDTH / 2;
        catcherXRef.current = initialX;
        targetCatcherXRef.current = initialX;


        const handleMouseMove = (e: MouseEvent) => {
            const rect = canvas.getBoundingClientRect();
            let x = e.clientX - rect.left - (CATCHER_WIDTH / 2);
            if (x < 0) x = 0;
            if (x > canvas.width - CATCHER_WIDTH) x = canvas.width - CATCHER_WIDTH;
            targetCatcherXRef.current = x;
        };
        const handleTouchMove = (e: TouchEvent) => {
             e.preventDefault();
             const rect = canvas.getBoundingClientRect();
             let x = e.touches[0].clientX - rect.left - (CATCHER_WIDTH / 2);
             if (x < 0) x = 0;
             if (x > canvas.width - CATCHER_WIDTH) x = canvas.width - CATCHER_WIDTH;
             targetCatcherXRef.current = x;
        };

        canvas.addEventListener('mousemove', handleMouseMove);
        canvas.addEventListener('touchmove', handleTouchMove, { passive: false });

        draw(); // Initial draw

        return () => {
            canvas.removeEventListener('mousemove', handleMouseMove);
            canvas.removeEventListener('touchmove', handleTouchMove);
        }
    }, [draw]);

    const handleShare = () => {
        const shareText = `¡Atrapé ${score} confetis en el #RetoConfeti de @rocioramirezpena! 🎉 ¿Puedes superarme? ${window.location.href}`;
        navigator.clipboard.writeText(shareText).then(() => {
            setIsCopied(true);
            setTimeout(() => setIsCopied(false), 2000);
        });
    }

    return (
        <div className="w-full max-w-4xl mx-auto text-center">
            <div className="bg-white/50 backdrop-blur-sm border border-slate-200/50 rounded-2xl shadow-lg p-4 md:p-6 text-slate-800 overflow-hidden">
                <div className="relative z-10">
                    <h2 className="text-3xl md:text-4xl font-bold tracking-tight">
                        <span className="text-accent-pink">🎉 Evento de 1 Semana:</span> ¡El Reto Confeti!
                    </h2>
                    <p className="mt-2 text-slate-600">¡Atrapa tantos confetis como puedas en {GAME_DURATION} segundos!</p>
                </div>
                <div className="mt-4 relative bg-soft-peach/60 rounded-lg h-96 w-full overflow-hidden border-2 border-slate-200">
                    <canvas ref={canvasRef} width="600" height="384" className="w-full h-full" />
                    {gameState === 'idle' && (
                        <div className="absolute inset-0 bg-white/70 flex flex-col items-center justify-center animate-fade-in">
                            <button onClick={startGame} className="px-8 py-4 bg-gradient-to-r from-accent-pink to-accent-purple text-white font-bold text-2xl rounded-full hover:shadow-xl focus:outline-none focus:ring-4 ring-accent-pink/50 transition-all duration-300 transform hover:scale-105">
                                ¡Jugar!
                            </button>
                        </div>
                    )}
                     {gameState === 'countdown' && (
                        <div className="absolute inset-0 bg-white/70 flex items-center justify-center pointer-events-none">
                            <div className="text-8xl font-bold text-slate-800 animate-pop-in">{countdown}</div>
                        </div>
                    )}
                     {gameState === 'playing' && (
                         <div className="absolute top-2 left-2 md:top-4 md:left-4 bg-white/50 backdrop-blur-sm text-slate-800 font-bold p-2 md:px-4 rounded-lg text-lg md:text-xl">
                             Puntuación: {score}
                         </div>
                     )}
                     {gameState === 'playing' && (
                         <div className="absolute top-2 right-2 md:top-4 md:right-4 bg-white/50 backdrop-blur-sm text-slate-800 font-bold p-2 md:px-4 rounded-lg text-lg md:text-xl">
                             Tiempo: {timeLeft}
                         </div>
                     )}
                     {gameState === 'gameOver' && (
                         <div className="absolute inset-0 bg-white/80 backdrop-blur-sm flex flex-col items-center justify-center p-4 animate-fade-in">
                             <h3 className="text-4xl font-bold text-slate-800">¡Juego Terminado!</h3>
                             <p className="text-accent-pink text-6xl font-bold my-4 animate-pop-in">{score}</p>
                             <div className="flex flex-col sm:flex-row gap-4">
                                <button onClick={handleShare} className="px-6 py-3 bg-slate-800 text-white font-bold rounded-full hover:bg-slate-900 transition-colors w-52 text-center">
                                    {isCopied ? '¡Enlace Copiado!' : 'Compartir Puntuación'}
                                 </button>
                                 <button onClick={startGame} className="px-6 py-3 bg-slate-200 text-slate-800 font-bold rounded-full hover:bg-slate-300 transition-colors w-52 text-center">
                                    Jugar de Nuevo
                                 </button>
                             </div>
                         </div>
                     )}
                </div>
            </div>
        </div>
    );
};

export default ConfettiCatcher;