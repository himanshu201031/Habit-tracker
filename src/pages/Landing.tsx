import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { GradientBarHeroSection } from "@/components/ui/gradient-bar-hero-section";
import {
  CheckCircle2,
  TrendingUp,
  Flame,
  Target,
  Clock,
  Trophy,
  BarChart3,
  Compass,
  ArrowRight
} from "lucide-react";

const features = [
  {
    icon: CheckCircle2,
    title: "Daily Habit Tracking",
    description: "Track DSA, aptitude, projects, interviews, and core subjects with a simple checklist."
  },
  {
    icon: Flame,
    title: "Streak System",
    description: "Build momentum with streak tracking. Stay consistent and watch your fire grow."
  },
  {
    icon: TrendingUp,
    title: "Productivity Analytics",
    description: "Visualize your progress with weekly and monthly charts. Identify patterns."
  },
  {
    icon: Target,
    title: "Goal Setting",
    description: "Set weekly and monthly targets. Track your progress toward each goal."
  },
  {
    icon: Clock,
    title: "Study Timer",
    description: "Built-in Pomodoro timer linked to habits. Track study time per subject."
  },
  {
    icon: Trophy,
    title: "Gamification",
    description: "Earn points, unlock badges, and level up. Make preparation fun and engaging."
  }
];

const habits = [
  "DSA Practice",
  "Aptitude Practice",
  "Project Development",
  "Interview Preparation",
  "Learning New Skills",
  "Core Subjects"
];

const Landing = () => {
  const navigate = useNavigate();

  const handleGetStarted = () => {
    navigate("/dashboard");
  };

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Background Decorative Blobs */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/10 rounded-full blur-[120px] animate-pulse" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-secondary/10 rounded-full blur-[120px] animate-pulse" />

      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-background/40 backdrop-blur-xl border-b border-white/5">
        <div className="container mx-auto px-4 h-20 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-2xl gradient-purple flex items-center justify-center shadow-lg shadow-purple-500/20 group-hover:scale-110 transition-transform duration-300">
              <Compass className="w-6 h-6 text-white" />
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-xl tracking-tight">Consistency</span>
              <span className="text-[10px] uppercase tracking-[0.2em] text-primary font-bold -mt-1">Compass</span>
            </div>
          </Link>
          <div className="flex items-center gap-4">
            <Link to="/dashboard">
              <Button variant="ghost" className="hidden sm:inline-flex hover:bg-white/5">
                Features
              </Button>
            </Link>
            <Link to="/dashboard">
              <Button className="gradient-primary text-primary-foreground font-bold px-6 shadow-xl shadow-primary/20 hover:scale-105 transition-all">
                Get Started
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section with Gradient Bars */}
      <div className="pt-20">
        <GradientBarHeroSection
          title="Master Your Prep,🚀"
          subtitle="Navigate to Success."
          description="The all-in-one companion for DSA, aptitude, and project preparation. Build discipline through consistency."
          showWaitlist={false}
          onGetStarted={handleGetStarted}
        />
      </div>

      {/* Habits Preview */}
      <section className="py-24 relative overflow-hidden">
        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4 tracking-tight">Track What Matters</h2>
            <div className="h-1 w-20 bg-primary mx-auto rounded-full mb-6" />
            <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
              Pre-configured tracks designed specifically for engineering placements and technical interviews.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-4">
            {habits.map((habit, index) => (
              <motion.div
                key={habit}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="flex items-center gap-3 px-6 py-4 glass-card rounded-2xl hover:border-primary/40 transition-all duration-300 cursor-default group"
              >
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                  <CheckCircle2 className="w-5 h-5 text-primary" />
                </div>
                <span className="font-semibold">{habit}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-24 px-4 bg-muted/20 relative">
        <div className="container mx-auto">
          <div className="text-center mb-20">
            <h2 className="text-4xl md:text-5xl font-bold mb-6 tracking-tight">
              Elevate Your <span className="text-gradient">Daily Routine</span>
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
              Strategic tools built to help you bridge the gap between where you are and where you want to be.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="group p-8 rounded-3xl glass-card hover:bg-card/60 transition-all duration-500 hover:-translate-y-2"
              >
                <div className="w-14 h-14 rounded-2xl gradient-purple flex items-center justify-center mb-6 shadow-lg shadow-purple-500/20 group-hover:rotate-6 transition-transform">
                  <feature.icon className="w-7 h-7 text-white" />
                </div>
                <h3 className="text-2xl font-bold mb-3">{feature.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section with floating effect */}
      <section className="py-24 bg-card/40 border-y border-white/5 overflow-hidden">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-12 text-center">
            <div className="space-y-3 floating">
              <div className="text-5xl font-bold text-primary">6+</div>
              <div className="text-muted-foreground uppercase tracking-widest text-xs font-bold">Preparation Tracks</div>
            </div>
            <div className="space-y-3 floating" style={{ animationDelay: '1s' }}>
              <div className="text-5xl font-bold text-secondary">∞</div>
              <div className="text-muted-foreground uppercase tracking-widest text-xs font-bold">Custom Flexibility</div>
            </div>
            <div className="space-y-3 floating" style={{ animationDelay: '2s' }}>
              <div className="flex justify-center">
                <div className="p-4 rounded-2xl bg-orange-500/10">
                  <Flame className="w-10 h-10 text-orange-500" />
                </div>
              </div>
              <div className="text-muted-foreground uppercase tracking-widest text-xs font-bold">Streak Momentum</div>
            </div>
            <div className="space-y-3 floating" style={{ animationDelay: '3s' }}>
              <div className="flex justify-center">
                <div className="p-4 rounded-2xl bg-primary/10">
                  <BarChart3 className="w-10 h-10 text-primary" />
                </div>
              </div>
              <div className="text-muted-foreground uppercase tracking-widest text-xs font-bold">Data Driven</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-32 px-4 relative">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[60%] h-[60%] bg-primary/5 rounded-full blur-[100px]" />
        <div className="container mx-auto text-center relative z-10">
          <div className="max-w-3xl mx-auto space-y-10">
            <h2 className="text-4xl md:text-6xl font-bold tracking-tight">
              Ready to Own Your <br />
              <span className="text-gradient">Placement Journey?</span>
            </h2>
            <p className="text-xl text-muted-foreground leading-relaxed">
              Don't leave your success to chance. Join thousands of candidates who use
              Consistency Compass to stay ahead of the curve.
            </p>
            <Link to="/dashboard">
              <Button size="lg" className="gradient-primary text-primary-foreground text-xl h-16 px-16 rounded-2xl font-bold glow-primary hover:scale-105 transition-all">
                Get Access Now — For Free
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-white/5 bg-background">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl gradient-purple flex items-center justify-center">
                <Compass className="w-5 h-5 text-white" />
              </div>
              <span className="font-bold text-lg">Consistency Compass</span>
            </div>
            <div className="flex gap-8 text-sm text-muted-foreground">
              <a href="#" className="hover:text-primary transition-colors">Privacy</a>
              <a href="#" className="hover:text-primary transition-colors">Terms</a>
              <a href="#" className="hover:text-primary transition-colors">Support</a>
            </div>
            <p className="text-sm text-muted-foreground">
              © 2024 Consistency Compass. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;