package com.abes.hrmsdatabase.config;

import com.abes.hrmsdatabase.model.Employee;
import com.abes.hrmsdatabase.repository.EmployeeRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class DataSeeder implements CommandLineRunner {

    private final EmployeeRepository employeeRepository;

    public DataSeeder(EmployeeRepository employeeRepository) {
        this.employeeRepository = employeeRepository;
    }

    @Override
    public void run(String... args) {
        List<Employee> defaultUsers = List.of(
                new Employee(101L, "Default Employee", "Java", "USER", "employee@hrms.com", "employee123"),
                new Employee(102L, "Default Manager", "Spring Boot", "MANAGER", "manager@hrms.com", "manager123"),
                new Employee(103L, "Default Admin", "Microservices", "ADMIN", "admin@hrms.com", "admin123")
        );

        for (Employee user : defaultUsers) {
            if (!employeeRepository.existsById(user.getEmpId())) {
                employeeRepository.save(user);
            }
        }
    }
}
