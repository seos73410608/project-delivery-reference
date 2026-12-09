
-- ============================================================================
-- V20: Preserve CI Relationship History
-- PostgreSQL
--
-- Policy:
--   1. Preserve each relationship lifecycle as a separate row.
--   2. Reconnecting an inactive relationship creates a new row.
--   3. Only one active lifecycle is allowed for the same source, target and type.
-- ============================================================================

-- ============================================================================
-- 1. Add lifecycle columns
-- ============================================================================

ALTER TABLE public.ci_relationships
    ADD COLUMN effective_from TIMESTAMP WITHOUT TIME ZONE,
    ADD COLUMN effective_to TIMESTAMP WITHOUT TIME ZONE;

-- ============================================================================
-- 2. Backfill existing lifecycle start dates
-- ============================================================================

UPDATE public.ci_relationships
SET effective_from = created_at
WHERE effective_from IS NULL;

ALTER TABLE public.ci_relationships
    ALTER COLUMN effective_from SET NOT NULL;

-- ============================================================================
-- 3. Preserve existing inactive lifecycle end dates
-- ============================================================================

UPDATE public.ci_relationships
SET effective_to = COALESCE(deactivated_at, updated_at, created_at)
WHERE status = 'INACTIVE'
  AND effective_to IS NULL;

-- ============================================================================
-- 4. Remove permanent uniqueness constraint
-- ============================================================================

ALTER TABLE public.ci_relationships
    DROP CONSTRAINT uk_ci_relationships_source_target_type;

-- ============================================================================
-- 5. Enforce uniqueness only for the current lifecycle
-- ============================================================================

CREATE UNIQUE INDEX uk_ci_relationships_active_source_target_type
    ON public.ci_relationships (
        source_ci_id,
        target_ci_id,
        relationship_type_id
    )
    WHERE effective_to IS NULL;

-- ============================================================================
-- 6. Add history lookup index
-- ============================================================================

CREATE INDEX idx_ci_relationships_history
    ON public.ci_relationships (
        source_ci_id,
        target_ci_id,
        relationship_type_id,
        effective_from DESC
    );

-- ============================================================================
-- END OF V20
-- ============================================================================
