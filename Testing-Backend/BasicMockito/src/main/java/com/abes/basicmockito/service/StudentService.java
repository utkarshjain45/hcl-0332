
package com.abes.basicmockito.service;

import com.abes.basicmockito.entity.Student;
import com.abes.basicmockito.repository.StudentRepository;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

public class StudentService implements StudentRepository {

    Map<Long, Student> map = new HashMap<>();

    @Override
    public Student save(Student s) {
        map.put(s.getId(), s);
        return map.get(s.getId());
    }

    @Override
    public Optional<Student> existByEmail(String email) {
        return map.values()
                .stream()
                .filter(student -> student.getEmail().equals(email))
                .findFirst();
    }

    @Override
    public boolean existById(Long id) {
        return map.containsKey(id);
    }

    @Override
    public void deleteById(Long id) {
        map.remove(id);
    }
}
