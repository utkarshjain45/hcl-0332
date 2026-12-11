package com.abes.task4;

import com.abes.task1.Notifier;

public class FakeNotifier implements Notifier {

    private String lastEmail;

    @Override
    public void send(String email) {
        this.lastEmail = email;
    }

    public String getLastEmail() {
        return lastEmail;
    }
}
