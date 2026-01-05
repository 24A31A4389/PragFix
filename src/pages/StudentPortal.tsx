import { useState, useRef } from "react";
import {
  Plus,
  Wrench,
  Lightbulb,
  Droplet,
  CheckCircle,
  Clock,
  Leaf,
  CalendarClock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { IssueCard } from "@/components/issues/IssueCard";
import { NewIssueModal } from "@/components/issues/NewIssueModal";
import { useAuth } from "@/contexts/AuthContext";
import { useIssues } from "@/contexts/IssuesContext";
import { formatDistanceToNow } from "date-fns";

export default function StudentPortal() {
  const { user, profile } = useAuth();
  const { issues, isLoading, getIssuesByReporter } = useIssues();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const myReportsRef = useRef<HTMLElement>(null);

  // Use Firebase UID to filter the user's own issues
  const myIssues = user ? getIssuesByReporter(user.uid) : [];
  const myFixedIssues = myIssues.filter((i) => i.status === "fixed");
  const fixedCount = myFixedIssues.length;
  const totalSavings = myFixedIssues.reduce(
    (sum, i) => sum + (i.estimatedMoneySaved || 0),
    0
  );

  // Get issues with ETA that are in progress
  const issuesWithETA = myIssues.filter(
    (i) => i.estimatedCompletionTime && i.status !== "fixed"
  );

  const scrollToMyReports = () => {
    myReportsRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-accent border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative overflow-hidden gradient-hero py-16 lg:py-24">
        {/* Background decoration */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 h-80 w-80 rounded-full bg-accent/10 blur-3xl" />
          <div className="absolute -bottom-40 -left-40 h-80 w-80 rounded-full bg-warning/10 blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
            <div className="flex items-center gap-8 opacity-10">
              <Wrench
                className="h-32 w-32 text-primary-foreground animate-float"
                style={{ animationDelay: "0s" }}
              />
              <Lightbulb
                className="h-40 w-40 text-primary-foreground animate-float"
                style={{ animationDelay: "0.5s" }}
              />
              <Droplet
                className="h-32 w-32 text-primary-foreground animate-float"
                style={{ animationDelay: "1s" }}
              />
            </div>
          </div>
        </div>

        <div className="container relative mx-auto px-4">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-primary-foreground/10 px-4 py-1.5 text-sm text-primary-foreground">
              <span>👋</span>
              <span>Hi, {profile?.name || user?.email || "Student"}!</span>
            </div>

            <h1 className="text-4xl font-bold tracking-tight text-primary-foreground sm:text-5xl lg:text-6xl">
              Fix your campus in{" "}
              <span className="relative">
                <span className="relative z-10">10 seconds</span>
                <span className="absolute bottom-2 left-0 right-0 h-3 bg-accent/40 -z-0" />
              </span>
            </h1>

            <p className="mt-6 text-lg text-primary-foreground/80 sm:text-xl">
              Report broken devices 🔧, leaks 💧, and wasted energy 💡 so the
              college can act fast.
            </p>

            <div className="mt-8 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
              <Button
                variant="accent"
                size="xl"
                onClick={() => setIsModalOpen(true)}
                className="group"
              >
                <Plus className="mr-2 h-5 w-5 transition-transform group-hover:rotate-90" />
                New Report
              </Button>
              <Button
                variant="hero-outline"
                size="xl"
                className="border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10"
                onClick={scrollToMyReports}
              >
                View my reports
              </Button>
            </div>
          </div>

          {/* Stats */}
          <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-6 max-w-2xl mx-auto">
            <div className="flex items-center gap-3 rounded-xl bg-primary-foreground/10 backdrop-blur-sm p-4">
              <div className="rounded-lg bg-primary-foreground/20 p-2">
                <Clock className="h-5 w-5 text-primary-foreground" />
              </div>
              <div>
                <p className="text-2xl font-bold text-primary-foreground">
                  {myIssues.length}
                </p>
                <p className="text-sm text-primary-foreground/70">
                  Issues Reported
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-xl bg-primary-foreground/10 backdrop-blur-sm p-4">
              <div className="rounded-lg bg-accent/30 p-2">
                <CheckCircle className="h-5 w-5 text-accent" />
              </div>
              <div>
                <p className="text-2xl font-bold text-primary-foreground">
                  {fixedCount}
                </p>
                <p className="text-sm text-primary-foreground/70">Fixed</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-xl bg-primary-foreground/10 backdrop-blur-sm p-4">
              <div className="rounded-lg bg-accent/30 p-2">
                <Leaf className="h-5 w-5 text-accent" />
              </div>
              <div>
                <p className="text-2xl font-bold text-primary-foreground">
                  {totalSavings}
                </p>
                <p className="text-sm text-primary-foreground/70">
                  Green Points
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ETA Section - Show issues with estimated completion times */}
      {issuesWithETA.length > 0 && (
        <section className="container mx-auto px-4 py-8">
          <div className="mb-6">
            <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
              <CalendarClock className="h-5 w-5 text-primary" />
              Estimated Completion Times
            </h2>
            <p className="text-muted-foreground">
              Track when your reported issues will be resolved
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {issuesWithETA.map((issue) => (
              <div
                key={issue.id}
                className="rounded-xl border bg-card p-4 space-y-3"
              >
                <h3 className="font-medium line-clamp-1">{issue.title}</h3>
                <p className="text-sm text-muted-foreground">
                  {issue.location}
                </p>
                <div className="flex items-center gap-2 text-sm">
                  <CalendarClock className="h-4 w-4 text-primary" />
                  <span className="font-medium text-primary">
                    {issue.estimatedCompletionTime
                      ? formatDistanceToNow(
                          new Date(issue.estimatedCompletionTime),
                          { addSuffix: true }
                        )
                      : "Not set"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* My Issues Section */}
      <section ref={myReportsRef} className="container mx-auto px-4 py-12">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-foreground">My Reports</h2>
            <p className="text-muted-foreground">
              Track the status of your submitted issues
            </p>
          </div>
        </div>

        {myIssues.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {myIssues.map((issue) => (
              <IssueCard key={issue.id} issue={issue} showETA />
            ))}
          </div>
        ) : (
          <div className="rounded-xl border-2 border-dashed border-border bg-muted/50 p-12 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted">
              <Wrench className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold text-foreground">
              No reports yet
            </h3>
            <p className="mt-1 text-muted-foreground">
              Spot something broken? Report it and help improve your campus!
            </p>
            <Button
              variant="accent"
              className="mt-6"
              onClick={() => setIsModalOpen(true)}
            >
              <Plus className="mr-2 h-4 w-4" />
              Create your first report
            </Button>
          </div>
        )}

        {/* Recent Campus Issues */}
        <div className="mt-16">
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-foreground">
              Recent Campus Issues
            </h2>
            <p className="text-muted-foreground">
              See what others are reporting around campus
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {issues.slice(0, 6).map((issue) => (
              <IssueCard key={issue.id} issue={issue} showETA />
            ))}
          </div>
        </div>
      </section>

      <NewIssueModal open={isModalOpen} onOpenChange={setIsModalOpen} />
    </div>
  );
}
