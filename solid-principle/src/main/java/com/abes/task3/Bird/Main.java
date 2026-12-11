package com.abes.task3.Bird;

public class Main {
    public static void main(String[] args) {
        Flyable bird1 = new Sparrow();
        Bird bird2 = new Penguin();

        bird1.eat();
        bird1.fly();

        bird2.eat();
    }
}
