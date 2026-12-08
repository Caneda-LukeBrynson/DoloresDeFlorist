package com.doloresdeflorist.app.model;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "calendar_orders")
public class CalendarOrder {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String customerName;

    @Column(nullable = false)
    private String arrangement;

    @Column(nullable = false)
    private LocalDate dueDate;

    @Column(nullable = false)
    private String status = "Scheduled";

    @Column(length = 255)
    private String address;

    @Column(length = 500)
    private String giftCardNote;

    public CalendarOrder() {
    }

    public CalendarOrder(
            String customerName,
            String arrangement,
            LocalDate dueDate,
            String status,
            String address,
            String giftCardNote
    ) {
        this.customerName = customerName;
        this.arrangement = arrangement;
        this.dueDate = dueDate;
        this.status = status;
        this.address = address;
        this.giftCardNote = giftCardNote;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getCustomerName() {
        return customerName;
    }

    public void setCustomerName(String customerName) {
        this.customerName = customerName;
    }

    public String getArrangement() {
        return arrangement;
    }

    public void setArrangement(String arrangement) {
        this.arrangement = arrangement;
    }

    public LocalDate getDueDate() {
        return dueDate;
    }

    public void setDueDate(LocalDate dueDate) {
        this.dueDate = dueDate;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getAddress() {
        return address;
    }

    public void setAddress(String address) {
        this.address = address;
    }

    public String getGiftCardNote() {
        return giftCardNote;
    }

    public void setGiftCardNote(String giftCardNote) {
        this.giftCardNote = giftCardNote;
    }
}