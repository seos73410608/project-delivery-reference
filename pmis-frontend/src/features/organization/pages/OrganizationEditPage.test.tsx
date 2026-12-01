
import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import {
  render,
  screen,
  waitFor,
} from '@testing-library/react';

import userEvent from '@testing-library/user-event';

import {
  MemoryRouter,
  Route,
  Routes,
} from 'react-router-dom';

import OrganizationEditPage from './OrganizationEditPage';

import type {
  Organization,
  OrganizationUpdateRequest,
} from '../types/organization';

const {
  mockNavigate,
  mockGetOrganization,
  mockGetOrganizations,
  mockUpdateOrganization,
} = vi.hoisted(() => ({
  mockNavigate: vi.fn(),
  mockGetOrganization: vi.fn(),
  mockGetOrganizations: vi.fn(),
  mockUpdateOrganization: vi.fn(),
}));

vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal<
    typeof import('react-router-dom')
  >();

  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

vi.mock('../api/organizationApi', () => ({
  getOrganization: mockGetOrganization,
  getOrganizations: mockGetOrganizations,
  updateOrganization: mockUpdateOrganization,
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
  description: '개발 업무 담당',
  createdAt: '2026-01-01T09:00:00',
  updatedAt: '2026-01-02T09:00:00',
};

function renderPage(
  companyId = '1',
  organizationId = '10',
) {
  return render(
    <MemoryRouter
      initialEntries={[
        `/company/${companyId}/organization/${organizationId}/edit`,
      ]}
    >
      <Routes>
        <Route
          path="/company/:companyId/organization/:organizationId/edit"
          element={<OrganizationEditPage />}
        />
      </Routes>
    </MemoryRouter>,
  );
}

describe('OrganizationEditPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mockGetOrganization.mockResolvedValue(mockOrganization);
    mockGetOrganizations.mockResolvedValue([mockOrganization]);
    mockUpdateOrganization.mockResolvedValue(undefined);
  });

  it('조직 상세 정보와 조직 목록을 조회하고 수정 화면을 표시한다', async () => {
    renderPage();

    expect(
      await screen.findByRole('heading', {
        name: '조직 수정',
      }),
    ).toBeInTheDocument();

    expect(mockGetOrganization).toHaveBeenCalledWith(1, 10);
    expect(mockGetOrganizations).toHaveBeenCalledWith(1);

    expect(
      screen.getByText(/개발본부 조직 정보를 수정합니다/),
    ).toBeInTheDocument();

    await waitFor(() => {
      expect(
        screen.getByLabelText(/조직명/),
      ).toHaveValue('개발본부');
    });
  });

  it('조직 정보 조회 중 로딩 메시지를 표시한다', () => {
    mockGetOrganization.mockReturnValue(
      new Promise(() => {}),
    );

    renderPage();

    expect(
      screen.getByText('조직 정보를 불러오는 중입니다...'),
    ).toBeInTheDocument();
  });

  it('잘못된 회사 ID이면 API를 호출하지 않는다', async () => {
    renderPage('invalid', '10');

    expect(
      await screen.findByRole('alert'),
    ).toHaveTextContent(
      '올바르지 않은 회사 또는 조직 정보입니다.',
    );

    expect(mockGetOrganization).not.toHaveBeenCalled();
    expect(mockGetOrganizations).not.toHaveBeenCalled();
  });

  it('회사 ID가 0이면 API를 호출하지 않는다', async () => {
    renderPage('0', '10');

    expect(
      await screen.findByRole('alert'),
    ).toHaveTextContent(
      '올바르지 않은 회사 또는 조직 정보입니다.',
    );

    expect(mockGetOrganization).not.toHaveBeenCalled();
  });

  it('잘못된 조직 ID이면 API를 호출하지 않는다', async () => {
    renderPage('1', 'invalid');

    expect(
      await screen.findByRole('alert'),
    ).toHaveTextContent(
      '올바르지 않은 회사 또는 조직 정보입니다.',
    );

    expect(mockGetOrganization).not.toHaveBeenCalled();
    expect(mockGetOrganizations).not.toHaveBeenCalled();
  });

  it('조직 상세 조회 실패 시 오류 메시지를 표시한다', async () => {
    mockGetOrganization.mockRejectedValue(
      new Error('조회 실패'),
    );

    renderPage();

    expect(
      await screen.findByRole('alert'),
    ).toHaveTextContent('조직 정보를 불러오지 못했습니다.');
  });

  it('조직 목록 조회 실패 시 오류 메시지를 표시한다', async () => {
    mockGetOrganizations.mockRejectedValue(
      new Error('목록 조회 실패'),
    );

    renderPage();

    expect(
      await screen.findByRole('alert'),
    ).toHaveTextContent('조직 정보를 불러오지 못했습니다.');
  });

  it('조직 정보가 없으면 돌아가기 화면을 표시한다', async () => {
    mockGetOrganization.mockResolvedValue(null);

    renderPage();

    expect(
      await screen.findByRole('heading', {
        name: '조직 수정',
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole('alert'),
    ).toHaveTextContent('조직 정보를 찾을 수 없습니다.');

    expect(
      screen.getByRole('button', {
        name: '돌아가기',
      }),
    ).toBeInTheDocument();
  });

  it('조직 수정 성공 시 조직 상세 페이지로 이동한다', async () => {
    const user = userEvent.setup();

    renderPage();

    await screen.findByRole('heading', {
      name: '조직 수정',
    });

    const nameInput = screen.getByLabelText(/조직명/);

    await waitFor(() => {
      expect(nameInput).toHaveValue('개발본부');
    });

    await user.clear(nameInput);
    await user.type(nameInput, '플랫폼 개발본부');

    await user.click(
      screen.getByRole('button', {
        name: '변경 사항 저장',
      }),
    );

    await waitFor(() => {
      expect(mockUpdateOrganization).toHaveBeenCalledWith(
        1,
        10,
        expect.objectContaining({
          organizationName: '플랫폼 개발본부',
          organizationType: 'DIVISION',
        }) satisfies OrganizationUpdateRequest,
      );
    });

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith(
        '/company/1/organization/10',
        {
          state: {
            from: '/company/1/organizations',
          },
        },
      );
    });
  });

  it('조직 수정 실패 시 오류 메시지를 표시한다', async () => {
    const user = userEvent.setup();

    mockUpdateOrganization.mockRejectedValue(
      new Error('수정 실패'),
    );

    renderPage();

    await screen.findByRole('heading', {
      name: '조직 수정',
    });

    const nameInput = screen.getByLabelText(/조직명/);

    await user.clear(nameInput);
    await user.type(nameInput, '플랫폼 개발본부');

    await user.click(
      screen.getByRole('button', {
        name: '변경 사항 저장',
      }),
    );

    expect(
      await screen.findByRole('alert'),
    ).toHaveTextContent('조직 수정에 실패했습니다.');

    expect(mockNavigate).not.toHaveBeenCalled();
  });

  it('취소 버튼을 누르면 조직 상세 페이지로 이동한다', async () => {
    const user = userEvent.setup();

    renderPage();

    await screen.findByRole('heading', {
      name: '조직 수정',
    });

    await user.click(
      screen.getByRole('button', {
        name: '취소',
      }),
    );

    expect(mockNavigate).toHaveBeenCalledWith(
      '/company/1/organization/10',
      {
        state: {
          from: '/company/1/organizations',
        },
      },
    );
  });

  it('조직 정보가 없을 때 돌아가기를 누르면 상세 페이지로 이동한다', async () => {
    const user = userEvent.setup();

    mockGetOrganization.mockResolvedValue(null);

    renderPage();

    await screen.findByRole('button', {
      name: '돌아가기',
    });

    await user.click(
      screen.getByRole('button', {
        name: '돌아가기',
      }),
    );

    expect(mockNavigate).toHaveBeenCalledWith(
      '/company/1/organization/10',
      {
        state: {
          from: '/company/1/organizations',
        },
      },
    );
  });
});
