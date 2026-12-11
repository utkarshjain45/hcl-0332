package com.abes.task2;

public class ShippingCalculator {
    public double calculateCost(ShippingStrategy strategy, double weight) {
        return strategy.calculate(weight);
    }
}
