import { Box, Card, Skeleton, Stack } from '@mui/material';

function BubbleSkeleton({ fromContact }: { fromContact: boolean }) {
  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: fromContact ? 'flex-start' : 'flex-end',
      }}
    >
      <Skeleton
        variant="rounded"
        width={fromContact ? '58%' : '46%'}
        height={88}
        sx={{
          maxWidth: '75%',
          borderRadius: fromContact ? '16px 16px 16px 4px' : '16px 16px 4px 16px',
        }}
      />
    </Box>
  );
}

export function ContactDetailSkeleton() {
  return (
    <Stack spacing={3} data-testid="contact-detail-skeleton">
      <Card variant="outlined" sx={{ p: 3 }}>
        <Skeleton width="42%" height={32} sx={{ mb: 1.5 }} />
        <Skeleton width="56%" />
        <Skeleton width="38%" />
        <Skeleton width="44%" />
        <Skeleton width="48%" sx={{ mt: 1 }} />
      </Card>

      <Card variant="outlined" sx={{ p: 3 }}>
        <Skeleton width={140} height={32} sx={{ mb: 2 }} />
        <Stack spacing={1.5}>
          <BubbleSkeleton fromContact />
          <BubbleSkeleton fromContact={false} />
          <BubbleSkeleton fromContact />
        </Stack>
      </Card>

      <Card variant="outlined" sx={{ p: 3 }}>
        <Skeleton width={72} height={32} sx={{ mb: 2 }} />
        <Skeleton variant="rounded" height={128} />
        <Skeleton variant="rounded" width={128} height={36} sx={{ mt: 2 }} />
      </Card>
    </Stack>
  );
}
