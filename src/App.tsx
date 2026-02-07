import { useState } from 'react';
import QuotationSelection from './components/QuotationSelection';
import QuotationForm from './components/QuotationForm';
import type { QuotationType } from './types';
import './App.css';

function App() {
    const [selectedType, setSelectedType] = useState<QuotationType | null>(null);

    const handleSelect = (type: QuotationType) => {
        setSelectedType(type);
    };

    const handleBack = () => {
        setSelectedType(null);
    };

    return (
        <div className="min-h-screen">
            {!selectedType ? (
                <QuotationSelection onSelect={handleSelect} />
            ) : (
                <QuotationForm type={selectedType} onBack={handleBack} />
            )}
        </div>
    );
}

export default App;
