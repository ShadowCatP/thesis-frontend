import { Avatar, AvatarFallback, AvatarImage } from '#/components/ui/avatar';
import { getUsernameFallbackText } from '#/lib/utils';

interface UserAvatarProps {
  avatarUrl?: string | null;
  username: string;
  color: string;
  size?: 'default' | 'sm' | 'lg' | 'xl' | '2xl';
  className?: string;
}

export function UserAvatar({
  avatarUrl,
  username,
  color,
  size,
  className,
}: UserAvatarProps) {
  return (
    <Avatar size={size} className={className}>
      <AvatarImage src={avatarUrl ?? undefined} />
      <AvatarFallback className="text-white" style={{ backgroundColor: color }}>
        {getUsernameFallbackText(username)}
      </AvatarFallback>
    </Avatar>
  );
}
