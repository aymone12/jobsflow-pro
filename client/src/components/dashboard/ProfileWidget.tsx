import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Link } from "wouter";

interface ProfileWidgetProps {
  user?: {
    firstName?: string;
    lastName?: string;
    email?: string;
    profileImageUrl?: string;
  };
  profile?: {
    phone?: string;
    preferredLanguages?: string[];
    preferredCountries?: string[];
    skills?: string[];
  };
}

export default function ProfileWidget({ user, profile }: ProfileWidgetProps) {
  const calculateProfileCompleteness = () => {
    let completeness = 0;
    const totalFields = 6;
    
    if (user?.firstName) completeness++;
    if (user?.email) completeness++;
    if (profile?.phone) completeness++;
    if (profile?.preferredLanguages?.length) completeness++;
    if (profile?.preferredCountries?.length) completeness++;
    if (profile?.skills?.length) completeness++;
    
    return Math.round((completeness / totalFields) * 100);
  };

  const profileComplete = calculateProfileCompleteness();

  const getInitials = (firstName?: string, lastName?: string) => {
    return `${firstName?.charAt(0) || ''}${lastName?.charAt(0) || ''}`.toUpperCase() || 'U';
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-neutral-200 p-6">
      <h3 className="text-lg font-semibold text-neutral-900 mb-4">Profile Overview</h3>
      
      <div className="space-y-4">
        <div className="flex items-center space-x-3">
          <Avatar className="w-12 h-12">
            <AvatarImage 
              src={user?.profileImageUrl || "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&auto=format&fit=crop&w=48&h=48"} 
              alt="Profile picture" 
            />
            <AvatarFallback>
              {getInitials(user?.firstName, user?.lastName)}
            </AvatarFallback>
          </Avatar>
          <div>
            <p className="font-medium text-neutral-900">
              {user?.firstName ? `${user.firstName} ${user.lastName || ''}`.trim() : 'Your Name'}
            </p>
            <p className="text-sm text-neutral-600">
              {profile?.skills?.length ? 
                `${profile.skills[0]} Developer` : 
                'Add your skills'
              }
            </p>
          </div>
        </div>
        
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-neutral-600">Profile Completeness</span>
            <span className="text-neutral-900 font-medium">{profileComplete}%</span>
          </div>
          <Progress value={profileComplete} className="w-full h-2" />
        </div>

        <div className="pt-4 space-y-2">
          {profile?.preferredCountries && profile.preferredCountries.length > 0 && (
            <div className="flex items-center text-sm">
              <i className="fas fa-map-marker-alt text-neutral-500 w-4"></i>
              <span className="text-neutral-600 ml-2">
                {profile?.preferredCountries?.slice(0, 2).join(', ')}
                {(profile?.preferredCountries?.length || 0) > 2 && ` +${(profile?.preferredCountries?.length || 0) - 2} more`}
              </span>
            </div>
          )}
          
          {profile?.preferredLanguages && profile.preferredLanguages.length > 0 && (
            <div className="flex items-center text-sm">
              <i className="fas fa-language text-neutral-500 w-4"></i>
              <span className="text-neutral-600 ml-2">
                {profile?.preferredLanguages?.slice(0, 3).join(', ')}
                {(profile?.preferredLanguages?.length || 0) > 3 && ` +${(profile?.preferredLanguages?.length || 0) - 3} more`}
              </span>
            </div>
          )}
          
          <div className="flex items-center text-sm">
            <i className="fas fa-envelope text-neutral-500 w-4"></i>
            <span className="text-neutral-600 ml-2">{user?.email || 'Add email'}</span>
          </div>
        </div>

        <Link href="/profile">
          <Button className="w-full bg-neutral-100 text-neutral-700 hover:bg-neutral-200 transition-colors">
            <i className="fas fa-edit mr-2"></i>Edit Profile
          </Button>
        </Link>
      </div>
    </div>
  );
}
