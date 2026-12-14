package com.seos.cmdb.database.entity;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class DatabaseTest {

    @Test
    @DisplayName("PLANNED 상태에서 ACTIVE로 변경할 수 있다")
    void changeStatus_plannedToActive() {
        Database database = createDatabase(DatabaseStatus.PLANNED);

        database.changeStatus(DatabaseStatus.ACTIVE);

        assertThat(database.getStatus()).isEqualTo(DatabaseStatus.ACTIVE);
    }

    @Test
    @DisplayName("PLANNED 상태에서 INACTIVE로 변경할 수 있다")
    void changeStatus_plannedToInactive() {
        Database database = createDatabase(DatabaseStatus.PLANNED);

        database.changeStatus(DatabaseStatus.INACTIVE);

        assertThat(database.getStatus()).isEqualTo(DatabaseStatus.INACTIVE);
    }

    @Test
    @DisplayName("PLANNED 상태에서 RETIRED로 변경할 수 있다")
    void changeStatus_plannedToRetired() {
        Database database = createDatabase(DatabaseStatus.PLANNED);

        database.changeStatus(DatabaseStatus.RETIRED);

        assertThat(database.getStatus()).isEqualTo(DatabaseStatus.RETIRED);
    }

    @Test
    @DisplayName("ACTIVE 상태에서 INACTIVE로 변경할 수 있다")
    void changeStatus_activeToInactive() {
        Database database = createDatabase(DatabaseStatus.ACTIVE);

        database.changeStatus(DatabaseStatus.INACTIVE);

        assertThat(database.getStatus()).isEqualTo(DatabaseStatus.INACTIVE);
    }

    @Test
    @DisplayName("ACTIVE 상태에서 RETIRED로 변경할 수 있다")
    void changeStatus_activeToRetired() {
        Database database = createDatabase(DatabaseStatus.ACTIVE);

        database.changeStatus(DatabaseStatus.RETIRED);

        assertThat(database.getStatus()).isEqualTo(DatabaseStatus.RETIRED);
    }

    @Test
    @DisplayName("INACTIVE 상태에서 ACTIVE로 복구할 수 있다")
    void changeStatus_inactiveToActive() {
        Database database = createDatabase(DatabaseStatus.INACTIVE);

        database.changeStatus(DatabaseStatus.ACTIVE);

        assertThat(database.getStatus()).isEqualTo(DatabaseStatus.ACTIVE);
    }

    @Test
    @DisplayName("INACTIVE 상태에서 RETIRED로 변경할 수 있다")
    void changeStatus_inactiveToRetired() {
        Database database = createDatabase(DatabaseStatus.INACTIVE);

        database.changeStatus(DatabaseStatus.RETIRED);

        assertThat(database.getStatus()).isEqualTo(DatabaseStatus.RETIRED);
    }

    @Test
    @DisplayName("RETIRED 상태에서는 ACTIVE로 변경할 수 없다")
    void changeStatus_retiredToActive_throwsException() {
        Database database = createDatabase(DatabaseStatus.RETIRED);

        assertThatThrownBy(() -> database.changeStatus(DatabaseStatus.ACTIVE))
                .isInstanceOf(IllegalStateException.class);

        assertThat(database.getStatus()).isEqualTo(DatabaseStatus.RETIRED);
    }

    @Test
    @DisplayName("RETIRED 상태에서는 INACTIVE로 변경할 수 없다")
    void changeStatus_retiredToInactive_throwsException() {
        Database database = createDatabase(DatabaseStatus.RETIRED);

        assertThatThrownBy(() -> database.changeStatus(DatabaseStatus.INACTIVE))
                .isInstanceOf(IllegalStateException.class);

        assertThat(database.getStatus()).isEqualTo(DatabaseStatus.RETIRED);
    }

    @Test
    @DisplayName("현재 상태와 동일한 상태로 변경하면 상태를 유지한다")
    void changeStatus_sameStatus() {
        Database database = createDatabase(DatabaseStatus.ACTIVE);

        database.changeStatus(DatabaseStatus.ACTIVE);

        assertThat(database.getStatus()).isEqualTo(DatabaseStatus.ACTIVE);
    }

    @Test
    @DisplayName("변경할 상태가 null이면 예외가 발생한다")
    void changeStatus_null_throwsException() {
        Database database = createDatabase(DatabaseStatus.ACTIVE);

        assertThatThrownBy(() -> database.changeStatus(null))
                .isInstanceOf(IllegalArgumentException.class);
    }

    @Test
    @DisplayName("정보 수정으로 RETIRED 상태를 ACTIVE로 되돌릴 수 없다")
    void updateDetails_retiredToActive_throwsException() {
        Database database = createDatabase(DatabaseStatus.RETIRED);

        assertThatThrownBy(() ->
                database.updateDetails(
                        "PMIS",
                        "운영 데이터베이스",
                        DatabaseImportance.CRITICAL,
                        DatabaseStatus.ACTIVE,
                        "운영 DB"
                )
        ).isInstanceOf(IllegalStateException.class);

        assertThat(database.getStatus()).isEqualTo(DatabaseStatus.RETIRED);
    }

    private Database createDatabase(DatabaseStatus status) {
        return Database.builder()
                .databaseName("PMIS")
                .purpose("운영 데이터베이스")
                .importance(DatabaseImportance.CRITICAL)
                .status(status)
                .description("테스트 데이터베이스")
                .build();
    }
}