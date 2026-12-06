package com.doloresdeflorist.app.service;

import org.springframework.stereotype.Component;

import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

@Component
public class SessionStore {

    public record Session(String role, Long customerId, Long ownerId) {}

    private final Map<String, Session> sessions = new ConcurrentHashMap<>();

    public String create(Session session) {
        String token = UUID.randomUUID().toString();
        sessions.put(token, session);
        return token;
    }

    public Session get(String header) {
        if (header == null) return null;
        String token = header.startsWith("Bearer ") ? header.substring(7).trim() : header.trim();
        return sessions.get(token);
    }
}
