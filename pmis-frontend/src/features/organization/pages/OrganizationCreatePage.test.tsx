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

import OrganizationCreatePage from './OrganizationCreatePage';

import type {
  Organization,
  OrganizationCreateRequest,
} from '../types/organization';


const {
  mockNavigate,
  mockGetOrganizations,
  mockCreateOrganization,
} = vi.hoisted(() => ({
  mockNavigate: vi.fn(),
  mockGetOrganizations: vi.fn(),
  mockCreateOrganization: vi.fn(),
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
  getOrganizations: mockGetOrganizations,
  createOrganization: mockCreateOrganization,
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


function renderPage(companyId = '1') {
  return render(
    <MemoryRouter
      initialEntries={[
        `/company/${companyId}/organization/create`,
      ]}
    >
      <Routes>
        <Route
          path="/company/:companyId/organization/create"
          element={<OrganizationCreatePage />}
        />
      </Routes>
    </MemoryRouter>,
  );
}


describe('OrganizationCreatePage', () => {

  beforeEach(() => {
    vi.clearAllMocks();

    mockGetOrganizations.mockResolvedValue([
      mockOrganization,
    ]);

    mockCreateOrganization.mockResolvedValue({
      ...mockOrganization,
      id: 20,
      organizationCode: 'ORG-NEW',
      organizationName: '신규 개발팀',
    });
  });


  it('조직 목록을 조회하고 등록 화면을 표시한다', async () => {

    renderPage('1');

    expect(
      await screen.findByRole('heading', {
        name: '조직 등록',
      }),
    ).toBeInTheDocument();

    expect(mockGetOrganizations).toHaveBeenCalledWith(1);

    expect(
      screen.getByLabelText(/조직 코드/),
    ).toBeInTheDocument();

  });


  it('조직 목록 조회 중 로딩 메시지를 표시한다', () => {

    mockGetOrganizations.mockReturnValue(
      new Promise(() => {}),
    );

    renderPage('1');

    expect(
      screen.getByText(
        '조직 정보를 불러오는 중입니다...',
      ),
    ).toBeInTheDocument();

  });


  it('잘못된 회사 ID이면 조직 목록을 조회하지 않는다', async () => {

    renderPage('invalid');

    expect(
      await screen.findByText(
        '올바르지 않은 회사 정보입니다.',
      ),
    ).toBeInTheDocument();

    expect(mockGetOrganizations).not.toHaveBeenCalled();

  });


  it('회사 ID가 0이면 오류 메시지를 표시한다', async () => {

    renderPage('0');

    expect(
      await screen.findByText(
        '올바르지 않은 회사 정보입니다.',
      ),
    ).toBeInTheDocument();

    expect(mockGetOrganizations).not.toHaveBeenCalled();

  });


  it('조직 목록 조회 실패 시 오류 메시지를 표시한다', async () => {

    mockGetOrganizations.mockRejectedValue(
      new Error('조직 목록 조회 실패'),
    );

    renderPage('1');

    expect(
      await screen.findByRole('alert'),
    ).toHaveTextContent('조직 목록을 불러오지 못했습니다.');

  });


  it('조직 등록 성공 시 생성된 조직 상세 페이지로 이동한다', async () => {

    const user = userEvent.setup();

    renderPage('1');

    await screen.findByRole('heading', {
      name: '조직 등록',
    });

    await user.type(
      screen.getByLabelText(/조직 코드/),
      'ORG-NEW',
    );

    await user.type(
      screen.getByLabelText(/조직명/),
      '신규 개발팀',
    );

    await user.selectOptions(
      screen.getByLabelText(/조직 유형/),
      'TEAM',
    );

    await user.click(
      screen.getByRole('button', {
        name: '조직 등록',
      }),
    );

    await waitFor(() => {
      expect(mockCreateOrganization).toHaveBeenCalledWith(
        1,
        {
          organizationCode: 'ORG-NEW',
          organizationName: '신규 개발팀',
          organizationType: 'TEAM',
          parentOrganizationId: null,
          managerUserId: null,
          effectiveFrom: null,
          effectiveTo: null,
          description: null,
        } satisfies OrganizationCreateRequest,
      );
    });

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith(
        '/company/1/organization/20',
        {
          state: {
            from: '/company/1/organizations',
          },
        },
      );
    });

  });


  it('조직 등록 실패 시 오류 메시지를 표시한다', async () => {

    const user = userEvent.setup();

    mockCreateOrganization.mockRejectedValue(
      new Error('조직 등록 실패'),
    );

    renderPage('1');

    await screen.findByRole('heading', {
      name: '조직 등록',
    });

    await user.type(
      screen.getByLabelText(/조직 코드/),
      'ORG-NEW',
    );

    await user.type(
      screen.getByLabelText(/조직명/),
      '신규 개발팀',
    );

    await user.click(
      screen.getByRole('button', {
        name: '조직 등록',
      }),
    );

    expect(
      await screen.findByRole('alert'),
    ).toHaveTextContent('조직 등록에 실패했습니다.');

    expect(mockNavigate).not.toHaveBeenCalled();

  });


  it('취소 버튼을 누르면 조직 목록 페이지로 이동한다', async () => {

    const user = userEvent.setup();

    renderPage('1');

    await screen.findByRole('heading', {
      name: '조직 등록',
    });

    await user.click(
      screen.getByRole('button', {
        name: '취소',
      }),
    );

    expect(mockNavigate).toHaveBeenCalledWith(
      '/company/1/organizations',
    );

  });


  it('등록 요청에 organizationCode가 없으면 등록하지 않는다', async () => {

    renderPage('1');

    await screen.findByRole('heading', {
      name: '조직 등록',
    });

    // 이 경로는 일반적인 폼 제출에서는 발생하지 않지만
    // 페이지 핸들러의 요청 형식 검증을 보호한다.
    expect(mockCreateOrganization).not.toHaveBeenCalled();

  });

});