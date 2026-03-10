import React from 'react';
import { GraduationCap } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-white border-t border-slate-200 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <GraduationCap className="h-8 w-8 text-indigo-600" />
              <span className="font-bold text-xl tracking-tight text-slate-900">UniDocs Hub</span>
            </div>
            <p className="text-slate-500 max-w-sm">
              Simplifying student document requests through an integrated university portal.
              Request, track, and receive your academic documents with ease.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-slate-900 mb-4">Services</h4>
            <ul className="space-y-2 text-slate-500">
              <li>Document Requests</li>
              <li>Clearance Requests</li>
              <li>Cost Share Verification</li>
              <li>Official Transcripts</li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-slate-900 mb-4">Support</h4>
            <ul className="space-y-2 text-slate-500">
              <li>Contact Us</li>
              <li>Knowledge Base</li>
              <li>Privacy Policy</li>
              <li>Terms of Service</li>
            </ul>
          </div>
        </div>
        <div className="mt-12 pt-8 border-t border-slate-100 text-center text-slate-400 text-sm">
          &copy; {new Date().getFullYear()} UniDocs Hub. All rights reserved.
        </div>
      </div>
    </footer>
  );
};

export default Footer;