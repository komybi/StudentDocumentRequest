import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useRequests } from '../../context/RequestContext';
import { toast } from 'sonner';
import { InputGroup, SelectGroup, RadioGroup, TextAreaGroup } from './FormComponents';

interface CostShareFormProps {
  onSubmit?: () => void;
  onCancel?: () => void;
}

const CostShareForm: React.FC<CostShareFormProps> = ({ onSubmit, onCancel }) => {
  const { user } = useAuth();
  const { addCostShareRequest } = useRequests();
  
  const [formData, setFormData] = useState({
    fullName: user?.name || '',
    studentId: user?.studentId || '',
    email: user?.email || '',
    phoneNumber: user?.studentId ? `+2519${user.studentId.slice(2)}` : '',
    department: user?.department || '',
    program: '',
    admissionYear: '',
    graduationYear: '',
    governmentSponsored: false,
    costShareStatus: 'Not Paid' as 'Not Paid' | 'Fully Paid' | 'Payment In Progress',
    financeReview: 'Pending' as 'Pending' | 'Verified' | 'Not Found',
    financeDate: ''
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      // Validate required fields
      if (!formData.fullName || !formData.studentId || !formData.email || !formData.admissionYear || !formData.graduationYear) {
        toast.error('Please fill in all required fields');
        return;
      }

      // Submit to request context
      await addCostShareRequest({
        ...formData,
        studentName: formData.fullName,
        admissionYear: formData.admissionYear,
        graduationYear: formData.graduationYear,
        governmentSponsored: formData.governmentSponsored,
        costShareStatus: formData.costShareStatus,
        financeReview: formData.financeReview,
        financeDate: formData.financeDate
      });
      
      toast.success('Cost share request submitted successfully to Revenue Office!');
      onSubmit?.();
    } catch (error) {
      toast.error('Failed to submit cost share request');
    }
  };

  const yearOptions = Array.from({ length: 10 }, (_, i) => ({
    value: (new Date().getFullYear() - i).toString(),
    label: `${new Date().getFullYear() - i} - 6} - ${new Date().getFullYear()}`
  }));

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

  const statusOptions = [
    { value: 'Not Paid', label: 'Not Paid' },
    { value: 'Fully Paid', label: 'Fully Paid' },
    { value: 'Payment In Progress', label: 'Payment In Progress' }
  ];

  const reviewOptions = [
    { value: 'Pending', label: 'Pending Review' },
    { value: 'Verified', label: 'Verified' },
    { value: 'Not Found', label: 'Not Found' }
  ];

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="bg-orange-50 p-4 rounded-lg border border-orange-100 mb-6">
        <p className="text-sm text-orange-800 font-medium">
          Cost share requests are sent to the Revenue Office for payment verification and finance review.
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
        <SelectGroup 
          label="Admission Year" 
          name="admissionYear" 
          value={formData.admissionYear} 
          onChange={handleInputChange} 
          options={yearOptions}
          required 
        />
        <SelectGroup 
          label="Expected Graduation Year" 
          name="graduationYear" 
          value={formData.graduationYear} 
          onChange={handleInputChange} 
          options={yearOptions}
          required 
        />
      </div>

      {/* Financial Information */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-800 border-b pb-2">Financial Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <RadioGroup 
            label="Government Sponsored" 
            name="governmentSponsored" 
            value={formData.governmentSponsored} 
            onChange={handleInputChange} 
            options={[
              { value: 'true', label: 'Yes' },
              { value: 'false', label: 'No' }
            ]}
          />
          <SelectGroup 
            label="Cost Share Status" 
            name="costShareStatus" 
            value={formData.costShareStatus} 
            onChange={handleInputChange} 
            options={statusOptions}
            required 
          />
        </div>
      </div>

      {/* Declaration */}
      <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
        <input type="checkbox" id="costshare-declaration" required className="w-4 h-4 text-orange-600 rounded" />
        <label htmlFor="costshare-declaration" className="text-sm text-gray-600">
          I confirm that the above information is correct and I understand that this request will be sent to the Revenue Office for verification.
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
          className="px-8 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-shadow shadow-md hover:shadow-lg font-medium"
        >
          Submit Cost Share Request
        </button>
      </div>
    </form>
  );
};

export default CostShareForm;
