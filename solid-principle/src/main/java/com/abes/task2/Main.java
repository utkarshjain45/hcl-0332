package com.abes.task2;

public class Main {
    public static void main(String[] args) {
        ShippingCalculator shippingCalculator = new ShippingCalculator();

        System.out.println(shippingCalculator.calculateCost(new StandardShipping(), 5));

        System.out.println(shippingCalculator.calculateCost(new ExpressShipping(), 5));
    }
}
