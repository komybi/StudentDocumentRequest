import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useRequests } from '../../context/RequestContext';
import { toast } from 'sonner';
import { InputGroup, SelectGroup, TextAreaGroup } from './FormComponents';

// Define PostalAddress interface for type safety
interface PostalAddress {
  country: string;
  city: string;
  street: string;
  postalCode: string;
}

interface DocumentRequestFormProps {
  onSubmit?: () => void;
  onCancel?: () => void;
}

const DocumentRequestForm: React.FC<DocumentRequestFormProps> = ({ onSubmit, onCancel }) => {
  const { user } = useAuth();
  const { addDocumentRequest } = useRequests();
  
  const [formData, setFormData] = useState({
    fullName: user?.name || '',
    studentId: user?.studentId || '',
    email: user?.email || '',
    phoneNumber: user?.studentId ? `+2519${user.studentId.slice(2)}` : '',
    department: user?.department || '',
    program: '',
    documentType: '' as 'Transcript' | 'Temporary Certificate' | 'Diploma' | 'Recommendation Letter' | 'Enrollment Verification',
    purpose: '',
    deliveryMethod: 'Email' as 'Email' | 'Postal Service' | 'Office Pickup',
    postalAddress: {
      country: '',
      city: '',
      street: '',
      postalCode: ''
    } as PostalAddress,
    graduationYear: '',
    declaration: false
  });

  // Generic change handler that supports nested fields (e.g., "postalAddress.country")
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: { ...(prev[parent as keyof typeof prev] as any), [child]: value }
      }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      // Validate required fields
      if (!formData.fullName || !formData.studentId || !formData.email || !formData.documentType || !formData.purpose) {
        toast.error('Please fill in all required fields');
        return;
      }

      // Validate postal address if delivery method is Postal Service
      if (formData.deliveryMethod === 'Postal Service') {
        const { country, city, street, postalCode } = formData.postalAddress;
        if (!country || !city || !street || !postalCode) {
          toast.error('Please fill in all postal address fields');
          return;
        }
      }

      // Validate declaration
      if (!formData.declaration) {
        toast.error('Please accept the declaration to continue');
        return;
      }

      // Submit to request context
      const submissionData = {
        ...formData,
        studentName: formData.fullName,
        documentType: formData.documentType,
        purpose: formData.purpose,
        deliveryMethod: formData.deliveryMethod,
        graduationYear: formData.graduationYear,
        declaration: formData.declaration,
        postalAddress: formData.postalAddress
      };
      
      await addDocumentRequest(submissionData);
      
      toast.success('Document request submitted successfully!');
      
      // Send email notification to Registrar about new document request
      try {
        const emailResponse = await fetch('http://localhost:5001/api/send-email', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          },
          body: JSON.stringify({
            to: 'komybire471@gmail.com', // Registrar email
            subject: `New Document Request - ${formData.documentType} - ${formData.studentId}`,
            html: `
              <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
                <div style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; padding: 20px; border-radius: 10px; text-align: center;">
                  <h1>komyUNIDocsHub</h1>
                  <p>Student Document Management System</p>
                </div>
                <div style="padding: 20px; background-color: #f9f9f9; border-radius: 10px; margin-top: 20px;">
                  <h2>New Document Request Submitted</h2>
                  <p>Dear Registrar Office,</p>
                  <p>A new document request has been submitted and requires your attention:</p>
                  <div style="background-color: #e8f5e8; padding: 15px; border-radius: 5px; margin: 15px 0;">
                    <p><strong>Student Name:</strong> ${formData.fullName}</p>
                    <p><strong>Student ID:</strong> ${formData.studentId}</p>
                    <p><strong>Email:</strong> ${formData.email}</p>
                    <p><strong>Phone:</strong> ${formData.phoneNumber}</p>
                    <p><strong>Department:</strong> ${formData.department}</p>
                    <p><strong>Program:</strong> ${formData.program}</p>
                    <p><strong>Document Type:</strong> ${formData.documentType}</p>
                    <p><strong>Purpose:</strong> ${formData.purpose}</p>
                    <p><strong>Delivery Method:</strong> ${formData.deliveryMethod}</p>
                    ${formData.deliveryMethod === 'Postal Service' ? `
                    <p><strong>Postal Address:</strong></p>
                    <p>${formData.postalAddress.street}, ${formData.postalAddress.city}, ${formData.postalAddress.country} (${formData.postalAddress.postalCode})</p>
                    ` : ''}
                  </div>
                  <p>Please review this request in your dashboard and take appropriate action. You can send an email confirmation to the student or forward this request to the Revenue Office for payment processing.</p>
                </div>
                <div style="text-align: center; margin-top: 20px; color: #666;">
                  <p>Best regards,<br>komyUNIDocsHub System</p>
                </div>
              </div>
            `
          })
        });

        if (emailResponse.ok) {
          console.log('✅ Email sent successfully to Registrar');
          toast.success('Request submitted! Registrar notified via email.');
        } else {
          console.error('❌ Failed to send email to Registrar');
          toast.success('Request submitted! (Email notification failed but request saved)');
        }
      } catch (emailError) {
        console.error('❌ Email sending error:', emailError);
        toast.success('Request submitted! (Email notification failed but request saved)');
      }
      
      onSubmit?.();
    } catch (error) {
      console.error('❌ Form submission error:', error);
      toast.error('Failed to submit document request. Please try again.');
    }
  };

  // Options for dropdowns
  const documentTypeOptions = [
    { value: 'Transcript', label: 'Transcript' },
    { value: 'Temporary Certificate', label: 'Temporary Certificate' },
    { value: 'Diploma', label: 'Diploma' },
    { value: 'Recommendation Letter', label: 'Recommendation Letter' },
    { value: 'Enrollment Verification', label: 'Enrollment Verification' }
  ];

  const deliveryMethodOptions = [
    { value: 'Email', label: 'Email' },
    { value: 'Postal Service', label: 'Postal Service' },
    { value: 'Office Pickup', label: 'Office Pickup' }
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
      {/* Info banner */}
      <div className="bg-green-50 p-4 rounded-lg border border-green-100 mb-6">
        <p className="text-sm text-green-800 font-medium">
          After submitting this request, you will be asked to upload payment receipt and confirm delivery details.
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
          label="Expected Graduation Year" 
          name="graduationYear" 
          value={formData.graduationYear} 
          onChange={handleInputChange} 
          required 
        />
      </div>

      {/* Document Details */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-800 border-b pb-2">Document Details</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <SelectGroup 
            label="Requested Document" 
            name="documentType" 
            value={formData.documentType} 
            onChange={handleInputChange} 
            options={documentTypeOptions}
            required 
          />
          <TextAreaGroup 
            label="Purpose" 
            name="purpose" 
            value={formData.purpose} 
            onChange={handleInputChange} 
            placeholder="e.g. Employment, Scholarship, Further Studies" 
            required 
          />
        </div>
      </div>

      {/* Delivery Details */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-800 border-b pb-2">Delivery Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <SelectGroup 
            label="Preferred Delivery Method" 
            name="deliveryMethod" 
            value={formData.deliveryMethod} 
            onChange={handleInputChange} 
            options={deliveryMethodOptions}
            required 
          />
        </div>

        {/* Postal Address Fields – appear only when "Postal Service" is selected */}
        {formData.deliveryMethod === 'Postal Service' && (
          <div className="mt-6">
            <div className="p-4 bg-orange-50 border border-orange-200 rounded-xl flex gap-3 mb-6">
              <p className="text-sm text-orange-800 font-medium">
                Postal delivery requires an additional 200 ETB fee. Please upload payment receipt below.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
              <InputGroup 
                label="Country" 
                name="postalAddress.country" 
                value={formData.postalAddress.country} 
                onChange={handleInputChange} 
                required 
              />
              <InputGroup 
                label="City" 
                name="postalAddress.city" 
                value={formData.postalAddress.city} 
                onChange={handleInputChange} 
                required 
              />
              <InputGroup 
                label="Street Address" 
                name="postalAddress.street" 
                value={formData.postalAddress.street} 
                onChange={handleInputChange} 
                required 
              />
              <InputGroup 
                label="Postal Code" 
                name="postalAddress.postalCode" 
                value={formData.postalAddress.postalCode} 
                onChange={handleInputChange} 
                required 
              />
            </div>
          </div>
        )}
      </div>

      {/* Declaration */}
      <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
        <input 
          type="checkbox" 
          id="document-declaration" 
          required 
          className="w-4 h-4 text-green-600 rounded" 
          checked={formData.declaration}
          onChange={(e) => setFormData(prev => ({ ...prev, declaration: e.target.checked }))}
        />
        <label htmlFor="document-declaration" className="text-sm text-gray-600">
          I confirm that the above information is correct and I understand that delivery fees may apply for certain delivery methods.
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
          className="px-8 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-shadow shadow-md hover:shadow-lg font-medium"
        >
          Submit Document Request
        </button>
      </div>
    </form>
  );
};

export default DocumentRequestForm;