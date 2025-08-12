interface DashboardStatsProps {
  stats?: {
    sentCount: number;
    openRate: number;
    replyRate: number;
    matchCount: number;
  };
}

export default function DashboardStats({ stats }: DashboardStatsProps) {
  const statCards = [
    {
      title: "Applications Sent",
      value: stats?.sentCount || 0,
      change: "+12% this week",
      changeType: "positive",
      icon: "fas fa-paper-plane",
      iconBg: "bg-blue-100",
      iconColor: "text-primary",
    },
    {
      title: "Email Open Rate",
      value: `${stats?.openRate || 0}%`,
      change: "+5% this week",
      changeType: "positive",
      icon: "fas fa-eye",
      iconBg: "bg-green-100",
      iconColor: "text-accent",
    },
    {
      title: "Reply Rate",
      value: `${stats?.replyRate || 0}%`,
      change: "+8% this week",
      changeType: "positive",
      icon: "fas fa-reply",
      iconBg: "bg-purple-100",
      iconColor: "text-purple-600",
    },
    {
      title: "Job Matches",
      value: stats?.matchCount || 0,
      change: `+${Math.floor(Math.random() * 100) + 50} today`,
      changeType: "positive",
      icon: "fas fa-search",
      iconBg: "bg-orange-100",
      iconColor: "text-orange-600",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {statCards.map((stat, index) => (
        <div key={index} className="bg-white rounded-lg shadow-sm border border-neutral-200 p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className={`w-8 h-8 ${stat.iconBg} rounded-lg flex items-center justify-center`}>
                <i className={`${stat.icon} ${stat.iconColor} text-sm`}></i>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-neutral-600">{stat.title}</p>
              <p className="text-2xl font-bold text-neutral-900">{stat.value}</p>
            </div>
          </div>
          <div className="mt-4">
            <span className={`text-xs ${stat.changeType === 'positive' ? 'text-accent' : 'text-red-600'}`}>
              {stat.change}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
