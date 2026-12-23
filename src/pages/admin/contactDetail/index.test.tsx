import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HelmetProvider } from 'react-helmet-async';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router';
import { Contact, deleteContact, getContact, replyToContact } from 'src/api/contacts';
import ThemeProvider from 'src/theme';
import { vi } from 'vitest';
import 'src/test/registerMocks';
import { enqueueSnackbar } from 'src/test/registerMocks';
import ContactDetail from './index';

vi.mock('src/api/contacts', () => ({
  getContact: vi.fn(),
  replyToContact: vi.fn(),
  deleteContact: vi.fn(),
}));

vi.mock('src/hooks/usePermissions', () => ({
  default: () => ({
    hasGroup: true,
    isDirector: false,
    canAccessAdminPath: () => true,
  }),
}));

vi.mock('src/hooks/useAuth', () => ({
  default: () => ({
    user: { preferred_username: 'chair' },
  }),
}));

const contact: Contact = {
  _id: 'contact-1',
  name: 'Pat Lee',
  email: 'pat@school.edu',
  school: 'Lincoln',
  phone: '',
  message: 'Need pencils',
  read: true,
  replyCount: 0,
  replies: [],
  createdAt: '2026-12-20T15:00:00.000Z',
};

const renderDetail = () => {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });

  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={['/admin/contact/contact-1']}>
        <HelmetProvider>
          <ThemeProvider>
            <Routes>
              <Route path="/admin/contact/:id" element={<ContactDetail />} />
              <Route path="/admin/contact/list" element={<div>Contact list</div>} />
            </Routes>
          </ThemeProvider>
        </HelmetProvider>
      </MemoryRouter>
    </QueryClientProvider>
  );
};

describe('ContactDetail', () => {
  beforeEach(() => {
    vi.mocked(getContact).mockReset();
    vi.mocked(replyToContact).mockReset();
    vi.mocked(deleteContact).mockReset();
    vi.mocked(enqueueSnackbar).mockReset();
    vi.mocked(getContact).mockResolvedValue(contact);
    vi.mocked(replyToContact).mockResolvedValue({
      ...contact,
      replies: [
        {
          body: 'We can help',
          sentBy: 'chair',
          direction: 'staff',
          createdAt: '2026-12-20T16:00:00.000Z',
        },
      ],
    });
    vi.mocked(deleteContact).mockResolvedValue({ message: 'Contact deleted' });
  });

  it('ContactDetail_loading_showsSkeleton', async () => {
    let resolveContact: (value: Contact) => void = () => undefined;
    vi.mocked(getContact).mockReturnValue(
      new Promise((resolve) => {
        resolveContact = resolve;
      })
    );

    const { container } = renderDetail();

    expect(screen.getByTestId('contact-detail-skeleton')).toBeInTheDocument();
    expect(container.querySelectorAll('.MuiSkeleton-root').length).toBeGreaterThan(2);
    expect(screen.queryByText('Loading contact...')).not.toBeInTheDocument();
    expect(screen.queryByText('Need pencils')).not.toBeInTheDocument();

    resolveContact(contact);

    expect(await screen.findByText('Need pencils')).toBeInTheDocument();
    expect(screen.queryByTestId('contact-detail-skeleton')).not.toBeInTheDocument();
  });

  it('ContactDetail_loaded_showsMessage', async () => {
    renderDetail();

    expect(await screen.findByText('Need pencils')).toBeInTheDocument();
    expect(screen.getByText('Email: pat@school.edu')).toBeInTheDocument();
  });

  it('ContactDetail_inboundReply_showsContactName', async () => {
    vi.mocked(getContact).mockResolvedValue({
      ...contact,
      replyCount: 1,
      replies: [
        {
          body: 'Thank you',
          sentBy: 'Pat Lee',
          direction: 'contact',
          createdAt: '2026-12-20T16:00:00.000Z',
        },
      ],
    });
    renderDetail();

    expect(await screen.findByText('Thank you')).toBeInTheDocument();
    expect(screen.getAllByText('Pat Lee').length).toBeGreaterThan(1);
    expect(screen.getAllByTestId('contact-message-bubble')).toHaveLength(2);
  });

  it('ContactDetail_quotedInboundReply_hidesQuotedHistory', async () => {
    vi.mocked(getContact).mockResolvedValue({
      ...contact,
      replyCount: 1,
      replies: [
        {
          body: [
            'test response from admin',
            '',
            'On Mon, Dec 21, 2026 at 7:38 AM Tools-4-Schools Automatic Sender <',
            'tools4schoolssend@gmail.com> wrote:',
            '',
            '> Reply from Tools-4-Schools.',
            '> Your original message:',
            '> Test message',
          ].join('\n'),
          sentBy: 'Pat Lee',
          direction: 'contact',
          createdAt: '2026-12-20T16:00:00.000Z',
        },
      ],
    });
    renderDetail();

    expect(await screen.findByText('test response from admin')).toBeInTheDocument();
    expect(screen.queryByText(/wrote:/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Your original message:/)).not.toBeInTheDocument();
  });

  it('ContactDetail_staffReply_showsStaffBubble', async () => {
    vi.mocked(getContact).mockResolvedValue({
      ...contact,
      replyCount: 1,
      replies: [
        {
          body: 'We can help',
          sentBy: 'chair',
          direction: 'staff',
          createdAt: '2026-12-20T16:00:00.000Z',
        },
      ],
    });
    renderDetail();

    expect(await screen.findByText('We can help')).toBeInTheDocument();
    expect(screen.getByText('chair')).toBeInTheDocument();
    expect(screen.getByTestId('staff-message-bubble')).toBeInTheDocument();
    expect(screen.getByTestId('contact-message-bubble')).toBeInTheDocument();
  });

  it('ContactDetail_reply_sendsMessage', async () => {
    const user = userEvent.setup();
    renderDetail();

    expect(await screen.findByText('Need pencils')).toBeInTheDocument();
    await user.type(screen.getByLabelText('Message'), 'We can help');
    await user.click(screen.getByRole('button', { name: 'Send reply' }));

    await waitFor(() =>
      expect(replyToContact).toHaveBeenCalledWith('contact-1', { message: 'We can help' })
    );
    expect(await screen.findByText('We can help')).toBeInTheDocument();
    expect(screen.getByTestId('staff-message-bubble')).toBeInTheDocument();
    expect(screen.getByLabelText('Message')).toHaveValue('');
    expect(getContact).toHaveBeenCalledTimes(1);
  });

  it('ContactDetail_reply_showsPendingBubbleBeforeSendFinishes', async () => {
    const user = userEvent.setup();
    let resolveReply: (value: Contact) => void = () => undefined;
    vi.mocked(replyToContact).mockReturnValue(
      new Promise((resolve) => {
        resolveReply = resolve;
      })
    );
    renderDetail();

    expect(await screen.findByText('Need pencils')).toBeInTheDocument();
    await user.type(screen.getByLabelText('Message'), 'We can help');
    await user.click(screen.getByRole('button', { name: 'Send reply' }));

    expect(await screen.findByText('We can help')).toBeInTheDocument();
    expect(screen.getByText('chair')).toBeInTheDocument();
    expect(screen.getByLabelText('Message')).toHaveValue('');
    expect(getContact).toHaveBeenCalledTimes(1);

    resolveReply({
      ...contact,
      replies: [
        {
          body: 'We can help',
          sentBy: 'chair',
          direction: 'staff',
          createdAt: '2026-12-20T16:00:00.000Z',
        },
      ],
    });

    await waitFor(() => expect(enqueueSnackbar).toHaveBeenCalledWith('Reply sent'));
    expect(screen.getByText('We can help')).toBeInTheDocument();
    expect(screen.getAllByTestId('staff-message-bubble')).toHaveLength(1);
  });

  it('ContactDetail_replyFails_restoresDraft', async () => {
    const user = userEvent.setup();
    vi.mocked(replyToContact).mockRejectedValue('Could not send reply');
    renderDetail();

    expect(await screen.findByText('Need pencils')).toBeInTheDocument();
    await user.type(screen.getByLabelText('Message'), 'We can help');
    await user.click(screen.getByRole('button', { name: 'Send reply' }));

    await waitFor(() =>
      expect(enqueueSnackbar).toHaveBeenCalledWith(
        'Could not send reply',
        expect.objectContaining({ variant: 'error' })
      )
    );
    expect(screen.getByLabelText('Message')).toHaveValue('We can help');
    expect(screen.queryByTestId('staff-message-bubble')).not.toBeInTheDocument();
  });

  it('ContactDetail_delete_returnsToList', async () => {
    const user = userEvent.setup();
    renderDetail();

    expect(await screen.findByText('Need pencils')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Delete Contact' }));
    await user.click(screen.getByRole('button', { name: 'Delete' }));

    await waitFor(() => expect(deleteContact).toHaveBeenCalledWith('contact-1', undefined));
    expect(await screen.findByText('Contact list')).toBeInTheDocument();
  });
});
