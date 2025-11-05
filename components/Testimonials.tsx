import React from 'react';
import { TESTIMONIALS } from '../constants';

const Testimonials: React.FC = () => {
    return (
        <div className="w-full max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {TESTIMONIALS.map((testimonial, index) => (
                <div 
                    key={index} 
                    className="bg-white/50 backdrop-blur-sm border border-slate-200/50 rounded-2xl shadow-lg p-6 flex flex-col h-full relative overflow-hidden transition-transform duration-300 hover:-translate-y-1 animate-pop-in"
                    style={{ animationDelay: `${index * 100}ms` }}
                >
                    <div className="absolute top-0 left-0 -translate-x-1/4 -translate-y-1/4 text-slate-100 opacity-80 z-0">
                        <svg width="120" height="120" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M9.983 3v7.391c0 2.908-2.355 5.264-5.263 5.264s-5.263-2.356-5.263-5.264V3h9.983zm14.017 0v7.391c0 2.908-2.355 5.264-5.263 5.264s-5.263-2.356-5.263-5.264V3h9.983z"/>
                        </svg>
                    </div>
                    <div className="relative z-10 flex flex-col h-full">
                        <p className="text-slate-600 italic text-left mb-4 flex-grow">"{testimonial.comment}"</p>
                        <p className="font-semibold text-slate-800 text-right">~ @{testimonial.user}</p>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default Testimonials;