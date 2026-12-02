
import {
  afterEach,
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
  Route,
  Routes,
} from 'react-router-dom';

import CompanyRolePage from './CompanyRolePage';

import {
  closeCompanyRoleAssignment,
  createCompanyRoleAssignment,
  getCompany,
  getCompanyRoleAssignments,
} from '../api/companyApi';


const mockNavigate = vi.fn();
const mockUseAuth = vi.fn();


vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router-dom')>();

  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});


vi.mock('@/features/auth/context/AuthProvider', () => ({
  useAuth: () => mockUseAuth(),
}));


vi.mock('../api/companyApi', () => ({
  closeCompanyRoleAssignment: vi.fn(),
  createCompanyRoleAssignment: vi.fn(),
  getCompany: vi.fn(),
  getCompanyRoleAssignments: vi.fn(),
}));


const mockCompany = {
  id: 1,
  companyCode: 'COMP-001',
  companyName: '테스트 회사',
  legalName: '테스트 회사 주식회사',
  businessRegistrationNumber: '123-45-67890',
  countryCode: 'KOR',
  website: null,
  status: 'ACTIVE' as const,
  description: null,
  createdAt: '2026-01-01T00:00:00',
  updatedAt: '2026-01-01T00:00:00',
};


const mockAssignments = [
  {
    id: 10,
    companyId: 1,
    companyCode: 'COMP-001',
    companyName: '테스트 회사',
    companyRoleId: 1,
    roleCode: 'CUSTOMER',
    roleName: '고객사',
    effectiveFrom: '2026-01-01',
    effectiveTo: null,
    description: '주요 고객사',
  },
  {
    id: 11,
    companyId: 1,
    companyCode: 'COMP-001',
    companyName: '테스트 회사',
    companyRoleId: 2,
    roleCode: 'SUPPLIER',
    roleName: '공급사',
    effectiveFrom: '2025-01-01',
    effectiveTo: '2025-12-31',
    description: null,
  },
];


function createAxiosError(message: string) {
  return {
    isAxiosError: true,
    response: {
      data: {
        message,
      },
    },
  };
}


function renderPage(
  companyId = '1',
  role: 'ROLE_ADMIN' | 'ROLE_USER' = 'ROLE_ADMIN',
) {
  mockUseAuth.mockReturnValue({
    user: { role },
  });

  return render(
    <MemoryRouter initialEntries={[`/company/${companyId}/roles`]}>
      <Routes>
        <Route
          path="/company/:companyId/roles"
          element={<CompanyRolePage />}
        />
      </Routes>
    </MemoryRouter>,
  );
}


describe('CompanyRolePage', () => {

  beforeEach(() => {
    vi.clearAllMocks();

    vi.mocked(getCompany).mockResolvedValue(mockCompany);
    vi.mocked(getCompanyRoleAssignments).mockResolvedValue(
      mockAssignments,
    );

    vi.mocked(createCompanyRoleAssignment).mockResolvedValue(
      mockAssignments[0],
    );

    vi.mocked(closeCompanyRoleAssignment).mockResolvedValue(
      mockAssignments[0],
    );

    vi.spyOn(console, 'error').mockImplementation(() => {});
  });


  afterEach(() => {
    vi.restoreAllMocks();
  });


  it('회사 정보와 역할 배정 이력을 조회한다', async () => {
    renderPage();

    expect(
      screen.getByText('회사 역할 정보를 불러오는 중입니다.'),
    ).toBeInTheDocument();

    expect(await screen.findByText('회사 역할 관리')).toBeInTheDocument();

    expect(getCompany).toHaveBeenCalledWith(1);
    expect(getCompanyRoleAssignments).toHaveBeenCalledWith(1);

    expect(screen.getByText('COMP-001')).toBeInTheDocument();
    expect(screen.getByText('테스트 회사')).toBeInTheDocument();
    expect(screen.getByText('KOR')).toBeInTheDocument();
    expect(screen.getByText('활성')).toBeInTheDocument();

    expect(screen.getByText('CUSTOMER')).toBeInTheDocument();
    expect(screen.getByText('고객사')).toBeInTheDocument();
    expect(screen.getByText('주요 고객사')).toBeInTheDocument();
    expect(screen.getByText('SUPPLIER')).toBeInTheDocument();
    expect(screen.getByText('공급사')).toBeInTheDocument();
    expect(screen.getByText('2025-12-31')).toBeInTheDocument();
  });


  it('역할 배정 건수를 표시한다', async () => {
    renderPage();

    expect(await screen.findByText('총 2건')).toBeInTheDocument();
  });


  it('ADMIN에게 역할 배정 등록 기능을 표시한다', async () => {
    renderPage('1', 'ROLE_ADMIN');

    expect(
      await screen.findByRole('heading', { name: '역할 배정' }),
    ).toBeInTheDocument();

    expect(screen.getByLabelText('역할 *')).toBeInTheDocument();
    expect(screen.getByLabelText('적용 시작일 *')).toBeInTheDocument();
    expect(screen.getByLabelText('설명')).toBeInTheDocument();

    expect(
      screen.getByRole('button', { name: '역할 배정' }),
    ).toBeInTheDocument();
  });


  it('USER에게 역할 배정 등록 및 종료 기능을 표시하지 않는다', async () => {
    renderPage('1', 'ROLE_USER');

    expect(await screen.findByText('회사 역할 관리')).toBeInTheDocument();

    expect(
      screen.queryByRole('button', { name: '역할 배정' }),
    ).not.toBeInTheDocument();

    expect(
      screen.queryByRole('button', { name: '종료' }),
    ).not.toBeInTheDocument();

    expect(
      screen.queryByRole('columnheader', { name: '관리' }),
    ).not.toBeInTheDocument();

    expect(screen.getByText('CUSTOMER')).toBeInTheDocument();
  });


  it('회사 상세 버튼을 누르면 회사 상세 화면으로 이동한다', async () => {
    renderPage();

    await screen.findByText('회사 역할 관리');

    fireEvent.click(
      screen.getByRole('button', { name: '회사 상세' }),
    );

    expect(mockNavigate).toHaveBeenCalledWith('/company/1/detail');
  });


  it('잘못된 회사 ID이면 오류와 회사 목록 버튼을 표시한다', async () => {
    renderPage('abc');

    expect(
      await screen.findByText('올바르지 않은 회사 ID입니다.'),
    ).toBeInTheDocument();

    expect(getCompany).not.toHaveBeenCalled();
    expect(getCompanyRoleAssignments).not.toHaveBeenCalled();

    fireEvent.click(
      screen.getByRole('button', { name: '회사 목록' }),
    );

    expect(mockNavigate).toHaveBeenCalledWith('/company');
  });


  it('회사 ID가 0이면 조회하지 않는다', async () => {
    renderPage('0');

    expect(
      await screen.findByText('올바르지 않은 회사 ID입니다.'),
    ).toBeInTheDocument();

    expect(getCompany).not.toHaveBeenCalled();
  });


  it('회사 정보 조회 실패 시 Backend 오류 메시지를 표시한다', async () => {
    vi.mocked(getCompany).mockRejectedValue(
      createAxiosError('회사 조회 실패'),
    );

    renderPage();

    expect(
      await screen.findByRole('alert'),
    ).toHaveTextContent('회사 조회 실패');

    expect(
      screen.getByRole('button', { name: '회사 목록' }),
    ).toBeInTheDocument();
  });


  it('역할 배정 이력 조회 실패 시 Backend 오류 메시지를 표시한다', async () => {
    vi.mocked(getCompanyRoleAssignments).mockRejectedValue(
      createAxiosError('역할 이력 조회 실패'),
    );

    renderPage();

    expect(
      await screen.findByRole('alert'),
    ).toHaveTextContent('역할 이력 조회 실패');
  });


  it('회사와 역할 배정 이력이 없으면 빈 상태를 표시한다', async () => {
    vi.mocked(getCompanyRoleAssignments).mockResolvedValue([]);

    renderPage();

    expect(
      await screen.findByText('등록된 역할 배정 이력이 없습니다.'),
    ).toBeInTheDocument();

    expect(screen.getByText('총 0건')).toBeInTheDocument();
  });


  it('역할 배정을 등록하고 목록을 다시 조회한다', async () => {
    renderPage();

    await screen.findByText('회사 역할 관리');

    fireEvent.change(
      screen.getByLabelText('역할 *'),
      { target: { value: 'SUPPLIER' } },
    );

    fireEvent.change(
      screen.getByLabelText('적용 시작일 *'),
      { target: { value: '2026-02-01' } },
    );

    fireEvent.change(
      screen.getByLabelText('설명'),
      { target: { value: '  신규 공급사  ' } },
    );

    fireEvent.click(
      screen.getByRole('button', { name: '역할 배정' }),
    );

    await waitFor(() => {
      expect(createCompanyRoleAssignment).toHaveBeenCalledWith(
        1,
        {
          roleCode: 'SUPPLIER',
          effectiveFrom: '2026-02-01',
          description: '신규 공급사',
        },
      );
    });

    await waitFor(() => {
      expect(getCompanyRoleAssignments).toHaveBeenCalledTimes(2);
    });
  });


  it('설명이 비어 있으면 설명을 요청 데이터에서 제외한다', async () => {
    renderPage();

    await screen.findByText('회사 역할 관리');

    fireEvent.change(
      screen.getByLabelText('설명'),
      { target: { value: '   ' } },
    );

    fireEvent.click(
      screen.getByRole('button', { name: '역할 배정' }),
    );

    await waitFor(() => {
      expect(createCompanyRoleAssignment).toHaveBeenCalledWith(
        1,
        {
          roleCode: 'CUSTOMER',
          effectiveFrom: expect.any(String),
          description: undefined,
        },
      );
    });
  });


  it('역할 배정 등록 중에는 제출 버튼을 비활성화한다', async () => {
    let resolveCreate!: (value: typeof mockAssignments[0]) => void;

    vi.mocked(createCompanyRoleAssignment).mockReturnValue(
      new Promise((resolve) => {
        resolveCreate = resolve;
      }),
    );

    renderPage();

    await screen.findByText('회사 역할 관리');

    fireEvent.click(
      screen.getByRole('button', { name: '역할 배정' }),
    );

    expect(
      screen.getByRole('button', { name: '처리 중...' }),
    ).toBeDisabled();

    resolveCreate(mockAssignments[0]);

    await waitFor(() => {
      expect(
        screen.getByRole('button', { name: '역할 배정' }),
      ).toBeEnabled();
    });
  });


  it('역할 배정 등록 실패 시 Backend 오류 메시지를 표시한다', async () => {
    vi.mocked(createCompanyRoleAssignment).mockRejectedValue(
      createAxiosError('역할 배정 실패'),
    );

    renderPage();

    await screen.findByText('회사 역할 관리');

    fireEvent.click(
      screen.getByRole('button', { name: '역할 배정' }),
    );

    expect(
      await screen.findByRole('alert'),
    ).toHaveTextContent('역할 배정 실패');
  });


  it('종료된 역할은 종료 버튼 대신 종료됨을 표시한다', async () => {
    renderPage();

    await screen.findByText('회사 역할 관리');

    expect(
      screen.getByText('종료됨'),
    ).toBeInTheDocument();

    expect(
      screen.getByRole('button', { name: '종료' }),
    ).toBeInTheDocument();
  });


  it('역할 종료를 취소하면 API를 호출하지 않는다', async () => {
    vi.spyOn(window, 'prompt').mockReturnValue(null);

    renderPage();

    await screen.findByText('회사 역할 관리');

    fireEvent.click(
      screen.getByRole('button', { name: '종료' }),
    );

    expect(window.prompt).toHaveBeenCalled();
    expect(closeCompanyRoleAssignment).not.toHaveBeenCalled();
  });


  it('잘못된 종료일 형식이면 경고하고 종료하지 않는다', async () => {
    vi.spyOn(window, 'prompt').mockReturnValue('2026/11/28');

    const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {});

    renderPage();

    await screen.findByText('회사 역할 관리');

    fireEvent.click(
      screen.getByRole('button', { name: '종료' }),
    );

    expect(alertSpy).toHaveBeenCalledWith(
      '종료일은 YYYY-MM-DD 형식으로 입력해 주세요.',
    );

    expect(closeCompanyRoleAssignment).not.toHaveBeenCalled();
  });


  it('역할 종료 확인을 취소하면 API를 호출하지 않는다', async () => {
    vi.spyOn(window, 'prompt').mockReturnValue('2026-11-28');

    vi.spyOn(window, 'confirm').mockReturnValue(false);

    renderPage();

    await screen.findByText('회사 역할 관리');

    fireEvent.click(
      screen.getByRole('button', { name: '종료' }),
    );

    expect(window.confirm).toHaveBeenCalledWith(
      '고객사 역할을 2026-11-28 기준으로 종료하시겠습니까?',
    );

    expect(closeCompanyRoleAssignment).not.toHaveBeenCalled();
  });


  it('역할 종료를 확인하면 종료 API를 호출하고 이력을 다시 조회한다', async () => {
    vi.spyOn(window, 'prompt').mockReturnValue('2026-11-28');

    vi.spyOn(window, 'confirm').mockReturnValue(true);

    renderPage();

    await screen.findByText('회사 역할 관리');

    fireEvent.click(
      screen.getByRole('button', { name: '종료' }),
    );

    await waitFor(() => {
      expect(closeCompanyRoleAssignment).toHaveBeenCalledWith(
        1,
        10,
        { effectiveTo: '2026-11-28' },
      );
    });

    await waitFor(() => {
      expect(getCompanyRoleAssignments).toHaveBeenCalledTimes(2);
    });
  });


  it('역할 종료 실패 시 Backend 오류 메시지를 표시한다', async () => {
    vi.spyOn(window, 'prompt').mockReturnValue('2026-11-28');

    vi.spyOn(window, 'confirm').mockReturnValue(true);

    vi.mocked(closeCompanyRoleAssignment).mockRejectedValue(
      createAxiosError('역할 종료 실패'),
    );

    renderPage();

    await screen.findByText('회사 역할 관리');

    fireEvent.click(
      screen.getByRole('button', { name: '종료' }),
    );

    expect(
      await screen.findByRole('alert'),
    ).toHaveTextContent('역할 종료 실패');
  });

});
