
import {
    beforeEach,
    describe,
    expect,
    it,
    vi,
} from "vitest";

import {
    fireEvent,
    render,
    screen,
    waitFor,
} from "@testing-library/react";

import OperationParticipantList from "./OperationParticipantList";

import {
    getCompanies,
} from "@/features/company/api/companyApi";

import {
    getOrganizations,
} from "@/features/organization/api/organizationApi";

import {
    changeOperationParticipantPrimary,
    closeOperationParticipant,
    createOperationParticipant,
    getAllOperationParticipants,
} from "../api/operationApi";


vi.mock("@/features/company/api/companyApi", () => ({
    getCompanies: vi.fn(),
}));

vi.mock("@/features/organization/api/organizationApi", () => ({
    getOrganizations: vi.fn(),
}));

vi.mock("../api/operationApi", () => ({
    changeOperationParticipantPrimary: vi.fn(),
    closeOperationParticipant: vi.fn(),
    createOperationParticipant: vi.fn(),
    getAllOperationParticipants: vi.fn(),
}));


const mockParticipants = [
    {
        id: 1,
        role: "SERVICE_OWNER" as const,
        primary: true,
        effectiveFrom: "2026-01-01",
        effectiveTo: null,
        description: "서비스 운영 책임",
        company: {
            id: 1,
            companyCode: "COMP-001",
            companyName: "테스트 회사",
        },
        organization: {
            id: 1,
            organizationCode: "ORG-001",
            organizationName: "운영 조직",
        },
    },
    {
        id: 2,
        role: "OPERATOR" as const,
        primary: false,
        effectiveFrom: "2026-02-01",
        effectiveTo: "2026-06-30",
        description: "기존 운영 담당",
        company: {
            id: 2,
            companyCode: "COMP-002",
            companyName: "이전 회사",
        },
        organization: null,
    },
];


const mockCompanies = {
    content: [
        {
            id: 1,
            companyCode: "COMP-001",
            companyName: "테스트 회사",
            status: "ACTIVE",
        },
        {
            id: 2,
            companyCode: "COMP-002",
            companyName: "이전 회사",
            status: "ACTIVE",
        },
    ],
};


const mockOrganizations = [
    {
        id: 1,
        organizationCode: "ORG-001",
        organizationName: "운영 조직",
        status: "ACTIVE",
    },
    {
        id: 2,
        organizationCode: "ORG-002",
        organizationName: "비활성 조직",
        status: "INACTIVE",
    },
];


function renderComponent(isAdmin = true) {
    return render(
        <OperationParticipantList
            operationId={1}
            isAdmin={isAdmin}
        />,
    );
}


describe("OperationParticipantList", () => {

    beforeEach(() => {
        vi.clearAllMocks();

        vi.mocked(getAllOperationParticipants).mockResolvedValue(
            mockParticipants,
        );

        vi.mocked(getCompanies).mockResolvedValue(
            mockCompanies as never,
        );

        vi.mocked(getOrganizations).mockResolvedValue(
            mockOrganizations as never,
        );

        vi.mocked(createOperationParticipant).mockResolvedValue(
            undefined as never,
        );

        vi.mocked(changeOperationParticipantPrimary).mockResolvedValue(
            undefined as never,
        );

        vi.mocked(closeOperationParticipant).mockResolvedValue(
            undefined as never,
        );

        vi.spyOn(window, "confirm").mockReturnValue(true);
    });


    it("운영 참여자 목록을 조회한다", async () => {
        renderComponent();

        expect(
            await screen.findByText("테스트 회사"),
        ).toBeInTheDocument();

        expect(
            screen.getByText("이전 회사"),
        ).toBeInTheDocument();

        expect(getAllOperationParticipants).toHaveBeenCalledWith(1);
    });


    it("참여자 목록 조회 중 로딩 메시지를 표시한다", () => {
        vi.mocked(getAllOperationParticipants).mockReturnValue(
            new Promise(() => {}),
        );

        renderComponent();

        expect(
            screen.getByText(
                "운영 참여자 정보를 불러오는 중입니다.",
            ),
        ).toBeInTheDocument();
    });


    it("참여자 목록 조회 실패 시 오류 메시지를 표시한다", async () => {
        vi.mocked(getAllOperationParticipants).mockRejectedValueOnce(
            new Error("Backend error"),
        );

        renderComponent();

        expect(
            await screen.findByRole("alert"),
        ).toHaveTextContent(
            "운영 참여자 목록을 불러오지 못했습니다.",
        );
    });


    it("참여자가 없으면 빈 목록 메시지를 표시한다", async () => {
        vi.mocked(getAllOperationParticipants).mockResolvedValueOnce(
            [],
        );

        renderComponent(false);

        expect(
            await screen.findByText(
                "등록된 운영 참여자가 없습니다.",
            ),
        ).toBeInTheDocument();
    });


    it("참여자의 회사, 조직, 역할, 기간 및 설명을 표시한다", async () => {
        renderComponent(false);

        expect(
            await screen.findByText("테스트 회사"),
        ).toBeInTheDocument();

        expect(
            screen.getByText("운영 조직"),
        ).toBeInTheDocument();

        expect(
            screen.getByText("서비스 책임자"),
        ).toBeInTheDocument();

        expect(
            screen.getByText("서비스 운영 책임"),
        ).toBeInTheDocument();

        const participantCard = screen
            .getByText("테스트 회사")
            .closest("article");

        expect(participantCard).toHaveTextContent(
            /2026-01-01\s*~\s*-/,
        );

        expect(
            screen.getByText("조직 미지정"),
        ).toBeInTheDocument();
    });


    it("USER에게 참여자 등록 및 관리 기능을 표시하지 않는다", async () => {
        renderComponent(false);

        await screen.findByText("테스트 회사");

        expect(
            screen.queryByRole("button", {
                name: "참여자 등록",
            }),
        ).not.toBeInTheDocument();

        expect(
            screen.queryByRole("button", {
                name: "주담당 해제",
            }),
        ).not.toBeInTheDocument();

        expect(
            screen.queryByRole("button", {
                name: "참여 종료",
            }),
        ).not.toBeInTheDocument();

        expect(getCompanies).not.toHaveBeenCalled();
    });


    it("ADMIN에게 참여자 등록 버튼을 표시하고 등록 폼을 연다", async () => {
        renderComponent(true);

        await screen.findByText("테스트 회사");

        fireEvent.click(
            screen.getByRole("button", {
                name: "참여자 등록",
            }),
        );

        expect(
            screen.getByRole("heading", {
                name: "운영 참여자 등록",
            }),
        ).toBeInTheDocument();

        expect(
            screen.getByLabelText(/회사/),
        ).toBeInTheDocument();

        expect(getCompanies).toHaveBeenCalledWith({
            status: "ACTIVE",
            page: 0,
            size: 100,
            sort: "companyName,asc",
        });
    });


    it("회사 선택 시 활성 조직만 조회하여 표시한다", async () => {
        renderComponent(true);

        await screen.findByText("테스트 회사");

        fireEvent.click(
            screen.getByRole("button", {
                name: "참여자 등록",
            }),
        );

        fireEvent.change(
            screen.getByLabelText(/회사/),
            {
                target: {
                    value: "1",
                },
            },
        );

        await waitFor(() => {
            expect(getOrganizations).toHaveBeenCalledWith(1);
        });

        expect(
            await screen.findByRole("option", {
                name: "운영 조직",
            }),
        ).toBeInTheDocument();

        expect(
            screen.queryByRole("option", {
                name: "비활성 조직",
            }),
        ).not.toBeInTheDocument();
    });


    it("회사 선택을 변경하면 조직 선택을 초기화한다", async () => {
        renderComponent(true);

        await screen.findByText("테스트 회사");

        fireEvent.click(
            screen.getByRole("button", {
                name: "참여자 등록",
            }),
        );

        fireEvent.change(
            screen.getByLabelText(/회사/),
            {
                target: {
                    value: "1",
                },
            },
        );

        await screen.findByRole("option", {
            name: "운영 조직",
        });

        fireEvent.change(
            screen.getByLabelText("조직"),
            {
                target: {
                    value: "1",
                },
            },
        );

        fireEvent.change(
            screen.getByLabelText(/회사/),
            {
                target: {
                    value: "2",
                },
            },
        );

        expect(
            screen.getByLabelText("조직"),
        ).toHaveValue("");
    });


    it("회사 목록 조회 실패 시 오류 메시지를 표시한다", async () => {
        vi.mocked(getCompanies).mockRejectedValueOnce(
            new Error("Backend error"),
        );

        renderComponent(true);

        expect(
            await screen.findByRole("alert"),
        ).toHaveTextContent(
            "회사 목록을 불러오지 못했습니다.",
        );
    });


    it("조직 목록 조회 실패 시 오류 메시지를 표시한다", async () => {
        vi.mocked(getOrganizations).mockRejectedValueOnce(
            new Error("Backend error"),
        );

        renderComponent(true);

        await screen.findByText("테스트 회사");

        fireEvent.click(
            screen.getByRole("button", {
                name: "참여자 등록",
            }),
        );

        fireEvent.change(
            screen.getByLabelText(/회사/),
            {
                target: {
                    value: "1",
                },
            },
        );

        expect(
            await screen.findByRole("alert"),
        ).toHaveTextContent(
            "조직 목록을 불러오지 못했습니다.",
        );
    });


    it("회사 미선택 상태에서는 필수 입력 검증으로 등록을 차단한다", async () => {
        renderComponent(true);

        await screen.findByText("테스트 회사");

        fireEvent.click(
            screen.getByRole("button", {
                name: "참여자 등록",
            }),
        );

        const companySelect = screen.getByLabelText(/회사/);

        expect(companySelect).toBeRequired();
        expect(companySelect).toHaveValue("");

        fireEvent.click(
            screen.getByRole("button", {
                name: "등록",
            }),
        );

        expect(createOperationParticipant).not.toHaveBeenCalled();
    });


    it("ADMIN은 회사를 선택하여 운영 참여자를 등록한다", async () => {
        renderComponent(true);

        await screen.findByText("테스트 회사");

        fireEvent.click(
            screen.getByRole("button", {
                name: "참여자 등록",
            }),
        );

        fireEvent.change(
            screen.getByLabelText(/회사/),
            {
                target: {
                    value: "1",
                },
            },
        );

        fireEvent.change(
            screen.getByLabelText(/참여 역할/),
            {
                target: {
                    value: "SERVICE_PROVIDER",
                },
            },
        );

        fireEvent.change(
            screen.getByLabelText("설명"),
            {
                target: {
                    value: "서비스 제공 업무",
                },
            },
        );

        fireEvent.click(
            screen.getByLabelText("주담당자로 지정"),
        );

        fireEvent.click(
            screen.getByRole("button", {
                name: "등록",
            }),
        );

        await waitFor(() => {
            expect(createOperationParticipant).toHaveBeenCalledWith(
                1,
                expect.objectContaining({
                    companyId: 1,
                    role: "SERVICE_PROVIDER",
                    primary: true,
                    effectiveFrom: expect.any(String),
                    description: "서비스 제공 업무",
                }),
            );
        });

        expect(getAllOperationParticipants).toHaveBeenCalledTimes(2);

        expect(
            await screen.findByRole("button", {
                name: "참여자 등록",
            }),
        ).toBeInTheDocument();
    });


    it("조직을 지정하여 운영 참여자를 등록한다", async () => {
        renderComponent(true);

        await screen.findByText("테스트 회사");

        fireEvent.click(
            screen.getByRole("button", {
                name: "참여자 등록",
            }),
        );

        fireEvent.change(
            screen.getByLabelText(/회사/),
            {
                target: {
                    value: "1",
                },
            },
        );

        await screen.findByRole("option", {
            name: "운영 조직",
        });

        fireEvent.change(
            screen.getByLabelText("조직"),
            {
                target: {
                    value: "1",
                },
            },
        );

        fireEvent.click(
            screen.getByRole("button", {
                name: "등록",
            }),
        );

        await waitFor(() => {
            expect(createOperationParticipant).toHaveBeenCalledWith(
                1,
                expect.objectContaining({
                    companyId: 1,
                    organizationId: 1,
                    role: "OPERATOR",
                }),
            );
        });
    });


    it("설명이 공백이면 등록 요청에서 제외한다", async () => {
        renderComponent(true);

        await screen.findByText("테스트 회사");

        fireEvent.click(
            screen.getByRole("button", {
                name: "참여자 등록",
            }),
        );

        fireEvent.change(
            screen.getByLabelText(/회사/),
            {
                target: {
                    value: "1",
                },
            },
        );

        fireEvent.change(
            screen.getByLabelText("설명"),
            {
                target: {
                    value: "   ",
                },
            },
        );

        fireEvent.click(
            screen.getByRole("button", {
                name: "등록",
            }),
        );

        await waitFor(() => {
            expect(createOperationParticipant).toHaveBeenCalledWith(
                1,
                expect.not.objectContaining({
                    description: expect.anything(),
                }),
            );
        });
    });


    it("운영 참여자 등록 실패 시 오류 메시지를 표시한다", async () => {
        vi.mocked(createOperationParticipant).mockRejectedValueOnce(
            new Error("Backend error"),
        );

        renderComponent(true);

        await screen.findByText("테스트 회사");

        fireEvent.click(
            screen.getByRole("button", {
                name: "참여자 등록",
            }),
        );

        fireEvent.change(
            screen.getByLabelText(/회사/),
            {
                target: {
                    value: "1",
                },
            },
        );

        fireEvent.click(
            screen.getByRole("button", {
                name: "등록",
            }),
        );

        expect(
            await screen.findByRole("alert"),
        ).toHaveTextContent(
            "운영 참여자를 등록하지 못했습니다.",
        );
    });


    it("등록 폼 취소 시 입력 내용을 초기화하고 폼을 닫는다", async () => {
        renderComponent(true);

        await screen.findByText("테스트 회사");

        fireEvent.click(
            screen.getByRole("button", {
                name: "참여자 등록",
            }),
        );

        fireEvent.change(
            screen.getByLabelText(/회사/),
            {
                target: {
                    value: "1",
                },
            },
        );

        fireEvent.click(
            screen.getByRole("button", {
                name: "취소",
            }),
        );

        expect(
            screen.queryByRole("heading", {
                name: "운영 참여자 등록",
            }),
        ).not.toBeInTheDocument();

        fireEvent.click(
            screen.getByRole("button", {
                name: "참여자 등록",
            }),
        );

        expect(
            screen.getByLabelText(/회사/),
        ).toHaveValue("");
    });


    it("주담당자 설정을 변경한다", async () => {
        renderComponent(true);

        await screen.findByText("테스트 회사");

        fireEvent.click(
            screen.getByRole("button", {
                name: "주담당 해제",
            }),
        );

        await waitFor(() => {
            expect(changeOperationParticipantPrimary).toHaveBeenCalledWith(
                1,
                1,
                {
                    primary: false,
                },
            );
        });

        expect(getAllOperationParticipants).toHaveBeenCalledTimes(2);
    });


    it("주담당자 변경을 취소하면 API를 호출하지 않는다", async () => {
        vi.spyOn(window, "confirm").mockReturnValue(false);

        renderComponent(true);

        await screen.findByText("테스트 회사");

        fireEvent.click(
            screen.getByRole("button", {
                name: "주담당 해제",
            }),
        );

        expect(
            changeOperationParticipantPrimary,
        ).not.toHaveBeenCalled();
    });


    it("주담당자 변경 실패 시 오류 메시지를 표시한다", async () => {
        vi.mocked(changeOperationParticipantPrimary).mockRejectedValueOnce(
            new Error("Backend error"),
        );

        renderComponent(true);

        await screen.findByText("테스트 회사");

        fireEvent.click(
            screen.getByRole("button", {
                name: "주담당 해제",
            }),
        );

        expect(
            await screen.findByRole("alert"),
        ).toHaveTextContent(
            "주담당 설정을 변경하지 못했습니다.",
        );
    });


    it("과거 참여자의 주담당 변경 버튼을 비활성화한다", async () => {
        renderComponent(true);

        await screen.findByText("테스트 회사");

        expect(
            screen.getByRole("button", {
                name: "주담당 지정",
            }),
        ).toBeDisabled();
    });


    it("현재 참여자의 종료 폼을 표시한다", async () => {
        renderComponent(true);

        await screen.findByText("테스트 회사");

        fireEvent.click(
            screen.getByRole("button", {
                name: "참여 종료",
            }),
        );

        expect(
            screen.getByRole("button", {
                name: "종료 확정",
            }),
        ).toBeInTheDocument();

        expect(
            screen.getByLabelText("종료일"),
        ).toBeInTheDocument();
    });


    it("종료일 미입력 상태에서는 참여를 종료하지 않는다", async () => {
        renderComponent(true);

        await screen.findByText("테스트 회사");

        fireEvent.click(
            screen.getByRole("button", {
                name: "참여 종료",
            }),
        );

        fireEvent.change(
            screen.getByLabelText("종료일"),
            {
                target: {
                    value: "",
                },
            },
        );

        fireEvent.click(
            screen.getByRole("button", {
                name: "종료 확정",
            }),
        );

        expect(
            await screen.findByRole("alert"),
        ).toHaveTextContent("종료일을 입력해주세요.");

        expect(closeOperationParticipant).not.toHaveBeenCalled();
    });


    it("참여 종료를 확인하면 종료 API를 호출한다", async () => {
        renderComponent(true);

        await screen.findByText("테스트 회사");

        fireEvent.click(
            screen.getByRole("button", {
                name: "참여 종료",
            }),
        );

        fireEvent.change(
            screen.getByLabelText("종료일"),
            {
                target: {
                    value: "2026-12-01",
                },
            },
        );

        fireEvent.click(
            screen.getByRole("button", {
                name: "종료 확정",
            }),
        );

        await waitFor(() => {
            expect(closeOperationParticipant).toHaveBeenCalledWith(
                1,
                1,
                {
                    effectiveTo: "2026-12-01",
                },
            );
        });

        expect(getAllOperationParticipants).toHaveBeenCalledTimes(2);
    });


    it("참여 종료를 취소하면 종료 API를 호출하지 않는다", async () => {
        vi.spyOn(window, "confirm").mockReturnValue(false);

        renderComponent(true);

        await screen.findByText("테스트 회사");

        fireEvent.click(
            screen.getByRole("button", {
                name: "참여 종료",
            }),
        );

        fireEvent.click(
            screen.getByRole("button", {
                name: "종료 확정",
            }),
        );

        expect(closeOperationParticipant).not.toHaveBeenCalled();
    });


    it("참여 종료 실패 시 오류 메시지를 표시한다", async () => {
        vi.mocked(closeOperationParticipant).mockRejectedValueOnce(
            new Error("Backend error"),
        );

        renderComponent(true);

        await screen.findByText("테스트 회사");

        fireEvent.click(
            screen.getByRole("button", {
                name: "참여 종료",
            }),
        );

        fireEvent.click(
            screen.getByRole("button", {
                name: "종료 확정",
            }),
        );

        expect(
            await screen.findByRole("alert"),
        ).toHaveTextContent(
            "운영 참여를 종료하지 못했습니다.",
        );
    });


    it("과거 참여자에게 참여 종료 버튼을 표시하지 않는다", async () => {
        renderComponent(true);

        await screen.findByText("테스트 회사");

        const closeButtons = screen.getAllByRole("button", {
            name: "참여 종료",
        });

        expect(closeButtons).toHaveLength(1);
    });


    it("참여 종료 폼에서 취소하면 종료 폼을 닫는다", async () => {
        renderComponent(true);

        await screen.findByText("테스트 회사");

        fireEvent.click(
            screen.getByRole("button", {
                name: "참여 종료",
            }),
        );

        expect(
            screen.getByRole("button", {
                name: "종료 확정",
            }),
        ).toBeInTheDocument();

        const cancelButtons = screen.getAllByRole("button", {
            name: "취소",
        });

        fireEvent.click(cancelButtons[cancelButtons.length - 1]);

        expect(
            screen.queryByRole("button", {
                name: "종료 확정",
            }),
        ).not.toBeInTheDocument();
    });

});
