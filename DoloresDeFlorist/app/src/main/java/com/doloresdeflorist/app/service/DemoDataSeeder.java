package com.doloresdeflorist.app.service;

import com.doloresdeflorist.app.model.Customer;
import com.doloresdeflorist.app.model.Inquiry;
import com.doloresdeflorist.app.model.InquiryMessage;
import com.doloresdeflorist.app.model.Platform;
import com.doloresdeflorist.app.repository.CustomerOrderRepository;
import com.doloresdeflorist.app.repository.CustomerRepository;
import com.doloresdeflorist.app.repository.InquiryMessageRepository;
import com.doloresdeflorist.app.repository.InquiryRepository;
import com.doloresdeflorist.app.repository.PlatformRepository;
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
    private final InquiryMessageRepository messages;
    private final PlatformRepository platforms;
    private final CustomerRepository customers;
    private final CustomerOrderRepository orders;
    private final ShopService shop;
    private final boolean enabled;

    public DemoDataSeeder(InquiryRepository inquiries, InquiryMessageRepository messages,
                          PlatformRepository platforms, CustomerRepository customers,
                          CustomerOrderRepository orders, ShopService shop,
                          @Value("${app.seed-demo-data:true}") boolean enabled) {
        this.inquiries = inquiries;
        this.messages = messages;
        this.platforms = platforms;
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
        inquiry("Facebook", "Maria Santos", "New", "Hi, do you have roses for tomorrow? 1 bouquet po.", null);
        inquiry("Instagram", "Jenny Lim", "New", "How much po the hat box? For my mom's birthday on Saturday.", null);
        inquiry("Facebook", "Ana Reyes", "Replied", "Do you deliver to Minglanilla?", "Yes po, we can deliver there.");
        inquiry("Other", "Kim Dela Cruz", "New", "Hello, can I order a bouquet for Friday?", null);
    }

    private void inquiry(String platformName, String sender, String status, String text, String ownerReply) {
        Platform platform = platforms.findAll().stream()
                .filter(p -> p.getName().equals(platformName)).findFirst().orElse(null);
        if (platform == null) return;
        Inquiry i = new Inquiry();
        i.setPlatform(platform);
        i.setSenderName(sender);
        i.setMessage(text);
        i.setStatus(status);
        i = inquiries.save(i);
        if (ownerReply != null) {
            InquiryMessage m = new InquiryMessage();
            m.setInquiry(i);
            m.setFromOwner(true);
            m.setText(ownerReply);
            messages.save(m);
        }
    }

    private void seedOrders() {
        Customer rosa = customers.findByUsername("customer").orElse(null);
        Customer joy = guest("Joy Lee");
        Customer mia = guest("Mia Dy");
        LocalDate today = LocalDate.now();
        shop.seedOrder("DDF-1001", "Facebook", "Out for delivery", "Rosa Tan", "Cream Rose Bouquet", 1,
                new BigDecimal("1800"), today, "Naga City", rosa);
        shop.seedOrder("DDF-1002", "Instagram", "Preparing", "Ben Cruz", "Garden Hat Box", 1,
                new BigDecimal("2200"), today.plusDays(1), "Naga City", null);
        shop.seedOrder("DDF-1003", "Web", "Delivered", "Rosa Tan", "Baby's Breath Bundle", 2,
                new BigDecimal("2400"), today.minusDays(1), "Naga City", rosa);
        shop.seedOrder("DDF-1004", "Web", "Awaiting approval", "Joy Lee", "Hydrangea Gift Basket", 1,
                new BigDecimal("2800"), today.plusDays(3), "Naga City", joy);
        shop.seedOrder("DDF-1005", "Facebook", "Preparing", "Carl Uy", "Cream Rose Bouquet", 1,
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
