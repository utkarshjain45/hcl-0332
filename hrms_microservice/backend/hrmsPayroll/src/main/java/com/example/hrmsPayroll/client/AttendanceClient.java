package com.example.hrmsPayroll.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.*;

@FeignClient(name = "HRMSDatabase")
public interface AttendanceClient {

    @GetMapping("/v1/users/attendance/monthly/{empId}")
    AttendanceResponse getMonthlyAttendance(
            @PathVariable("empId") long empId,
            @RequestParam("month") int month,
            @RequestParam("year") int year
    );
}
