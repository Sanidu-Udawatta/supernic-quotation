import React from 'react';
import { motion } from 'framer-motion';
import { Cpu, Speaker, Layers } from 'lucide-react';
import type { QuotationType } from '../types';

interface SelectionProps {
    onSelect: (type: QuotationType) => void;
}

const QuotationSelection: React.FC<SelectionProps> = ({ onSelect }) => {
    const options = [
        {
            id: 'supernic' as QuotationType,
            title: 'Supernic Electronic',
            description: 'Standard electronic and car stereo quotation layout.',
            icon: <Cpu className="w-12 h-12 text-blue-500" />,
            gradient: 'from-blue-500/20 to-cyan-500/20',
            border: 'border-blue-500/30'
        },
        // {
        //     id: 'supun' as QuotationType,
        //     title: 'Supun Audio',
        //     description: 'Professional audio systems and speaker layout.',
        //     icon: <Speaker className="w-12 h-12 text-purple-500" />,
        //     gradient: 'from-purple-500/20 to-pink-500/20',
        //     border: 'border-purple-500/30'
        // },
        // {
        //     id: 'multi' as QuotationType,
        //     title: 'Multi Audio',
        //     description: 'Versatile multi-brand audio and accessories layout.',
        //     icon: <Layers className="w-12 h-12 text-emerald-500" />,
        //     gradient: 'from-emerald-500/20 to-teal-500/20',
        //     border: 'border-emerald-500/30'
        // }
    ];

    return (
        <div className="min-h-screen flex flex-col items-center justify-center p-8 bg-[#0f172a] text-white">
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center mb-16"
            >
                <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent">
                    Quotation Generator
                </h1>
                <p className="text-slate-400 text-lg max-w-2xl">
                    Select a quotation type to get started. Each template is professionally designed for your specific business needs.
                </p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-1 gap-8 max-w-3xl ">
                {options.map((option, index) => (
                    <motion.button
                        key={option.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        onClick={() => onSelect(option.id)}
                        className={`relative group flex flex-col items-center p-8 rounded-3xl border ${option.border} glass card-hover text-left`}
                    >
                        <div className={`absolute inset-0 bg-gradient-to-br ${option.gradient} rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />

                        <div className="relative z-10 flex flex-col items-center text-center">
                            <div className="mb-6 p-4 bg-slate-800/50 rounded-2xl group-hover:scale-110 transition-transform duration-300">
                                {option.icon}
                            </div>
                            <h3 className="text-2xl font-bold mb-3 group-hover:text-white transition-colors">
                                {option.title}
                            </h3>
                            <p className="text-slate-400 group-hover:text-slate-300 transition-colors">
                                {option.description}
                            </p>
                        </div>

                        <div className={`absolute bottom-4 right-8 text-sm font-medium opacity-0 group-hover:opacity-100 group-hover:-translate-x-2 transition-all duration-300`}>
                            Next →
                        </div>
                    </motion.button>
                ))}
            </div>
        </div>
    );
};

export default QuotationSelection;
