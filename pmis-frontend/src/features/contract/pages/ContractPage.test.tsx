import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type {
  Contract,
  ContractPageResponse,
  ContractSearchParams,
} from '../types/contract';

import ContractPage from './ContractPage';

const { mockNavigate, mockUseAuth, mockGetContracts } = vi.hoisted(() => ({
  mockNavigate: vi.fn(),
  mockUseAuth: vi.fn(),
  mockGetContracts: vi.fn(),
}));

vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router-dom')>();

  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

vi.mock('@/features/auth/context/AuthProvider', () => ({
  useAuth: mockUseAuth,
}));

vi.mock('../api/contractApi', () => ({
  getContracts: mockGetContracts,
}));

vi.mock('../components/ContractSearch', () => ({
  default: ({
    searchParams,
    onSearchParamsChange,
    onSearch,
    onReset,
  }: {
    searchParams: {
      contractCode: string;
      contractName: string;
      contractType: string;
      status: string;
    };
    onSearchParamsChange: (params: {
      contractCode: string;
      contractName: string;
      contractType: string;
      status: string;
    }) => void;
    onSearch: () => void;
    onReset: () => void;
  }) => (
    <div>
      <input
        aria-label="계약 코드 검색"
        value={searchParams.contractCode}
        onChange={(event) =>
          onSearchParamsChange({
            ...searchParams,
            contractCode: event.target.value,
          })
        }
      />
      <input
        aria-label="계약명 검색"
        value={searchParams.contractName}
        onChange={(event) =>
          onSearchParamsChange({
            ...searchParams,
            contractName: event.target.value,
          })
        }
      />
      <button onClick={onSearch}>검색</button>
      <button onClick={onReset}>초기화</button>
    </div>
  ),
}));

vi.mock('../components/ContractList', () => ({
  default: ({
    contracts,
    onSelect,
  }: {
    contracts: Contract[];
    onSelect: (contract: Contract) => void;
  }) => (
    <div>
      {contracts.map((contract) => (
        <button
          key={contract.id}
          onClick={() => onSelect(contract)}
        >
          {contract.contractName}
        </button>
      ))}
    </div>
  ),
}));

const mockContract: Contract = {
  id: 1,
  contractCode: 'CT-2026-001',
  contractName: 'PMIS 구축 계약',
  contractType: 'PROJECT',
  status: 'ACTIVE',
  signedDate: '2026-01-01',
  startDate: '2026-01-01',
  endDate: '2026-12-31',
  currencyCode: 'KRW',
  contractAmount: 100000000,
  description: 'PMIS 구축 프로젝트 계약',
  createdAt: '2026-01-01T09:00:00',
  updatedAt: '2026-01-01T09:00:00',
};

const createPageResponse = (
  overrides: Partial<ContractPageResponse> = {},
): ContractPageResponse => ({
  content: [mockContract],
  totalElements: 1,
  totalPages: 1,
  size: 10,
  number: 0,
  sort: {
    empty: true,
    sorted: false,
    unsorted: true,
  },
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
  first: true,
  last: true,
  numberOfElements: 1,
  empty: false,
  ...overrides,
});

describe('ContractPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mockUseAuth.mockReturnValue({
      user: {
        role: 'ROLE_ADMIN',
      },
    });

    mockGetContracts.mockResolvedValue(createPageResponse());
  });

  const renderPage = () =>
    render(
      <MemoryRouter>
        <ContractPage />
      </MemoryRouter>,
    );

  it('계약 목록을 조회한다', async () => {
    renderPage();

    expect(await screen.findByText('PMIS 구축 계약')).toBeInTheDocument();

    await waitFor(() => {
      expect(mockGetContracts).toHaveBeenCalledWith({
        page: 0,
        size: 10,
      });
    });
  });

  it('검색 조건으로 계약 목록을 조회한다', async () => {
    renderPage();

    await screen.findByText('PMIS 구축 계약');

    fireEvent.change(screen.getByLabelText('계약 코드 검색'), {
      target: { value: 'CT-2026' },
    });

    fireEvent.change(screen.getByLabelText('계약명 검색'), {
      target: { value: 'PMIS' },
    });

    fireEvent.click(screen.getByRole('button', { name: '검색' }));

    await waitFor(() => {
      expect(mockGetContracts).toHaveBeenLastCalledWith({
        contractCode: 'CT-2026',
        contractName: 'PMIS',
        page: 0,
        size: 10,
      });
    });
  });

  it('검색 조건을 초기화한다', async () => {
    renderPage();

    await screen.findByText('PMIS 구축 계약');

    fireEvent.change(screen.getByLabelText('계약 코드 검색'), {
      target: { value: 'CT-2026' },
    });

    fireEvent.click(screen.getByRole('button', { name: '검색' }));

    await waitFor(() => {
      expect(mockGetContracts).toHaveBeenLastCalledWith({
        contractCode: 'CT-2026',
        page: 0,
        size: 10,
      });
    });

    fireEvent.click(screen.getByRole('button', { name: '초기화' }));

    await waitFor(() => {
      expect(mockGetContracts).toHaveBeenLastCalledWith({
        page: 0,
        size: 10,
      });
    });
  });

  it('다음 페이지로 이동한다', async () => {
    mockGetContracts.mockResolvedValue(
      createPageResponse({
        totalPages: 2,
        first: true,
        last: false,
      }),
    );

    renderPage();

    await screen.findByText('PMIS 구축 계약');

    fireEvent.click(screen.getByRole('button', { name: /다음/ }));

    await waitFor(() => {
      expect(mockGetContracts).toHaveBeenLastCalledWith({
        page: 1,
        size: 10,
      });
    });
  });

  it('이전 페이지로 이동한다', async () => {
    mockGetContracts.mockImplementation(
      async (params: ContractSearchParams) =>
        createPageResponse({
          number: params.page ?? 0,
          first: (params.page ?? 0) === 0,
          last: (params.page ?? 0) === 1,
          totalPages: 2,
        }),
    );

    renderPage();

    await screen.findByText('PMIS 구축 계약');

    fireEvent.click(screen.getByRole('button', { name: /다음/ }));

    await waitFor(() => {
      expect(mockGetContracts).toHaveBeenLastCalledWith({
        page: 1,
        size: 10,
      });
    });

    fireEvent.click(screen.getByRole('button', { name: /이전/ }));

    await waitFor(() => {
      expect(mockGetContracts).toHaveBeenLastCalledWith({
        page: 0,
        size: 10,
      });
    });
  });

  it('첫 페이지에서는 이전 버튼이 비활성화된다', async () => {
    renderPage();

    await screen.findByText('PMIS 구축 계약');

    expect(screen.getByRole('button', { name: /이전/ })).toBeDisabled();
  });

  it('마지막 페이지에서는 다음 버튼이 비활성화된다', async () => {
    renderPage();

    await screen.findByText('PMIS 구축 계약');

    expect(screen.getByRole('button', { name: /다음/ })).toBeDisabled();
  });

  it('계약을 선택하면 상세 페이지로 이동한다', async () => {
    renderPage();

    fireEvent.click(await screen.findByText('PMIS 구축 계약'));

    expect(mockNavigate).toHaveBeenCalledWith('/contract/1/detail');
  });

  it('관리자는 계약 등록 버튼을 볼 수 있다', async () => {
    renderPage();

    await screen.findByText('PMIS 구축 계약');

    expect(
      screen.getByRole('button', { name: '계약 등록' }),
    ).toBeInTheDocument();
  });

  it('관리자가 계약 등록 버튼을 클릭하면 등록 페이지로 이동한다', async () => {
    renderPage();

    fireEvent.click(
      await screen.findByRole('button', { name: '계약 등록' }),
    );

    expect(mockNavigate).toHaveBeenCalledWith('/contract/create');
  });

  it('일반 사용자는 계약 등록 버튼을 볼 수 없다', async () => {
    mockUseAuth.mockReturnValue({
      user: {
        role: 'ROLE_USER',
      },
    });

    renderPage();

    await screen.findByText('PMIS 구축 계약');

    expect(
      screen.queryByRole('button', { name: '계약 등록' }),
    ).not.toBeInTheDocument();
  });

  it('계약 조회에 실패하면 오류 메시지를 표시한다', async () => {
    mockGetContracts.mockRejectedValue(new Error('계약 목록 조회 실패'));

    renderPage();

    expect(
      await screen.findByText('계약 목록을 불러오지 못했습니다.'),
    ).toBeInTheDocument();
  });

  it('전체 계약 건수를 표시한다', async () => {
    mockGetContracts.mockResolvedValue(
      createPageResponse({
        totalElements: 25,
        totalPages: 3,
      }),
    );

    renderPage();

    await waitFor(() => {
      expect(screen.getAllByText('25')).toHaveLength(2);
    });
  });
});