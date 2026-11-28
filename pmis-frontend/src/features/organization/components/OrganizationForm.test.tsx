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

import OrganizationForm from './OrganizationForm';

import type {
  Organization,
  OrganizationCreateRequest,
  OrganizationUpdateRequest,
} from '../types/organization';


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


const mockOrganizations: Organization[] = [
  mockOrganization,
  {
    ...mockOrganization,
    id: 11,
    organizationCode: 'ORG-002',
    organizationName: '운영팀',
    organizationType: 'TEAM',
    status: 'ACTIVE',
  },
  {
    ...mockOrganization,
    id: 12,
    organizationCode: 'ORG-003',
    organizationName: '종료된 조직',
    organizationType: 'DEPARTMENT',
    status: 'INACTIVE',
  },
];


const mockOnSubmit = vi.fn<
  (
    request:
      | OrganizationCreateRequest
      | OrganizationUpdateRequest,
  ) => Promise<void>
>();

const mockOnCancel = vi.fn();


function renderCreateForm(
  overrides: Partial<React.ComponentProps<typeof OrganizationForm>> = {},
) {
  return render(
    <OrganizationForm
      mode="create"
      organizations={mockOrganizations}
      onSubmit={mockOnSubmit}
      onCancel={mockOnCancel}
      {...overrides}
    />,
  );
}


function renderEditForm(
  overrides: Partial<React.ComponentProps<typeof OrganizationForm>> = {},
) {
  return render(
    <OrganizationForm
      mode="edit"
      initialData={mockOrganization}
      organizations={mockOrganizations}
      onSubmit={mockOnSubmit}
      onCancel={mockOnCancel}
      {...overrides}
    />,
  );
}


describe('OrganizationForm', () => {

  beforeEach(() => {
    vi.clearAllMocks();

    mockOnSubmit.mockResolvedValue(undefined);
  });


  it('등록 모드에서 빈 입력 폼을 표시한다', () => {

    renderCreateForm();

    expect(
      screen.getByLabelText(/조직 코드/),
    ).toHaveValue('');

    expect(
      screen.getByLabelText(/조직명/),
    ).toHaveValue('');

    expect(
      screen.getByLabelText(/조직 유형/),
    ).toHaveValue('DEPARTMENT');

    expect(
      screen.getByRole('button', {
        name: '조직 등록',
      }),
    ).toBeInTheDocument();

  });


  it('조직 코드와 조직명이 없으면 등록하지 않는다', async () => {

    const user = userEvent.setup();

    renderCreateForm();

    await user.click(
      screen.getByRole('button', {
        name: '조직 등록',
      }),
    );

    expect(
      await screen.findByText(
        '조직 코드를 입력해 주세요.',
      ),
    ).toBeInTheDocument();

    expect(
      screen.getByText(
        '조직명을 입력해 주세요.',
      ),
    ).toBeInTheDocument();

    expect(mockOnSubmit).not.toHaveBeenCalled();

  });


  it('조직 코드와 조직명이 입력되면 등록 요청을 전달한다', async () => {

    const user = userEvent.setup();

    renderCreateForm();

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
      expect(mockOnSubmit).toHaveBeenCalledWith({
        organizationCode: 'ORG-NEW',
        organizationName: '신규 개발팀',
        organizationType: 'TEAM',
        parentOrganizationId: null,
        managerUserId: null,
        effectiveFrom: null,
        effectiveTo: null,
        description: null,
      });
    });

  });


  it('상위 조직에는 활성 조직만 표시하고 현재 조직은 제외한다', () => {

    renderEditForm();

    const parentSelect = screen.getByLabelText(
      '상위 조직',
    );

    expect(
      parentSelect.querySelector(
        'option[value="10"]',
      ),
    ).not.toBeInTheDocument();

    expect(
      parentSelect.querySelector(
        'option[value="11"]',
      ),
    ).toBeInTheDocument();

    expect(
      parentSelect.querySelector(
        'option[value="12"]',
      ),
    ).not.toBeInTheDocument();

  });


  it('상위 조직과 책임자 ID를 숫자로 변환하여 전달한다', async () => {

    const user = userEvent.setup();

    renderCreateForm();

    await user.type(
      screen.getByLabelText(/조직 코드/),
      'ORG-NEW',
    );

    await user.type(
      screen.getByLabelText(/조직명/),
      '신규 개발팀',
    );

    await user.selectOptions(
      screen.getByLabelText('상위 조직'),
      '11',
    );

    await user.type(
      screen.getByLabelText('책임자 사용자 ID'),
      '200',
    );

    await user.click(
      screen.getByRole('button', {
        name: '조직 등록',
      }),
    );

    await waitFor(() => {
      expect(mockOnSubmit).toHaveBeenCalledWith(
        expect.objectContaining({
          parentOrganizationId: 11,
          managerUserId: 200,
        }),
      );
    });

  });


  it('잘못된 책임자 사용자 ID를 검증한다', async () => {

    const user = userEvent.setup();

    renderCreateForm();

    await user.type(
      screen.getByLabelText(/조직 코드/),
      'ORG-NEW',
    );

    await user.type(
      screen.getByLabelText(/조직명/),
      '신규 개발팀',
    );

    const managerUserIdInput = screen.getByLabelText(
      '책임자 사용자 ID',
    );

    await user.clear(managerUserIdInput);
    await user.type(managerUserIdInput, '0');

    await user.click(
      screen.getByRole('button', {
        name: '조직 등록',
      }),
    );

    expect(
      await screen.findByText(
        '책임자 사용자 ID는 양의 정수로 입력해 주세요.',
      ),
    ).toBeInTheDocument();

    expect(mockOnSubmit).not.toHaveBeenCalled();

  });


  it('종료일이 시작일보다 빠르면 검증 오류를 표시한다', async () => {

    const user = userEvent.setup();

    renderCreateForm();

    await user.type(
      screen.getByLabelText(/조직 코드/),
      'ORG-NEW',
    );

    await user.type(
      screen.getByLabelText(/조직명/),
      '신규 개발팀',
    );

    await user.type(
      screen.getByLabelText('적용 시작일'),
      '2026-12-31',
    );

    await user.type(
      screen.getByLabelText('적용 종료일'),
      '2026-01-01',
    );

    await user.click(
      screen.getByRole('button', {
        name: '조직 등록',
      }),
    );

    expect(
      await screen.findByText(
        '종료일은 시작일보다 빠를 수 없습니다.',
      ),
    ).toBeInTheDocument();

    expect(mockOnSubmit).not.toHaveBeenCalled();

  });


  it('수정 모드에서 기존 조직 정보를 표시한다', () => {

    renderEditForm();

    expect(
      screen.getByLabelText(/조직 코드/),
    ).toHaveValue('ORG-001');

    expect(
      screen.getByLabelText(/조직 코드/),
    ).toBeDisabled();

    expect(
      screen.getByLabelText(/조직명/),
    ).toHaveValue('개발본부');

    expect(
      screen.getByLabelText(/조직 유형/),
    ).toHaveValue('DIVISION');

    expect(
      screen.getByLabelText('책임자 사용자 ID'),
    ).toHaveValue(100);

    expect(
      screen.getByLabelText('적용 시작일'),
    ).toHaveValue('2026-01-01');

    expect(
      screen.getByLabelText('설명'),
    ).toHaveValue('개발 업무 담당');

    expect(
      screen.getByRole('button', {
        name: '변경 사항 저장',
      }),
    ).toBeInTheDocument();

  });


  it('수정 모드에서는 조직 코드를 제외한 변경 정보를 전달한다', async () => {

    const user = userEvent.setup();

    renderEditForm();

    const nameInput = screen.getByLabelText(/조직명/);

    await user.clear(nameInput);

    await user.type(nameInput, '변경된 개발본부');

    await user.click(
      screen.getByRole('button', {
        name: '변경 사항 저장',
      }),
    );

    await waitFor(() => {
      expect(mockOnSubmit).toHaveBeenCalledWith({
        organizationName: '변경된 개발본부',
        organizationType: 'DIVISION',
        parentOrganizationId: null,
        managerUserId: 100,
        effectiveFrom: '2026-01-01',
        effectiveTo: null,
        description: '개발 업무 담당',
      });
    });

  });


  it('취소 버튼을 누르면 취소 콜백을 호출한다', async () => {

    const user = userEvent.setup();

    renderCreateForm();

    await user.click(
      screen.getByRole('button', {
        name: '취소',
      }),
    );

    expect(mockOnCancel).toHaveBeenCalledTimes(1);

  });


  it('저장 중에는 입력과 버튼을 비활성화한다', () => {

    renderCreateForm({
      loading: true,
    });

    expect(
      screen.getByLabelText(/조직 코드/),
    ).toBeDisabled();

    expect(
      screen.getByLabelText(/조직명/),
    ).toBeDisabled();

    expect(
      screen.getByRole('button', {
        name: '저장 중...',
      }),
    ).toBeDisabled();

  });


  it('저장 콜백 실패 시 오류 메시지를 표시한다', async () => {

    const user = userEvent.setup();

    mockOnSubmit.mockRejectedValue(
      new Error('조직 저장 실패'),
    );

    renderCreateForm();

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
    ).toHaveTextContent('조직 저장 실패');

  });


  it('조직 설명이 비어 있으면 null로 전달한다', async () => {

    const user = userEvent.setup();

    renderCreateForm();

    await user.type(
      screen.getByLabelText(/조직 코드/),
      'ORG-NEW',
    );

    await user.type(
      screen.getByLabelText(/조직명/),
      '신규 개발팀',
    );

    await user.type(
      screen.getByLabelText('설명'),
      '   ',
    );

    await user.click(
      screen.getByRole('button', {
        name: '조직 등록',
      }),
    );

    await waitFor(() => {
      expect(mockOnSubmit).toHaveBeenCalledWith(
        expect.objectContaining({
          description: null,
        }),
      );
    });

  });

});