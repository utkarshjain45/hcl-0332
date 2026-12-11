package com.abes.task1;

public class EmailNotifier implements Notifier{

    @Override
    public void send(String email) {
        System.out.println("Email sent to " + email);
    }
}
