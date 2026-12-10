package com.abes.basicmockito.entity;

public class Student {

    private Long id;

    private String email;

    private String fullName;

    private String branch;

    private float rollNo;

    public Student() {
    }

    public Student(Long id, String fullName, String email, String branch, float rollNo) {
        this.id = id;
        this.fullName = fullName;
        this.email = email;
        this.branch = branch;
        this.rollNo = rollNo;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getFullName() {
        return fullName;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
    }

    public String getBranch() {
        return branch;
    }

    public void setBranch(String branch) {
        this.branch = branch;
    }

    public float getRollNo() {
        return rollNo;
    }

    public void setRollNo(float rollNo) {
        this.rollNo = rollNo;
    }
}
