import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import {
  MemoryRouter,
  Route,
  Routes,
} from 'react-router-dom';

import OrganizationPage from './OrganizationPage';

import { getOrganizations } from '../api/organizationApi';

import type { Organization } from '../types/organization';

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

vi.mock('../api/organizationApi', () => ({
  getOrganizations: vi.fn(),
}));

vi.mock('../components/OrganizationSearch', () => ({
  default: ({
    onSearchParamsChange,
    onSearch,
    onReset,
  }: {
    searchParams: {
      keyword: string;
      organizationType: string;
      status: string;
    };
    onSearchParamsChange: (params: {
      keyword: string;
      organizationType: string;
      status: string;
    }) => void;
    onSearch: () => void;
    onReset: () => void;
  }) => (
    <section>
      <button
        type="button"
        onClick={() =>
          onSearchParamsChange({
            keyword: '개발',
            organizationType: '',
            status: '',
          })
        }
      >
        키워드 검색 조건 입력
      </button>

      <button
        type="button"
        onClick={() =>
          onSearchParamsChange({
            keyword: '',
            organizationType: 'DIVISION',
            status: '',
          })
        }
      >
        조직 유형 검색 조건 입력
      </button>

      <button
        type="button"
        onClick={() =>
          onSearchParamsChange({
            keyword: '',
            organizationType: '',
            status: 'INACTIVE',
          })
        }
      >
        상태 검색 조건 입력
      </button>

      <button type="button" onClick={onSearch}>
        조직 검색
      </button>

      <button type="button" onClick={onReset}>
        검색 초기화
      </button>
    </section>
  ),
}));

vi.mock('../components/OrganizationList', () => ({
  default: ({
    organizations,
    onSelect,
  }: {
    organizations: Organization[];
    onSelect: (organization: Organization) => void;
  }) => (
    <section>
      {organizations.map((organization) => (
        <button
          key={organization.id}
          type="button"
          onClick={() => onSelect(organization)}
        >
          {organization.organizationName}
        </button>
      ))}
    </section>
  ),
}));

const mockOrganizations: Organization[] = [
  {
    id: 10,
    companyId: 1,
    companyCode: 'COMP-001',
    companyName: '프리젼소프트',
    organizationCode: 'ORG-001',
    organizationName: '개발본부',
    organizationType: 'DIVISION',
    parentOrganizationId: null,
    parentOrganizationName: null,
    managerUserId: 100,
    managerName: '홍길동',
    status: 'ACTIVE',
    effectiveFrom: '2026-01-01',
    effectiveTo: null,
    description: '개발 조직',
    createdAt: '2026-01-01T09:00:00',
    updatedAt: '2026-01-02T09:00:00',
  },
  {
    id: 20,
    companyId: 1,
    companyCode: 'COMP-001',
    companyName: '프리젼소프트',
    organizationCode: 'ORG-002',
    organizationName: '운영팀',
    organizationType: 'TEAM',
    parentOrganizationId: 10,
    parentOrganizationName: '개발본부',
    managerUserId: null,
    managerName: null,
    status: 'INACTIVE',
    effectiveFrom: '2026-02-01',
    effectiveTo: null,
    description: '운영 조직',
    createdAt: '2026-02-01T09:00:00',
    updatedAt: '2026-02-02T09:00:00',
  },
];

function renderPage(companyId = '1') {
  return render(
    <MemoryRouter
      initialEntries={[`/company/${companyId}/organizations`]}
    >
      <Routes>
        <Route
          path="/company/:companyId/organizations"
          element={<OrganizationPage />}
        />
      </Routes>
    </MemoryRouter>,
  );
}

describe('OrganizationPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    vi.mocked(getOrganizations).mockResolvedValue(
      mockOrganizations,
    );
  });

  it('최초 진입 시 회사별 조직 목록을 조회하고 표시한다', async () => {
    renderPage();

    expect(
      await screen.findByRole('button', { name: '개발본부' }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole('button', { name: '운영팀' }),
    ).toBeInTheDocument();

    expect(getOrganizations).toHaveBeenCalledWith(1);

    expect(
      screen.getByText('조회 결과 2건'),
    ).toBeInTheDocument();
  });

  it('키워드 검색 시 조직명과 조직 코드로 필터링한다', async () => {
    renderPage();

    await screen.findByRole('button', { name: '개발본부' });

    fireEvent.click(
      screen.getByRole('button', {
        name: '키워드 검색 조건 입력',
      }),
    );

    fireEvent.click(
      screen.getByRole('button', { name: '조직 검색' }),
    );

    expect(
      screen.getByRole('button', { name: '개발본부' }),
    ).toBeInTheDocument();

    expect(
      screen.queryByRole('button', { name: '운영팀' }),
    ).not.toBeInTheDocument();

    expect(screen.getByText('조회 결과 1건')).toBeInTheDocument();
  });

  it('조직 유형으로 검색한다', async () => {
    renderPage();

    await screen.findByRole('button', { name: '개발본부' });

    fireEvent.click(
      screen.getByRole('button', {
        name: '조직 유형 검색 조건 입력',
      }),
    );

    fireEvent.click(
      screen.getByRole('button', { name: '조직 검색' }),
    );

    expect(
      screen.getByRole('button', { name: '개발본부' }),
    ).toBeInTheDocument();

    expect(
      screen.queryByRole('button', { name: '운영팀' }),
    ).not.toBeInTheDocument();
  });

  it('조직 상태로 검색한다', async () => {
    renderPage();

    await screen.findByRole('button', { name: '개발본부' });

    fireEvent.click(
      screen.getByRole('button', {
        name: '상태 검색 조건 입력',
      }),
    );

    fireEvent.click(
      screen.getByRole('button', { name: '조직 검색' }),
    );

    expect(
      screen.getByRole('button', { name: '운영팀' }),
    ).toBeInTheDocument();

    expect(
      screen.queryByRole('button', { name: '개발본부' }),
    ).not.toBeInTheDocument();
  });

  it('검색 초기화 시 전체 조직을 다시 표시한다', async () => {
    renderPage();

    await screen.findByRole('button', { name: '개발본부' });

    fireEvent.click(
      screen.getByRole('button', {
        name: '키워드 검색 조건 입력',
      }),
    );

    fireEvent.click(
      screen.getByRole('button', { name: '조직 검색' }),
    );

    expect(
      screen.queryByRole('button', { name: '운영팀' }),
    ).not.toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: '검색 초기화' }),
    );

    expect(
      screen.getByRole('button', { name: '개발본부' }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole('button', { name: '운영팀' }),
    ).toBeInTheDocument();

    expect(screen.getByText('조회 결과 2건')).toBeInTheDocument();
  });

  it('조직 선택 시 조직 상세 페이지로 이동한다', async () => {
    renderPage();

    fireEvent.click(
      await screen.findByRole('button', { name: '개발본부' }),
    );

    expect(mockNavigate).toHaveBeenCalledWith(
      '/company/1/organization/10',
    );
  });

  it('조직 등록 버튼을 누르면 등록 페이지로 이동한다', async () => {
    renderPage();

    await screen.findByRole('button', { name: '개발본부' });

    fireEvent.click(
      screen.getByRole('button', { name: '조직 등록' }),
    );

    expect(mockNavigate).toHaveBeenCalledWith(
      '/company/1/organization/create',
    );
  });

  it('조직 목록 조회 실패 시 오류 메시지와 재시도 버튼을 표시한다', async () => {
    vi.mocked(getOrganizations).mockRejectedValue(
      new Error('Backend error'),
    );

    renderPage();

    expect(
      await screen.findByRole('alert'),
    ).toHaveTextContent('조직 목록을 불러오지 못했습니다.');

    expect(
      screen.getByRole('button', { name: '다시 시도' }),
    ).toBeInTheDocument();

    expect(getOrganizations).toHaveBeenCalledWith(1);
  });
});