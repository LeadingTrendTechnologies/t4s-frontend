import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HelmetProvider } from 'react-helmet-async';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router';
import { Contact, deleteContact, getContact, replyToContact } from 'src/api/contacts';
import ThemeProvider from 'src/theme';
import { vi } from 'vitest';
import 'src/test/registerMocks';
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
    expect(screen.getByText(/Pat Lee ·/)).toBeInTheDocument();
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
