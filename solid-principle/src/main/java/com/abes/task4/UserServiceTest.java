package com.abes.task4;

import com.abes.task1.UserRepository;
import com.abes.task1.UserService;
import com.abes.task1.UserValidator;

public class UserServiceTest {

    public static void main(String[] args) {

        FakeNotifier fakeNotifier = new FakeNotifier();

        UserService service = new UserService(
                new UserValidator(),
                new UserRepository(),
                fakeNotifier
        );

        service.register("test@gmail.com", "test123");

        if ("test@gmail.com".equals(fakeNotifier.getLastEmail())) {
            System.out.println("Test Passed");
        } else {
            throw new AssertionError("Test Failed");
        }
    }
}
