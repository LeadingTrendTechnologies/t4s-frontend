import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { useQueryClient } from '@tanstack/react-query';
import { useSnackbar } from 'notistack';
import {
  Alert,
  Box,
  Card,
  Container,
  IconButton,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import { PATH_DASHBOARD } from 'src/routes/paths';
import Page from 'src/components/Page';
import HeaderBreadcrumbs from 'src/components/HeaderBreadcrumbs';
import appIcons from 'src/appIcons';
import Iconify from 'src/components/Iconify';
import { MemoizedConfirmDialog } from 'src/components/ConfirmDialog';
import useAuth from 'src/hooks/useAuth';
import { QueryKey, useGetData, useInvalidateQueries, useMutateData } from 'src/hooks/useQueryHook';
import { Contact, ContactReply, deleteContact, getContact, replyToContact } from 'src/api/contacts';
import { getApiErrorMessage, isConnectionError } from 'src/utils/axios';
import { fDateTime } from 'src/utils/formatTime';
import { stripQuotedReply } from 'src/utils/quotedReply';
import { ContactDetailSkeleton } from './components/ContactDetailSkeleton';
import { ContactMessageBubble } from './components/ContactMessageBubble';

const staffUsername = (user: { preferred_username?: unknown; username?: unknown } | null) =>
  String(user?.preferred_username || user?.username || '').trim();

export default function ContactDetail() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const { enqueueSnackbar } = useSnackbar();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const invalidateInbox = useInvalidateQueries([
    QueryKey.contactList,
    QueryKey.contactUnreadCount,
  ]);
  const [reply, setReply] = useState('');
  const [pendingReply, setPendingReply] = useState<ContactReply | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [confirmButtonLoading, setConfirmButtonLoading] = useState(false);
  const { mutateAsync: sendReply, isLoading: sendingReply } = useMutateData<{ message: string }>(
    replyToContact,
    [QueryKey.contactList, QueryKey.contactUnreadCount]
  );
  const { mutateAsync: removeContact } = useMutateData<Record<string, never>>(deleteContact, [
    QueryKey.contactList,
    QueryKey.contactUnreadCount,
  ]);

  const { data: contact, isLoading, isSuccess, isError } = useGetData<Contact>(
    [QueryKey.contact, id],
    () => getContact(id),
    { enabled: Boolean(id), refetchOnMount: true, refetchInterval: 20000 }
  );

  useEffect(() => {
    if (contact) {
      void invalidateInbox();
    }
  }, [contact, invalidateInbox]);

  const onCancelDelete = () => {
    setConfirmButtonLoading(false);
    setConfirmDelete(false);
  };

  const onDelete = () => {
    if (!contact) {
      return;
    }

    setConfirmButtonLoading(true);
    removeContact({ id: contact._id })
      .then(() => {
        enqueueSnackbar('Delete success!');
        navigate(PATH_DASHBOARD.contact.list, { replace: true });
      })
      .catch((error: unknown) => {
        if (!isConnectionError(error)) {
          enqueueSnackbar(
            getApiErrorMessage(error, 'Error when trying to delete contact. Please try again.'),
            { variant: 'error' }
          );
        }
      })
      .finally(() => {
        onCancelDelete();
      });
  };

  const onReply = () => {
    const message = reply.trim();
    if (!contact || !message || sendingReply || pendingReply) {
      return;
    }

    setPendingReply({
      body: message,
      sentBy: staffUsername(user),
      direction: 'staff',
      createdAt: new Date().toISOString(),
    });
    setReply('');

    sendReply({ id: contact._id, data: { message } })
      .then((updated) => {
        queryClient.setQueryData<Contact>([QueryKey.contact, id], updated as Contact);
        setPendingReply(null);
        enqueueSnackbar('Reply sent');
      })
      .catch((error: unknown) => {
        setPendingReply(null);
        setReply(message);
        if (!isConnectionError(error)) {
          enqueueSnackbar(
            getApiErrorMessage(error, 'Error when trying to send reply. Please try again.'),
            { variant: 'error' }
          );
        }
      });
  };

  return (
    <Page title="Contact: Detail">
      <MemoizedConfirmDialog
        open={confirmDelete}
        title="Delete Contact"
        subtitle="Are you sure you want to delete this contact?"
        onConfirm={onDelete}
        onCancel={onCancelDelete}
        confirmButtonText="Delete"
        confirmButtonLoading={confirmButtonLoading}
      />
      <Container>
        <HeaderBreadcrumbs
          heading={contact?.name || 'Contact'}
          links={[
            { name: 'Dashboard', href: PATH_DASHBOARD.root },
            { name: 'Contacts', href: PATH_DASHBOARD.contact.list },
            { name: contact?.name || id },
          ]}
          action={
            contact && (
              <Tooltip title="Delete Contact">
                <IconButton
                  color="error"
                  aria-label="Delete Contact"
                  onClick={() => setConfirmDelete(true)}
                >
                  <Iconify icon={appIcons.trash} width={24} height={24} />
                </IconButton>
              </Tooltip>
            )
          }
        />
        <Box sx={{ pb: 3 }}>
          <Tooltip title="Back">
            <IconButton aria-label="Back" onClick={() => navigate(PATH_DASHBOARD.contact.list)}>
              <Iconify icon={appIcons.arrow.filled.left} width={24} height={24} />
            </IconButton>
          </Tooltip>
        </Box>

        {isLoading && !contact && <ContactDetailSkeleton />}
        {isError && <Alert severity="error">Could not load this contact.</Alert>}
        {isSuccess && !contact && <Typography>Contact not found.</Typography>}
        {contact && (
          <Stack spacing={3}>
            <Card variant="outlined" sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>
                {contact.name}
              </Typography>
              <Typography>Email: {contact.email}</Typography>
              <Typography>Phone: {contact.phone?.trim() || 'N/A'}</Typography>
              <Typography>School: {contact.school?.trim() || 'N/A'}</Typography>
              <Typography color="text.secondary" sx={{ mt: 1 }}>
                Received {fDateTime(contact.createdAt)}
              </Typography>
            </Card>

            <Card variant="outlined" sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>
                Conversation
              </Typography>
              <Stack spacing={1.5}>
                <ContactMessageBubble
                  body={contact.message}
                  sentBy={contact.name}
                  createdAt={contact.createdAt}
                  fromContact
                />
                {[...contact.replies, ...(pendingReply ? [pendingReply] : [])].map((item, index) => (
                  <ContactMessageBubble
                    key={`${item.createdAt}-${index}`}
                    body={item.direction === 'contact' ? stripQuotedReply(item.body) : item.body}
                    sentBy={item.direction === 'contact' ? contact.name : item.sentBy}
                    createdAt={item.createdAt}
                    fromContact={item.direction === 'contact'}
                  />
                ))}
              </Stack>
            </Card>

            <Card variant="outlined" sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>
                Reply
              </Typography>
              <TextField
                fullWidth
                multiline
                minRows={4}
                label="Message"
                value={reply}
                onChange={(event) => setReply(event.target.value)}
              />
              <Tooltip title="Send reply">
                <Box component="span" sx={{ display: 'inline-flex', mt: 2 }}>
                  <IconButton
                    color="primary"
                    aria-label="Send reply"
                    onClick={onReply}
                    disabled={!reply.trim() || sendingReply || Boolean(pendingReply)}
                    loading={sendingReply}
                  >
                    <Iconify icon={appIcons.send} width={24} height={24} />
                  </IconButton>
                </Box>
              </Tooltip>
            </Card>
          </Stack>
        )}
      </Container>
    </Page>
  );
}
