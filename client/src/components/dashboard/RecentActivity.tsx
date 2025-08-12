export default function RecentActivity() {
  // Mock activity data for display
  const activities = [
    {
      id: "1",
      type: "application",
      description: "Applied to Frontend Developer at TechCorp",
      time: "2 hours ago",
      icon: "fas fa-paper-plane",
      iconBg: "bg-blue-100",
      iconColor: "text-primary",
    },
    {
      id: "2",
      type: "response",
      description: "Received response from InnovateLab",
      time: "4 hours ago",
      icon: "fas fa-reply",
      iconBg: "bg-green-100",
      iconColor: "text-accent",
    },
    {
      id: "3",
      type: "matches",
      description: "Found 15 new job matches",
      time: "6 hours ago",
      icon: "fas fa-search",
      iconBg: "bg-purple-100",
      iconColor: "text-purple-600",
    },
    {
      id: "4",
      type: "cv_update",
      description: "Updated CV with new skills",
      time: "1 day ago",
      icon: "fas fa-file-edit",
      iconBg: "bg-orange-100",
      iconColor: "text-orange-600",
    },
    {
      id: "5",
      type: "campaign",
      description: "Started new campaign for Backend roles",
      time: "2 days ago",
      icon: "fas fa-rocket",
      iconBg: "bg-indigo-100",
      iconColor: "text-indigo-600",
    },
  ];

  return (
    <div className="bg-white rounded-lg shadow-sm border border-neutral-200 p-6">
      <h3 className="text-lg font-semibold text-neutral-900 mb-4">Recent Activity</h3>
      
      <div className="space-y-4">
        {activities.map((activity) => (
          <div key={activity.id} className="flex items-start space-x-3">
            <div className={`w-8 h-8 ${activity.iconBg} rounded-full flex items-center justify-center flex-shrink-0`}>
              <i className={`${activity.icon} ${activity.iconColor} text-xs`}></i>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm text-neutral-900 leading-5">{activity.description}</p>
              <p className="text-xs text-neutral-500 mt-1">{activity.time}</p>
            </div>
          </div>
        ))}
        
        <div className="pt-2 border-t border-neutral-100">
          <button className="w-full text-primary text-sm hover:underline transition-colors">
            View All Activity
          </button>
        </div>
      </div>
    </div>
  );
}
