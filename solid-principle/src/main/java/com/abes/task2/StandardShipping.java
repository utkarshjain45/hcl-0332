package com.abes.task2;

public class StandardShipping implements ShippingStrategy {

    @Override
    public double calculate(double weight) {
        return weight * 10;
    }
}
