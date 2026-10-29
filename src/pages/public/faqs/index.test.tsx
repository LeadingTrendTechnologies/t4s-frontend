import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HelmetProvider } from 'react-helmet-async';
import { useGetData } from 'src/hooks/useQueryHook';
import { vi } from 'vitest';
import 'src/test/registerMocks';
import Faqs from './index';

vi.mock('src/hooks/useQueryHook', async () => {
  const actual = await vi.importActual<typeof import('src/hooks/useQueryHook')>('src/hooks/useQueryHook');
  return { ...actual, useGetData: vi.fn() };
});

const questionHeadings = {
  whatIsT4S: 'faq:questions.whatIsT4S.title',
  whereDoWeGetSupplies: 'faq:questions.whereDoWeGetSupplies.title',
  whatCanYouDoToHelp: 'faq:questions.whatCanYouDoToHelp.title',
  whatSuppliesAreBest: 'faq:questions.whatSuppliesAreBest.title',
  schoolsWeProvideTo: 'faq:questions.schoolsWeProvideTo.title',
  whatIfYouDontCarryItem: 'faq:questions.whatIfYouDontCarryItem.title',
};

const renderFaqs = () =>
  render(
    <HelmetProvider>
      <Faqs />
    </HelmetProvider>
  );

const expandQuestion = async (heading: string) => {
  await userEvent.click(screen.getByRole('button', { name: heading }));
  const accordion = screen.getByRole('button', { name: heading }).closest('.MuiAccordion-root');
  if (!accordion) {
    throw new Error(`Accordion not found for ${heading}`);
  }
  return within(accordion as HTMLElement);
};

describe('Faqs', () => {
  beforeEach(() => {
    vi.mocked(useGetData).mockReturnValue({ data: ['Lincoln'] } as ReturnType<typeof useGetData>);
  });

  it('Faqs_mount_showsHeroTitleAndContactHeading', () => {
    renderFaqs();

    expect(screen.getByRole('heading', { name: 'faq:heroTitle1' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'faq:heroTitle2' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'faq:title' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'faq:haventFoundRightHelp' })).toBeInTheDocument();
  });

  it('Faqs_mount_showsAllQuestionHeadings', () => {
    renderFaqs();

    expect(screen.getByRole('button', { name: questionHeadings.whatIsT4S })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: questionHeadings.whereDoWeGetSupplies })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: questionHeadings.whatCanYouDoToHelp })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: questionHeadings.whatSuppliesAreBest })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: questionHeadings.schoolsWeProvideTo })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: questionHeadings.whatIfYouDontCarryItem })).toBeInTheDocument();
  });

  it('Faqs_expandWhatIsT4S_showsBullets', async () => {
    renderFaqs();

    const accordion = await expandQuestion(questionHeadings.whatIsT4S);

    expect(accordion.getByText('faq:questions.whatIsT4S.bullet1')).toBeInTheDocument();
    expect(accordion.getByText('faq:questions.whatIsT4S.bullet2')).toBeInTheDocument();
    expect(accordion.getByText('faq:questions.whatIsT4S.bullet3')).toBeInTheDocument();
    expect(accordion.getByText('faq:questions.whatIsT4S.bullet4')).toBeInTheDocument();
  });

  it('Faqs_expandBestSupplies_showsSortedItems', async () => {
    renderFaqs();

    const accordion = await expandQuestion(questionHeadings.whatSuppliesAreBest);
    const items = accordion.getAllByRole('listitem');

    expect(items[0]).toHaveTextContent('Baggies (Gallon zip lock)');
    expect(items[5]).toHaveTextContent('Duct Tape');
    expect(items[6]).toHaveTextContent('Folders (Prong and No Prong)');
    expect(items[13]).toHaveTextContent('Scissors (Adult size)');
  });

  it('Faqs_schoolsLoaded_listsSchoolNames', async () => {
    vi.mocked(useGetData).mockReturnValue({
      data: ['Lincoln', 'Washington'],
    } as ReturnType<typeof useGetData>);
    renderFaqs();

    const accordion = await expandQuestion(questionHeadings.schoolsWeProvideTo);

    expect(accordion.getByText('Lincoln')).toBeInTheDocument();
    expect(accordion.getByText('Washington')).toBeInTheDocument();
  });

  it('Faqs_noSchools_showsSchoolsHeadingWithoutNames', async () => {
    vi.mocked(useGetData).mockReturnValue({} as ReturnType<typeof useGetData>);
    renderFaqs();

    const accordion = await expandQuestion(questionHeadings.schoolsWeProvideTo);

    expect(screen.getByRole('button', { name: questionHeadings.schoolsWeProvideTo })).toBeInTheDocument();
    expect(accordion.queryByRole('listitem')).not.toBeInTheDocument();
    expect(screen.queryByText('Lincoln')).not.toBeInTheDocument();
  });
});
