import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HelmetProvider } from 'react-helmet-async';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router';
import { ContactListItem, deleteContact, getContactList } from 'src/api/contacts';
import ThemeProvider from 'src/theme';
import { vi } from 'vitest';
import 'src/test/registerMocks';
import ContactList from './index';

class ResizeObserverStub {
  observe() {
    return undefined;
  }

  unobserve() {
    return undefined;
  }

  disconnect() {
    return undefined;
  }
}

vi.stubGlobal('ResizeObserver', ResizeObserverStub);

vi.mock('src/api/contacts', () => ({
  getContactList: vi.fn(),
  deleteContact: vi.fn(),
}));

vi.mock('src/hooks/usePermissions', () => ({
  default: () => ({
    hasGroup: true,
    isDirector: false,
    canAccessAdminPath: () => true,
  }),
}));

const contact: ContactListItem = {
  _id: 'contact-1',
  name: 'Pat Lee',
  email: 'pat@school.edu',
  school: 'Lincoln',
  phone: '',
  message: 'Need pencils',
  read: false,
  replyCount: 0,
  createdAt: '2026-12-20T15:00:00.000Z',
};

const renderList = () => {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });

  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter>
        <HelmetProvider>
          <ThemeProvider>
            <ContactList />
          </ThemeProvider>
        </HelmetProvider>
      </MemoryRouter>
    </QueryClientProvider>
  );
};

describe('ContactList', () => {
  beforeEach(() => {
    vi.mocked(getContactList).mockReset();
    vi.mocked(deleteContact).mockReset();
    vi.mocked(getContactList).mockResolvedValue([contact]);
    vi.mocked(deleteContact).mockResolvedValue({ message: 'Contact deleted' });
  });

  it('ContactList_loaded_showsUnreadContact', async () => {
    renderList();

    expect(await screen.findByText('Pat Lee')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Unread' })).toBeInTheDocument();
    expect(screen.getByText('Need pencils')).toBeInTheDocument();
  });

  it('ContactList_loadFails_showsError', async () => {
    vi.mocked(getContactList).mockRejectedValue({ error: 'Unauthorized' });
    renderList();

    expect(await screen.findByRole('alert')).toHaveTextContent('Unauthorized');
    expect(screen.queryByText('Pat Lee')).not.toBeInTheDocument();
  });

  it('ContactList_delete_confirmsAndRemoves', async () => {
    const user = userEvent.setup();
    renderList();

    expect(await screen.findByText('Pat Lee')).toBeInTheDocument();
    const moreButton = screen
      .getAllByRole('button')
      .find((button) => button.querySelector('[data-icon="eva:more-vertical-fill"]'));
    expect(moreButton).toBeTruthy();
    await user.click(moreButton!);
    await user.click(await screen.findByText('Delete'));
    await user.click(screen.getByRole('button', { name: 'Delete' }));

    await waitFor(() => expect(deleteContact).toHaveBeenCalledWith('contact-1', undefined));
  });
});
