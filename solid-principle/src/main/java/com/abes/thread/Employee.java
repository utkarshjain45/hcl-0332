package com.abes.thread;

public class Employee {

    static Employee employee;

    private Long id;

    private String name;

    private String email;

    private Employee(Long id, String name, String email) {
        this.id = id;
        this.name = name;
        this.email = email;
    }

    private Employee() {}

    public static Employee getInstance(){
        if (employee == null) {
            return employee = new Employee();
        }
        return employee;
    }
}
