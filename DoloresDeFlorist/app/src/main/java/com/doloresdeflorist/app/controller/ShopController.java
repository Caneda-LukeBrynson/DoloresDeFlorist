package com.doloresdeflorist.app.controller;

import com.doloresdeflorist.app.service.SessionStore;
import com.doloresdeflorist.app.service.SessionStore.Session;
import com.doloresdeflorist.app.service.ShopService;
import com.doloresdeflorist.app.service.ShopService.ApiException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.LinkedHashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/shop")
public class ShopController {

    private final ShopService shop;
    private final SessionStore sessions;

    public ShopController(ShopService shop, SessionStore sessions) {
        this.shop = shop;
        this.sessions = sessions;
    }

    @ExceptionHandler(ApiException.class)
    public ResponseEntity<Map<String, Object>> onError(ApiException e) {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("error", e.getMessage());
        return ResponseEntity.status(e.getStatus()).body(body);
    }

    private Session need(String auth, String role) {
        Session s = sessions.get(auth);
        if (s == null) throw new ApiException(HttpStatus.UNAUTHORIZED, "Please log in again.");
        if (!role.equals(s.role())) throw new ApiException(HttpStatus.FORBIDDEN, "You cannot do that with this account.");
        return s;
    }

    private static Map<String, Object> ok() {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("ok", true);
        return m;
    }

    // ----- everyone -----

    @GetMapping("/state")
    public Map<String, Object> state(@RequestHeader(value = "Authorization", required = false) String auth) {
        return shop.state(sessions.get(auth));
    }

    // Tracking works from the order link, so customers who ordered through chat can use it without an account.
    @GetMapping("/track/{code}")
    public Map<String, Object> track(@PathVariable String code) {
        return shop.track(code);
    }

    @PostMapping("/track/{code}/received")
    public Map<String, Object> received(@PathVariable String code) {
        return shop.received(code);
    }

    // ----- customer (no account needed) -----

    @PostMapping("/inquiries")
    public Map<String, Object> sendInquiry(@RequestHeader(value = "Authorization", required = false) String auth,
                                           @RequestBody Map<String, Object> body) {
        return shop.sendInquiry(sessions.get(auth), body);
    }

    @GetMapping("/inquiry/{ref}")
    public Map<String, Object> inquiryByRef(@PathVariable String ref) {
        return shop.inquiryByRef(ref);
    }

    @PostMapping("/inquiry/{ref}/message")
    public Map<String, Object> customerMessage(@PathVariable String ref, @RequestBody Map<String, Object> body) {
        Object text = body.get("text");
        return shop.customerMessage(ref, text == null ? "" : text.toString());
    }

    @PostMapping("/orders/web")
    public Map<String, Object> submitWeb(@RequestHeader(value = "Authorization", required = false) String auth,
                                         @RequestBody Map<String, Object> body) {
        return shop.submitWeb(sessions.get(auth), body);
    }

    // ----- owner -----

    @PostMapping("/orders")
    public Map<String, Object> createOrder(@RequestHeader(value = "Authorization", required = false) String auth,
                                           @RequestBody Map<String, Object> body) {
        return shop.createOrder(body, need(auth, "owner"));
    }

    @PostMapping("/orders/{code}/update")
    public Map<String, Object> updateOrder(@RequestHeader(value = "Authorization", required = false) String auth,
                                           @PathVariable String code, @RequestBody Map<String, Object> body) {
        need(auth, "owner");
        return shop.updateOrder(code, body);
    }

    @PostMapping("/orders/{code}/status")
    public Map<String, Object> setStatus(@RequestHeader(value = "Authorization", required = false) String auth,
                                         @PathVariable String code, @RequestBody Map<String, Object> body) {
        need(auth, "owner");
        Object status = body.get("status");
        return shop.setStatus(code, status == null ? "" : status.toString());
    }

    @PostMapping("/orders/{code}/accept")
    public Map<String, Object> accept(@RequestHeader(value = "Authorization", required = false) String auth,
                                      @PathVariable String code) {
        need(auth, "owner");
        return shop.accept(code);
    }

    @PostMapping("/inquiries/{id}/reply")
    public Map<String, Object> reply(@RequestHeader(value = "Authorization", required = false) String auth,
                                     @PathVariable Long id, @RequestBody Map<String, Object> body) {
        need(auth, "owner");
        Object text = body.get("text");
        shop.reply(id, text == null ? "" : text.toString());
        return ok();
    }

    @PostMapping("/inquiries/{id}/handle")
    public Map<String, Object> handle(@RequestHeader(value = "Authorization", required = false) String auth,
                                      @PathVariable Long id) {
        shop.handle(id, need(auth, "owner"));
        return ok();
    }

    @PostMapping("/stock")
    public Map<String, Object> addStock(@RequestHeader(value = "Authorization", required = false) String auth,
                                        @RequestBody Map<String, Object> body) {
        need(auth, "owner");
        Object name = body.get("name");
        Object category = body.get("category");
        Object unit = body.get("unit");
        shop.addStock(name == null ? "" : name.toString(), num(body.get("qty")), num(body.get("min")),
                category == null ? "" : category.toString(), unit == null ? "" : unit.toString());
        return ok();
    }

    @PostMapping("/stock/{id}/adjust")
    public Map<String, Object> adjustStock(@RequestHeader(value = "Authorization", required = false) String auth,
                                           @PathVariable Long id, @RequestBody Map<String, Object> body) {
        need(auth, "owner");
        Object reason = body.get("reason");
        shop.adjustStock(id, num(body.get("delta")), reason == null ? "" : reason.toString());
        return ok();
    }

    @PostMapping("/stock/{id}/qty")
    public Map<String, Object> setQty(@RequestHeader(value = "Authorization", required = false) String auth,
                                      @PathVariable Long id, @RequestBody Map<String, Object> body) {
        need(auth, "owner");
        shop.setQty(id, num(body.get("qty")));
        return ok();
    }

    @PostMapping("/notifications/clear")
    public Map<String, Object> clearNotifications(@RequestHeader(value = "Authorization", required = false) String auth) {
        need(auth, "owner");
        shop.clearNotifications();
        return ok();
    }

    private static int num(Object v) {
        if (v instanceof Number n) return n.intValue();
        try {
            return Integer.parseInt(String.valueOf(v).trim());
        } catch (NumberFormatException e) {
            return 0;
        }
    }
}
