package com.doloresdeflorist.app.service;

import com.doloresdeflorist.app.model.Customer;
import com.doloresdeflorist.app.repository.CustomerOrderRepository;
import com.doloresdeflorist.app.repository.CustomerRepository;
import com.doloresdeflorist.app.repository.InquiryRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDate;

// Fills the empty inquiry and order tables with sample rows the first time the app starts.
// Turn it off with app.seed-demo-data=false in application.properties.
@Component
public class DemoDataSeeder {

    private final InquiryRepository inquiries;
    private final CustomerRepository customers;
    private final CustomerOrderRepository orders;
    private final ShopService shop;
    private final boolean enabled;

    public DemoDataSeeder(InquiryRepository inquiries, CustomerRepository customers,
                          CustomerOrderRepository orders, ShopService shop,
                          @Value("${app.seed-demo-data:true}") boolean enabled) {
        this.inquiries = inquiries;
        this.customers = customers;
        this.orders = orders;
        this.shop = shop;
        this.enabled = enabled;
    }

    @EventListener(ApplicationReadyEvent.class)
    public void seed() {
        if (!enabled) return;
        if (inquiries.count() == 0) seedInquiries();
        if (orders.count() == 0) seedOrders();
    }

    private void seedInquiries() {
        shop.seedInquiry("Maria Santos", "0917 111 2222", "Hi, do you have roses for tomorrow? 1 bouquet po.", null);
        shop.seedInquiry("Jenny Lim", "0917 333 4444", "How much po the hat box? For my mom's birthday on Saturday.", null);
        shop.seedInquiry("Ana Reyes", "0917 555 6666", "Do you deliver to Minglanilla?", "Yes po, we can deliver there.");
        shop.seedInquiry("Kim Dela Cruz", "0917 777 8888", "Hello, can I order a bouquet for Friday?", null);
    }

    private void seedOrders() {
        Customer rosa = customers.findByUsername("customer").orElse(null);
        Customer joy = guest("Joy Lee");
        Customer mia = guest("Mia Dy");
        LocalDate today = LocalDate.now();
        shop.seedOrder("DDF-1001", "Inquiry", "Out for delivery", "Rosa Tan", "Cream Rose Bouquet", 1,
                new BigDecimal("1800"), today, "Naga City", rosa);
        shop.seedOrder("DDF-1002", "Inquiry", "Preparing", "Ben Cruz", "Garden Hat Box", 1,
                new BigDecimal("2200"), today.plusDays(1), "Naga City", null);
        shop.seedOrder("DDF-1003", "Web", "Delivered", "Rosa Tan", "Baby's Breath Bundle", 2,
                new BigDecimal("2400"), today.minusDays(1), "Naga City", rosa);
        shop.seedOrder("DDF-1004", "Web", "Awaiting approval", "Joy Lee", "Hydrangea Gift Basket", 1,
                new BigDecimal("2800"), today.plusDays(3), "Naga City", joy);
        shop.seedOrder("DDF-1005", "Inquiry", "Preparing", "Carl Uy", "Cream Rose Bouquet", 1,
                new BigDecimal("1800"), today.plusDays(1), "Talisay", null);
        shop.seedOrder("DDF-1006", "Web", "Preparing", "Mia Dy", "Baby's Breath Bundle", 1,
                new BigDecimal("1200"), today.plusDays(1), "Naga City", mia);
    }

    // A customer record with no login, so web orders from people without accounts still have an owner row.
    private Customer guest(String name) {
        Customer c = new Customer();
        c.setName(name);
        c.setContactNo("0917 000 0000");
        c.setAddress("Naga City");
        return customers.save(c);
    }
}
