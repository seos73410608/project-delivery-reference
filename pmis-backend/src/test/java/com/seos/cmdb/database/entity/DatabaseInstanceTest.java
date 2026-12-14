
package com.seos.cmdb.database.entity;

import com.seos.cmdb.ci.entity.CiEnvironment;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class DatabaseInstanceTest {

    private DatabaseInstance createInstance(DatabaseStatus status) {
        return DatabaseInstance.builder()
                .instanceName("PMIS-DB-01")
                .dbmsProduct("PostgreSQL")
                .dbmsVersion("18")
                .environment(CiEnvironment.DEV)
                .importance(DatabaseImportance.HIGH)
                .status(status)
                .description("Test database instance")
                .build();
    }

    @Test
    @DisplayName("PLANNED 상태에서 ACTIVE로 변경할 수 있다")
    void changeStatus_plannedToActive() {
        DatabaseInstance instance = createInstance(DatabaseStatus.PLANNED);

        instance.changeStatus(DatabaseStatus.ACTIVE);

        assertEquals(DatabaseStatus.ACTIVE, instance.getStatus());
    }

    @Test
    @DisplayName("PLANNED 상태에서 INACTIVE로 변경할 수 있다")
    void changeStatus_plannedToInactive() {
        DatabaseInstance instance = createInstance(DatabaseStatus.PLANNED);

        instance.changeStatus(DatabaseStatus.INACTIVE);

        assertEquals(DatabaseStatus.INACTIVE, instance.getStatus());
    }

    @Test
    @DisplayName("PLANNED 상태에서 RETIRED로 변경할 수 있다")
    void changeStatus_plannedToRetired() {
        DatabaseInstance instance = createInstance(DatabaseStatus.PLANNED);

        instance.changeStatus(DatabaseStatus.RETIRED);

        assertEquals(DatabaseStatus.RETIRED, instance.getStatus());
    }

    @Test
    @DisplayName("ACTIVE 상태에서 INACTIVE로 변경할 수 있다")
    void changeStatus_activeToInactive() {
        DatabaseInstance instance = createInstance(DatabaseStatus.ACTIVE);

        instance.changeStatus(DatabaseStatus.INACTIVE);

        assertEquals(DatabaseStatus.INACTIVE, instance.getStatus());
    }

    @Test
    @DisplayName("ACTIVE 상태에서 RETIRED로 변경할 수 있다")
    void changeStatus_activeToRetired() {
        DatabaseInstance instance = createInstance(DatabaseStatus.ACTIVE);

        instance.changeStatus(DatabaseStatus.RETIRED);

        assertEquals(DatabaseStatus.RETIRED, instance.getStatus());
    }

    @Test
    @DisplayName("INACTIVE 상태에서 ACTIVE로 변경할 수 있다")
    void changeStatus_inactiveToActive() {
        DatabaseInstance instance = createInstance(DatabaseStatus.INACTIVE);

        instance.changeStatus(DatabaseStatus.ACTIVE);

        assertEquals(DatabaseStatus.ACTIVE, instance.getStatus());
    }

    @Test
    @DisplayName("INACTIVE 상태에서 RETIRED로 변경할 수 있다")
    void changeStatus_inactiveToRetired() {
        DatabaseInstance instance = createInstance(DatabaseStatus.INACTIVE);

        instance.changeStatus(DatabaseStatus.RETIRED);

        assertEquals(DatabaseStatus.RETIRED, instance.getStatus());
    }

    @Test
    @DisplayName("RETIRED 상태에서 ACTIVE로 변경할 수 없다")
    void changeStatus_retiredToActive_throwsException() {
        DatabaseInstance instance = createInstance(DatabaseStatus.RETIRED);

        assertThrows(
                IllegalStateException.class,
                () -> instance.changeStatus(DatabaseStatus.ACTIVE)
        );

        assertEquals(DatabaseStatus.RETIRED, instance.getStatus());
    }

    @Test
    @DisplayName("RETIRED 상태에서 INACTIVE로 변경할 수 없다")
    void changeStatus_retiredToInactive_throwsException() {
        DatabaseInstance instance = createInstance(DatabaseStatus.RETIRED);

        assertThrows(
                IllegalStateException.class,
                () -> instance.changeStatus(DatabaseStatus.INACTIVE)
        );

        assertEquals(DatabaseStatus.RETIRED, instance.getStatus());
    }

    @Test
    @DisplayName("동일한 상태로 변경하면 기존 상태를 유지한다")
    void changeStatus_sameStatus_noChange() {
        DatabaseInstance instance = createInstance(DatabaseStatus.ACTIVE);

        instance.changeStatus(DatabaseStatus.ACTIVE);

        assertEquals(DatabaseStatus.ACTIVE, instance.getStatus());
    }

    @Test
    @DisplayName("변경할 상태가 null이면 예외가 발생한다")
    void changeStatus_null_throwsException() {
        DatabaseInstance instance = createInstance(DatabaseStatus.ACTIVE);

        assertThrows(
                IllegalArgumentException.class,
                () -> instance.changeStatus(null)
        );

        assertEquals(DatabaseStatus.ACTIVE, instance.getStatus());
    }

    @Test
    @DisplayName("정보 수정 시 허용되지 않은 상태 변경을 차단한다")
    void updateDetails_retiredToActive_throwsException() {
        DatabaseInstance instance = createInstance(DatabaseStatus.RETIRED);

        assertThrows(
                IllegalStateException.class,
                () -> instance.updateDetails(
                        "PMIS-DB-02",
                        "PostgreSQL",
                        "19",
                        CiEnvironment.PROD,
                        DatabaseImportance.CRITICAL,
                        DatabaseStatus.ACTIVE,
                        "Updated database"
                )
        );

        assertEquals(DatabaseStatus.RETIRED, instance.getStatus());
        assertEquals("PMIS-DB-01", instance.getInstanceName());
    }
}
