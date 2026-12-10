
package com.abes.basicmockito;

import com.abes.basicmockito.entity.Student;
import com.abes.basicmockito.repository.StudentRepository;
import com.abes.basicmockito.service.StudentService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.Spy;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.verify;

@ExtendWith(MockitoExtension.class)
class BasicMockitoApplicationTests {

    @Mock
    private StudentRepository studentRepository;

    @Spy
    private StudentService studentService = new StudentService();

    @Test
    void contextLoads() {
    }

    @Test
    void testAddEmp() {
        Student student = new Student(101L, "Rahul", "rahul@ex.in", "CSE", 1001);

        Student saved = studentService.save(student);

        assertSame(student, saved);
        assertTrue(studentService.existById(101L));

        verify(studentService).save(student);
    }

    @Test
    void testExistByEmail() {
        Student student = new Student(102L, "Amit", "amit@ex.in", "ECE", 1002);
        studentService.save(student);

        Optional<Student> found = studentService.existByEmail("amit@ex.in");

        assertTrue(found.isPresent());
        assertSame(student, found.orElseThrow());

        verify(studentService).existByEmail("amit@ex.in");
    }

    @Test
    void testExistById() {
        Student student = new Student(104L, "Sneha", "sneha@ex.in", "ME", 1004);
        studentService.save(student);

        assertTrue(studentService.existById(104L));
        assertFalse(studentService.existById(999L));

        verify(studentService).existById(104L);
        verify(studentService).existById(999L);
    }

    @Test
    void testDeleteById() {
        Student student = new Student(101L, "Rahul", "rahul@ex.in", "CSE", 1001);
        studentService.save(student);

        studentService.deleteById(101L);

        assertFalse(studentService.existById(101L));
        assertEquals(Optional.empty(), studentService.existByEmail("rahul@ex.in"));

        verify(studentService).deleteById(101L);
    }
}
