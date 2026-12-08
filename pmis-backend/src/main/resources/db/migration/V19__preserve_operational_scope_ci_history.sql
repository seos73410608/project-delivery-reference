-- Operational Scope-CI 연결 이력 보존

-- 연결 시작일시 및 종료일시 추가
ALTER TABLE public.operational_scope_cis
    ADD COLUMN effective_from TIMESTAMP WITHOUT TIME ZONE,
    ADD COLUMN effective_to TIMESTAMP WITHOUT TIME ZONE;

-- 기존 연결 데이터의 시작 시점 보정
UPDATE public.operational_scope_cis
SET effective_from = created_at
WHERE effective_from IS NULL;

ALTER TABLE public.operational_scope_cis
    ALTER COLUMN effective_from SET NOT NULL;

-- 기존 전체 조합 UNIQUE 제약 제거
ALTER TABLE public.operational_scope_cis
    DROP CONSTRAINT uk_operational_scope_cis_scope_ci;

-- 활성 연결만 동일 조합으로 중복되지 않도록 부분 UNIQUE 인덱스 생성
CREATE UNIQUE INDEX uk_operational_scope_cis_active_scope_ci
    ON public.operational_scope_cis (
        operational_scope_id,
        ci_id
    )
    WHERE effective_to IS NULL;

-- 활성 연결 및 이력 조회 성능을 위한 인덱스
CREATE INDEX idx_operational_scope_cis_scope_effective
    ON public.operational_scope_cis (
        operational_scope_id,
        effective_from DESC
    );
