package com.abes.task3.Bird;

public class Sparrow implements Bird, Flyable {

    @Override
    public void eat() {
        System.out.println("Sparrow is eating");
    }

    @Override
    public void fly() {
        System.out.println("Sparrow is flying");
    }
}
