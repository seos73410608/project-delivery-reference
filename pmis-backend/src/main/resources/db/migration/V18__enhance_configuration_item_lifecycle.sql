
-- CI 낙관적 잠금 버전 컬럼 추가
ALTER TABLE public.configuration_items
    ADD COLUMN version BIGINT NOT NULL DEFAULT 0;

-- CI 생명주기 상태값 제약조건
ALTER TABLE public.configuration_items
    ADD CONSTRAINT ck_configuration_items_status
    CHECK (
        status IN (
            'PLANNED',
            'ACTIVE',
            'INACTIVE',
            'MAINTENANCE',
            'RETIRED',
            'DISPOSED'
        )
    );
