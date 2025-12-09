import { Link } from 'react-router-dom';
import { Wrench, Lightbulb, Droplet, ArrowRight, CheckCircle, Zap, Shield, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';

export default function Index() {
  const { user } = useAuth();

  const features = [
    { icon: Zap, title: 'Lightning Fast', desc: 'Report issues in 10 seconds flat' },
    { icon: Shield, title: 'Anonymous Option', desc: 'Report without revealing your identity' },
    { icon: Users, title: 'Track Progress', desc: 'See real-time status updates' },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative overflow-hidden gradient-hero min-h-[80vh] flex items-center">
        {/* Background decoration */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 h-96 w-96 rounded-full bg-accent/10 blur-3xl" />
          <div className="absolute -bottom-40 -left-40 h-96 w-96 rounded-full bg-warning/10 blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
            <div className="flex items-center gap-12 opacity-5">
              <Wrench className="h-48 w-48 text-primary-foreground animate-float" />
              <Lightbulb className="h-64 w-64 text-primary-foreground animate-float" style={{ animationDelay: '0.5s' }} />
              <Droplet className="h-48 w-48 text-primary-foreground animate-float" style={{ animationDelay: '1s' }} />
            </div>
          </div>
        </div>

        <div className="container relative mx-auto px-4 py-20">
          <div className="mx-auto max-w-4xl text-center">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-primary-foreground/10 px-4 py-2 text-sm text-primary-foreground backdrop-blur-sm">
              <Wrench className="h-4 w-4" />
              <Lightbulb className="h-4 w-4" />
              <Droplet className="h-4 w-4" />
              <span className="ml-1">Smart Campus Resource Tracker</span>
            </div>

            <h1 className="text-5xl font-bold tracking-tight text-primary-foreground sm:text-6xl lg:text-7xl">
              Fix Your Campus
              <br />
              <span className="relative inline-block">
                <span className="relative z-10">In Seconds</span>
                <span className="absolute bottom-2 left-0 right-0 h-4 bg-accent/40 -z-0" />
              </span>
            </h1>

            <p className="mt-8 text-xl text-primary-foreground/80 max-w-2xl mx-auto">
              Report broken equipment 🔧, water leaks 💧, and energy waste 💡 so your college can act fast. 
              Make your campus better, one report at a time.
            </p>

            <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
              {user ? (
                <Button variant="accent" size="xl" asChild className="group">
                  <Link to="/student">
                    Go to Dashboard
                    <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
                  </Link>
                </Button>
              ) : (
                <>
                  <Button variant="accent" size="xl" asChild className="group">
                    <Link to="/register">
                      Get Started Free
                      <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
                    </Link>
                  </Button>
                  <Button 
                    variant="hero-outline" 
                    size="xl" 
                    asChild
                    className="border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10"
                  >
                    <Link to="/login">Sign In</Link>
                  </Button>
                </>
              )}
            </div>

            {/* Quick features */}
            <div className="mt-16 grid gap-6 sm:grid-cols-3 max-w-2xl mx-auto">
              {features.map((feature, index) => (
                <div
                  key={index}
                  className="flex items-center gap-3 rounded-xl bg-primary-foreground/10 backdrop-blur-sm p-4"
                >
                  <div className="rounded-lg bg-primary-foreground/20 p-2">
                    <feature.icon className="h-5 w-5 text-primary-foreground" />
                  </div>
                  <div className="text-left">
                    <p className="font-semibold text-primary-foreground">{feature.title}</p>
                    <p className="text-sm text-primary-foreground/70">{feature.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="container mx-auto px-4 py-20">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-foreground sm:text-4xl">How It Works</h2>
          <p className="mt-4 text-lg text-muted-foreground">Three simple steps to a better campus</p>
        </div>

        <div className="grid gap-8 md:grid-cols-3 max-w-4xl mx-auto">
          {[
            { step: '1', title: 'Spot an Issue', desc: 'See a problem? Broken projector, leaky pipe, lights left on?' },
            { step: '2', title: 'Report It', desc: 'Open the app, pick the type, add location. Done in 10 seconds!' },
            { step: '3', title: 'Track Resolution', desc: 'Watch as staff is assigned and the issue gets fixed.' },
          ].map((item, index) => (
            <div key={index} className="relative text-center">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-accent text-accent-foreground text-2xl font-bold">
                {item.step}
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-2">{item.title}</h3>
              <p className="text-muted-foreground">{item.desc}</p>
              {index < 2 && (
                <div className="hidden md:block absolute top-8 left-[60%] w-[80%] border-t-2 border-dashed border-border" />
              )}
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-muted py-16">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold text-foreground mb-4">Ready to Fix Your Campus?</h2>
          <p className="text-lg text-muted-foreground mb-8">Join students making a difference every day.</p>
          <Button variant="accent" size="xl" asChild>
            <Link to="/register">
              Create Free Account
              <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-card py-8">
        <div className="container mx-auto px-4 flex flex-col items-center gap-4 sm:flex-row sm:justify-between">
          <div className="flex items-center gap-2">
            <Wrench className="h-5 w-5 text-primary" />
            <Lightbulb className="h-5 w-5 text-warning" />
            <Droplet className="h-5 w-5 text-accent" />
            <span className="font-semibold text-foreground">CampusFix</span>
          </div>
          <p className="text-sm text-muted-foreground">© 2024 CampusFix. Making campuses smarter.</p>
        </div>
      </footer>
    </div>
  );
}
