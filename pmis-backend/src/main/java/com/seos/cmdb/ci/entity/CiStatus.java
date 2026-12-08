
package com.seos.cmdb.ci.entity;

import java.util.EnumSet;

public enum CiStatus {

    PLANNED,
    ACTIVE,
    INACTIVE,
    MAINTENANCE,
    RETIRED,
    DISPOSED;

    public boolean canTransitionTo(CiStatus target) {
        if (target == null || this == target) {
            return false;
        }

        return switch (this) {
            case PLANNED ->
                EnumSet.of(ACTIVE, RETIRED).contains(target);

            case ACTIVE ->
                EnumSet.of(INACTIVE, MAINTENANCE, RETIRED)
                        .contains(target);

            case INACTIVE ->
                EnumSet.of(ACTIVE, MAINTENANCE, RETIRED)
                        .contains(target);

            case MAINTENANCE ->
                EnumSet.of(ACTIVE, INACTIVE, RETIRED)
                        .contains(target);

            case RETIRED ->
                EnumSet.of(ACTIVE, DISPOSED).contains(target);

            case DISPOSED -> false;
        };
    }
}
