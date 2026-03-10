import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useRequests } from '../../context/RequestContext';
import { toast } from 'sonner';
import { InputGroup } from '../forms/FormComponents';

interface ClearanceFormProps {
  onSubmit?: () => void;
  onCancel?: () => void;
}

const ClearanceForm: React.FC<ClearanceFormProps> = ({ onSubmit, onCancel }) => {
  const { user } = useAuth();
  const { addClearanceRequest } = useRequests();
  
  const [formData, setFormData] = React.useState({
    fullName: user?.name || '',
    studentId: user?.studentId || '',
    email: user?.email || '',
    phoneNumber: user?.studentId ? `+2519${user.studentId.slice(2)}` : '',
    department: user?.department || '',
    program: '',
    graduationYear: ''
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      // Validate required fields
      if (!formData.fullName || !formData.studentId || !formData.email || !formData.program) {
        toast.error('Please fill in all required fields');
        return;
      }

      // Submit to request context
      await addClearanceRequest({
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
      
      toast.success('Clearance request submitted successfully to Registrar!');
      onSubmit?.();
    } catch (error) {
      toast.error('Failed to submit clearance request');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="bg-blue-50 p-4 rounded-lg border border-blue-100 mb-6">
        <p className="text-sm text-blue-800 font-medium">
          Note: Your request will be sent to Library, Dormitory, Cafeteria, Finance, and Laboratory for verification.
        </p>
      </div>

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
        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium text-gray-700">Program</label>
          <select 
            name="program" 
            value={formData.program} 
            onChange={handleInputChange} 
            className="w-full p-2 border rounded-md"
            required
          >
            <option value="">Select program...</option>
            <option value="BSc Computer Science">BSc Computer Science</option>
            <option value="BSc Information Technology">BSc Information Technology</option>
            <option value="BSc Software Engineering">BSc Software Engineering</option>
            <option value="BSc Data Science">BSc Data Science</option>
            <option value="BSc Civil Engineering">BSc Civil Engineering</option>
            <option value="BSc Electrical Engineering">BSc Electrical Engineering</option>
            <option value="BSc Mechanical Engineering">BSc Mechanical Engineering</option>
            <option value="BSc Chemical Engineering">BSc Chemical Engineering</option>
            <option value="BA Business Administration">BA Business Administration</option>
            <option value="BBA Business Administration">BBA Business Administration</option>
            <option value="BA Economics">BA Economics</option>
            <option value="BSc Economics">BSc Economics</option>
            <option value="BA Management">BA Management</option>
            <option value="BSc Management">BSc Management</option>
            <option value="BA Accounting">BA Accounting</option>
            <option value="BSc Accounting">BSc Accounting</option>
            <option value="BA Finance">BA Finance</option>
            <option value="BSc Finance">BSc Finance</option>
            <option value="BA Marketing">BA Marketing</option>
            <option value="BSc Marketing">BSc Marketing</option>
            <option value="BA Human Resource Management">BA Human Resource Management</option>
            <option value="BSc Human Resource Management">BSc Human Resource Management</option>
            <option value="BSc Nursing">BSc Nursing</option>
            <option value="BSc Pharmacy">BSc Pharmacy</option>
            <option value="BSc Medicine">BSc Medicine</option>
            <option value="BSc Public Health">BSc Public Health</option>
            <option value="BA Social Work">BA Social Work</option>
            <option value="BSc Social Work">BSc Social Work</option>
            <option value="BA Sociology">BA Sociology</option>
            <option value="BSc Sociology">BSc Sociology</option>
            <option value="BA Political Science">BA Political Science</option>
            <option value="BSc Political Science">BSc Political Science</option>
            <option value="BA International Relations">BA International Relations</option>
            <option value="BSc International Relations">BSc International Relations</option>
            <option value="BA Journalism">BA Journalism</option>
            <option value="BSc Journalism">BSc Journalism</option>
            <option value="BA Communication">BA Communication</option>
            <option value="BSc Communication">BSc Communication</option>
            <option value="BA English">BA English</option>
            <option value="BSc English">BSc English</option>
            <option value="BA History">BA History</option>
            <option value="BSc History">BSc History</option>
            <option value="BA Geography">BA Geography</option>
            <option value="BSc Geography">BSc Geography</option>
            <option value="BA Philosophy">BA Philosophy</option>
            <option value="BSc Physics">BSc Physics</option>
            <option value="BSc Chemistry">BSc Chemistry</option>
            <option value="BSc Biology">BSc Biology</option>
            <option value="BSc Mathematics">BSc Mathematics</option>
            <option value="BSc Statistics">BSc Statistics</option>
            <option value="BA Psychology">BA Psychology</option>
            <option value="BSc Psychology">BSc Psychology</option>
            <option value="BA Anthropology">BA Anthropology</option>
            <option value="BSc Anthropology">BSc Anthropology</option>
          </select>
        </div>
        <InputGroup 
          label="Expected Graduation Year" 
          name="graduationYear" 
          value={formData.graduationYear} 
          onChange={handleInputChange} 
          required 
        />
      </div>

      <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
        <input type="checkbox" id="clearance-declaration" required className="w-4 h-4 text-blue-600 rounded" />
        <label htmlFor="clearance-declaration" className="text-sm text-gray-600">
          I confirm that the above information is correct and I understand that this request will be sent to multiple departments for verification.
        </label>
      </div>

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
          className="px-8 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-shadow shadow-md hover:shadow-lg font-medium"
        >
          Submit Clearance Request
        </button>
      </div>
    </form>
  );
};

export default ClearanceForm;
