"use client";

import React from 'react';
import { Twitter, Linkedin, Github } from 'lucide-react';
import { ContactSection } from '@/components/ui/contact';

/**
 * Demo component to showcase the ContactSection configured for MicroSIS.ai.
 */
export const DemoContactSection: React.FC = () => {
  const customSocialLinks = [
    { id: '1', name: 'X / Twitter', href: 'https://x.com/microsis_ai', icon: <Twitter className="h-4 w-4" /> },
    { id: '2', name: 'LinkedIn', href: 'https://linkedin.com/company/microsis-ai', icon: <Linkedin className="h-4 w-4" /> },
    { id: '3', name: 'GitHub', href: 'https://github.com/MicroSIS-LLC/microsis-ai', icon: <Github className="h-4 w-4" /> },
  ];

  const handleFormSubmit = async (data: {
    name: string;
    email: string;
    phone?: string;
    company?: string;
    message: string;
    projectType: string[];
  }) => {
    const response = await fetch('/api/leads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: data.name,
        email: data.email,
        phone: data.phone,
        company: data.company,
        productInterest: data.projectType.join(', ') || 'General Inquiry',
        message: data.message,
      }),
    });
    const result = await response.json();
    console.log('MicroSIS lead submitted:', result);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-950">
      <ContactSection
        title="We can turn your AI vision into enterprise reality."
        mainMessage="Let's talk!"
        contactEmail="hello@microsis.ai"
        socialLinks={customSocialLinks}
        onSubmit={handleFormSubmit}
        backgroundImageSrc="https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=2400&auto=format&fit=crop"
      />
    </div>
  );
};

export default DemoContactSection;
