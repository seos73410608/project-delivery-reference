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

import OrganizationDetailPage from './OrganizationDetailPage';

import {
  changeOrganizationStatus,
  getOrganization,
} from '../api/organizationApi';

import { useAuth } from '@/features/auth/context/AuthProvider';

import { getApiErrorMessage } from '@/api/error';

import type {
  Organization,
} from '../types/organization';


const {
  mockNavigate,
  mockUseParams,
  mockConfirm,
} = vi.hoisted(() => ({
  mockNavigate: vi.fn(),
  mockUseParams: vi.fn(),
  mockConfirm: vi.fn(),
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


vi.mock('../api/organizationApi', () => ({
  changeOrganizationStatus: vi.fn(),
  getOrganization: vi.fn(),
}));


vi.mock('@/features/auth/context/AuthProvider', () => ({
  useAuth: vi.fn(),
}));


vi.mock('@/api/error', () => ({
  getApiErrorMessage: vi.fn(),
}));


const mockOrganization: Organization = {
  id: 10,
  companyId: 1,
  companyCode: 'COMP-001',
  companyName: '테스트 회사',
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
  description: '개발 업무를 담당하는 조직',
  createdAt: '2026-01-01T09:00:00',
  updatedAt: '2026-01-02T09:00:00',
};


function renderPage() {
  return render(
    <MemoryRouter>
      <OrganizationDetailPage />
    </MemoryRouter>,
  );
}


describe('OrganizationDetailPage', () => {

  beforeEach(() => {

    vi.clearAllMocks();

    mockUseParams.mockReturnValue({
      companyId: '1',
      organizationId: '10',
    });

    mockConfirm.mockReturnValue(true);

    vi.stubGlobal('confirm', mockConfirm);

    vi.mocked(useAuth).mockReturnValue({
      user: {
        role: 'ADMIN',
      },
    } as ReturnType<typeof useAuth>);

    vi.mocked(getOrganization).mockResolvedValue(
      mockOrganization,
    );

    vi.mocked(changeOrganizationStatus).mockResolvedValue({
      ...mockOrganization,
      status: 'INACTIVE',
    });

    vi.mocked(getApiErrorMessage).mockReturnValue(
      '요청 처리에 실패했습니다.',
    );

  });


  it('회사별 조직 상세 정보를 조회한다', async () => {

    renderPage();

    expect(
      await screen.findByText('개발본부'),
    ).toBeInTheDocument();

    expect(getOrganization).toHaveBeenCalledWith(
      1,
      10,
    );

  });


  it('조회 중에는 로딩 메시지를 표시한다', () => {

    vi.mocked(getOrganization).mockReturnValue(
      new Promise(() => {}),
    );

    renderPage();

    expect(
      screen.getByText(
        '조직 정보를 불러오는 중입니다.',
      ),
    ).toBeInTheDocument();

  });


  it('잘못된 회사 ID이면 오류 메시지를 표시한다', async () => {

    mockUseParams.mockReturnValue({
      companyId: 'abc',
      organizationId: '10',
    });

    renderPage();

    expect(
      await screen.findByRole('alert'),
    ).toHaveTextContent(
      '올바르지 않은 회사 또는 조직 ID입니다.',
    );

    expect(getOrganization).not.toHaveBeenCalled();

  });


  it('잘못된 조직 ID이면 오류 메시지를 표시한다', async () => {

    mockUseParams.mockReturnValue({
      companyId: '1',
      organizationId: 'abc',
    });

    renderPage();

    expect(
      await screen.findByRole('alert'),
    ).toHaveTextContent(
      '올바르지 않은 회사 또는 조직 ID입니다.',
    );

    expect(getOrganization).not.toHaveBeenCalled();

  });


  it('조직 상세 조회 실패 시 오류 메시지를 표시한다', async () => {

    vi.mocked(getOrganization).mockRejectedValue(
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
      '조직 정보를 불러오지 못했습니다.',
    );

  });


  it('오류 화면에서 목록으로 이동한다', async () => {

    vi.mocked(getOrganization).mockRejectedValue(
      new Error('조회 실패'),
    );

    renderPage();

    fireEvent.click(
      await screen.findByRole('button', {
        name: '목록으로',
      }),
    );

    expect(mockNavigate).toHaveBeenCalledWith(
      '/company/1/organizations',
    );

  });


  it('조직 기본 정보를 표시한다', async () => {

    renderPage();

    expect(
      await screen.findByText('개발본부'),
    ).toBeInTheDocument();

    expect(
      screen.getByText('테스트 회사'),
    ).toBeInTheDocument();

    expect(
      screen.getByText('COMP-001'),
    ).toBeInTheDocument();

    expect(
      screen.getByText('ORG-001'),
    ).toBeInTheDocument();

    expect(
      screen.getByText('사업부'),
    ).toBeInTheDocument();

    expect(
      screen.getByText('활성'),
    ).toBeInTheDocument();

    expect(
      screen.getByText('홍길동'),
    ).toBeInTheDocument();

    expect(
      screen.getByText('2026-01-01'),
    ).toBeInTheDocument();

    expect(
      screen.getByText('개발 업무를 담당하는 조직'),
    ).toBeInTheDocument();

  });


  it('관리자에게 조직 수정 및 상태 변경 버튼을 표시한다', async () => {

    renderPage();

    expect(
      await screen.findByRole('button', {
        name: '수정',
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole('button', {
        name: '비활성화',
      }),
    ).toBeInTheDocument();

  });


  it('일반 사용자에게 관리자 전용 기능을 표시하지 않는다', async () => {

    vi.mocked(useAuth).mockReturnValue({
      user: {
        role: 'USER',
      },
    } as ReturnType<typeof useAuth>);

    renderPage();

    expect(
      await screen.findByText('개발본부'),
    ).toBeInTheDocument();

    expect(
      screen.queryByRole('button', {
        name: '수정',
      }),
    ).not.toBeInTheDocument();

    expect(
      screen.queryByRole('button', {
        name: '비활성화',
      }),
    ).not.toBeInTheDocument();

  });


  it('조직 수정 버튼을 누르면 수정 화면으로 이동한다', async () => {

    renderPage();

    fireEvent.click(
      await screen.findByRole('button', {
        name: '수정',
      }),
    );

    expect(mockNavigate).toHaveBeenCalledWith(
      '/company/1/organization/10/edit',
      {
        state: {
          from: '/company/1/organizations',
        },
      },
    );

  });


  it('목록 버튼을 누르면 조직 목록으로 이동한다', async () => {

    renderPage();

    fireEvent.click(
      await screen.findByRole('button', {
        name: '목록',
      }),
    );

    expect(mockNavigate).toHaveBeenCalledWith(
      '/company/1/organizations',
    );

  });


  it('조직 비활성화 확인 후 상태 변경 API를 호출한다', async () => {

    renderPage();

    fireEvent.click(
      await screen.findByRole('button', {
        name: '비활성화',
      }),
    );

    await waitFor(() => {

      expect(mockConfirm).toHaveBeenCalledWith(
        '조직을 비활성화하시겠습니까?',
      );

      expect(changeOrganizationStatus).toHaveBeenCalledWith(
        1,
        10,
        'INACTIVE',
      );

    });

  });


  it('상태 변경을 취소하면 API를 호출하지 않는다', async () => {

    mockConfirm.mockReturnValue(false);

    renderPage();

    fireEvent.click(
      await screen.findByRole('button', {
        name: '비활성화',
      }),
    );

    expect(mockConfirm).toHaveBeenCalled();

    expect(changeOrganizationStatus).not.toHaveBeenCalled();

  });


  it('조직 상태 변경 실패 시 오류 메시지를 표시한다', async () => {

    vi.mocked(changeOrganizationStatus).mockRejectedValue(
      new Error('상태 변경 실패'),
    );

    renderPage();

    fireEvent.click(
      await screen.findByRole('button', {
        name: '비활성화',
      }),
    );

    expect(
      await screen.findByRole('alert'),
    ).toHaveTextContent(
      '요청 처리에 실패했습니다.',
    );

    expect(
      getApiErrorMessage,
    ).toHaveBeenCalledWith(
      expect.any(Error),
      '조직 상태 변경에 실패했습니다.',
    );

  });


  it('비활성 조직이면 활성화 버튼을 표시한다', async () => {

    vi.mocked(getOrganization).mockResolvedValue({
      ...mockOrganization,
      status: 'INACTIVE',
    });

    renderPage();

    expect(
      await screen.findByRole('button', {
        name: '활성화',
      }),
    ).toBeInTheDocument();

  });

});