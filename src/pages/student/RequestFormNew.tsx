import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { FileText, CreditCard, ClipboardCheck, GraduationCap, ArrowLeft } from 'lucide-react';

// Import independent form components
import ClearanceForm from '../../components/forms/ClearanceForm';
import DocumentRequestForm from '../../components/forms/DocumentRequestForm';
import IDReplacementForm from '../../components/forms/IDReplacementForm';
import CostShareForm from '../../components/forms/CostShareForm';

type FormType = 'clearance' | 'document' | 'id_replacement' | 'cost_share';

const RequestFormNew: React.FC = () => {
  const navigate = useNavigate();
  const [activeForm, setActiveForm] = useState<FormType | null>(null);

  const handleFormSubmit = () => {
    setActiveForm(null);
    navigate('/dashboard');
  };

  const renderFormSelector = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 p-6">
      <FormCard 
        title="Clearance Form" 
        icon={<ClipboardCheck className="w-8 h-8 text-blue-600" />} 
        description="Required for graduation or official documents."
        onClick={() => setActiveForm('clearance')}
      />
      <FormCard 
        title="Document Request" 
        icon={<FileText className="w-8 h-8 text-green-600" />} 
        description="Request transcripts, diplomas, or letters."
        onClick={() => setActiveForm('document')}
      />
      <FormCard 
        title="ID Replacement" 
        icon={<CreditCard className="w-8 h-8 text-purple-600" />} 
        description="Replace lost, damaged, or stolen ID cards."
        onClick={() => setActiveForm('id_replacement')}
      />
      <FormCard 
        title="Cost Share" 
        icon={<GraduationCap className="w-8 h-8 text-orange-600" />} 
        description="Apply for cost share payment verification."
        onClick={() => setActiveForm('cost_share')}
      />
    </div>
  );

  const renderForm = () => {
    switch (activeForm) {
      case 'clearance':
        return <ClearanceForm onSubmit={handleFormSubmit} onCancel={() => setActiveForm(null)} />;
      case 'document':
        return <DocumentRequestForm onSubmit={handleFormSubmit} onCancel={() => setActiveForm(null)} />;
      case 'id_replacement':
        return <IDReplacementForm onSubmit={handleFormSubmit} onCancel={() => setActiveForm(null)} />;
      case 'cost_share':
        return <CostShareForm onSubmit={handleFormSubmit} onCancel={() => setActiveForm(null)} />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <div className="bg-white border-b sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            {activeForm && (
              <button 
                onClick={() => setActiveForm(null)}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
            )}
            <h1 className="text-xl font-bold text-gray-900">
              {!activeForm ? 'Choose a Request' : activeForm.replace('_', ' ').toUpperCase()}
            </h1>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8">
        <AnimatePresence mode="wait">
          {!activeForm ? (
            <motion.div
              key="selector"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              {renderFormSelector()}
            </motion.div>
          ) : (
            <motion.div
              key="form"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="bg-white rounded-xl shadow-lg border p-8"
            >
              {renderForm()}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

const FormCard: React.FC<{ 
  title: string; 
  icon: React.ReactNode; 
  description: string; 
  onClick: () => void; 
}> = ({ title, icon, description, onClick }) => (
  <button 
    onClick={onClick}
    className="group flex flex-col items-center text-center p-6 bg-white rounded-2xl border-2 border-transparent hover:border-blue-500 shadow-sm hover:shadow-xl transition-all transform hover:-translate-y-1"
  >
    <div className="p-4 bg-gray-50 rounded-xl group-hover:bg-blue-50 transition-colors mb-4">
      {icon}
    </div>
    <h3 className="text-lg font-bold text-gray-900 mb-2">{title}</h3>
    <p className="text-sm text-gray-500 leading-relaxed">{description}</p>
  </button>
);

export default RequestFormNew;
