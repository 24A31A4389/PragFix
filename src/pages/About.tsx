import { Wrench, Lightbulb, Droplet, Sparkles, Shield, Zap, Users, TrendingUp } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

export default function About() {
  const features = [
    {
      icon: Zap,
      title: '10-Second Reporting',
      description: 'Report campus issues in under 10 seconds with our streamlined form. Just pick, type, submit.',
      color: 'text-yellow-500',
      bgColor: 'bg-yellow-100',
    },
    {
      icon: Shield,
      title: 'Anonymous Option',
      description: 'Report issues anonymously if you prefer. Your privacy is always respected.',
      color: 'text-red-500',
      bgColor: 'bg-red-100',
    },
    {
      icon: Users,
      title: 'Role-Based Access',
      description: 'Students report, admins analyze, and staff execute. Everyone plays their part.',
      color: 'text-blue-500',
      bgColor: 'bg-blue-100',
    },
    {
      icon: TrendingUp,
      title: 'Impact Tracking',
      description: 'See estimated energy and cost savings from fixed issues. Your reports make a difference.',
      color: 'text-green-500',
      bgColor: 'bg-green-100',
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <section className="relative overflow-hidden gradient-hero py-20 lg:py-32">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
            <div className="flex items-center gap-8 opacity-10">
              <Wrench className="h-32 w-32 text-primary-foreground animate-float" />
              <Lightbulb className="h-40 w-40 text-primary-foreground animate-float" style={{ animationDelay: '0.5s' }} />
              <Droplet className="h-32 w-32 text-primary-foreground animate-float" style={{ animationDelay: '1s' }} />
            </div>
          </div>
        </div>

        <div className="container relative mx-auto px-4 text-center">
          <div className="inline-flex items-center gap-1 mb-6">
            <Wrench className="h-8 w-8 text-primary-foreground" />
            <Lightbulb className="h-8 w-8 text-warning" />
            <Droplet className="h-8 w-8 text-accent" />
          </div>
          <h1 className="text-4xl font-bold text-primary-foreground sm:text-5xl lg:text-6xl">
            About CampusFix
          </h1>
          <p className="mt-6 text-xl text-primary-foreground/80 max-w-2xl mx-auto">
            A smart, student-powered platform for reporting and resolving campus issues. 
            Together, we make our campus better.
          </p>
        </div>
      </section>

      {/* Mission */}
      <section className="container mx-auto px-4 py-16">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-foreground mb-6">Our Mission</h2>
          <p className="text-lg text-muted-foreground leading-relaxed">
            CampusFix empowers students to take an active role in maintaining their campus environment. 
            By making it incredibly easy to report issues—from leaky faucets 💧 to malfunctioning equipment 🔧 
            to wasted energy 💡—we help colleges respond faster, save resources, and create a better 
            learning environment for everyone.
          </p>
        </div>
      </section>

      {/* Features */}
      <section className="bg-muted py-16">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-foreground text-center mb-12">Key Features</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature, index) => (
              <Card key={index} className="border-0 shadow-card hover:shadow-card-hover transition-shadow">
                <CardContent className="p-6 text-center">
                  <div className={`mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl ${feature.bgColor}`}>
                    <feature.icon className={`h-7 w-7 ${feature.color}`} />
                  </div>
                  <h3 className="text-lg font-semibold text-foreground mb-2">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Issue Types */}
      <section className="container mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold text-foreground text-center mb-12">What Can You Report?</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 max-w-4xl mx-auto">
          {[
            { icon: Wrench, label: 'Equipment Issues', desc: 'Projectors, computers, lab equipment', color: 'text-blue-600' },
            { icon: Lightbulb, label: 'Energy Wastage', desc: 'Lights, fans, AC left running', color: 'text-yellow-500' },
            { icon: Droplet, label: 'Water Leaks', desc: 'Dripping taps, pipe leaks', color: 'text-cyan-500' },
            { icon: Sparkles, label: 'Hygiene Issues', desc: 'Cleaning, sanitation needs', color: 'text-purple-500' },
            { icon: Wrench, label: 'Furniture', desc: 'Broken desks, chairs, fixtures', color: 'text-amber-600' },
            { icon: Shield, label: 'Security Concerns', desc: 'Safety hazards, access issues', color: 'text-red-500' },
          ].map((item, index) => (
            <div key={index} className="flex items-center gap-4 rounded-xl bg-card p-4 shadow-sm">
              <div className={`rounded-lg bg-muted p-3 ${item.color}`}>
                <item.icon className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground">{item.label}</h3>
                <p className="text-sm text-muted-foreground">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-card py-8">
        <div className="container mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-1 mb-4">
            <Wrench className="h-5 w-5 text-primary" />
            <Lightbulb className="h-5 w-5 text-warning" />
            <Droplet className="h-5 w-5 text-accent" />
          </div>
          <p className="text-muted-foreground">
            CampusFix — Making campuses smarter, together.
          </p>
        </div>
      </footer>
    </div>
  );
}
