import { Button } from "@/components/ui/button";

interface QuickActionsProps {
  onOpenCVUpload: () => void;
}

export default function QuickActions({ onOpenCVUpload }: QuickActionsProps) {
  const actions = [
    {
      title: "Upload CV",
      description: "Upload and parse your resume",
      icon: "fas fa-file-upload",
      iconBg: "bg-blue-100",
      iconColor: "text-primary",
      hoverBg: "hover:bg-blue-50",
      hoverBorder: "hover:border-primary",
      onClick: onOpenCVUpload,
    },
    {
      title: "Add Job Source",
      description: "Scrape jobs from career pages",
      icon: "fas fa-globe",
      iconBg: "bg-green-100",
      iconColor: "text-accent",
      hoverBg: "hover:bg-green-50",
      hoverBorder: "hover:border-accent",
      onClick: () => console.log("Add job source"),
    },
    {
      title: "Start Campaign",
      description: "Begin automated applications",
      icon: "fas fa-rocket",
      iconBg: "bg-purple-100",
      iconColor: "text-purple-600",
      hoverBg: "hover:bg-purple-50",
      hoverBorder: "hover:border-purple-600",
      onClick: () => console.log("Start campaign"),
    },
    {
      title: "CV Tools",
      description: "Fix and optimize your CV",
      icon: "fas fa-tools",
      iconBg: "bg-orange-100",
      iconColor: "text-orange-600",
      hoverBg: "hover:bg-orange-50",
      hoverBorder: "hover:border-orange-600",
      onClick: () => console.log("CV tools"),
    },
  ];

  return (
    <div className="bg-white rounded-lg shadow-sm border border-neutral-200 p-6">
      <h2 className="text-lg font-semibold text-neutral-900 mb-6">Quick Actions</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {actions.map((action, index) => (
          <button
            key={index}
            onClick={action.onClick}
            className={`flex items-center p-4 border-2 border-dashed border-neutral-300 rounded-lg transition-all group ${action.hoverBorder} ${action.hoverBg}`}
          >
            <div className="flex-shrink-0">
              <div className={`w-10 h-10 ${action.iconBg} rounded-lg flex items-center justify-center transition-all group-hover:scale-110`}>
                <i className={`${action.icon} ${action.iconColor} transition-all`}></i>
              </div>
            </div>
            <div className="ml-4 text-left">
              <p className="text-sm font-medium text-neutral-900">{action.title}</p>
              <p className="text-xs text-neutral-600">{action.description}</p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
