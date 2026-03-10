import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FileText, CheckCircle, ShieldCheck, Clock, ArrowRight, UserPlus, LogIn } from 'lucide-react';

const LandingPage = () => {
  return (
    <div className="bg-white">
      {/* Hero Section */}
      <section className="relative py-20 lg:py-32 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img 
            src="https://storage.googleapis.com/dala-prod-public-storage/generated-images/3b5d91bc-06c9-4c06-882d-8fb7b8640901/university-hero-bg-6c2e6a00-1772987065605.webp"
            className="w-full h-full object-cover opacity-10"
            alt="University Background"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-white via-transparent to-white"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="text-4xl md:text-6xl font-extrabold text-slate-900 tracking-tight mb-6">
              Request Your University Documents <br />
              <span className="text-indigo-600">Online, Simplified.</span>
            </h1>
            <p className="text-xl text-slate-600 max-w-2xl mx-auto mb-10">
              Skip the long queues and physical office visits. Request transcripts, certificates, and clearance from anywhere at any time.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/register"
                className="bg-indigo-600 text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-indigo-700 transition-all flex items-center justify-center gap-2 group shadow-lg shadow-indigo-200"
              >
                <UserPlus size={20} />
                Register Now
                <ArrowRight className="group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                to="/login"
                className="bg-white text-slate-700 border border-slate-200 px-8 py-4 rounded-xl font-bold text-lg hover:bg-slate-50 transition-all flex items-center justify-center gap-2"
              >
                <LogIn size={20} />
                Login to Portal
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Services Section */}
      <section className="py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">Our Services</h2>
            <p className="text-slate-600">Comprehensive digital document management for students.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <ServiceCard 
              icon={<FileText className="text-blue-500" />}
              title="Document Requests"
              description="Request official transcripts, temporary certificates, diplomas, and more through our digital portal."
            />
            <ServiceCard 
              icon={<CheckCircle className="text-emerald-500" />}
              title="Clearance Processing"
              description="Complete your university clearance digitally, tracking approvals from library to finance departments."
            />
            <ServiceCard 
              icon={<ShieldCheck className="text-purple-500" />}
              title="Cost Share Verification"
              description="Verify your cost share status and receive verification documents for graduation and employment."
            />
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row items-center gap-16">
            <div className="lg:w-1/2">
              <img 
                src="https://storage.googleapis.com/dala-prod-public-storage/generated-images/3b5d91bc-06c9-4c06-882d-8fb7b8640901/diploma-feature-e037c571-1772987065206.webp"
                className="rounded-3xl shadow-2xl"
                alt="Student Graduation"
              />
            </div>
            <div className="lg:w-1/2">
              <h2 className="text-3xl font-bold text-slate-900 mb-8">How it Works</h2>
              <div className="space-y-8">
                <Step 
                  number="01" 
                  title="Register & Login" 
                  text="Create your account using your student ID and verify your identity."
                />
                <Step 
                  number="02" 
                  title="Submit Request" 
                  text="Fill out the specific form for the document or clearance you need."
                />
                <Step 
                  number="03" 
                  title="Pay & Track" 
                  text="Upload your payment receipt and track the progress of your request in real-time."
                />
                <Step 
                  number="04" 
                  title="Receive Document" 
                  text="Get your document via email or pick it up after postal delivery confirmation."
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

const ServiceCard = ({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) => (
  <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
    <div className="w-12 h-12 bg-slate-50 rounded-xl flex items-center justify-center mb-6">
      {icon}
    </div>
    <h3 className="text-xl font-bold text-slate-900 mb-3">{title}</h3>
    <p className="text-slate-500 leading-relaxed">{description}</p>
  </div>
);

const Step = ({ number, title, text }: { number: string, title: string, text: string }) => (
  <div className="flex gap-6">
    <div className="text-indigo-600 font-black text-2xl">{number}</div>
    <div>
      <h4 className="font-bold text-slate-900 text-lg mb-1">{title}</h4>
      <p className="text-slate-500">{text}</p>
    </div>
  </div>
);

export default LandingPage;