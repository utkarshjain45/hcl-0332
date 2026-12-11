package com.abes.thread;

public class Main {
    public static void main(String[] args) {
        Employee e = Employee.getInstance();
        Employee e1 = Employee.getInstance();

        System.out.println(e);
        System.out.println(e1);
    }
}
