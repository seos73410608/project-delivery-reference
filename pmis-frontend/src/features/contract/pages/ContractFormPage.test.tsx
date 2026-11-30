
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

import { MemoryRouter } from 'react-router-dom';

import ContractFormPage from './ContractFormPage';

import {
  createContract,
  getContract,
  updateContract,
} from '../api/contractApi';

import { useAuth } from '@/features/auth/context/AuthProvider';

import { getApiErrorMessage } from '@/api/error';

import type { Contract } from '../types/contract';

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

vi.mock('../api/contractApi', () => ({
  createContract: vi.fn(),
  getContract: vi.fn(),
  updateContract: vi.fn(),
}));

vi.mock('@/features/auth/context/AuthProvider', () => ({
  useAuth: vi.fn(),
}));

vi.mock('@/api/error', () => ({
  getApiErrorMessage: vi.fn(),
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
  updatedAt: '2026-01-02T09:00:00',
};

function renderPage() {
  return render(
    <MemoryRouter>
      <ContractFormPage />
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
    screen.getByLabelText(/계약 코드/),
    {
      target: { value: 'CT-NEW-001' },
    },
  );

  fireEvent.change(
    screen.getByLabelText(/계약명/),
    {
      target: { value: '신규 계약' },
    },
  );

  fireEvent.change(
    screen.getByLabelText(/계약 시작일/),
    {
      target: { value: '2026-01-01' },
    },
  );

  fireEvent.change(
    screen.getByLabelText(/계약 종료일/),
    {
      target: { value: '2026-12-31' },
    },
  );
}

describe('ContractFormPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mockUseParams.mockReturnValue({});

    setAdmin();

    vi.mocked(getContract).mockResolvedValue(
      mockContract,
    );

    vi.mocked(createContract).mockResolvedValue({
      ...mockContract,
      id: 2,
    });

    vi.mocked(updateContract).mockResolvedValue(
      mockContract,
    );

    vi.mocked(getApiErrorMessage).mockReturnValue(
      '요청 처리에 실패했습니다.',
    );
  });

  it('등록 화면의 제목과 입력 필드를 표시한다', () => {
    renderPage();

    expect(
      screen.getByRole('heading', {
        name: '계약 등록',
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByLabelText(/계약 코드/),
    ).toBeInTheDocument();

    expect(
      screen.getByLabelText(/계약명/),
    ).toBeInTheDocument();

    expect(
      screen.getByLabelText(/계약 유형/),
    ).toHaveValue('PROJECT');

    expect(
      screen.getByLabelText('계약 체결일'),
    ).toBeInTheDocument();

    expect(
      screen.getByLabelText(/계약 시작일/),
    ).toBeInTheDocument();

    expect(
      screen.getByLabelText(/계약 종료일/),
    ).toBeInTheDocument();

    expect(
      screen.getByLabelText(/통화 코드/),
    ).toHaveValue('KRW');

    expect(
      screen.getByLabelText('계약 금액'),
    ).toBeInTheDocument();

    expect(
      screen.getByLabelText('계약 설명'),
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
        '계약 등록 및 수정 권한이 없습니다.',
      ),
    ).toBeInTheDocument();

    expect(
      screen.getByRole('button', {
        name: '목록으로',
      }),
    ).toBeInTheDocument();

    expect(
      screen.queryByRole('heading', {
        name: '계약 등록',
      }),
    ).not.toBeInTheDocument();
  });

  it('권한이 없는 사용자는 계약 목록으로 이동할 수 있다', () => {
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
      '/contract',
    );
  });

  it('계약 코드와 계약명이 입력되지 않으면 등록하지 않는다', async () => {
    renderPage();

    fireEvent.click(
      screen.getByRole('button', {
        name: '계약 등록',
      }),
    );

    expect(
      await screen.findByText(
        '계약 코드를 입력해 주세요.',
      ),
    ).toBeInTheDocument();

    expect(createContract).not.toHaveBeenCalled();
  });

  it('필수 입력값을 검증하고 계약을 등록한다', async () => {
    renderPage();

    fillCreateForm();

    fireEvent.change(
      screen.getByLabelText('계약 체결일'),
      {
        target: { value: '2026-01-01' },
      },
    );

    fireEvent.change(
      screen.getByLabelText('계약 금액'),
      {
        target: { value: '50000000' },
      },
    );

    fireEvent.change(
      screen.getByLabelText('계약 설명'),
      {
        target: { value: ' 신규 계약 설명 ' },
      },
    );

    fireEvent.click(
      screen.getByRole('button', {
        name: '계약 등록',
      }),
    );

    await waitFor(() => {
      expect(createContract).toHaveBeenCalledWith({
        contractCode: 'CT-NEW-001',
        contractName: '신규 계약',
        contractType: 'PROJECT',
        signedDate: '2026-01-01',
        startDate: '2026-01-01',
        endDate: '2026-12-31',
        currencyCode: 'KRW',
        contractAmount: 50000000,
        description: '신규 계약 설명',
      });
    });

    expect(mockNavigate).toHaveBeenCalledWith(
      '/contract/2/detail',
    );
  });

  it('종료일이 시작일보다 빠르면 등록하지 않는다', async () => {
    renderPage();

    fillCreateForm();

    fireEvent.change(
      screen.getByLabelText(/계약 시작일/),
      {
        target: { value: '2026-12-31' },
      },
    );

    fireEvent.change(
      screen.getByLabelText(/계약 종료일/),
      {
        target: { value: '2026-01-01' },
      },
    );

    fireEvent.click(
      screen.getByRole('button', {
        name: '계약 등록',
      }),
    );

    expect(
      await screen.findByText(
        '계약 종료일은 시작일보다 빠를 수 없습니다.',
      ),
    ).toBeInTheDocument();

    expect(createContract).not.toHaveBeenCalled();
  });

  it('통화 코드 입력값을 영문 대문자로 변환한다', () => {
    renderPage();

    fireEvent.change(
      screen.getByLabelText(/통화 코드/),
      {
        target: { value: 'krw' },
      },
    );

    expect(
      screen.getByLabelText(/통화 코드/),
    ).toHaveValue('KRW');
  });

  it('잘못된 통화 코드이면 등록하지 않는다', async () => {
    renderPage();

    fillCreateForm();

    fireEvent.change(
      screen.getByLabelText(/통화 코드/),
      {
        target: { value: 'KR' },
      },
    );

    fireEvent.click(
      screen.getByRole('button', {
        name: '계약 등록',
      }),
    );

    expect(
      await screen.findByText(
        '통화 코드는 영문 대문자 3자리로 입력해 주세요.',
      ),
    ).toBeInTheDocument();

    expect(createContract).not.toHaveBeenCalled();
  });

  it('음수 계약 금액이면 등록하지 않는다', async () => {
    renderPage();

    fillCreateForm();

    fireEvent.change(
      screen.getByLabelText('계약 금액'),
      {
        target: { value: '-100' },
      },
    );

    fireEvent.click(
      screen.getByRole('button', {
        name: '계약 등록',
      }),
    );

    expect(
      await screen.findByText(
        '계약 금액은 0 이상의 숫자로 입력해 주세요.',
      ),
    ).toBeInTheDocument();

    expect(createContract).not.toHaveBeenCalled();
  });

  it('등록 API 실패 시 오류 메시지를 표시한다', async () => {
    vi.mocked(createContract).mockRejectedValue(
      new Error('등록 실패'),
    );

    renderPage();

    fillCreateForm();

    fireEvent.click(
      screen.getByRole('button', {
        name: '계약 등록',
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
      '계약 등록에 실패했습니다.',
    );
  });

  it('등록 화면에서 취소하면 계약 목록으로 이동한다', () => {
    renderPage();

    fireEvent.click(
      screen.getByRole('button', {
        name: '취소',
      }),
    );

    expect(mockNavigate).toHaveBeenCalledWith(
      '/contract',
    );
  });

  it('수정 모드에서 기존 계약 정보를 조회하고 표시한다', async () => {
    mockUseParams.mockReturnValue({
      contractId: '1',
    });

    renderPage();

    expect(
      await screen.findByRole('heading', {
        name: '계약 수정',
      }),
    ).toBeInTheDocument();

    expect(getContract).toHaveBeenCalledWith(1);

    await waitFor(() => {
      expect(
        screen.getByLabelText(/계약 코드/),
      ).toHaveValue('CT-2026-001');
    });

    expect(
      screen.getByLabelText(/계약 코드/),
    ).toBeDisabled();

    expect(
      screen.getByLabelText(/계약명/),
    ).toHaveValue('PMIS 구축 계약');

    expect(
      screen.getByLabelText(/계약 유형/),
    ).toHaveValue('PROJECT');

    expect(
      screen.getByLabelText('계약 체결일'),
    ).toHaveValue('2026-01-01');

    expect(
      screen.getByLabelText(/계약 시작일/),
    ).toHaveValue('2026-01-01');

    expect(
      screen.getByLabelText(/계약 종료일/),
    ).toHaveValue('2026-12-31');

    expect(
      screen.getByLabelText(/통화 코드/),
    ).toHaveValue('KRW');

    expect(
      screen.getByLabelText('계약 금액'),
    ).toHaveValue(100000000);

    expect(
      screen.getByLabelText('계약 설명'),
    ).toHaveValue('PMIS 구축 프로젝트 계약');
  });

  it('수정 모드에서 조회 중에는 로딩 메시지를 표시한다', () => {
    mockUseParams.mockReturnValue({
      contractId: '1',
    });

    vi.mocked(getContract).mockReturnValue(
      new Promise(() => {}),
    );

    renderPage();

    expect(
      screen.getByText(
        '계약 정보를 불러오는 중입니다.',
      ),
    ).toBeInTheDocument();
  });

  it('잘못된 계약 ID이면 오류 메시지를 표시한다', async () => {
    mockUseParams.mockReturnValue({
      contractId: 'abc',
    });

    renderPage();

    expect(
      await screen.findByRole('alert'),
    ).toHaveTextContent(
      '올바르지 않은 계약 ID입니다.',
    );

    expect(getContract).not.toHaveBeenCalled();
  });

  it('계약 정보 조회 실패 시 오류 메시지를 표시한다', async () => {
    mockUseParams.mockReturnValue({
      contractId: '1',
    });

    vi.mocked(getContract).mockRejectedValue(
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
      '계약 정보를 불러오지 못했습니다.',
    );
  });

  it('수정 모드에서 조회 실패 후 돌아가기를 누르면 상세 화면으로 이동한다', async () => {
    mockUseParams.mockReturnValue({
      contractId: '1',
    });

    vi.mocked(getContract).mockRejectedValue(
      new Error('조회 실패'),
    );

    renderPage();

    fireEvent.click(
      await screen.findByRole('button', {
        name: '돌아가기',
      }),
    );

    expect(mockNavigate).toHaveBeenCalledWith(
      '/contract/1/detail',
    );
  });

  it('계약 정보를 수정하고 상세 화면으로 이동한다', async () => {
    mockUseParams.mockReturnValue({
      contractId: '1',
    });

    renderPage();

    fireEvent.change(
      await screen.findByLabelText(/계약명/),
      {
        target: { value: '수정된 계약명' },
      },
    );

    fireEvent.change(
      screen.getByLabelText('계약 설명'),
      {
        target: { value: '' },
      },
    );

    fireEvent.click(
      screen.getByRole('button', {
        name: '변경 사항 저장',
      }),
    );

    await waitFor(() => {
      expect(updateContract).toHaveBeenCalledWith(
        1,
        {
          contractName: '수정된 계약명',
          contractType: 'PROJECT',
          signedDate: '2026-01-01',
          startDate: '2026-01-01',
          endDate: '2026-12-31',
          currencyCode: 'KRW',
          contractAmount: 100000000,
          description: undefined,
        },
      );
    });

    expect(mockNavigate).toHaveBeenCalledWith(
      '/contract/1/detail',
    );
  });

  it('수정 API 실패 시 오류 메시지를 표시한다', async () => {
    mockUseParams.mockReturnValue({
      contractId: '1',
    });

    vi.mocked(updateContract).mockRejectedValue(
      new Error('수정 실패'),
    );

    renderPage();

    await waitFor(() => {
      expect(
        screen.getByLabelText(/계약명/),
      ).toHaveValue('PMIS 구축 계약');

      expect(
        screen.getByLabelText(/계약 시작일/),
      ).toHaveValue('2026-01-01');
    });

    fireEvent.click(
      screen.getByRole('button', {
        name: '변경 사항 저장',
      }),
    );

    await waitFor(() => {
      expect(updateContract).toHaveBeenCalled();
    });

    expect(
      await screen.findByRole('alert'),
    ).toHaveTextContent(
      '요청 처리에 실패했습니다.',
    );

    expect(
      getApiErrorMessage,
    ).toHaveBeenCalledWith(
      expect.any(Error),
      '계약 정보 수정에 실패했습니다.',
    );
  });

  it('수정 모드에서 취소하면 계약 상세 화면으로 이동한다', async () => {
    mockUseParams.mockReturnValue({
      contractId: '1',
    });

    renderPage();

    await screen.findByRole('heading', {
      name: '계약 수정',
    });

    fireEvent.click(
      screen.getByRole('button', {
        name: '취소',
      }),
    );

    expect(mockNavigate).toHaveBeenCalledWith(
      '/contract/1/detail',
    );
  });
});
