import React, { useState, useRef, useEffect } from 'react';
import { Plus, Trash2, Download, ArrowLeft, Loader2 } from 'lucide-react';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import type { QuotationType, QuotationData, QuotationItem } from '../types';
import supernicLogo from '../assets/supernic_logo.png';
import supunLogo from '../assets/supun_logo.png';
import multiLogo from '../assets/multi_logo.png';

interface FormProps {
    type: QuotationType;
    onBack: () => void;
}

const QuotationForm: React.FC<FormProps> = ({ type, onBack }) => {
    const [data, setData] = useState<QuotationData>({
        type,
        date: new Date().toISOString().split('T')[0],
        receiver: '',
        title: 'Quotation',
        items: [{ id: Math.random().toString(36).substr(2, 9), description: '', quantity: 1, unitPrice: 0 }]
    });

    const [isExporting, setIsExporting] = useState(false);
    const [scale, setScale] = useState(1);
    const printRef = useRef<HTMLDivElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleResize = () => {
            if (containerRef.current) {
                const parentWidth = containerRef.current.offsetWidth;
                const a4Width = 794; // approx 210mm @ 96dpi
                // Scale down if parent is smaller than A4, ensuring some padding (32px)
                // On mobile, parentWidth might be small (e.g. 360px).
                // We typically wan't to fit it.
                // Maximum scale is 1 (don't scale up on huge screens)
                const newScale = Math.min(1, (parentWidth - 32) / a4Width);
                setScale(Math.max(0.1, newScale)); // Minimum scale safety
            }
        };

        // Initial calculation
        handleResize();

        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    console.log({scale})
    const getLogo = () => {
        switch (type) {
            case 'supernic': return supernicLogo;
            case 'supun': return supunLogo;
            case 'multi': return multiLogo;
            default: return supernicLogo;
        }
    };

    const getThemeColor = () => {
        switch (type) {
            case 'supernic': return 'blue';
            case 'supun': return 'purple';
            case 'multi': return 'emerald';
            default: return 'blue';
        }
    };

    const addItem = () => {
        setData({
            ...data,
            items: [...data.items, { id: Math.random().toString(36).substr(2, 9), description: '', quantity: 1, unitPrice: 0 }]
        });
    };

    const removeItem = (id: string) => {
        if (data.items.length === 1) return;
        setData({
            ...data,
            items: data.items.filter(item => item.id !== id)
        });
    };

    const updateItem = (id: string, field: keyof QuotationItem, value: string | number) => {
        setData({
            ...data,
            items: data.items.map(item => item.id === id ? { ...item, [field]: value } : item)
        });
    };

    const calculateGrandTotal = () => {
        return data.items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
    };

    const handleDownload = async () => {
        if (!printRef.current) return;
        setIsExporting(true);

        try {
            await document.fonts.ready;

            // Create a clone to ensure we capture exactly what is seen
            const element = printRef.current;
            const clone = element.cloneNode(true) as HTMLElement;

            // Reset transforms that might affect capture
            clone.style.transform = 'none';
            clone.style.boxShadow = 'none';
            clone.style.margin = '0';

            // Enforce A4 dimensions on the clone
            clone.style.width = '210mm';
            clone.style.minHeight = '297mm';
            clone.style.height = 'auto';
            clone.style.backgroundColor = 'white';

            // Create a wrapper to hold the clone off-screen
            const wrapper = document.createElement('div');
            wrapper.style.position = 'fixed';
            wrapper.style.top = '-10000px';
            wrapper.style.left = '-10000px';
            wrapper.style.zIndex = '-1000';
            wrapper.appendChild(clone);
            document.body.appendChild(wrapper);

            // Wait for images and layout
            await new Promise(resolve => setTimeout(resolve, 100));

            // Use html2canvas to capture the exact visual state
            // This is the most reliable way to preserve complex CSS layouts and fonts exactly as they appear
            const canvas = await html2canvas(clone, {
                scale: 4, // Higher scale for better quality (4x standard resolution)
                useCORS: true,
                logging: false,
                backgroundColor: '#ffffff',
                windowWidth: 794, // 210mm @ 96 DPI
            });

            document.body.removeChild(wrapper);

            // Use JPEG with high quality to balance size and clarity, or PNG for lossless
            const imgData = canvas.toDataURL('image/jpeg', 1.0);
            const pdf = new jsPDF({
                orientation: 'portrait',
                unit: 'mm',
                format: 'a4',
                compress: true // Enable PDF compression
            });

            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = pdf.internal.pageSize.getHeight();

            pdf.addImage(imgData, 'JPEG', 0, 0, pdfWidth, pdfHeight, undefined, 'FAST');
            pdf.save(`${type}_quotation_${data.date}.pdf`);

        } catch (error) {
            console.error('Error generating PDF:', error);
            alert(`Failed to generate PDF: ${error instanceof Error ? error.message : 'Unknown error'} `);
        } finally {
            setIsExporting(false);
        }
    };

    const themeColor = getThemeColor();
    function formatDateToDDMMYYYY(dateStr: string): string {
        const date = new Date(dateStr);

        if (isNaN(date.getTime())) return "";

        const day = String(date.getDate()).padStart(2, "0");
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const year = date.getFullYear();

        return `${day}-${month}-${year}`;
    }

    return (
        <div className="min-h-screen bg-[#0f172a] p-4 md:p-8 flex flex-col items-center">
            {/* Controls */}
            <div className="max-w-[1000px] w-full flex justify-between items-center mb-8 no-print">
                <button
                    onClick={onBack}
                    className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors"
                >
                    <ArrowLeft className="w-5 h-5" />
                    Back to templates
                </button>

                <button
                    onClick={handleDownload}
                    disabled={isExporting}
                    className={`px-6 py-2.5 rounded-xl bg-${themeColor}-600 hover:bg-${themeColor}-500 text-white font-medium flex items-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-${themeColor}-500/20`}
                >
                    {isExporting ? <Loader2 className="w-5 h-5 animate-spin" /> : <Download className="w-5 h-5" />}
                    {isExporting ? 'Generating PDF...' : 'Download PDF'}
                </button>
            </div>

            <div className="flex flex-col lg:flex-row gap-8 w-full max-w-[1280px] justify-center">
                {/* Editor Form */}
                <div className="w-full lg:w-[450px] space-y-6 no-print">
                    <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-6 glass">
                        <h3 className="text-xl font-bold text-white mb-6">Quotation Details</h3>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-400 mb-1.5">Date</label>
                                <input
                                    type="date"
                                    value={data.date}
                                    onChange={(e) => setData({ ...data, date: e.target.value })}
                                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-400 mb-1.5">Quotation Title</label>
                                <input
                                    type="text"
                                    value={data.title}
                                    onChange={(e) => setData({ ...data, title: e.target.value })}
                                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                                    placeholder="e.g. Quotation for PA System"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-400 mb-1.5">To / Receiver Details</label>
                                <textarea
                                    value={data.receiver}
                                    onChange={(e) => setData({ ...data, receiver: e.target.value })}
                                    rows={4}
                                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 resize-none font-mono text-sm leading-relaxed"
                                    placeholder="The Director,&#10;Police Training School,&#10;Kalutara South."
                                />
                            </div>
                        </div>
                    </div>

                    <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-6 glass">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-xl font-bold text-white">Items List</h3>
                            <button
                                onClick={addItem}
                                className="p-2 bg-blue-600 hover:bg-blue-500 rounded-lg text-white transition-colors"
                            >
                                <Plus className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                            {data.items.map((item, index) => (
                                <div key={item.id} className="p-4 bg-slate-900 rounded-xl border border-slate-700 space-y-3">
                                    <div className="flex justify-between items-start gap-2">
                                        <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Item #{index + 1}</span>
                                        <button
                                            onClick={() => removeItem(item.id)}
                                            className="text-red-400 hover:text-red-300 transition-colors"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>

                                    <input
                                        type="text"
                                        value={item.description}
                                        onChange={(e) => updateItem(item.id, 'description', e.target.value)}
                                        className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none"
                                        placeholder="Description"
                                    />

                                    <div className="grid grid-cols-2 gap-3">
                                        <div>
                                            <label className="block text-[10px] font-medium text-slate-500 mb-1">Qty</label>
                                            <input
                                                type="number"
                                                value={item.quantity}
                                                onChange={(e) => updateItem(item.id, 'quantity', parseInt(e.target.value) || 0)}
                                                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-[10px] font-medium text-slate-500 mb-1">Unit Price</label>
                                            <input
                                                type="number"
                                                value={item.unitPrice}
                                                onChange={(e) => updateItem(item.id, 'unitPrice', parseFloat(e.target.value) || 0)}
                                                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none"
                                            />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Paper Preview */}
                <div className="flex-shrink-0 w-full lg:w-auto flex justify-center overflow-hidden pb-8" ref={containerRef}>
                    <div
                        ref={printRef}
                        className="a4-page shadow-2xl origin-top transition-transform duration-300"
                        style={{
                            // transform: `scale(${scale})`,
                            // marginBottom: `-${(1 - scale) * 297}mm` // Correct usage of units for margin adjustment
                        }}
                    >
                        {/* Letterhead */}
                        <div className="mb-6">
                            {type === 'supernic' ? (
                                <div className="text-black font-sans">
                                    <div>
                                        <h1 className="text-3xl font-black text-center mb-1 uppercase tracking-wide scale-y-110 ">
                                            Supernic Electronic & Car Stereo Centre
                                        </h1>
                                        <p className="text-[14px] font-medium text-center leading-tight mb-4">
                                            Importers Distributors in all Kinds of Electronic Spare Parts, Professional,P.A.,Sounds,Light System,Car<br className="hidden sm:inline" /> Stereo & Home Aplanses.
                                        </p>
                                    </div>
                                    <div className="flex justify-between items-end pb-1 px-1">

                                        <div className="text-right text-[13px] font-bold leading-tight">
                                            C 8, Super Market, Kalutara South.
                                        </div>
                                        <div className="text-[13px] font-bold">
                                            Tell : 034-4908437 / 034-2226547
                                        </div>
                                    </div>
                                    <div className='border-b-2 mt-2 border-black'>

                                    </div>
                                </div>
                            ) : type === 'supun' ? (
                                <div className="text-black font-sans pt-4 pl-2">
                                    <h1 className="text-[17px] font-bold mb-1">
                                        Supun Audio Center,
                                    </h1>
                                    <p className="text-[15px] font-medium leading-tight">
                                        Sarananda Mawatha,<br />
                                        Kautara South.
                                    </p>
                                </div>
                            ) : type === 'multi' ? (
                                <div className="text-black font-sans pt-4 pr-2">
                                    <div className="text-right">
                                        <h1 className="text-[17px] font-bold mb-1">
                                            Wikrama Plaza,
                                        </h1>
                                        <p className="text-[15px] font-medium leading-tight">
                                            59 1/3,<br />
                                            1St Cross  street,<br />
                                            Colombo 11.
                                        </p>
                                    </div>
                                </div>
                            ) : (
                                <img src={getLogo()} alt="Letterhead" className="w-full mb-4" />
                            )}
                        </div>

                        {/* Header / Date / Receiver Section - Dynamic Layouts */}
                        {type === 'supernic' && (
                            <div className="mb-8">
                                <div className="flex justify-between items-end">
                                    <div className="text-right">
                                        <p className=" text-[14px]">{formatDateToDDMMYYYY(data.date)}</p>
                                    </div>
                                </div>

                                <div className="w-2/3">
                                    <div className="whitespace-pre-wrap font-serif text-[14px] leading-relaxed min-h-[80px]">
                                        {data.receiver || <span className="text-[#d1d5db] italic">Enter receiver details...</span>}
                                    </div>
                                </div>

                                <div className="text-center mt-2 mb-2">
                                    <h2 className="text-xl font-bold underline uppercase tracking-tight text-black">
                                        Quotation
                                    </h2>
                                </div>
                            </div>
                        )}

                        {type === 'supun' && (
                            <div className="mb-8 font-sans">
                                <div className="flex justify-between mb-8">
                                    <div className="w-2/3 pl-4 border-l-4 border-[#6b21a8]">
                                        <p className="text-xs text-[#6b21a8] font-bold uppercase mb-1">Customer Details</p>
                                        <div className="whitespace-pre-wrap text-[15px] leading-relaxed min-h-[80px] font-medium text-[#1e293b]">
                                            {data.receiver || <span className="text-[#d1d5db] italic">Enter receiver details...</span>}
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <div className="bg-[#f3e8ff] px-4 py-2 rounded-l-lg inline-block">
                                            <p className="text-xs text-[#6b21a8] font-bold uppercase">Date</p>
                                            <p className="font-bold text-[16px] text-[#581c87]">{data.date}</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center gap-4 mb-6">
                                    <div className="h-px bg-[#e9d5ff] flex-grow"></div>
                                    <h2 className="text-2xl font-black uppercase tracking-tighter text-[#581c87]">
                                        {data.title}
                                    </h2>
                                    <div className="h-px bg-[#e9d5ff] flex-grow"></div>
                                </div>
                            </div>
                        )}

                        {type === 'multi' && (
                            <div className="mb-8">
                                <div className="grid grid-cols-2 gap-8 mb-8 bg-[#f9fafb] p-6 rounded-xl border border-[#e5e7eb]">
                                    <div>
                                        <p className="text-[10px] font-bold text-[#6b7280] uppercase tracking-wide mb-2">Issue Date</p>
                                        <p className="font-mono font-bold text-[16px]">{data.date}</p>
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-bold text-[#6b7280] uppercase tracking-wide mb-2">Quote For</p>
                                        <div className="whitespace-pre-wrap text-[14px] leading-relaxed">
                                            {data.receiver || <span className="text-[#9ca3af] italic">Enter receiver details...</span>}
                                        </div>
                                    </div>
                                </div>

                                <div className="text-left border-b border-[#d1d5db] pb-2 mb-6">
                                    <h2 className="text-3xl font-light text-[#334155]">
                                        {data.title}
                                    </h2>
                                </div>
                            </div>
                        )}

                        {/* Items Table */}
                        <table className="w-full border-collapse mb-10">
                            <thead>
                                <tr className="border-b-1 border-black">
                                    <th className="text-left py-3 px-2 font-bold w-12 text-[14px]">No.</th>
                                    <th className="text-left py-3 px-2 font-bold text-[14px]">Item Description</th>
                                    <th className="text-center py-3 px-2 font-bold w-16 text-[14px]">Qty</th>
                                    <th className="text-right py-3 px-2 font-bold w-32 text-[14px]">Unit Price </th>
                                    <th className="text-right py-3 px-2 font-bold w-32 text-[14px]">Total </th>
                                </tr>
                            </thead>
                            <tbody>
                                {data.items.map((item, index) => (
                                    <tr key={item.id} className="border-b border-[#f3f4f6]">
                                        <td className="pb-2 px-2 text-[14px] align-top">{String(index + 1).padStart(2, '0')}.</td>
                                        <td className="pb-2 px-2 text-[14px] align-top whitespace-pre-wrap">{item.description}</td>
                                        <td className="pb-2 px-2 text-[14px] align-top text-center">{item.quantity}</td>
                                        <td className="pb-2 px-2 text-[14px] align-top text-right">
                                            Rs: {item.unitPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                        </td>
                                        <td className="pb-2 px-2 text-[14px] align-top text-right">
                                            Rs: {(item.quantity * item.unitPrice).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                        </td>

                                    </tr>
                                ))}
                            </tbody>
                            <tfoot>
                                <tr>
                                    <td colSpan={5} className="h-2"></td>
                                </tr>
                                <tr className='border-t-1 border-black'>
                                    <td colSpan={3}></td>
                                    <td className="py-2 px-2 text-right text-[14px] font-bold">Grand Total:</td>
                                    <td className="py-2  text-right text-[14px] font-bold">
                                        <div className="flex flex-col w-full">
                                            <span className="pb-1 px-2">Rs: {calculateGrandTotal().toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                                            <div style={{ height: '3px', borderTop: '1px solid black', borderBottom: '1px solid black' }}></div>
                                        </div>
                                    </td>
                                </tr>
                            </tfoot>
                        </table>

                        {/* Signature Area */}
                        <div className="mt-20 flex justify-between items-end">
                            <div className='justify-center text-center'>
                                <p className="font-bold">.........................................</p>
                                <p className="text-sm mt-1">Your Sincerely</p>
                            </div>
                        </div>
                        <div className="absolute bottom-2 left-[20px] w-[750px] text-center border-t-2 border-[#d1d5db]">
                            <p className="text-[#fffff] text-[12px]  tracking-wide opacity-75">Crafting Sound, Delivering Excellence</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default QuotationForm;
