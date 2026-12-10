package com.abes.basicmockito.repository;

import com.abes.basicmockito.entity.Student;

import java.util.Optional;

public interface StudentRepository {

    Student save(Student s);

    Optional<Student> existByEmail(String email);

    boolean existById(Long id);

    void deleteById(Long id);
}
