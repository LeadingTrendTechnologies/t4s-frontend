// hooks
import useAuth from '../hooks/useAuth';
// utils
import createAvatar from '../utils/createAvatar';
//
import Avatar, { Props as AvatarProps } from './Avatar';

// ----------------------------------------------------------------------

export default function MyAvatar({ sx, ...other }: AvatarProps) {
  const { user } = useAuth();

  const nameParts = String(user?.name ?? '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  const firstName = String(user?.given_name || nameParts[0] || '');
  const lastName = String(user?.family_name || nameParts.slice(1).join(' ') || '');
  const initials = `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  const fullName = [firstName, lastName].filter(Boolean).join(' ');

  return (
    <Avatar
      src={user?.photoURL}
      alt={fullName}
      color={user?.photoURL ? 'default' : createAvatar(firstName || fullName).color}
      sx={{ ...(initials.length > 1 && { fontSize: 15 }), ...sx }}
      {...other}
    >
      {initials}
    </Avatar>
  );
}
