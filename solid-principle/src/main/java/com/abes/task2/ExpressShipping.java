package com.abes.task2;

public class ExpressShipping implements ShippingStrategy{
    @Override
    public double calculate(double weight) {
        return weight * 20;
    }
}
