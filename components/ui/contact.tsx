"use client";

import React from 'react';
import { Twitter, Linkedin, Github, Mail, Phone, MapPin, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';

export interface SocialLinkItem {
  id: string;
  name: string;
  iconSrc?: string;
  href: string;
  icon?: React.ReactNode;
}

export interface ContactSectionProps {
  /**
   * The title for the contact section.
   */
  title?: string;
  /**
   * The subtitle or main message for the introductory part.
   */
  mainMessage?: string;
  /**
   * The contact email to display.
   */
  contactEmail?: string;
  /**
   * Array of social media links. Each object should have an 'id', 'name', 'iconSrc', and 'href'.
   */
  socialLinks?: Array<SocialLinkItem>;
  /**
   * Placeholder image for the background.
   */
  backgroundImageSrc?: string;
  /**
   * Custom options for the "I'm looking for..." checkbox grid.
   */
  projectTypeOptions?: string[];
  /**
   * Callback function when the form is submitted.
   * @param data The form data.
   */
  onSubmit?: (data: {
    name: string;
    email: string;
    message: string;
    projectType: string[];
  }) => void;
}

const defaultSocialLinks: Array<SocialLinkItem> = [
  { id: '1', name: 'X', href: 'https://x.com/microsis_ai', icon: <Twitter className="h-4 w-4" /> },
  { id: '2', name: 'LinkedIn', href: 'https://linkedin.com/company/microsis-ai', icon: <Linkedin className="h-4 w-4" /> },
  { id: '3', name: 'GitHub', href: 'https://github.com/MicroSIS-LLC/microsis-ai', icon: <Github className="h-4 w-4" /> },
];

const defaultProjectTypeOptions = [
  'DocMind',
  'VoiceForge',
  'ComplianceAI',
  'PredictFlow',
  'GuardNet',
  'Dedicated VPC',
  'HIPAA / SOC 2',
  'Custom AI Agent',
  'Enterprise Plan',
];

export const ContactSection: React.FC<ContactSectionProps> = ({
  title = "We can turn your AI vision into enterprise reality",
  mainMessage = "Let's talk! 👋",
  contactEmail = "hello@microsis.ai",
  socialLinks = defaultSocialLinks,
  backgroundImageSrc = "https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=2400&auto=format&fit=crop",
  projectTypeOptions = defaultProjectTypeOptions,
  onSubmit,
}) => {
  const [formData, setFormData] = React.useState<{
    name: string;
    email: string;
    message: string;
    projectType: string[];
  }>({
    name: '',
    email: '',
    message: '',
    projectType: [],
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleCheckboxChange = (type: string, checked: boolean) => {
    setFormData((prev) => {
      const currentTypes = prev.projectType;
      if (checked) {
        return { ...prev, projectType: [...currentTypes, type] };
      } else {
        return { ...prev, projectType: currentTypes.filter((t) => t !== type) };
      }
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit?.(formData);
  };

  return (
    <section className="relative min-h-screen w-full overflow-hidden bg-background">
      {/* Background Image and Animated Bubbles */}
      <div
        className="absolute inset-0 bg-cover bg-center transition-all duration-500 ease-in-out"
        style={{ backgroundImage: `url(${backgroundImageSrc})` }}
      >
        <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-[2px]" />
        {/* Animated Bubbles */}
        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
          {Array.from({ length: 15 }).map((_, i) => (
            <div
              key={i}
              className="absolute bg-white/20 rounded-full animate-bubble opacity-0"
              style={{
                width: `${((i * 7) % 20) + 10}px`,
                height: `${((i * 7) % 20) + 10}px`,
                left: `${(i * 19) % 100}%`,
                animationDelay: `${(i * 1.3) % 10}s`,
                animationDuration: `${((i * 3) % 18) + 12}s`,
                top: `${(i * 23) % 100}%`,
              }}
            />
          ))}
        </div>
      </div>

      {/* Main Content Overlay */}
      <div className="relative z-10 flex flex-col items-center justify-center w-full min-h-screen p-4 md:p-8 lg:p-12">
        {/* Main Section - Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 w-full max-w-7xl p-4 md:p-8 rounded-xl items-end">
          {/* Left Side: Title & Direct Contact Info */}
          <div className="flex flex-col justify-end p-2 lg:p-6 space-y-8">
            <div className="space-y-4">
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-white leading-tight drop-shadow-lg max-w-lg">
                {title}
              </h1>
              <p className="text-slate-300 text-base md:text-lg max-w-md leading-relaxed">
                Questions about custom deployments, volume pricing, or enterprise agreements? Our team is ready to help.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 max-w-md pt-2 border-t border-white/15">
              <div className="flex items-center gap-2.5 text-slate-200 text-sm">
                <Mail className="h-4 w-4 text-indigo-400 shrink-0" />
                <span>{contactEmail}</span>
              </div>
              <div className="flex items-center gap-2.5 text-slate-200 text-sm">
                <Phone className="h-4 w-4 text-indigo-400 shrink-0" />
                <span>+1 (888) 642-7674</span>
              </div>
              <div className="flex items-center gap-2.5 text-slate-200 text-sm">
                <MapPin className="h-4 w-4 text-indigo-400 shrink-0" />
                <span>Austin, TX</span>
              </div>
              <div className="flex items-center gap-2.5 text-slate-200 text-sm">
                <Clock className="h-4 w-4 text-indigo-400 shrink-0" />
                <span>Mon–Fri, 8am–6pm CT</span>
              </div>
            </div>
          </div>

          {/* Right Side: Contact Form */}
          <div className="bg-background/95 backdrop-blur-xl p-6 md:p-8 rounded-xl shadow-xl border border-border">
            <h2 className="text-2xl font-bold text-foreground mb-6">{mainMessage}</h2>

            {/* Email & Socials */}
            <div className="mb-6">
              <p className="text-muted-foreground mb-2">Mail us at</p>
              <a href={`mailto:${contactEmail}`} className="text-primary hover:underline font-medium">
                {contactEmail}
              </a>
              <div className="flex items-center space-x-3 mt-4">
                <span className="text-muted-foreground">OR</span>
                {socialLinks.map((link) => (
                  <Button key={link.id} variant="outline" size="icon" asChild>
                    <a href={link.href} aria-label={link.name} target="_blank" rel="noopener noreferrer">
                      {link.icon ? (
                        link.icon
                      ) : (
                        <img src={link.iconSrc} alt={link.name} className="h-4 w-4 dark:invert" />
                      )}
                    </a>
                  </Button>
                ))}
              </div>
            </div>

            <hr className="my-6 border-border" />

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-6">
              <p className="text-muted-foreground">Leave us a brief message</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Your name</Label>
                  <Input id="name" name="name" placeholder="Your name" value={formData.name} onChange={handleChange} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" name="email" type="email" placeholder="Email" value={formData.email} onChange={handleChange} required />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="message">Briefly describe your project idea...</Label>
                <Textarea
                  id="message"
                  name="message"
                  placeholder="Briefly describe your project idea..."
                  className="min-h-[80px]"
                  value={formData.message}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="space-y-4">
                <p className="text-muted-foreground">I'm looking for...</p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {projectTypeOptions.map((option) => {
                    const optionId = option.replace(/[^a-zA-Z0-9]+/g, '-').toLowerCase();
                    return (
                      <div key={option} className="flex items-center space-x-2">
                        <Checkbox
                          id={optionId}
                          checked={formData.projectType.includes(option)}
                          onCheckedChange={(checked) => handleCheckboxChange(option, checked as boolean)}
                        />
                        <Label htmlFor={optionId} className="text-sm font-normal cursor-pointer">
                          {option}
                        </Label>
                      </div>
                    );
                  })}
                </div>
              </div>

              <Button type="submit" className="w-full">
                Send a message
              </Button>
            </form>
          </div>
        </div>
      </div>

      {/* CSS for bubble animation */}
      <style>{`
        @keyframes bubble {
          0% {
            transform: translateY(0) translateX(0) scale(0.5);
            opacity: 0;
          }
          50% {
            opacity: 1;
          }
          100% {
            transform: translateY(-100vh) translateX(calc(var(--rand-x-offset, 1) * 10vw)) scale(1.2);
            opacity: 0;
          }
        }
        .animate-bubble {
          animation: bubble var(--animation-duration, 15s) ease-in-out infinite;
          animation-fill-mode: forwards;
        }
      `}</style>
    </section>
  );
};
export default ContactSection;
