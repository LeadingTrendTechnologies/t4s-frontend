import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { sendContactEmail } from 'src/api/email';
import { useGetData } from 'src/hooks/useQueryHook';
import { vi } from 'vitest';
import 'src/test/registerMocks';
import { ContactForm } from './ContactForm';

vi.mock('src/hooks/useQueryHook', async () => {
  const actual = await vi.importActual<typeof import('src/hooks/useQueryHook')>('src/hooks/useQueryHook');
  return { ...actual, useGetData: vi.fn() };
});

vi.mock('src/api/email', () => ({
  sendContactEmail: vi.fn(),
}));

const validContact = {
  name: 'Ada Lovelace',
  email: 'ada@school.edu',
  school: 'Lincoln',
  message: 'Need supplies',
};

const renderForm = (title: React.ReactNode = 'Write to us') => render(<ContactForm title={title} />);

const submitForm = () => userEvent.click(screen.getByRole('button', { name: 'contact:form.submitNow' }));

const fillContact = async ({
  name = validContact.name,
  email = validContact.email,
  school = validContact.school,
  message = validContact.message,
}: {
  name?: string;
  email?: string;
  school?: string;
  message?: string;
} = {}) => {
  if (name) {
    await userEvent.type(screen.getByRole('textbox', { name: 'common:user.name' }), name);
  }
  if (email) {
    await userEvent.type(screen.getByRole('textbox', { name: 'common:user.email' }), email);
  }
  if (school) {
    await userEvent.click(screen.getByRole('combobox', { name: /common:school/ }));
    await userEvent.click(await screen.findByRole('option', { name: school }));
  }
  if (message) {
    await userEvent.type(screen.getByRole('textbox', { name: 'contact:form.enterMessage' }), message);
  }
};

describe('ContactForm', () => {
  beforeEach(() => {
    vi.mocked(useGetData).mockReturnValue({ data: ['Lincoln'] } as ReturnType<typeof useGetData>);
    vi.mocked(sendContactEmail).mockReset();
    vi.mocked(sendContactEmail).mockResolvedValue({} as Awaited<ReturnType<typeof sendContactEmail>>);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('ContactForm_stringTitle_showsHeading', () => {
    renderForm('Write to us');

    expect(screen.getByRole('heading', { name: 'Write to us' })).toBeInTheDocument();
  });

  it('ContactForm_emptyName_showsNameError', async () => {
    renderForm();
    await fillContact({ name: '' });

    await submitForm();

    expect(await screen.findByText('contact:form.validation.name')).toBeInTheDocument();
    expect(sendContactEmail).not.toHaveBeenCalled();
  });

  it('ContactForm_emptyEmail_showsEmailRequired', async () => {
    renderForm();
    await fillContact({ email: '' });

    await submitForm();

    expect(await screen.findByText('contact:form.validation.email')).toBeInTheDocument();
    expect(sendContactEmail).not.toHaveBeenCalled();
  });

  it('ContactForm_invalidEmail_showsEmailStructureError', async () => {
    renderForm();
    await fillContact({ email: 'not-an-email' });

    await submitForm();

    expect(await screen.findByText('contact:form.validation.emailStructure')).toBeInTheDocument();
    expect(sendContactEmail).not.toHaveBeenCalled();
  });

  it('ContactForm_emptySchool_showsSchoolError', async () => {
    renderForm();
    await fillContact({ school: '' });

    await submitForm();

    expect(await screen.findByText('contact:form.validation.school')).toBeInTheDocument();
    expect(sendContactEmail).not.toHaveBeenCalled();
  });

  it('ContactForm_emptyMessage_showsMessageError', async () => {
    renderForm();
    await fillContact({ message: '' });

    await submitForm();

    expect(await screen.findByText('contact:form.validation.message')).toBeInTheDocument();
    expect(sendContactEmail).not.toHaveBeenCalled();
  });

  it('ContactForm_schoolsLoaded_listsSchoolsAndOther', async () => {
    renderForm();

    await userEvent.click(screen.getByRole('combobox', { name: /common:school/ }));

    expect(await screen.findByRole('option', { name: 'Lincoln' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'common:other' })).toBeInTheDocument();
  });

  it('ContactForm_typedPhone_formatsNumber', async () => {
    renderForm();
    const phone = screen.getByRole('textbox', { name: 'common:user.phone' });

    await userEvent.type(phone, '1234567890');

    expect(phone).toHaveValue('(123) 456-7890');
  });

  it('ContactForm_validSubmission_sendsEmailAndShowsSuccess', async () => {
    renderForm();
    await fillContact({
      name: 'Ada Lovelace',
      email: 'ada@school.edu',
      school: 'Lincoln',
      message: 'Need supplies',
    });

    await submitForm();

    await waitFor(() =>
      expect(sendContactEmail).toHaveBeenCalledWith({
        name: 'Ada Lovelace',
        email: 'ada@school.edu',
        school: 'Lincoln',
        phone: '',
        message: 'Need supplies',
      })
    );
    expect(screen.getByRole('textbox', { name: 'common:user.name' })).toHaveValue('');
    expect(screen.getByText('contact:form.snackbarSuccess')).toBeInTheDocument();
  });

  it('ContactForm_sendFails_showsErrorAlert', async () => {
    vi.mocked(sendContactEmail).mockRejectedValue(new Error('network down'));
    renderForm();
    await fillContact({
      name: 'Ada Lovelace',
      email: 'ada@school.edu',
      school: 'Lincoln',
      message: 'Need supplies',
    });

    await submitForm();

    expect(await screen.findByText('network down')).toBeInTheDocument();
    expect(screen.queryByText('contact:form.snackbarSuccess')).not.toBeInTheDocument();
  });

  it('ContactForm_unmountedBeforeFailure_skipsErrorUpdate', async () => {
    let rejectSend: (error: Error) => void = () => undefined;
    vi.mocked(sendContactEmail).mockImplementation(
      () =>
        new Promise((_resolve, reject) => {
          rejectSend = reject;
        })
    );
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const view = renderForm();
    await fillContact({
      name: 'Ada Lovelace',
      email: 'ada@school.edu',
      school: 'Lincoln',
      message: 'Need supplies',
    });

    const pendingSubmit = submitForm();
    await waitFor(() => expect(sendContactEmail).toHaveBeenCalledTimes(1));
    view.unmount();
    await act(async () => {
      rejectSend(new Error('network down'));
      await pendingSubmit;
    });

    expect(errorSpy).not.toHaveBeenCalled();
    errorSpy.mockRestore();
  });

  it('ContactForm_clickaway_keepsSuccessMessage', async () => {
    renderForm();
    await fillContact({
      name: 'Ada Lovelace',
      email: 'ada@school.edu',
      school: 'Lincoln',
      message: 'Need supplies',
    });
    await submitForm();
    expect(await screen.findByText('contact:form.snackbarSuccess')).toBeInTheDocument();

    await userEvent.click(document.body);

    expect(screen.getByText('contact:form.snackbarSuccess')).toBeInTheDocument();
  });

  it('ContactForm_autoHideElapsed_hidesSuccessMessage', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    renderForm();
    await fillContact({
      name: 'Ada Lovelace',
      email: 'ada@school.edu',
      school: 'Lincoln',
      message: 'Need supplies',
    });
    await submitForm();
    expect(await screen.findByText('contact:form.snackbarSuccess')).toBeInTheDocument();

    await act(async () => {
      await vi.advanceTimersByTimeAsync(5000);
    });
    await act(async () => {
      await vi.advanceTimersByTimeAsync(300);
    });

    expect(screen.queryByText('contact:form.snackbarSuccess')).not.toBeInTheDocument();
  });
});
