package com.doloresdeflorist.app.controller;

import com.doloresdeflorist.app.model.Customer;
import com.doloresdeflorist.app.model.Owner;
import com.doloresdeflorist.app.repository.CustomerRepository;
import com.doloresdeflorist.app.repository.OwnerRepository;
import com.doloresdeflorist.app.service.SessionStore;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final CustomerRepository customers;
    private final OwnerRepository owners;
    private final SessionStore sessions;
    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();

    public AuthController(CustomerRepository customers, OwnerRepository owners, SessionStore sessions) {
        this.customers = customers;
        this.owners = owners;
        this.sessions = sessions;
    }

    @PostMapping("/register")
    public ResponseEntity<Map<String, Object>> register(@RequestBody Map<String, String> body) {
        String name = clean(body.get("name"));
        String contact = clean(body.get("contact"));
        String address = clean(body.get("address"));
        String username = clean(body.get("username"));
        String password = body.get("password");

        if (name.isEmpty() || contact.isEmpty() || address.isEmpty() || username.isEmpty()
                || password == null || password.isEmpty()) {
            return error(HttpStatus.BAD_REQUEST, "Please fill in every field.");
        }
        if (customers.findByUsername(username).isPresent() || owners.findByUsername(username).isPresent()) {
            return error(HttpStatus.CONFLICT, "That username is already taken.");
        }

        Customer c = new Customer();
        c.setName(name);
        c.setContactNo(contact);
        c.setAddress(address);
        c.setUsername(username);
        c.setPasswordHash(encoder.encode(password));
        customers.save(c);

        return ResponseEntity.ok(customerJson(c));
    }

    @PostMapping("/login")
    public ResponseEntity<Map<String, Object>> login(@RequestBody Map<String, String> body) {
        String username = clean(body.get("username"));
        String password = body.get("password") == null ? "" : body.get("password");

        Optional<Owner> owner = owners.findByUsername(username);
        if (owner.isPresent() && encoder.matches(password, owner.get().getPasswordHash())) {
            Map<String, Object> out = new LinkedHashMap<>();
            out.put("username", owner.get().getUsername());
            out.put("role", "owner");
            out.put("ownerId", owner.get().getId());
            out.put("name", owner.get().getName());
            out.put("token", sessions.create(new SessionStore.Session("owner", null, owner.get().getId())));
            return ResponseEntity.ok(out);
        }

        Optional<Customer> customer = customers.findByUsername(username);
        if (customer.isPresent() && customer.get().getPasswordHash() != null
                && encoder.matches(password, customer.get().getPasswordHash())) {
            return ResponseEntity.ok(customerJson(customer.get()));
        }

        return error(HttpStatus.UNAUTHORIZED, "Wrong username or password.");
    }

    private Map<String, Object> customerJson(Customer c) {
        Map<String, Object> out = new LinkedHashMap<>();
        out.put("username", c.getUsername());
        out.put("role", "customer");
        out.put("customerId", c.getId());
        out.put("name", c.getName());
        out.put("contact", c.getContactNo());
        out.put("address", c.getAddress());
        out.put("token", sessions.create(new SessionStore.Session("customer", c.getId(), null)));
        return out;
    }

    private static ResponseEntity<Map<String, Object>> error(HttpStatus status, String message) {
        Map<String, Object> out = new LinkedHashMap<>();
        out.put("error", message);
        return ResponseEntity.status(status).body(out);
    }

    private static String clean(String s) {
        return s == null ? "" : s.trim();
    }
}
