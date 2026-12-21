import { Box, Typography } from '@mui/material';
import { FC } from 'react';
import { fDateTime } from 'src/utils/formatTime';

interface ContactMessageBubbleProps {
  body: string;
  sentBy: string;
  createdAt: string;
  fromContact: boolean;
}

export const ContactMessageBubble: FC<ContactMessageBubbleProps> = ({
  body,
  sentBy,
  createdAt,
  fromContact,
}) => (
  <Box
    sx={{
      display: 'flex',
      justifyContent: fromContact ? 'flex-start' : 'flex-end',
    }}
  >
    <Box
      data-testid={fromContact ? 'contact-message-bubble' : 'staff-message-bubble'}
      sx={{
        maxWidth: '75%',
        px: 2,
        py: 1.5,
        borderRadius: fromContact ? '16px 16px 16px 4px' : '16px 16px 4px 16px',
        bgcolor: fromContact ? 'grey.200' : 'primary.main',
        color: fromContact ? 'text.primary' : 'primary.contrastText',
      }}
    >
      <Typography variant="subtitle2">{sentBy}</Typography>
      <Typography sx={{ whiteSpace: 'pre-wrap' }}>{body}</Typography>
      <Typography
        variant="caption"
        sx={{
          display: 'block',
          mt: 0.5,
          color: fromContact ? 'text.secondary' : 'primary.contrastText',
          opacity: fromContact ? 1 : 0.85,
        }}
      >
        {fDateTime(createdAt)}
      </Typography>
    </Box>
  </Box>
);
