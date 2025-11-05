import React from 'react';
import { COMMENTERS_OF_THE_WEEK } from '../constants';

const CommentersSlider: React.FC = () => {
    // Duplicate the array to create a seamless loop
    const extendedCommenters = [...COMMENTERS_OF_THE_WEEK, ...COMMENTERS_OF_THE_WEEK];

    return (
        <div className="w-full overflow-hidden relative group">
             <div className="flex animate-marquee group-hover:[animation-play-state:paused]">
                {extendedCommenters.map((commenter, index) => (
                    <div key={index} className="flex-shrink-0 mx-4 w-auto">
                        <div className="bg-white/60 backdrop-blur-sm border border-slate-200/50 rounded-xl shadow-lg p-4 flex items-center justify-between space-x-4 min-w-[280px] sm:min-w-[320px]">
                            <p className="font-semibold text-slate-700 text-lg truncate">@{commenter}</p>
                            <a
                                href={`https://www.tiktok.com/@${commenter}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex-shrink-0 px-5 py-2 text-white text-sm font-bold bg-slate-800 rounded-full hover:bg-slate-900 transition-colors duration-200"
                                aria-label={`Seguir a ${commenter} en TikTok`}
                            >
                                Seguir
                            </a>
                        </div>
                    </div>
                ))}
            </div>
            {/* Fade effect at the edges */}
            <div className="absolute top-0 left-0 w-24 h-full bg-gradient-to-r from-warm-gray to-transparent pointer-events-none"></div>
            <div className="absolute top-0 right-0 w-24 h-full bg-gradient-to-l from-warm-gray to-transparent pointer-events-none"></div>
        </div>
    );
};

export default CommentersSlider;