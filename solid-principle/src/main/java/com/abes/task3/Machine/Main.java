package com.abes.task3.Machine;

public class Main {

    public static void main(String[] args) {

        Printer printer = new BasicPrinter();
        printer.print();

        Machine machine = new Machine();

        machine.print();
        machine.scan();
        machine.fax();
    }
}
