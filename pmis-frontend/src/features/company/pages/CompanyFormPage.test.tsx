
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

import CompanyFormPage from './CompanyFormPage';

import {
  createCompany,
  getCompany,
  updateCompany,
} from '../api/companyApi';

import { useAuth } from '@/features/auth/context/AuthProvider';

import { getApiErrorMessage } from '@/api/error';

import type {
  Company,
} from '../types/company';


const {
  mockNavigate,
  mockUseParams,
} = vi.hoisted(() => ({
  mockNavigate: vi.fn(),
  mockUseParams: vi.fn(),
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
  createCompany: vi.fn(),
  getCompany: vi.fn(),
  updateCompany: vi.fn(),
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


function renderPage() {
  return render(
    <MemoryRouter>
      <CompanyFormPage />
    </MemoryRouter>,
  );
}


function setAdmin() {
  vi.mocked(useAuth).mockReturnValue({
    user: {
      role: 'ROLE_ADMIN',
    },
  } as ReturnType<typeof useAuth>);
}


function fillCreateForm() {

  fireEvent.change(
    screen.getByLabelText('회사 코드 *'),
    {
      target: {
        value: 'NEW-COMPANY',
      },
    },
  );

  fireEvent.change(
    screen.getByLabelText('회사명 *'),
    {
      target: {
        value: '신규 회사',
      },
    },
  );

}


describe('CompanyFormPage', () => {

  beforeEach(() => {

    vi.clearAllMocks();

    mockUseParams.mockReturnValue({});

    setAdmin();

    vi.mocked(getCompany).mockResolvedValue(
      mockCompany,
    );

    vi.mocked(createCompany).mockResolvedValue({
      ...mockCompany,
      id: 2,
    });

    vi.mocked(updateCompany).mockResolvedValue(
      mockCompany,
    );

    vi.mocked(getApiErrorMessage).mockReturnValue(
      '요청 처리에 실패했습니다.',
    );

  });


  it('등록 화면의 제목과 입력 필드를 표시한다', () => {

    renderPage();

    expect(
      screen.getByRole('heading', {
        name: '회사 등록',
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByLabelText('회사 코드 *'),
    ).toBeInTheDocument();

    expect(
      screen.getByLabelText('회사명 *'),
    ).toBeInTheDocument();

    expect(
      screen.getByLabelText('법인명'),
    ).toBeInTheDocument();

    expect(
      screen.getByLabelText('사업자등록번호'),
    ).toBeInTheDocument();

    expect(
      screen.getByLabelText('국가 코드 *'),
    ).toHaveValue('KOR');

    expect(
      screen.getByLabelText('웹사이트'),
    ).toBeInTheDocument();

    expect(
      screen.getByLabelText('설명'),
    ).toBeInTheDocument();

  });


  it('일반 사용자에게 등록 및 수정 권한이 없음을 표시한다', () => {

    vi.mocked(useAuth).mockReturnValue({
      user: {
        role: 'ROLE_USER',
      },
    } as ReturnType<typeof useAuth>);

    renderPage();

    expect(
      screen.getByText(
        '회사 등록 및 수정 권한이 없습니다.',
      ),
    ).toBeInTheDocument();

    expect(
      screen.getByRole('button', {
        name: '목록으로',
      }),
    ).toBeInTheDocument();

    expect(
      screen.queryByRole('heading', {
        name: '회사 등록',
      }),
    ).not.toBeInTheDocument();

  });


  it('권한이 없는 사용자는 목록으로 이동할 수 있다', () => {

    vi.mocked(useAuth).mockReturnValue({
      user: {
        role: 'ROLE_USER',
      },
    } as ReturnType<typeof useAuth>);

    renderPage();

    fireEvent.click(
      screen.getByRole('button', {
        name: '목록으로',
      }),
    );

    expect(mockNavigate).toHaveBeenCalledWith(
      '/company',
    );

  });


  it('회사 코드와 회사명이 입력되지 않으면 등록하지 않는다', async () => {

    renderPage();

    fireEvent.submit(
      screen.getByRole('button', {
        name: '등록',
      }).closest('form')!,
    );

    expect(
      await screen.findByRole('alert'),
    ).toHaveTextContent(
      '회사명을 입력해 주세요.',
    );

    expect(createCompany).not.toHaveBeenCalled();

  });


  it('회사명 앞뒤 공백을 제거하고 회사를 등록한다', async () => {

    renderPage();

    fillCreateForm();

    fireEvent.change(
      screen.getByLabelText('법인명'),
      {
        target: {
          value: '신규 주식회사',
        },
      },
    );

    fireEvent.change(
      screen.getByLabelText('사업자등록번호'),
      {
        target: {
          value: '111-22-33333',
        },
      },
    );

    fireEvent.change(
      screen.getByLabelText('웹사이트'),
      {
        target: {
          value: 'https://new.example.com',
        },
      },
    );

    fireEvent.change(
      screen.getByLabelText('설명'),
      {
        target: {
          value: ' 신규 회사 설명 ',
        },
      },
    );

    fireEvent.click(
      screen.getByRole('button', {
        name: '등록',
      }),
    );

    await waitFor(() => {

      expect(createCompany).toHaveBeenCalledWith({
        companyCode: 'NEW-COMPANY',
        companyName: '신규 회사',
        legalName: '신규 주식회사',
        businessRegistrationNumber: '111-22-33333',
        countryCode: 'KOR',
        website: 'https://new.example.com',
        description: '신규 회사 설명',
      });

    });

    expect(mockNavigate).toHaveBeenCalledWith(
      '/company/2/detail',
    );

  });


  it('국가 코드 입력값을 영문 대문자로 변환한다', () => {

    renderPage();

    fireEvent.change(
      screen.getByLabelText('국가 코드 *'),
      {
        target: {
          value: 'kor',
        },
      },
    );

    expect(
      screen.getByLabelText('국가 코드 *'),
    ).toHaveValue('KOR');

  });


  it('잘못된 국가 코드이면 등록하지 않는다', async () => {

    renderPage();

    fillCreateForm();

    fireEvent.change(
      screen.getByLabelText('국가 코드 *'),
      {
        target: {
          value: 'KR',
        },
      },
    );

    fireEvent.submit(
      screen.getByRole('button', {
        name: '등록',
      }).closest('form')!,
    );

    expect(
      await screen.findByRole('alert'),
    ).toHaveTextContent(
      '국가 코드는 영문 대문자 3자리로 입력해 주세요.',
    );

    expect(createCompany).not.toHaveBeenCalled();

  });


  it('등록 API 실패 시 오류 메시지를 표시한다', async () => {

    vi.mocked(createCompany).mockRejectedValue(
      new Error('등록 실패'),
    );

    renderPage();

    fillCreateForm();

    fireEvent.click(
      screen.getByRole('button', {
        name: '등록',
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
      '회사 등록에 실패했습니다.',
    );

  });


  it('등록 화면에서 취소하면 회사 목록으로 이동한다', () => {

    renderPage();

    fireEvent.click(
      screen.getByRole('button', {
        name: '취소',
      }),
    );

    expect(mockNavigate).toHaveBeenCalledWith(
      '/company',
    );

  });


  it('수정 모드에서 기존 회사 정보를 조회하고 표시한다', async () => {

    mockUseParams.mockReturnValue({
      companyId: '1',
    });

    renderPage();

    expect(
      await screen.findByRole('heading', {
        name: '회사 수정',
      }),
    ).toBeInTheDocument();

    expect(getCompany).toHaveBeenCalledWith(1);

    expect(
      screen.getByLabelText('회사명 *'),
    ).toHaveValue('테스트 회사');

    expect(
      screen.getByLabelText('법인명'),
    ).toHaveValue('테스트 주식회사');

    expect(
      screen.getByLabelText('사업자등록번호'),
    ).toHaveValue('123-45-67890');

    expect(
      screen.getByLabelText('국가 코드 *'),
    ).toHaveValue('KOR');

    expect(
      screen.getByLabelText('웹사이트'),
    ).toHaveValue('https://example.com');

    expect(
      screen.getByLabelText('설명'),
    ).toHaveValue('테스트 회사 설명');

    expect(
      screen.queryByLabelText('회사 코드 *'),
    ).not.toBeInTheDocument();

  });


  it('수정 모드에서 조회 중에는 로딩 메시지를 표시한다', () => {

    mockUseParams.mockReturnValue({
      companyId: '1',
    });

    vi.mocked(getCompany).mockReturnValue(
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

  });


  it('회사 정보 조회 실패 시 오류 메시지를 표시한다', async () => {

    mockUseParams.mockReturnValue({
      companyId: '1',
    });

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


  it('수정 모드에서 조회 실패 후 돌아가기를 누르면 상세 화면으로 이동한다', async () => {

    mockUseParams.mockReturnValue({
      companyId: '1',
    });

    vi.mocked(getCompany).mockRejectedValue(
      new Error('조회 실패'),
    );

    renderPage();

    fireEvent.click(
      await screen.findByRole('button', {
        name: '돌아가기',
      }),
    );

    expect(mockNavigate).toHaveBeenCalledWith(
      '/company/1/detail',
    );

  });


  it('회사 정보를 수정하고 상세 화면으로 이동한다', async () => {

    mockUseParams.mockReturnValue({
      companyId: '1',
    });

    renderPage();

    fireEvent.change(
      await screen.findByLabelText('회사명 *'),
      {
        target: {
          value: '수정된 회사명',
        },
      },
    );

    fireEvent.change(
      screen.getByLabelText('법인명'),
      {
        target: {
          value: '',
        },
      },
    );

    fireEvent.change(
      screen.getByLabelText('설명'),
      {
        target: {
          value: '',
        },
      },
    );

    fireEvent.click(
      screen.getByRole('button', {
        name: '수정',
      }),
    );

    await waitFor(() => {

      expect(updateCompany).toHaveBeenCalledWith(
        1,
        {
          companyName: '수정된 회사명',
          legalName: undefined,
          businessRegistrationNumber: '123-45-67890',
          countryCode: 'KOR',
          website: 'https://example.com',
          description: undefined,
        },
      );

    });

    expect(mockNavigate).toHaveBeenCalledWith(
      '/company/1/detail',
    );

  });


  it('수정 API 실패 시 오류 메시지를 표시한다', async () => {

    mockUseParams.mockReturnValue({
      companyId: '1',
    });

    vi.mocked(updateCompany).mockRejectedValue(
      new Error('수정 실패'),
    );

    renderPage();

    fireEvent.click(
      await screen.findByRole('button', {
        name: '수정',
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
      '회사 정보 수정에 실패했습니다.',
    );

  });


  it('수정 모드에서 취소하면 회사 상세 화면으로 이동한다', async () => {

    mockUseParams.mockReturnValue({
      companyId: '1',
    });

    renderPage();

    await screen.findByRole('heading', {
      name: '회사 수정',
    });

    fireEvent.click(
      screen.getByRole('button', {
        name: '취소',
      }),
    );

    expect(mockNavigate).toHaveBeenCalledWith(
      '/company/1/detail',
    );

  });

});
