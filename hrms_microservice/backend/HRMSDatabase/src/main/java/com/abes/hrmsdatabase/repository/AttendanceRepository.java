package com.abes.hrmsdatabase.repository;

import com.abes.hrmsdatabase.model.Attendance;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface AttendanceRepository extends JpaRepository<Attendance, Long> {
    boolean existsByEmployee_EmpIdAndAttendanceDate(Long empId, LocalDate attendanceDate);
    Optional<Attendance> findByEmployee_EmpIdAndAttendanceDate(Long empId, LocalDate attendanceDate);
    List<Attendance> findByAttendanceDate(LocalDate attendanceDate);

    @Query("""
		        SELECT COUNT(DISTINCT a.attendanceDate)
		        FROM Attendance a
		        WHERE a.employee.empId = :empId
		        AND a.attendanceDate BETWEEN :startDate AND :endDate
		    """)
    long countPresentDays(
            @Param("empId") long empId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate
    );
}
