package com.helpdesk.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "categories")
@Getter
@Setter
@NoArgsConstructor
public class Category {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 100)
    private String name;

    @Column(nullable = false, unique = true, length = 30)
    private String code;

    @Column(length = 400)
    private String description;

    @Column(name = "sla_hours", nullable = false)
    private Integer slaHours = 8;

    public Category(String name, String code, String description, Integer slaHours) {
        this.name = name;
        this.code = code;
        this.description = description;
        this.slaHours = slaHours;
    }
}
