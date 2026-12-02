import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

import CompanyPage from './CompanyPage';

import { getCompanies } from '../api/companyApi';

import type {
  Company,
  CompanyPageResponse,
} from '../types/company';

const { mockNavigate } = vi.hoisted(() => ({
  mockNavigate: vi.fn(),
}));

vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router-dom')>();

  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

vi.mock('@/features/auth/context/AuthProvider', () => ({
  useAuth: () => ({
    user: {
      id: 1,
      role: 'ROLE_ADMIN',
    },
  }),
}));

vi.mock('../api/companyApi', () => ({
  getCompanies: vi.fn(),
}));

vi.mock('../components/CompanySearch', () => ({
  default: ({
    onSearch,
    onReset,
  }: {
    onSearch: (params: {
      companyName?: string;
      countryCode?: string;
    }) => void;
    onReset: () => void;
  }) => (
    <section>
      <button
        type="button"
        onClick={() =>
          onSearch({
            companyName: '프리젼',
            countryCode: 'KOR',
          })
        }
      >
        회사 검색
      </button>

      <button type="button" onClick={onReset}>
        검색 초기화
      </button>
    </section>
  ),
}));

vi.mock('../components/CompanyList', () => ({
  default: ({
    companies,
    loading,
    onCompanyClick,
  }: {
    companies: Company[];
    loading: boolean;
    onCompanyClick: (company: Company) => void;
  }) => (
    <section>
      {loading && <div role="status">회사 목록 로딩 중</div>}

      {companies.map((company) => (
        <button
          key={company.id}
          type="button"
          onClick={() => onCompanyClick(company)}
        >
          {company.companyName}
        </button>
      ))}
    </section>
  ),
}));

const mockCompany: Company = {
  id: 1,
  companyCode: 'COMP-001',
  companyName: '프리젼소프트',
  legalName: '주식회사 프리젼소프트',
  businessRegistrationNumber: '123-45-67890',
  countryCode: 'KOR',
  website: 'https://example.com',
  status: 'ACTIVE',
  description: '내부 법인',
  createdAt: '2026-01-01T09:00:00',
  updatedAt: '2026-01-02T09:00:00',
};

const mockCompanyPage: CompanyPageResponse = {
  content: [mockCompany],
  pageable: {
    offset: 0,
    sort: {
      empty: true,
      sorted: false,
      unsorted: true,
    },
    paged: true,
    pageNumber: 0,
    pageSize: 10,
    unpaged: false,
  },
  totalElements: 1,
  totalPages: 1,
  size: 10,
  number: 0,
  sort: {
    empty: true,
    sorted: false,
    unsorted: true,
  },
  first: true,
  last: true,
  numberOfElements: 1,
  empty: false,
};

function createPageResponse(
  content: Company[],
  number: number,
  totalPages: number,
  totalElements: number,
): CompanyPageResponse {
  return {
    ...mockCompanyPage,
    content,
    number,
    totalPages,
    totalElements,
    first: number === 0,
    last: number === totalPages - 1,
    numberOfElements: content.length,
    empty: content.length === 0,
    pageable: {
      ...mockCompanyPage.pageable,
      offset: number * 10,
      pageNumber: number,
    },
  };
}

function renderPage() {
  return render(
    <MemoryRouter initialEntries={['/company']}>
      <CompanyPage />
    </MemoryRouter>,
  );
}

describe('CompanyPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    vi.mocked(getCompanies).mockResolvedValue(mockCompanyPage);
  });

  it('최초 진입 시 회사 목록을 조회하고 표시한다', async () => {
    renderPage();

    expect(
      await screen.findByRole('button', { name: '프리젼소프트' }),
    ).toBeInTheDocument();

    expect(getCompanies).toHaveBeenCalledWith({
      companyCode: undefined,
      companyName: undefined,
      businessRegistrationNumber: undefined,
      countryCode: undefined,
      status: undefined,
      page: 0,
      size: 10,
    });

    expect(screen.getAllByText('1').length).toBeGreaterThan(0);
  });

  it('회사 검색 시 검색 조건과 첫 페이지를 전달한다', async () => {
    renderPage();

    await screen.findByRole('button', { name: '프리젼소프트' });

    fireEvent.click(
      screen.getByRole('button', { name: '회사 검색' }),
    );

    await waitFor(() => {
      expect(getCompanies).toHaveBeenLastCalledWith({
        companyName: '프리젼',
        countryCode: 'KOR',
        page: 0,
        size: 10,
      });
    });
  });

  it('검색 초기화 시 기본 검색 조건으로 다시 조회한다', async () => {
    renderPage();

    await screen.findByRole('button', { name: '프리젼소프트' });

    fireEvent.click(
      screen.getByRole('button', { name: '검색 초기화' }),
    );

    await waitFor(() => {
      expect(getCompanies).toHaveBeenLastCalledWith({
        companyCode: undefined,
        companyName: undefined,
        businessRegistrationNumber: undefined,
        countryCode: undefined,
        status: undefined,
        page: 0,
        size: 10,
      });
    });
  });

  it('다음 버튼을 누르면 다음 페이지를 조회한다', async () => {
    vi.mocked(getCompanies).mockResolvedValue(
      createPageResponse([mockCompany], 0, 2, 11),
    );

    renderPage();

    await screen.findByRole('button', { name: '프리젼소프트' });

    fireEvent.click(
      screen.getByRole('button', { name: '다음' }),
    );

    await waitFor(() => {
      expect(getCompanies).toHaveBeenLastCalledWith({
        companyCode: undefined,
        companyName: undefined,
        businessRegistrationNumber: undefined,
        countryCode: undefined,
        status: undefined,
        page: 1,
        size: 10,
      });
    });
  });

  it('이전 버튼을 누르면 이전 페이지를 조회한다', async () => {
    vi.mocked(getCompanies)
      .mockResolvedValueOnce(
        createPageResponse([mockCompany], 0, 2, 11),
      )
      .mockResolvedValue(
        createPageResponse([mockCompany], 1, 2, 11),
      );

    renderPage();

    await screen.findByRole('button', { name: '프리젼소프트' });

    fireEvent.click(
      screen.getByRole('button', { name: '다음' }),
    );

    await waitFor(() => {
      expect(getCompanies).toHaveBeenLastCalledWith(
        expect.objectContaining({ page: 1 }),
      );
    });

    fireEvent.click(
      screen.getByRole('button', { name: '이전' }),
    );

    await waitFor(() => {
      expect(getCompanies).toHaveBeenLastCalledWith(
        expect.objectContaining({ page: 0 }),
      );
    });
  });

  it('첫 페이지에서는 이전 버튼을 비활성화한다', async () => {
    renderPage();

    await screen.findByRole('button', { name: '프리젼소프트' });

    expect(
      screen.getByRole('button', { name: '이전' }),
    ).toBeDisabled();
  });

  it('마지막 페이지에서는 다음 버튼을 비활성화한다', async () => {
    renderPage();

    await screen.findByRole('button', { name: '프리젼소프트' });

    expect(
      screen.getByRole('button', { name: '다음' }),
    ).toBeDisabled();
  });

  it('회사 선택 시 회사 상세 페이지로 이동한다', async () => {
    renderPage();

    fireEvent.click(
      await screen.findByRole('button', { name: '프리젼소프트' }),
    );

    expect(mockNavigate).toHaveBeenCalledWith(
      '/company/1/detail',
    );
  });

  it('회사 목록 조회 실패 시 오류 메시지를 표시한다', async () => {
    vi.mocked(getCompanies).mockRejectedValue(
      new Error('Backend error'),
    );

    const consoleError = vi
      .spyOn(console, 'error')
      .mockImplementation(() => {});

    renderPage();

    expect(
      await screen.findByRole('alert'),
    ).toHaveTextContent('회사 목록을 불러오지 못했습니다.');

    expect(
      screen.queryByRole('button', { name: '다음' }),
    ).not.toBeInTheDocument();

    consoleError.mockRestore();
  });

  it('전체 회사 수를 표시한다', async () => {
    vi.mocked(getCompanies).mockResolvedValue(
      createPageResponse([mockCompany], 0, 2, 11),
    );

    renderPage();

    await screen.findByRole('button', { name: '프리젼소프트' });

    expect(
      screen.getAllByText('11'),
    ).toHaveLength(2);
  });
});