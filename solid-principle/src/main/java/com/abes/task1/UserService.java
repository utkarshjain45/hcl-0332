package com.abes.task1;

public class UserService {
    private final UserValidator validator;
    private final UserRepository repository;
    private final Notifier notifier;

    public UserService(UserValidator validator, UserRepository repository, Notifier notifier) {
        this.validator = validator;
        this.repository = repository;
        this.notifier = notifier;
    }

    public void register(String email, String pwd) {
        validator.validate(email);
        repository.save(email, pwd);
        notifier.send(email);
    }
}
