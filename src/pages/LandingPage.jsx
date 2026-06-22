import React from 'react';
import { 
  Brain, 
  Search, 
  Activity, 
  ShieldCheck, 
  Network, 
  Wrench, 
  ArrowRight,
  BarChart3,
  Clock,
  Zap,
  CheckCircle2
} from 'lucide-react';
import { Link } from 'react-router-dom';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#020617] text-[#F8FAFC] font-sans selection:bg-[#3B82F6]/30 overflow-x-hidden">
      
      {/* Navigation */}
      <nav className="fixed w-full z-50 top-0 border-b border-[#1E293B] bg-[#020617]">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded bg-[#3B82F6] flex items-center justify-center">
              <Brain className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-semibold tracking-tight text-[#F8FAFC]">IndustrialBrain</span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-[15px] font-medium text-[#94A3B8]">
            <a href="#features" className="hover:text-[#F8FAFC] transition-colors">Platform</a>
            <a href="#benefits" className="hover:text-[#F8FAFC] transition-colors">Solutions</a>
            <a href="#testimonials" className="hover:text-[#F8FAFC] transition-colors">Customers</a>
          </div>
          <div className="flex items-center gap-4">
            <Link to="/dashboard" className="hidden md:block text-[15px] font-medium text-[#94A3B8] hover:text-[#F8FAFC] transition-colors">Log in</Link>
            <Link to="/dashboard" className="bg-[#3B82F6] hover:bg-blue-600 text-white px-5 py-2 rounded-lg text-[15px] font-medium transition-colors flex items-center justify-center">
              Request Demo
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-40 pb-24 px-6 max-w-7xl mx-auto flex flex-col items-center text-center">
        <h1 className="text-[#F8FAFC] mb-6 max-w-4xl">
          The Unified Asset & Operations Brain for Industrial Enterprises
        </h1>
        
        <p className="text-[15px] text-[#94A3B8] max-w-2xl mb-10 leading-relaxed">
          Transform maintenance records, SOPs, inspection reports, safety documentation, and operational knowledge into actionable intelligence.
        </p>
        
        <div className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto">
          <Link to="/dashboard" className="w-full sm:w-auto flex items-center justify-center gap-2 bg-[#3B82F6] hover:bg-blue-600 text-white px-8 py-3 rounded-lg text-[15px] font-medium transition-colors">
            Request Demo <ArrowRight className="w-4 h-4" />
          </Link>
          <Link to="/dashboard" className="w-full sm:w-auto flex items-center justify-center gap-2 bg-[#0F172A] hover:bg-[#1E293B] border border-[#1E293B] text-[#F8FAFC] px-8 py-3 rounded-lg text-[15px] font-medium transition-colors">
            View Platform
          </Link>
        </div>

        {/* Product Screenshot */}
        <div className="mt-20 w-full max-w-6xl rounded-xl border border-[#1E293B] bg-[#0F172A] p-2 shadow-[0_4px_24px_rgba(0,0,0,0.4)]">
          <img 
            src="/dashboard-mockup.png" 
            alt="IndustrialBrain AI Dashboard" 
            className="w-full rounded-lg border border-[#1E293B]"
          />
        </div>
      </section>

      {/* Statistics Section */}
      <section className="py-16 border-y border-[#1E293B] bg-[#0F172A]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 divide-x divide-[#1E293B] text-center">
            {[
              { value: '50M+', label: 'Documents Processed' },
              { value: '40%', label: 'Less Downtime' },
              { value: '10x', label: 'Faster Retrieval' },
              { value: '99.9%', label: 'Enterprise Uptime' }
            ].map((stat, i) => (
              <div key={i} className="flex flex-col items-center">
                <h3 className="text-[#F8FAFC]">{stat.value}</h3>
                <p className="text-sm text-[#94A3B8] mt-2 font-medium">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-32 px-6 max-w-7xl mx-auto">
        <div className="text-center mb-20">
          <h2 className="mb-6">A Complete Intelligence System</h2>
          <p className="text-[#94A3B8] max-w-2xl mx-auto text-[15px]">
            Purpose-built tools for industrial environments, turning fragmented data into a cohesive operational brain.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {[
            {
              icon: <Search className="w-5 h-5 text-[#3B82F6]" />,
              title: "AI Knowledge Copilot",
              desc: "Ask complex engineering or operational questions and get precise answers sourced directly from your manuals and SOPs."
            },
            {
              icon: <Activity className="w-5 h-5 text-[#3B82F6]" />,
              title: "Root Cause Analysis Agent",
              desc: "Automatically correlate historical failure data with current symptoms to pinpoint the exact root cause of machinery faults."
            },
            {
              icon: <ShieldCheck className="w-5 h-5 text-[#3B82F6]" />,
              title: "Compliance Intelligence",
              desc: "Ensure every procedure aligns with the latest safety and regulatory audits instantly."
            },
            {
              icon: <Network className="w-5 h-5 text-[#3B82F6]" />,
              title: "Knowledge Graph",
              desc: "Visualize the relationships between assets, maintenance records, and operational guidelines in a dynamic graph."
            },
            {
              icon: <Wrench className="w-5 h-5 text-[#3B82F6]" />,
              title: "Maintenance Intelligence",
              desc: "Predictive insights and intelligent scheduling based on historical part performance and maintenance logs."
            },
            {
              icon: <BarChart3 className="w-5 h-5 text-[#3B82F6]" />,
              title: "Executive Dashboards",
              desc: "High-level overview of plant health, compliance status, and knowledge utilization for operations leaders."
            }
          ].map((feature, i) => (
            <div key={i} className="ent-panel p-8 hover:border-[#334155] transition-colors">
              <div className="w-10 h-10 rounded-lg bg-[#1E293B] flex items-center justify-center mb-6">
                {feature.icon}
              </div>
              <h3 className="mb-3 text-[18px]">{feature.title}</h3>
              <p className="text-[#94A3B8] leading-relaxed text-[15px]">{feature.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Benefits Section */}
      <section id="benefits" className="py-32 bg-[#0F172A] border-y border-[#1E293B]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid md:grid-cols-2 gap-20 items-center">
            <div>
              <h2 className="mb-8 leading-tight">
                Transform your operational efficiency.
              </h2>
              <div className="space-y-10">
                {[
                  { icon: <Clock />, title: "Reduce Downtime", desc: "Resolve issues 40% faster by arming technicians with instant answers on the floor." },
                  { icon: <Zap />, title: "Faster Knowledge Retrieval", desc: "Cut document search time from hours to seconds with semantic AI search." },
                  { icon: <ShieldCheck />, title: "Improved Compliance", desc: "Never fail an audit again. Instantly verify procedures against safety regulations." },
                  { icon: <Brain />, title: "Better Decision Making", desc: "Empower leaders with holistic insights derived from millions of scattered datapoints." }
                ].map((benefit, i) => (
                  <div key={i} className="flex gap-5">
                    <div className="mt-1 w-10 h-10 rounded-lg bg-[#1E293B] flex items-center justify-center shrink-0 text-[#3B82F6]">
                      {React.cloneElement(benefit.icon, { className: 'w-5 h-5' })}
                    </div>
                    <div>
                      <h4 className="text-[18px] font-semibold mb-2 text-[#F8FAFC]">{benefit.title}</h4>
                      <p className="text-[#94A3B8] text-[15px]">{benefit.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="relative">
               <div className="ent-panel p-8">
                 <div className="space-y-6">
                    <div className="flex gap-4 p-5 rounded-lg bg-[#1E293B] border border-[#334155]">
                      <div className="w-8 h-8 rounded-full bg-[#22C55E]/10 flex items-center justify-center text-[#22C55E] shrink-0 mt-0.5">
                        <CheckCircle2 className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-[15px] font-semibold text-[#F8FAFC]">Issue Resolved: Turbine #4 Vibration</p>
                        <p className="text-[13px] text-[#94A3B8] mt-1">AI correlated symptoms with a 2018 service bulletin, saving 6 hours of diagnosis.</p>
                      </div>
                    </div>
                    <div className="flex gap-4 p-5 rounded-lg bg-[#1E293B] border border-[#334155]">
                      <div className="w-8 h-8 rounded-full bg-[#3B82F6]/10 flex items-center justify-center text-[#3B82F6] shrink-0 mt-0.5">
                        <CheckCircle2 className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-[15px] font-semibold text-[#F8FAFC]">Audit Preparation Complete</p>
                        <p className="text-[13px] text-[#94A3B8] mt-1">Verified 450 SOPs against OSHA 1910 standards in 12 seconds.</p>
                      </div>
                    </div>
                    <div className="flex gap-4 p-5 rounded-lg bg-[#1E293B] border border-[#334155]">
                      <div className="w-8 h-8 rounded-full bg-[#FBBF24]/10 flex items-center justify-center text-[#FBBF24] shrink-0 mt-0.5">
                        <CheckCircle2 className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-[15px] font-semibold text-[#F8FAFC]">Knowledge Gap Identified</p>
                        <p className="text-[13px] text-[#94A3B8] mt-1">Detected missing maintenance steps in Pump Series B manual.</p>
                      </div>
                    </div>
                 </div>
               </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="py-32 px-6 max-w-7xl mx-auto">
        <h2 className="text-center mb-16">Trusted by Industry Leaders</h2>
        <div className="grid md:grid-cols-2 gap-8">
          <div className="ent-panel p-10">
            <p className="text-[15px] text-[#F8FAFC] mb-8 leading-relaxed">
              "IndustrialBrain has completely changed how our maintenance teams operate. Instead of spending hours digging through filing cabinets and old PDFs for pump manuals, our engineers just ask the Copilot and get the exact torque specs in seconds."
            </p>
            <div className="flex items-center gap-4 pt-6 border-t border-[#1E293B]">
              <div className="w-10 h-10 rounded-full bg-[#1E293B]" />
              <div>
                <h4 className="font-semibold text-[15px] text-[#F8FAFC]">Sarah Jenkins</h4>
                <p className="text-[13px] text-[#94A3B8]">Chief Plant Engineer, Global Manufacturing Inc.</p>
              </div>
            </div>
          </div>
          <div className="ent-panel p-10">
            <p className="text-[15px] text-[#F8FAFC] mb-8 leading-relaxed">
              "The Root Cause Analysis Agent is like having our most senior technician available 24/7. It correlates historical data we didn't even know we had, directly impacting our bottom line by drastically reducing unplanned downtime."
            </p>
            <div className="flex items-center gap-4 pt-6 border-t border-[#1E293B]">
              <div className="w-10 h-10 rounded-full bg-[#1E293B]" />
              <div>
                <h4 className="font-semibold text-[15px] text-[#F8FAFC]">Marcus Chen</h4>
                <p className="text-[13px] text-[#94A3B8]">VP of Operations, EnergyCorp Solutions</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#1E293B] pt-20 pb-10 bg-[#020617]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid md:grid-cols-4 gap-12 mb-16">
            <div className="col-span-2">
              <div className="flex items-center gap-2 mb-6">
                <div className="w-6 h-6 rounded bg-[#3B82F6] flex items-center justify-center">
                  <Brain className="w-3 h-3 text-white" />
                </div>
                <span className="text-lg font-semibold tracking-tight text-[#F8FAFC]">IndustrialBrain</span>
              </div>
              <p className="text-[#94A3B8] text-[15px] max-w-sm">
                The AI-powered Industrial Knowledge Intelligence Platform. Transforming scattered documents into a searchable operational brain.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4 text-[#F8FAFC] text-[15px]">Platform</h4>
              <ul className="space-y-3 text-[15px] text-[#94A3B8]">
                <li><a href="#" className="hover:text-[#F8FAFC] transition-colors">Knowledge Copilot</a></li>
                <li><a href="#" className="hover:text-[#F8FAFC] transition-colors">Root Cause Analysis</a></li>
                <li><a href="#" className="hover:text-[#F8FAFC] transition-colors">Compliance Intelligence</a></li>
                <li><a href="#" className="hover:text-[#F8FAFC] transition-colors">Integrations</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4 text-[#F8FAFC] text-[15px]">Company</h4>
              <ul className="space-y-3 text-[15px] text-[#94A3B8]">
                <li><a href="#" className="hover:text-[#F8FAFC] transition-colors">About Us</a></li>
                <li><a href="#" className="hover:text-[#F8FAFC] transition-colors">Careers</a></li>
                <li><a href="#" className="hover:text-[#F8FAFC] transition-colors">Contact</a></li>
                <li><a href="#" className="hover:text-[#F8FAFC] transition-colors">Privacy Policy</a></li>
              </ul>
            </div>
          </div>
          <div className="pt-8 border-t border-[#1E293B] text-[13px] text-[#94A3B8] flex flex-col md:flex-row justify-between items-center gap-4">
            <p>© {new Date().getFullYear()} IndustrialBrain AI. All rights reserved.</p>
            <div className="flex gap-6">
              <a href="#" className="hover:text-[#F8FAFC] transition-colors">Twitter</a>
              <a href="#" className="hover:text-[#F8FAFC] transition-colors">LinkedIn</a>
              <a href="#" className="hover:text-[#F8FAFC] transition-colors">GitHub</a>
            </div>
          </div>
        </div>
      </footer>

    </div>
  );
}
