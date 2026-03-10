import React, { createContext, useContext, useState, useEffect } from 'react';
import { AllRequests, ClearanceRequest, DocumentRequest, IDReplacementRequest, CostShareRequest } from '../types/requests';

interface RequestContextType {
  requests: AllRequests;
  loading: boolean;
  addClearanceRequest: (req: Omit<ClearanceRequest, 'id' | 'status' | 'dateSubmitted'>) => void;
  addDocumentRequest: (req: Omit<DocumentRequest, 'id' | 'status' | 'dateSubmitted'>) => void;
  addIDReplacementRequest: (req: Omit<IDReplacementRequest, 'id' | 'status' | 'dateSubmitted'>) => void;
  addCostShareRequest: (req: Omit<CostShareRequest, 'id' | 'status' | 'dateSubmitted'>) => void;
  updateRequestStatus: (type: keyof AllRequests, id: string, updates: Partial<any>) => void;
  addNotification: (type: keyof AllRequests, id: string, message: string) => void;
  refreshRequests: () => Promise<void>;
}

const RequestContext = createContext<RequestContextType | undefined>(undefined);

export const RequestProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [requests, setRequests] = useState<AllRequests>({ clearance: [], document: [], idReplacement: [], costShare: [] });
  const [loading, setLoading] = useState(true);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:5001/api/requests');
      if (response.ok) {
        const data = await response.json();
        setRequests(data.data);
      }
    } catch (error) {
      console.error('Failed to fetch requests:', error);
      // Fallback to localStorage if server is unavailable
      const saved = localStorage.getItem('university_requests');
      if (saved) {
        setRequests(JSON.parse(saved));
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const addClearanceRequest = (req: any) => {
    const newReq: ClearanceRequest = {
      ...req,
      id: `CLR-${Math.floor(Math.random() * 10000)}`,
      status: req.status || 'Submitted',
      dateSubmitted: new Date().toISOString(),
    };
    setRequests(prev => ({ ...prev, clearance: [...prev.clearance, newReq] }));
  };

  const addDocumentRequest = (req: any) => {
    const newReq: DocumentRequest = {
      ...req,
      id: `DOC-${Math.floor(Math.random() * 10000)}`,
      status: 'Submitted',
      dateSubmitted: new Date().toISOString(),
    };
    setRequests(prev => ({ ...prev, document: [...prev.document, newReq] }));
  };

  const addIDReplacementRequest = (req: any) => {
    const newReq: IDReplacementRequest = {
      ...req,
      id: `IDR-${Math.floor(Math.random() * 10000)}`,
      status: req.status || 'Payment Required',
      dateSubmitted: new Date().toISOString(),
    };
    setRequests(prev => ({ ...prev, idReplacement: [...prev.idReplacement, newReq] }));
  };

  const addCostShareRequest = (req: any) => {
    const newReq: CostShareRequest = {
      ...req,
      id: `CST-${Math.floor(Math.random() * 10000)}`,
      status: req.status || 'Submitted',
      dateSubmitted: new Date().toISOString(),
    };
    setRequests(prev => ({ ...prev, costShare: [...prev.costShare, newReq] }));
  };

  const updateRequestStatus = async (type: keyof AllRequests, id: string, updates: Partial<any>) => {
    try {
      const response = await fetch(`http://localhost:5001/api/requests/${type}/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updates),
      });

      if (response.ok) {
        // Update local state with server response
        const data = await response.json();
        setRequests(prev => {
          const list = [...prev[type]];
          const index = list.findIndex(r => (r as any).id === id);
          if (index > -1) {
            list[index] = data.data;
          }
          return { ...prev, [type]: list };
        });
      } else {
        // Fallback to local update if server fails
        setRequests(prev => {
          const list = [...prev[type]];
          const index = list.findIndex(r => (r as any).id === id);
          if (index > -1) {
            list[index] = { ...list[index], ...updates };
          }
          return { ...prev, [type]: list };
        });
      }
    } catch (error) {
      console.error('Failed to update request:', error);
      // Fallback to local update
      setRequests(prev => {
        const list = [...prev[type]];
        const index = list.findIndex(r => (r as any).id === id);
        if (index > -1) {
          list[index] = { ...list[index], ...updates };
        }
        return { ...prev, [type]: list };
      });
    }
  };

  const addNotification = async (type: keyof AllRequests, id: string, message: string) => {
    try {
      const response = await fetch(`http://localhost:5001/api/notifications/${type}/${id}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ message }),
      });

      if (response.ok) {
        // Update local state with notification
        setRequests(prev => {
          const list = [...prev[type]];
          const index = list.findIndex(r => (r as any).id === id);
          if (index > -1) {
            const item = list[index] as any;
            list[index] = { 
              ...item, 
              notifications: [...(item.notifications || []), message] 
            };
          }
          return { ...prev, [type]: list };
        });
      }
    } catch (error) {
      console.error('Failed to send notification:', error);
      // Fallback to local update
      setRequests(prev => {
        const list = [...prev[type]];
        const index = list.findIndex(r => (r as any).id === id);
        if (index > -1) {
          const item = list[index] as any;
          list[index] = { 
            ...item, 
            notifications: [...(item.notifications || []), message] 
          };
        }
        return { ...prev, [type]: list };
      });
    }
  };

  return (
    <RequestContext.Provider value={{ 
      requests, 
      loading,
      addClearanceRequest, 
      addDocumentRequest, 
      addIDReplacementRequest, 
      addCostShareRequest,
      updateRequestStatus,
      addNotification,
      refreshRequests: fetchRequests
    }}>
      {children}
    </RequestContext.Provider>
  );
};

export const useRequests = () => {
  const context = useContext(RequestContext);
  if (!context) throw new Error('useRequests must be used within a RequestProvider');
  return context;
};