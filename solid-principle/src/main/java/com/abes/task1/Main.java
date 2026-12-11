package com.abes.task1;

public class Main {
    public static void main(String[] args) {

        UserService service = new UserService(
                new UserValidator(),
                new UserRepository(),
                new EmailNotifier()
        );

        service.register("user@gmail.com", "password123");
    }
}
