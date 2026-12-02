import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import {
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';

import {
  MemoryRouter,
} from 'react-router-dom';

import CompanyDetailPage from './CompanyDetailPage';

import {
  changeCompanyStatus,
  getCompany,
  getCompanyRoleAssignments,
} from '../api/companyApi';

import { useAuth } from '@/features/auth/context/AuthProvider';

import { getApiErrorMessage } from '@/api/error';

import type {
  Company,
  CompanyRoleAssignment,
} from '../types/company';


const {
  mockNavigate,
  mockUseParams,
  mockConfirm,
  mockAlert,
} = vi.hoisted(() => ({
  mockNavigate: vi.fn(),
  mockUseParams: vi.fn(),
  mockConfirm: vi.fn(),
  mockAlert: vi.fn(),
}));


vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual<
    typeof import('react-router-dom')
  >('react-router-dom');

  return {
    ...actual,
    useNavigate: () => mockNavigate,
    useParams: () => mockUseParams(),
  };
});


vi.mock('../api/companyApi', () => ({
  changeCompanyStatus: vi.fn(),
  getCompany: vi.fn(),
  getCompanyRoleAssignments: vi.fn(),
}));


vi.mock('@/features/auth/context/AuthProvider', () => ({
  useAuth: vi.fn(),
}));


vi.mock('@/api/error', () => ({
  getApiErrorMessage: vi.fn(),
}));


const mockCompany: Company = {
  id: 1,
  companyCode: 'COMP-001',
  companyName: '테스트 회사',
  legalName: '테스트 주식회사',
  businessRegistrationNumber: '123-45-67890',
  countryCode: 'KOR',
  website: 'https://example.com',
  status: 'ACTIVE',
  description: '테스트 회사 설명',
  createdAt: '2026-01-01T09:00:00',
  updatedAt: '2026-01-02T09:00:00',
};


const mockRoleAssignments: CompanyRoleAssignment[] = [
  {
    id: 1,
    companyId: 1,
    companyCode: 'COMP-001',
    companyName: '테스트 회사',
    companyRoleId: 1,
    roleCode: 'CUSTOMER',
    roleName: '고객사',
    effectiveFrom: '2026-01-01',
    effectiveTo: null,
    description: '고객사 역할',
  },
  {
    id: 2,
    companyId: 1,
    companyCode: 'COMP-001',
    companyName: '테스트 회사',
    companyRoleId: 2,
    roleCode: 'PARTNER',
    roleName: '협력사',
    effectiveFrom: '2025-01-01',
    effectiveTo: '2025-12-31',
    description: null,
  },
];


function renderPage() {
  return render(
    <MemoryRouter>
      <CompanyDetailPage />
    </MemoryRouter>,
  );
}


describe('CompanyDetailPage', () => {

  beforeEach(() => {

    vi.clearAllMocks();

    mockUseParams.mockReturnValue({
      companyId: '1',
    });

    mockConfirm.mockReturnValue(true);

    vi.stubGlobal('confirm', mockConfirm);
    vi.stubGlobal('alert', mockAlert);

    vi.mocked(useAuth).mockReturnValue({
      user: {
        role: 'ROLE_ADMIN',
      },
    } as ReturnType<typeof useAuth>);

    vi.mocked(getCompany).mockResolvedValue(
      mockCompany,
    );

    vi.mocked(getCompanyRoleAssignments).mockResolvedValue(
      mockRoleAssignments,
    );

    vi.mocked(changeCompanyStatus).mockResolvedValue(
      mockCompany,
    );

    vi.mocked(getApiErrorMessage).mockReturnValue(
      '요청 처리에 실패했습니다.',
    );

  });


  it('회사 상세 및 역할 배정 이력을 조회한다', async () => {

    renderPage();

    expect(
      await screen.findByText('테스트 회사'),
    ).toBeInTheDocument();

    expect(getCompany).toHaveBeenCalledWith(1);

    expect(
      getCompanyRoleAssignments,
    ).toHaveBeenCalledWith(1);

  });


  it('조회 중에는 로딩 메시지를 표시한다', () => {

    vi.mocked(getCompany).mockReturnValue(
      new Promise(() => {}),
    );

    vi.mocked(getCompanyRoleAssignments).mockReturnValue(
      new Promise(() => {}),
    );

    renderPage();

    expect(
      screen.getByText(
        '회사 정보를 불러오는 중입니다.',
      ),
    ).toBeInTheDocument();

  });


  it('잘못된 회사 ID이면 오류 메시지를 표시한다', async () => {

    mockUseParams.mockReturnValue({
      companyId: 'abc',
    });

    renderPage();

    expect(
      await screen.findByRole('alert'),
    ).toHaveTextContent(
      '올바르지 않은 회사 ID입니다.',
    );

    expect(getCompany).not.toHaveBeenCalled();

    expect(
      getCompanyRoleAssignments,
    ).not.toHaveBeenCalled();

  });


  it('회사 상세 조회 실패 시 오류 메시지를 표시한다', async () => {

    vi.mocked(getCompany).mockRejectedValue(
      new Error('조회 실패'),
    );

    renderPage();

    expect(
      await screen.findByRole('alert'),
    ).toHaveTextContent(
      '요청 처리에 실패했습니다.',
    );

    expect(
      getApiErrorMessage,
    ).toHaveBeenCalledWith(
      expect.any(Error),
      '회사 정보를 불러오지 못했습니다.',
    );

  });


  it('오류 화면에서 목록으로 이동한다', async () => {

    vi.mocked(getCompany).mockRejectedValue(
      new Error('조회 실패'),
    );

    renderPage();

    fireEvent.click(
      await screen.findByRole('button', {
        name: '목록으로',
      }),
    );

    expect(mockNavigate).toHaveBeenCalledWith(
      '/company',
    );

  });


  it('회사 기본 정보와 역할 배정 이력을 표시한다', async () => {

    renderPage();

    expect(
      await screen.findByText('테스트 회사'),
    ).toBeInTheDocument();

    expect(
      screen.getByText('COMP-001'),
    ).toBeInTheDocument();

    expect(
      screen.getByText('테스트 주식회사'),
    ).toBeInTheDocument();

    expect(
      screen.getByText('123-45-67890'),
    ).toBeInTheDocument();

    expect(
      screen.getByText('KOR'),
    ).toBeInTheDocument();

    expect(
      screen.getByText('테스트 회사 설명'),
    ).toBeInTheDocument();

    expect(
      screen.getByText('CUSTOMER'),
    ).toBeInTheDocument();

    expect(
      screen.getByText('고객사'),
    ).toBeInTheDocument();

    expect(
      screen.getByText('PARTNER'),
    ).toBeInTheDocument();

    expect(
      screen.getByText('협력사'),
    ).toBeInTheDocument();

    expect(
      screen.getByText('진행 중'),
    ).toBeInTheDocument();

    expect(
      screen.getByText('종료'),
    ).toBeInTheDocument();

  });


  it('관리자에게 회사 수정 및 역할 관리 버튼을 표시한다', async () => {

    renderPage();

    expect(
      await screen.findByRole('button', {
        name: '회사 수정',
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole('button', {
        name: '역할 관리',
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole('heading', {
        name: '회사 상태 관리',
      }),
    ).toBeInTheDocument();

  });


  it('일반 사용자에게 관리자 전용 기능을 표시하지 않는다', async () => {

    vi.mocked(useAuth).mockReturnValue({
      user: {
        role: 'ROLE_USER',
      },
    } as ReturnType<typeof useAuth>);

    renderPage();

    expect(
      await screen.findByText('테스트 회사'),
    ).toBeInTheDocument();

    expect(
      screen.queryByRole('button', {
        name: '회사 수정',
      }),
    ).not.toBeInTheDocument();

    expect(
      screen.queryByRole('button', {
        name: '역할 관리',
      }),
    ).not.toBeInTheDocument();

    expect(
      screen.queryByRole('heading', {
        name: '회사 상태 관리',
      }),
    ).not.toBeInTheDocument();

  });


  it('회사 수정 버튼을 누르면 수정 화면으로 이동한다', async () => {

    renderPage();

    fireEvent.click(
      await screen.findByRole('button', {
        name: '회사 수정',
      }),
    );

    expect(mockNavigate).toHaveBeenCalledWith(
      '/company/1/edit',
    );

  });


  it('역할 관리 버튼을 누르면 역할 관리 화면으로 이동한다', async () => {

    renderPage();

    fireEvent.click(
      await screen.findByRole('button', {
        name: '역할 관리',
      }),
    );

    expect(mockNavigate).toHaveBeenCalledWith(
      '/company/1/roles',
    );

  });


  it('회사 비활성화 확인 후 상태 변경 API를 호출한다', async () => {

    renderPage();

    fireEvent.click(
      await screen.findByRole('button', {
        name: '회사 비활성화',
      }),
    );

    await waitFor(() => {

      expect(mockConfirm).toHaveBeenCalledWith(
        '회사를 비활성 상태로 변경하시겠습니까?',
      );

      expect(changeCompanyStatus).toHaveBeenCalledWith(
        1,
        'INACTIVE',
      );

    });

    expect(getCompany).toHaveBeenCalledTimes(2);

  });


  it('상태 변경을 취소하면 API를 호출하지 않는다', async () => {

    mockConfirm.mockReturnValue(false);

    renderPage();

    fireEvent.click(
      await screen.findByRole('button', {
        name: '회사 비활성화',
      }),
    );

    expect(mockConfirm).toHaveBeenCalled();

    expect(changeCompanyStatus).not.toHaveBeenCalled();

  });


  it('회사 상태 변경 실패 시 오류 알림을 표시한다', async () => {

    vi.mocked(changeCompanyStatus).mockRejectedValue(
      new Error('상태 변경 실패'),
    );

    renderPage();

    fireEvent.click(
      await screen.findByRole('button', {
        name: '회사 비활성화',
      }),
    );

    await waitFor(() => {

      expect(mockAlert).toHaveBeenCalledWith(
        '요청 처리에 실패했습니다.',
      );

    });

    expect(
      getApiErrorMessage,
    ).toHaveBeenCalledWith(
      expect.any(Error),
      '회사 상태 변경에 실패했습니다.',
    );

  });


  it('역할 배정 이력이 없으면 빈 상태 메시지를 표시한다', async () => {

    vi.mocked(
      getCompanyRoleAssignments,
    ).mockResolvedValue([]);

    renderPage();

    expect(
      await screen.findByText(
        '등록된 회사 역할 이력이 없습니다.',
      ),
    ).toBeInTheDocument();

  });


  it('비활성 회사이면 회사 활성화 버튼을 표시한다', async () => {

    vi.mocked(getCompany).mockResolvedValue({
      ...mockCompany,
      status: 'INACTIVE',
    });

    renderPage();

    expect(
      await screen.findByRole('button', {
        name: '회사 활성화',
      }),
    ).toBeInTheDocument();

  });

});