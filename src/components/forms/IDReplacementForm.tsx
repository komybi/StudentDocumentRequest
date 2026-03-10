import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useRequests } from '../../context/RequestContext';
import { toast } from 'sonner';
import { InputGroup, SelectGroup, RadioGroup, FileUpload } from './FormComponents';

interface IDReplacementFormProps {
  onSubmit?: () => void;
  onCancel?: () => void;
}

const IDReplacementForm: React.FC<IDReplacementFormProps> = ({ onSubmit, onCancel }) => {
  const { user } = useAuth();
  const { addIDReplacementRequest } = useRequests();
  
  const [formData, setFormData] = useState({
    fullName: user?.name || '',
    studentId: user?.studentId || '',
    email: user?.email || '',
    phoneNumber: user?.studentId ? `+2519${user.studentId.slice(2)}` : '',
    department: user?.department || '',
    program: '',
    yearOfStudy: '',
    reason: '' as 'Lost' | 'Damaged' | 'Stolen',
    description: '',
    paymentMethod: 'Telebirr' as 'Telebirr' | 'Bank Payment',
    paymentReceipt: null as string | null,
    receiptName: null as string | null,
    estimatedDeliveryDate: ''
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: { ...prev[parent], [child]: value }
      }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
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
        setFormData(prev => ({
          ...prev,
          paymentReceipt: reader.result as string,
          receiptName: file.name
        }));
      };
      reader.readAsDataURL(file);
      toast.success('File attached successfully');
    }
  };

  const removeFile = () => {
    setFormData(prev => ({
      ...prev,
      paymentReceipt: null,
      receiptName: null
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      // Validate required fields
      if (!formData.fullName || !formData.studentId || !formData.email || !formData.reason || !formData.description) {
        toast.error('Please fill in all required fields');
        return;
      }

      if (!formData.paymentReceipt) {
        toast.error('Please upload the payment receipt');
        return;
      }

      if (!formData.estimatedDeliveryDate) {
        toast.error('Please select an estimated delivery date');
        return;
      }

      // Submit to request context
      await addIDReplacementRequest({
        ...formData,
        studentName: formData.fullName,
        reason: formData.reason,
        description: formData.description,
        paymentReceipt: formData.paymentReceipt,
        paymentMethod: formData.paymentMethod,
        approvalStatus: 'Pending'
      });
      
      // Send email notification to student
      try {
        const emailResponse = await fetch('http://localhost:5001/api/send-email', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          },
          body: JSON.stringify({
            to: formData.email,
            studentName: formData.fullName,
            studentId: formData.studentId,
            reason: formData.reason,
            paymentMethod: formData.paymentMethod,
            estimatedDeliveryDate: formData.estimatedDeliveryDate,
            useTemplate: 'idReplacementSubmitted'
          })
        });

        if (emailResponse.ok) {
          console.log('✅ Email sent successfully to student');
          toast.success('Request submitted and email notification sent!');
        } else {
          console.error('❌ Failed to send email to student');
          toast.success('Request submitted! (Email notification failed)');
        }
      } catch (emailError) {
        console.error('❌ Email sending error:', emailError);
        toast.success('Request submitted! (Email notification failed)');
      }
      
      onSubmit?.();
    } catch (error) {
      toast.error('Failed to submit ID replacement request');
    }
  };

  const reasonOptions = [
    { value: 'Lost', label: 'Lost ID Card' },
    { value: 'Damaged', label: 'Damaged ID Card' },
    { value: 'Stolen', label: 'Stolen ID Card' }
  ];

  const paymentMethodOptions = [
    { value: 'Telebirr', label: 'Telebirr' },
    { value: 'Bank Payment', label: 'Bank Payment' }
  ];

  const programOptions = [
    { value: 'BSc Computer Science', label: 'BSc Computer Science' },
    { value: 'BSc Information Technology', label: 'BSc Information Technology' },
    { value: 'BSc Software Engineering', label: 'BSc Software Engineering' },
    { value: 'BSc Data Science', label: 'BSc Data Science' },
    { value: 'BSc Civil Engineering', label: 'BSc Civil Engineering' },
    { value: 'BSc Electrical Engineering', label: 'BSc Electrical Engineering' },
    { value: 'BSc Mechanical Engineering', label: 'BSc Mechanical Engineering' },
    { value: 'BSc Chemical Engineering', label: 'BSc Chemical Engineering' },
    { value: 'BA Business Administration', label: 'BA Business Administration' },
    { value: 'BBA Business Administration', label: 'BBA Business Administration' },
    { value: 'BA Economics', label: 'BA Economics' },
    { value: 'BSc Economics', label: 'BSc Economics' },
    { value: 'BA Management', label: 'BA Management' },
    { value: 'BSc Management', label: 'BSc Management' },
    { value: 'BA Accounting', label: 'BA Accounting' },
    { value: 'BSc Accounting', label: 'BSc Accounting' },
    { value: 'BA Finance', label: 'BA Finance' },
    { value: 'BSc Finance', label: 'BSc Finance' },
    { value: 'BA Marketing', label: 'BA Marketing' },
    { value: 'BSc Marketing', label: 'BSc Marketing' },
    { value: 'BA Human Resource Management', label: 'BA Human Resource Management' },
    { value: 'BSc Human Resource Management', label: 'BSc Human Resource Management' },
    { value: 'BSc Nursing', label: 'BSc Nursing' },
    { value: 'BSc Pharmacy', label: 'BSc Pharmacy' },
    { value: 'BSc Medicine', label: 'BSc Medicine' },
    { value: 'BSc Public Health', label: 'BSc Public Health' },
    { value: 'BA Social Work', label: 'BA Social Work' },
    { value: 'BSc Social Work', label: 'BSc Social Work' },
    { value: 'BA Sociology', label: 'BA Sociology' },
    { value: 'BSc Sociology', label: 'BSc Sociology' },
    { value: 'BA Political Science', label: 'BA Political Science' },
    { value: 'BSc Political Science', label: 'BSc Political Science' },
    { value: 'BA International Relations', label: 'BA International Relations' },
    { value: 'BSc International Relations', label: 'BSc International Relations' },
    { value: 'BA Journalism', label: 'BA Journalism' },
    { value: 'BSc Journalism', label: 'BSc Journalism' },
    { value: 'BA Communication', label: 'BA Communication' },
    { value: 'BSc Communication', label: 'BSc Communication' },
    { value: 'BA English', label: 'BA English' },
    { value: 'BSc English', label: 'BSc English' },
    { value: 'BA History', label: 'BA History' },
    { value: 'BSc History', label: 'BSc History' },
    { value: 'BA Geography', label: 'BA Geography' },
    { value: 'BSc Geography', label: 'BSc Geography' },
    { value: 'BA Philosophy', label: 'BA Philosophy' },
    { value: 'BSc Physics', label: 'BSc Physics' },
    { value: 'BSc Chemistry', label: 'BSc Chemistry' },
    { value: 'BSc Biology', label: 'BSc Biology' },
    { value: 'BSc Mathematics', label: 'BSc Mathematics' },
    { value: 'BSc Statistics', label: 'BSc Statistics' },
    { value: 'BA Psychology', label: 'BA Psychology' },
    { value: 'BSc Psychology', label: 'BSc Psychology' },
    { value: 'BA Anthropology', label: 'BA Anthropology' },
    { value: 'BSc Anthropology', label: 'BSc Anthropology' }
  ];

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="bg-purple-50 p-4 rounded-lg border border-purple-100 mb-6">
        <p className="text-sm text-purple-800 font-medium">
          ID Replacement requires a 150 ETB fee. Please upload the payment receipt below.
        </p>
      </div>

      {/* Student Information */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <InputGroup 
          label="Full Name" 
          name="fullName" 
          value={formData.fullName} 
          onChange={handleInputChange} 
          required 
        />
        <InputGroup 
          label="Student ID Number" 
          name="studentId" 
          value={formData.studentId} 
          onChange={handleInputChange} 
          required 
        />
        <InputGroup 
          label="Email" 
          name="email" 
          value={formData.email} 
          onChange={handleInputChange} 
          required 
          type="email" 
        />
        <InputGroup 
          label="Phone Number" 
          name="phoneNumber" 
          value={formData.phoneNumber} 
          onChange={handleInputChange} 
          placeholder="+2519XXXXXXXX" 
        />
        <InputGroup 
          label="Department" 
          name="department" 
          value={formData.department} 
          onChange={handleInputChange} 
          required 
        />
        <SelectGroup 
          label="Program" 
          name="program" 
          value={formData.program} 
          onChange={handleInputChange} 
          options={programOptions}
          required 
        />
        <InputGroup 
          label="Year of Study" 
          name="yearOfStudy" 
          value={formData.yearOfStudy} 
          onChange={handleInputChange} 
          required 
        />
        <InputGroup 
          label="Estimated Delivery Date" 
          name="estimatedDeliveryDate" 
          value={formData.estimatedDeliveryDate} 
          onChange={handleInputChange} 
          required 
          type="date"
          min={new Date().toISOString().split('T')[0]}
        />
      </div>

      {/* Replacement Details */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-800 border-b pb-2">Replacement Details</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <SelectGroup 
            label="Reason for Replacement" 
            name="reason" 
            value={formData.reason} 
            onChange={handleInputChange} 
            options={reasonOptions}
            required 
          />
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
      </div>

      {/* Payment Details */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-800 border-b pb-2">Payment Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <RadioGroup 
            label="Payment Method" 
            name="paymentMethod" 
            value={formData.paymentMethod} 
            onChange={handleInputChange} 
            options={paymentMethodOptions}
          />
        </div>
        <FileUpload
          label="Payment Receipt (Required)"
          onChange={handleFileChange}
          fileName={formData.receiptName}
          onRemove={removeFile}
        />
      </div>

      {/* Declaration */}
      <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
        <input type="checkbox" id="id-declaration" required className="w-4 h-4 text-purple-600 rounded" />
        <label htmlFor="id-declaration" className="text-sm text-gray-600">
          I confirm that the above information is correct and I understand that the replacement fee is non-refundable.
        </label>
      </div>

      {/* Action Buttons */}
      <div className="flex justify-end gap-4">
        <button 
          type="button" 
          onClick={onCancel}
          className="px-6 py-2 border rounded-lg hover:bg-gray-50 transition-colors"
        >
          Cancel
        </button>
        <button 
          type="submit"
          className="px-8 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-shadow shadow-md hover:shadow-lg font-medium"
        >
          Submit ID Replacement Request
        </button>
      </div>
    </form>
  );
};

export default IDReplacementForm;
