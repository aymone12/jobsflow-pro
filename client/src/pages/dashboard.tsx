import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import Header from "@/components/layout/Header";
import DashboardStats from "@/components/dashboard/DashboardStats";
import QuickActions from "@/components/dashboard/QuickActions";
import RecentMatches from "@/components/dashboard/RecentMatches";
import ActiveCampaigns from "@/components/dashboard/ActiveCampaigns";
import ProfileWidget from "@/components/dashboard/ProfileWidget";
import CVStatus from "@/components/dashboard/CVStatus";
import RecentActivity from "@/components/dashboard/RecentActivity";
import CVUploadModal from "@/components/modals/CVUploadModal";
import type { JobMatch, Campaign, CV, Job } from "@shared/schema";

export default function Dashboard() {
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  
  const { user, profile, stats, isLoading } = useAuth();

  const { data: jobMatches } = useQuery<(JobMatch & { job: Job | null })[]>({
    queryKey: ["/api/job-matches"],
  });

  const { data: campaigns } = useQuery<Campaign[]>({
    queryKey: ["/api/campaigns"],
  });

  const { data: cvs } = useQuery<CV[]>({
    queryKey: ["/api/cvs"],
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-neutral-50">
        <Header />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="animate-pulse">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="bg-white rounded-lg shadow-sm border border-neutral-200 p-6">
                  <div className="h-16 bg-gray-200 rounded"></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-50">
      <Header user={user} />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <DashboardStats stats={stats} />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content Area */}
          <div className="lg:col-span-2 space-y-8">
            <QuickActions onOpenCVUpload={() => setIsUploadModalOpen(true)} />
            <RecentMatches matches={jobMatches} />
            <ActiveCampaigns campaigns={campaigns} />
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <ProfileWidget user={user} profile={profile} />
            <CVStatus cvs={cvs} />
            <RecentActivity />
          </div>
        </div>
      </div>

      <CVUploadModal 
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
      />
    </div>
  );
}
