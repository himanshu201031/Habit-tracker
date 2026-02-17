import React, { useState } from 'react';
import { Github, Instagram, Linkedin } from 'lucide-react';
import { Link } from 'react-router-dom';

type AvatarProps = {
  imageSrc: string;
  delay: number;
};

const Avatar: React.FC<AvatarProps> = ({ imageSrc, delay }) => {
  return (
    <div 
      className="relative w-10 h-10 sm:w-12 sm:h-12 rounded-full overflow-hidden border-2 border-border -ml-3 first:ml-0 transition-transform hover:scale-110 hover:z-10"
      style={{ animationDelay: `${delay}ms` }}
    >
      <img 
        src={imageSrc} 
        alt="User avatar" 
        className="w-full h-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-background/20 to-transparent" />
    </div>
  );
};

const TrustElements: React.FC = () => {
  const avatars = [
    "https://images.pexels.com/photos/2726111/pexels-photo-2726111.jpeg?auto=compress&cs=tinysrgb&w=100",
    "https://images.pexels.com/photos/1036623/pexels-photo-1036623.jpeg?auto=compress&cs=tinysrgb&w=100",
    "https://images.pexels.com/photos/1681010/pexels-photo-1681010.jpeg?auto=compress&cs=tinysrgb&w=100",
    "https://images.pexels.com/photos/733872/pexels-photo-733872.jpeg?auto=compress&cs=tinysrgb&w=100",
  ];

  return (
    <div className="flex flex-col sm:flex-row items-center gap-4 animate-fade-in" style={{ animationDelay: '600ms' }}>
      <div className="flex items-center">
        {avatars.map((avatar, index) => (
          <Avatar key={index} imageSrc={avatar} delay={index * 100} />
        ))}
      </div>
      <p className="text-muted-foreground text-sm sm:text-base">
        2.4K currently on the waitlist
      </p>
    </div>
  );
};

interface WaitlistFormProps {
  onGetStarted?: () => void;
}

const WaitlistForm: React.FC<WaitlistFormProps> = ({ onGetStarted }) => {
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes('@')) return;

    setIsSubmitting(true);
    
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSubmitted(true);
      setEmail('');
      
      setTimeout(() => {
        setIsSubmitted(false);
        if (onGetStarted) onGetStarted();
      }, 1500);
    }, 1500);
  };

  return (
    <div className="w-full max-w-md mx-auto animate-fade-in" style={{ animationDelay: '400ms' }}>
      {!isSubmitted ? (
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter Your Email"
            className="flex-1 px-6 sm:px-8 py-3 sm:py-4 rounded-full bg-card/60 border border-border focus:border-primary outline-none text-foreground text-sm sm:text-base shadow-[0_0_15px_rgba(0,0,0,0.3)] backdrop-blur-sm transition-all duration-300"
            required
          />
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-6 sm:px-8 py-3 sm:py-4 rounded-full gradient-primary text-primary-foreground font-semibold text-sm sm:text-base transition-all duration-300 hover:scale-105 disabled:opacity-70 disabled:cursor-not-allowed whitespace-nowrap"
          >
            {isSubmitting ? (
              <div className="w-5 h-5 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin mx-auto" />
            ) : (
              'Join The Waitlist'
            )}
          </button>
        </form>
      ) : (
        <div className="text-center py-4 px-6 rounded-full bg-primary/20 text-primary border border-primary/30 animate-fade-in">
          Thanks! We'll notify you when we launch.
        </div>
      )}
    </div>
  );
};

const GradientBars: React.FC = () => {
  const numBars = 15;

  const calculateHeight = (index: number, total: number) => {
    const position = index / (total - 1);
    const maxHeight = 100;
    const minHeight = 30;
    
    const center = 0.5;
    const distanceFromCenter = Math.abs(position - center);
    const heightPercentage = Math.pow(distanceFromCenter * 2, 1.2);
    
    return minHeight + (maxHeight - minHeight) * heightPercentage;
  };

  return (
    <div className="absolute bottom-0 left-0 right-0 h-32 sm:h-48 overflow-hidden pointer-events-none">
      <div className="absolute bottom-0 left-0 right-0 flex items-end justify-center gap-1 sm:gap-2">
        {Array.from({ length: numBars }).map((_, index) => {
          const height = calculateHeight(index, numBars);
          return (
            <div
              key={index}
              className="w-4 sm:w-8 rounded-t-lg animate-pulse"
              style={{
                height: `${height}%`,
                background: `linear-gradient(to top, hsl(82 85% 55%), hsl(270 50% 65%))`,
                animationDelay: `${index * 100}ms`,
                opacity: 0.6,
              }}
            />
          );
        })}
      </div>
    </div>
  );
};

interface GradientBarHeroSectionProps {
  title?: string;
  subtitle?: string;
  description?: string;
  showWaitlist?: boolean;
  onGetStarted?: () => void;
}

export const GradientBarHeroSection: React.FC<GradientBarHeroSectionProps> = ({
  title = "Redefining What's Possible,",
  subtitle = "One Experience at a Time.",
  description = "Join the waitlist and get exclusive early access.",
  showWaitlist = true,
  onGetStarted,
}) => {
  return (
    <div className="relative min-h-screen bg-background overflow-hidden">
      {/* Background gradient effects */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-secondary/20 rounded-full blur-3xl" />
      </div>

      {/* Gradient Bars */}
      <GradientBars />

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-4 py-20">
        {/* Main heading */}
        <div className="text-center mb-8 animate-fade-in">
          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold mb-4">
            <span className="text-gradient">{title}</span>
          </h1>
          <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-foreground">
            {subtitle}
          </h2>
        </div>

        {/* Description */}
        <div className="text-center mb-8 max-w-xl animate-fade-in" style={{ animationDelay: '200ms' }}>
          <p className="text-lg sm:text-xl text-muted-foreground">
            Be the first to know when we launch.
          </p>
          <p className="text-base sm:text-lg text-muted-foreground mt-2">
            {description}
          </p>
        </div>

        {/* Waitlist Form or CTA */}
        {showWaitlist ? (
          <WaitlistForm onGetStarted={onGetStarted} />
        ) : (
          <Link to="/dashboard">
            <button className="px-8 py-4 rounded-full gradient-primary text-primary-foreground font-semibold text-lg transition-all duration-300 hover:scale-105 glow-primary animate-fade-in">
              Get Started Now
            </button>
          </Link>
        )}

        {/* Trust elements */}
        <div className="mt-12">
          <TrustElements />
        </div>

        {/* Social links */}
        <div className="flex items-center gap-6 mt-12 animate-fade-in" style={{ animationDelay: '800ms' }}>
          <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
            <Instagram className="w-6 h-6" />
          </a>
          <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
            <Linkedin className="w-6 h-6" />
          </a>
          <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
            <Github className="w-6 h-6" />
          </a>
        </div>
      </div>
    </div>
  );
};

export default GradientBarHeroSection;