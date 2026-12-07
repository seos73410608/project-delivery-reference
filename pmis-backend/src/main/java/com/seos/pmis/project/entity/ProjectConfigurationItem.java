package com.seos.pmis.project.entity;

import com.seos.cmdb.ci.entity.ConfigurationItem;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Getter
@Entity
@Table(
        name = "project_configuration_items",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uk_project_configuration_items_project_ci",
                        columnNames = {"project_id", "ci_id"}
                )
        },
        indexes = {
                @Index(
                        name = "idx_project_configuration_items_project_id",
                        columnList = "project_id"
                ),
                @Index(
                        name = "idx_project_configuration_items_ci_id",
                        columnList = "ci_id"
                )
        }
)
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class ProjectConfigurationItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "project_id", nullable = false)
    private Project project;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "ci_id", nullable = false)
    private ConfigurationItem configurationItem;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    public ProjectConfigurationItem(
            Project project,
            ConfigurationItem configurationItem
    ) {
        this.project = project;
        this.configurationItem = configurationItem;
        this.createdAt = LocalDateTime.now();
    }
}
