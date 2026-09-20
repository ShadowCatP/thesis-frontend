import { useCurrentUser } from '#/api/auth';
import { useFollowUser, useUnfollowUser } from '#/api/users';
import { Button } from '../ui/button';

interface FollowButtonProps {
  streamOwnerId: string;
  isFollowing: boolean;
}

export const FollowButton = ({
  streamOwnerId,
  isFollowing,
}: FollowButtonProps) => {
  const { data: currentUser } = useCurrentUser();
  const follow = useFollowUser();
  const unfollow = useUnfollowUser();

  if (!currentUser) return null; // ? Probably instead of not rendering there should be a popup with login in

  return (
    <Button
      variant={isFollowing ? 'destructiveOnHover' : 'default'}
      onClick={() =>
        isFollowing
          ? unfollow.mutate(streamOwnerId)
          : follow.mutate(streamOwnerId)
      }
      disabled={unfollow.isPending || follow.isPending}
    >
      {isFollowing ? (
        <>
          <span className="group-hover/button:hidden">Following</span>
          <span className="hidden group-hover/button:inline">Unfollow</span>
        </>
      ) : (
        'Follow'
      )}
    </Button>
  );
};
