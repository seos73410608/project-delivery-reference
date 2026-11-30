import {
  BrowserRouter,
  Routes,
  Route,
} from "react-router-dom";

import MainLayout from "../layouts/MainLayout";

import ProtectedRoute from "../features/auth/components/ProtectedRoute";

import DashboardPage from "../pages/DashboardPage";

import EvidencePage from "../features/evidence/pages/EvidencePage";

import WbsPage from "../features/wbs/pages/WbsPage";

import LoginPage from "../features/auth/pages/LoginPage";

import ProjectPage from "../features/project/pages/ProjectPage";
import ProjectDetailPage from "../features/project/pages/ProjectDetailPage";
import ProjectFormPage from "../features/project/pages/ProjectFormPage";

import CompanyPage from "../features/company/pages/CompanyPage";
import CompanyDetailPage from "../features/company/pages/CompanyDetailPage";
import CompanyFormPage from "../features/company/pages/CompanyFormPage";
import CompanyRolePage from "../features/company/pages/CompanyRolePage";

import OrganizationPage from "../features/organization/pages/OrganizationPage";
import OrganizationManagementPage from "../features/organization/pages/OrganizationManagementPage";
import OrganizationDetailPage from "../features/organization/pages/OrganizationDetailPage";
import OrganizationCreatePage from "../features/organization/pages/OrganizationCreatePage";
import OrganizationEditPage from "../features/organization/pages/OrganizationEditPage";

import ContractPage from "../features/contract/pages/ContractPage";
import ContractDetailPage from "../features/contract/pages/ContractDetailPage";
import ContractFormPage from "../features/contract/pages/ContractFormPage";

import OperationPage from "../features/operation/pages/OperationPage";
import OperationFormPage from "../features/operation/pages/OperationFormPage";
import OperationDetailPage from "../features/operation/pages/OperationDetailPage";

import SchedulePage from "../features/schedule/SchedulePage";

import TaskPage from "../features/task/pages/TaskPage";

import IssuePage from "../features/issue/IssuePage";

import RiskPage from "../features/risk/RiskPage";

import ChangePage from "../features/change/ChangePage";

import RuntimeExecutionFilesPage from "../features/runtime/pages/RuntimeExecutionFilesPage";

import ProjectOperationHandoverPage from "../features/projectoperation/pages/ProjectOperationHandoverPage";


/**
 * =====================================================
 * App Router
 * =====================================================
 *
 * PMIS 전체 화면 Routing을 관리한다.
 *
 * 인증 정책:
 *
 * - /login                         인증 없이 접근 가능
 * - 그 외 MainLayout 하위 화면      Access Token 필요
 *
 * 주요 Route:
 *
 * - /                              Dashboard
 * - /login                         Login
 * - /evidence                      Evidence
 * - /project/:projectId/evidence   Project Evidence Management
 * - /wbs                           WBS
 * - /project                       Project List
 * - /project/create                Project Create
 * - /project/:projectId/detail     Project Detail
 * - /project/:projectId/edit       Project Edit
 * - /company                       Company List
 * - /company/create                Company Create
 * - /company/:companyId/detail    Company Detail
 * - /company/:companyId/edit      Company Edit
 * - /company/:companyId/roles     Company Role Management
 * - /organization                  Organization Management
 * - /company/:companyId/organizations Organization List
 * - /company/:companyId/organization/create Organization Create
 * - /company/:companyId/organization/:organizationId Organization Detail
 * - /company/:companyId/organization/:organizationId/edit Organization Edit
 * - /contract                      Contract List
 * - /contract/create               Contract Create
 * - /contract/:contractId/detail   Contract Detail
 * - /contract/:contractId/edit     Contract Edit
 * - /operation                     Operation List
 * - /operation/create              Operation Create
 * - /operation/:operationId/detail Operation Detail
 * - /operation/:operationId/edit   Operation Edit
 * - /schedule                      Schedule
 * - /task                          Task Management
 * - /issue                         Issue
 * - /risk                          Risk
 * - /project/:projectId/change     Change Management
 * - /runtime/executions/:executionUuid/files Runtime Execution Files
 */
function AppRouter() {

  return (

    <BrowserRouter>

      <Routes>


        {/* =============================================
            Login - Public Route
            ============================================= */}

        <Route
          path="/login"
          element={
            <LoginPage />
          }
        />


        {/* =============================================
            Protected Routes
            ============================================= */}

        <Route
          element={
            <ProtectedRoute />
          }
        >

          {/* ===========================================
              Main Layout
              =========================================== */}

          <Route
            element={
              <MainLayout />
            }
          >


            {/* =========================================
                Dashboard
                ========================================= */}

            <Route
              path="/"
              element={
                <DashboardPage />
              }
            />


            {/* =========================================
                Evidence - Existing Route
                ========================================= */}

            <Route
              path="/evidence"
              element={
                <EvidencePage />
              }
            />


            {/* =========================================
                Project Evidence Management
                ========================================= */}

            <Route
              path="/project/:projectId/evidence"
              element={
                <EvidencePage />
              }
            />


            {/* =========================================
                WBS
                ========================================= */}

            <Route
              path="/wbs"
              element={
                <WbsPage />
              }
            />


            {/* =========================================
                Project List
                ========================================= */}

            <Route
              path="/project"
              element={
                <ProjectPage />
              }
            />


            {/* =========================================
                Project Create
                ========================================= */}

            <Route
              path="/project/create"
              element={
                <ProjectFormPage />
              }
            />


            {/* =========================================
                Project Detail
                ========================================= */}

            <Route
              path="/project/:projectId/detail"
              element={
                <ProjectDetailPage />
              }
            />


            {/* =========================================
                Project Edit
                ========================================= */}

            <Route
              path="/project/:projectId/edit"
              element={
                <ProjectFormPage />
              }
            />


            {/* =========================================
                Company List
                ========================================= */}

            <Route
              path="/company"
              element={
                <CompanyPage />
              }
            />


            {/* =========================================
                Company Create
                ========================================= */}

            <Route
              path="/company/create"
              element={
                <CompanyFormPage />
              }
            />


            {/* =========================================
                Company Detail
                ========================================= */}

            <Route
              path="/company/:companyId/detail"
              element={
                <CompanyDetailPage />
              }
            />


            {/* =========================================
                Company Edit
                ========================================= */}

            <Route
              path="/company/:companyId/edit"
              element={
                <CompanyFormPage />
              }
            />


            {/* =========================================
                Company Role Management
                ========================================= */}

            <Route
              path="/company/:companyId/roles"
              element={
                <CompanyRolePage />
              }
            />


            {/* =========================================
                Organization Management
                ========================================= */}

            <Route
              path="/organization"
              element={
                <OrganizationManagementPage />
              }
            />


            {/* =========================================
                Company-scoped Organization List
                ========================================= */}

            <Route
              path="/company/:companyId/organizations"
              element={
                <OrganizationPage />
              }
            />


            {/* =========================================
                Organization Create
                ========================================= */}

            <Route
              path="/company/:companyId/organization/create"
              element={
                <OrganizationCreatePage />
              }
            />


            {/* =========================================
                Organization Detail
                ========================================= */}

            <Route
              path="/company/:companyId/organization/:organizationId"
              element={
                <OrganizationDetailPage />
              }
            />


            {/* =========================================
                Organization Edit
                ========================================= */}

            <Route
              path="/company/:companyId/organization/:organizationId/edit"
              element={
                <OrganizationEditPage />
              }
            />


            {/* =========================================
                Contract List
                ========================================= */}

            <Route
              path="/contract"
              element={
                <ContractPage />
              }
            />


            {/* =========================================
                Contract Create
                ========================================= */}

            <Route
              path="/contract/create"
              element={
                <ContractFormPage />
              }
            />


            {/* =========================================
                Contract Detail
                ========================================= */}

            <Route
              path="/contract/:contractId/detail"
              element={
                <ContractDetailPage />
              }
            />


            {/* =========================================
                Contract Edit
                ========================================= */}

            <Route
              path="/contract/:contractId/edit"
              element={
                <ContractFormPage />
              }
            />


            {/* =========================================
                Operation List
                ========================================= */}

            <Route
              path="/operation"
              element={
                <OperationPage />
              }
            />


            {/* =========================================
                Operation Create
                ========================================= */}

            <Route
              path="/operation/create"
              element={
                <OperationFormPage />
              }
            />


            {/* =========================================
                Operation Detail
                ========================================= */}

            <Route
              path="/operation/:operationId/detail"
              element={
                <OperationDetailPage />
              }
            />


            {/* =========================================
                Operation Edit
                ========================================= */}

            <Route
              path="/operation/:operationId/edit"
              element={
                <OperationFormPage />
              }
            />


            {/* =========================================
                Schedule
                ========================================= */}

            <Route
              path="/schedule"
              element={
                <SchedulePage />
              }
            />


            {/* =========================================
                Task Management
                ========================================= */}

            <Route
              path="/task"
              element={
                <TaskPage />
              }
            />


            {/* =========================================
                Issue
                ========================================= */}

            <Route
              path="/issue"
              element={
                <IssuePage />
              }
            />


            {/* =========================================
                Risk
                ========================================= */}

            <Route
              path="/risk"
              element={
                <RiskPage />
              }
            />


            {/* =========================================
                Change Management
                ========================================= */}

            <Route
              path="/project/:projectId/change"
              element={
                <ProjectChangePage />
              }
            />


            {/* =========================================
                Runtime Execution Files
                ========================================= */}

            <Route
              path="/runtime/executions/:executionUuid/files"
              element={
                <RuntimeExecutionFilesPage />
              }
            />


            {/* =========================================
                Project Operation Handover
                ========================================= */}

            <Route
              path="/project/:projectId/operations/:projectOperationId/handovers"
              element={
                <ProjectOperationHandoverPage />
              }
            />


          </Route>

        </Route>

      </Routes>

    </BrowserRouter>

  );

}


/**
 * =====================================================
 * Project Change Route
 * =====================================================
 *
 * React Router의 projectId parameter를
 * ChangePage의 projectId prop으로 전달한다.
 */
function ProjectChangePage() {

  return (
    <ProjectChangePageContent />
  );

}


function ProjectChangePageContent() {

  const projectId = Number(
    window.location.pathname.split("/")[2]
  );

  return (
    <ChangePage
      projectId={projectId}
    />
  );

}


export default AppRouter;