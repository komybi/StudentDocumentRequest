import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useRequests } from '../../context/RequestContext';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { FileText, CreditCard, ClipboardCheck, GraduationCap, ArrowLeft, Upload, Info, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

type FormType = 'clearance' | 'document' | 'document_payment' | 'id_replacement' | 'cost_share';

const RequestForm: React.FC = () => {
  const { user } = useAuth();
  const { addClearanceRequest, addDocumentRequest, addIDReplacementRequest, addCostShareRequest } = useRequests();
  const navigate = useNavigate();
  const [activeForm, setActiveForm] = useState<FormType | null>(null);
  
  const [receiptFile, setReceiptFile] = useState<string | null>(null);
  const [receiptName, setReceiptName] = useState<string | null>(null);

  const [formData, setFormData] = useState<any>({
    fullName: user?.name || '',
    studentId: user?.studentId || '',
    email: user?.email || '',
    // Document specific
    documentType: '',
    purpose: '',
    deliveryMethod: 'Email',
    postalAddress: { country: '', city: '', street: '', postalCode: '' },
    // ID replacement specific
    reason: '',
    description: '',
    paymentMethod: 'Telebirr',
    // Cost share specific
    admissionYear: '',
    governmentSponsored: false,
    costShareStatus: 'Not Paid',
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData((prev: any) => ({
        ...prev,
        [parent]: { ...prev[parent], [child]: value }
      }));
    } else {
      setFormData((prev: any) => ({ ...prev, [name]: value }));
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error('File size must be less than 5MB');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setReceiptFile(reader.result as string);
        setReceiptName(file.name);
      };
      reader.readAsDataURL(file);
      toast.success('File attached successfully');
    }
  };

  const removeFile = () => {
    setReceiptFile(null);
    setReceiptName(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (activeForm === 'clearance') {
        addClearanceRequest({
          ...formData,
          studentName: formData.fullName,
          libraryStatus: 'Pending',
          dormitoryStatus: 'Pending',
          cafeteriaStatus: 'Pending',
          financeStatus: 'Pending',
          departmentStatus: 'Pending',
          laboratoryStatus: 'Pending',
          learningResourcesStatus: 'Pending',
          registrarApproval: 'Pending',
        });
        toast.success('Clearance request submitted!');
        navigate('/dashboard');
        return;
      } 
      
      else if (activeForm === 'document') {
        // Submit document request
        const response = await fetch('http://localhost:5001/api/requests/document', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          },
          body: JSON.stringify({
            documentType: formData.documentType,
            purpose: formData.purpose,
            deliveryMethod: formData.deliveryMethod
          })
        });

        if (response.ok) {
          const data = await response.json();
          toast.success('Document request submitted! Please select delivery method and upload receipt.');
          localStorage.setItem('currentRequestId', data.request.id);
          setActiveForm('document_payment'); // Move to payment form
        } else {
          const error = await response.json();
          toast.error(error.error || 'Failed to submit request');
        }
        return; // Prevent navigation
      } 
      
      else if (activeForm === 'document_payment') {
        const requestId = localStorage.getItem('currentRequestId');
        if (!requestId) {
          toast.error('No pending document request. Please start a document request first.');
          setActiveForm('document');
          return;
        }

        // Validation
        if (!receiptFile) {
          toast.error('Please upload the payment receipt.');
          return;
        }
        if (formData.deliveryMethod === 'Postal Service') {
          const { country, city, street, postalCode } = formData.postalAddress;
          if (!country || !city || !street || !postalCode) {
            toast.error('Please fill in all postal address fields.');
            return;
          }
        }

        const response = await fetch(`http://localhost:5001/api/requests/${requestId}/delivery`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          },
          body: JSON.stringify({
            deliveryMethod: formData.deliveryMethod,
            postalAddress: formData.postalAddress,
            receiptFile: receiptFile
          })
        });

        if (response.ok) {
          toast.success('Delivery method and receipt uploaded successfully!');
          localStorage.removeItem('currentRequestId');
          navigate('/dashboard');
        } else {
          const error = await response.json();
          toast.error(error.error || 'Failed to update delivery information');
        }
        return;
      } 
      
      else if (activeForm === 'id_replacement') {
        // Use the request context instead of direct API call
        try {
          // Validate required fields
          if (!formData.fullName || !formData.studentId || !formData.email || !formData.reason || !formData.description) {
            toast.error('Please fill in all required fields');
            return;
          }

          if (!receiptFile) {
            toast.error('Please upload the payment receipt');
            return;
          }

          // Submit to request context
          await addIDReplacementRequest({
            ...formData,
            studentName: formData.fullName,
            reason: formData.reason,
            description: formData.description,
            paymentReceipt: receiptFile,
            paymentMethod: formData.paymentMethod,
            approvalStatus: 'Pending'
          });
          
          toast.success('ID replacement request submitted successfully to Registrar!');
          navigate('/dashboard');
        } catch (error) {
          toast.error('Failed to submit ID replacement request');
        }
        return;
      } 
      
      else if (activeForm === 'cost_share') {
        addCostShareRequest({
          ...formData,
          studentName: formData.fullName,
          financeReview: 'Pending',
        });
        toast.success('Cost share request submitted!');
        navigate('/dashboard');
        return;
      }
      
      // Fallback (should never reach here)
      navigate('/dashboard');
    } catch (error) {
      toast.error('Failed to submit request.');
    }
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
        title="Payment & Delivery" 
        icon={<CreditCard className="w-8 h-8 text-orange-600" />} 
        description="Select delivery method and upload payment receipt."
        onClick={() => setActiveForm('document_payment')}
      />
      <FormCard 
        title="ID Replacement" 
        icon={<CreditCard className="w-8 h-8 text-purple-600" />} 
        description="Replace lost, damaged, or stolen ID cards."
        onClick={() => setActiveForm('id_replacement')}
      />
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <div className="bg-white border-b sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            {activeForm && (
              <button 
                onClick={() => {
                  setActiveForm(null);
                  removeFile();
                }}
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
              <form onSubmit={handleSubmit} className="space-y-8">
                {/* Common Student Information Section */}
                <section>
                  <h3 className="text-lg font-semibold text-gray-800 mb-4 border-b pb-2">Student Information</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <InputGroup label="Full Name" name="fullName" value={formData.fullName} onChange={handleInputChange} required />
                    <InputGroup label="Student ID Number" name="studentId" value={formData.studentId} onChange={handleInputChange} required />
                    <InputGroup label="Email" name="email" value={formData.email} onChange={handleInputChange} required type="email" />
                  </div>
                </section>

                {/* Specific Form Content */}
                {activeForm === 'clearance' && (
                  <div className="bg-blue-50 p-4 rounded-lg border border-blue-100 mb-6">
                    <p className="text-sm text-blue-800 font-medium">
                      Note: Your request will be sent to Library, Dormitory, Cafeteria, Finance, and Laboratory for verification.
                    </p>
                  </div>
                )}

                {activeForm === 'document' && (
                  <section>
                    <h3 className="text-lg font-semibold text-gray-800 mb-4 border-b pb-2">Document Details</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="flex flex-col gap-1">
                        <label className="text-sm font-medium text-gray-700">Requested Document</label>
                        <select 
                          name="documentType" 
                          value={formData.documentType} 
                          onChange={handleInputChange} 
                          className="w-full p-2 border rounded-md"
                          required
                        >
                          <option value="">Select document...</option>
                          <option value="Transcript">Transcript</option>
                          <option value="Temporary Certificate">Temporary Certificate</option>
                          <option value="Diploma">Diploma</option>
                          <option value="Recommendation Letter">Recommendation Letter</option>
                          <option value="Enrollment Verification">Enrollment Verification</option>
                        </select>
                      </div>
                      <InputGroup label="Purpose" name="purpose" value={formData.purpose} onChange={handleInputChange} placeholder="e.g. Employment, Scholarship" required />
                      
                      <div className="flex flex-col gap-1">
                        <label className="text-sm font-medium text-gray-700">Preferred Delivery Method</label>
                        <select 
                          name="deliveryMethod" 
                          value={formData.deliveryMethod} 
                          onChange={handleInputChange} 
                          className="w-full p-2 border rounded-md"
                          required
                        >
                          <option value="Email">Email</option>
                          <option value="Postal Service">Postal Service</option>
                          <option value="Office Pickup">Office Pickup</option>
                        </select>
                      </div>
                    </div>
                    <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl flex gap-3 mb-6">
                      <Info className="text-blue-600 shrink-0" />
                      <p className="text-sm text-blue-800 font-medium">
                        After submitting this request, you will be asked to upload payment receipt and confirm delivery details.
                      </p>
                    </div>
                  </section>
                )}

                {activeForm === 'document_payment' && (
                  <section>
                    <h3 className="text-lg font-semibold text-gray-800 mb-4 border-b pb-2">Delivery Method & Payment</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="flex flex-col gap-1">
                        <label className="text-sm font-medium text-gray-700">Delivery Method</label>
                        <select 
                          name="deliveryMethod" 
                          value={formData.deliveryMethod} 
                          onChange={handleInputChange} 
                          className="w-full p-2 border rounded-md"
                          required
                        >
                          <option value="Email">Email</option>
                          <option value="Postal Service">Postal Service</option>
                          <option value="Office Pickup">Office Pickup</option>
                        </select>
                      </div>
                    </div>

                    {formData.deliveryMethod === 'Postal Service' && (
                      <div className="mt-6">
                        <div className="p-4 bg-orange-50 border border-orange-200 rounded-xl flex gap-3 mb-6">
                          <Info className="text-orange-600 shrink-0" />
                          <p className="text-sm text-orange-800 font-medium">
                            Postal delivery requires an additional 200 ETB fee. Please upload payment receipt below.
                          </p>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
                          <InputGroup label="Country" name="postalAddress.country" value={formData.postalAddress.country} onChange={handleInputChange} required />
                          <InputGroup label="City" name="postalAddress.city" value={formData.postalAddress.city} onChange={handleInputChange} required />
                          <InputGroup label="Street Address" name="postalAddress.street" value={formData.postalAddress.street} onChange={handleInputChange} required />
                          <InputGroup label="Postal Code" name="postalAddress.postalCode" value={formData.postalAddress.postalCode} onChange={handleInputChange} required />
                        </div>
                      </div>
                    )}

                    <div className="mt-6">
                       <ReceiptUploadField 
                        label="Payment Receipt (Required)" 
                        onChange={handleFileChange}
                        fileName={receiptName}
                        onRemove={removeFile}
                       />
                    </div>
                  </section>
                )}

                {activeForm === 'id_replacement' && (
                  <section>
                    <h3 className="text-lg font-semibold text-gray-800 mb-4 border-b pb-2">Replacement Details</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="flex flex-col gap-1">
                        <label className="text-sm font-medium text-gray-700">Reason</label>
                        <select 
                          name="reason" 
                          value={formData.reason} 
                          onChange={handleInputChange} 
                          className="w-full p-2 border rounded-md"
                          required
                        >
                          <option value="">Select reason...</option>
                          <option value="Lost">Lost ID Card</option>
                          <option value="Damaged">Damaged ID Card</option>
                          <option value="Stolen">Stolen ID Card</option>
                        </select>
                      </div>
                      <div className="md:col-span-2">
                        <label className="text-sm font-medium text-gray-700">Description</label>
                        <textarea 
                          name="description" 
                          value={formData.description} 
                          onChange={handleInputChange} 
                          className="w-full p-2 border rounded-md h-24"
                          placeholder="Short explanation of what happened..."
                          required
                        />
                      </div>
                      <div className="md:col-span-2 space-y-4">
                        <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl flex gap-3">
                          <Info className="text-blue-600 shrink-0" />
                          <p className="text-sm text-blue-800 font-medium">
                            ID Replacement requires a 150 ETB fee. Please upload the receipt below.
                          </p>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <ReceiptUploadField 
                            label="Payment Receipt" 
                            onChange={handleFileChange}
                            fileName={receiptName}
                            onRemove={removeFile}
                          />
                          <div className="flex flex-col gap-1">
                            <label className="text-sm font-medium text-gray-700">Payment Method</label>
                            <div className="flex gap-4 p-2">
                              <label className="flex items-center gap-2 cursor-pointer">
                                <input type="radio" name="paymentMethod" value="Telebirr" checked={formData.paymentMethod === 'Telebirr'} onChange={handleInputChange} />
                                <span className="text-sm">Telebirr</span>
                              </label>
                              <label className="flex items-center gap-2 cursor-pointer">
                                <input type="radio" name="paymentMethod" value="Bank Payment" checked={formData.paymentMethod === 'Bank Payment'} onChange={handleInputChange} />
                                <span className="text-sm">Bank Payment</span>
                              </label>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </section>
                )}

                {activeForm === 'cost_share' && (
                  <section>
                    <h3 className="text-lg font-semibold text-gray-800 mb-4 border-b pb-2">Education & Status</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <InputGroup label="Admission Year" name="admissionYear" value={formData.admissionYear} onChange={handleInputChange} required />
                      <div className="flex flex-col gap-1">
                        <label className="text-sm font-medium text-gray-700">Government Sponsored</label>
                        <div className="flex gap-4 p-2">
                          <label className="flex items-center gap-2 cursor-pointer">
                            <input type="radio" name="governmentSponsored" value="true" checked={formData.governmentSponsored === true} onChange={() => setFormData((p: any) => ({ ...p, governmentSponsored: true }))} />
                            Yes
                          </label>
                          <label className="flex items-center gap-2 cursor-pointer">
                            <input type="radio" name="governmentSponsored" value="false" checked={formData.governmentSponsored === false} onChange={() => setFormData((p: any) => ({ ...p, governmentSponsored: false }))} />
                            No
                          </label>
                        </div>
                      </div>
                      <div className="flex flex-col gap-1">
                        <label className="text-sm font-medium text-gray-700">Cost Share Status</label>
                        <select 
                          name="costShareStatus" 
                          value={formData.costShareStatus} 
                          onChange={handleInputChange} 
                          className="w-full p-2 border rounded-md"
                          required
                        >
                          <option value="Not Paid">Not Paid</option>
                          <option value="Fully Paid">Fully Paid</option>
                          <option value="Payment In Progress">Payment In Progress</option>
                        </select>
                      </div>
                    </div>
                  </section>
                )}

                <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
                  <input type="checkbox" id="declaration" required className="w-4 h-4 text-blue-600 rounded" />
                  <label htmlFor="declaration" className="text-sm text-gray-600">
                    I confirm that the above information is correct.
                  </label>
                </div>

                <div className="flex justify-end gap-4">
                  <button 
                    type="button" 
                    onClick={() => {
                      setActiveForm(null);
                      removeFile();
                    }}
                    className="px-6 py-2 border rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    className="px-8 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-shadow shadow-md hover:shadow-lg font-medium"
                  >
                    Submit Request
                  </button>
                </div>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

const FormCard: React.FC<{ title: string; icon: React.ReactNode; description: string; onClick: () => void }> = ({ title, icon, description, onClick }) => (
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

const InputGroup: React.FC<{ label: string; name: string; value: any; onChange: any; required?: boolean; type?: string; placeholder?: string }> = ({ label, name, value, onChange, required, type = 'text', placeholder }) => (
  <div className="flex flex-col gap-1">
    <label className="text-sm font-medium text-gray-700">{label}</label>
    <input 
      type={type} 
      name={name} 
      value={value} 
      onChange={onChange} 
      required={required}
      placeholder={placeholder}
      className="w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 outline-none transition-all"
    />
  </div>
);

const ReceiptUploadField: React.FC<{ 
  label: string; 
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  fileName: string | null;
  onRemove: () => void;
}> = ({ label, onChange, fileName, onRemove }) => (
  <div className="space-y-2">
    <label className="text-sm font-medium text-gray-700">{label}</label>
    {!fileName ? (
      <div className="relative border-2 border-dashed rounded-lg p-6 flex flex-col items-center justify-center bg-gray-50 hover:bg-gray-100 transition-colors cursor-pointer group">
        <input 
          type="file" 
          className="absolute inset-0 opacity-0 cursor-pointer" 
          onChange={onChange}
          accept="image/*,application/pdf"
        />
        <Upload className="w-8 h-8 text-gray-400 group-hover:text-blue-500 transition-colors mb-2" />
        <p className="text-sm font-medium text-gray-600">Click to upload payment receipt</p>
        <p className="text-xs text-gray-400">PNG, JPG or PDF up to 5MB</p>
      </div>
    ) : (
      <div className="flex items-center justify-between p-3 border rounded-lg bg-blue-50 border-blue-100">
        <div className="flex items-center gap-3 overflow-hidden">
          <FileText className="w-5 h-5 text-blue-600 shrink-0" />
          <span className="text-sm font-medium text-blue-800 truncate">{fileName}</span>
        </div>
        <button 
          type="button" 
          onClick={onRemove}
          className="p-1 hover:bg-blue-100 rounded-full text-blue-600"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    )}
  </div>
);

export default RequestForm;