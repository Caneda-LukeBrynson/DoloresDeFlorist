package com.doloresdeflorist.app.service;

import com.doloresdeflorist.app.model.*;
import com.doloresdeflorist.app.repository.*;
import com.doloresdeflorist.app.service.SessionStore.Session;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeParseException;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

@Service
@Transactional
public class ShopService {

    public static final int MAX_PER_DAY = 6;
    private static final List<String> STATUSES = List.of(
            "Awaiting approval", "Preparing", "Out for delivery", "Delivered", "Completed", "Cancelled", "Declined");
    private static final List<String> CLOSED = List.of("Cancelled", "Declined");
    private static final List<String> HAS_DELIVERY = List.of("Preparing", "Out for delivery", "Delivered", "Completed");

    public static class ApiException extends RuntimeException {
        private final HttpStatus status;

        public ApiException(HttpStatus status, String message) {
            super(message);
            this.status = status;
        }

        public HttpStatus getStatus() {
            return status;
        }
    }

    private final CustomerOrderRepository orders;
    private final OrderItemRepository items;
    private final OrderItemStockUseRepository itemUses;
    private final StatusLogRepository statusLogs;
    private final DeliveryRepository deliveries;
    private final OrderConfirmationRepository confirmations;
    private final WebOrderRepository webOrders;
    private final NotificationRepository notifications;
    private final InquiryRepository inquiries;
    private final InquiryMessageRepository messages;
    private final FlowerStockRepository stock;
    private final StockMovementRepository movements;
    private final LowStockAlertRepository alerts;
    private final ArrangementRepository arrangements;
    private final ArrangementStockUseRepository recipes;
    private final CustomerRepository customers;
    private final OwnerRepository owners;
    private final PlatformRepository platforms;

    public ShopService(CustomerOrderRepository orders, OrderItemRepository items,
                       OrderItemStockUseRepository itemUses, StatusLogRepository statusLogs,
                       DeliveryRepository deliveries, OrderConfirmationRepository confirmations,
                       WebOrderRepository webOrders, NotificationRepository notifications,
                       InquiryRepository inquiries, InquiryMessageRepository messages,
                       FlowerStockRepository stock, StockMovementRepository movements,
                       LowStockAlertRepository alerts, ArrangementRepository arrangements,
                       ArrangementStockUseRepository recipes, CustomerRepository customers,
                       OwnerRepository owners, PlatformRepository platforms) {
        this.orders = orders;
        this.items = items;
        this.itemUses = itemUses;
        this.statusLogs = statusLogs;
        this.deliveries = deliveries;
        this.confirmations = confirmations;
        this.webOrders = webOrders;
        this.notifications = notifications;
        this.inquiries = inquiries;
        this.messages = messages;
        this.stock = stock;
        this.movements = movements;
        this.alerts = alerts;
        this.arrangements = arrangements;
        this.recipes = recipes;
        this.customers = customers;
        this.owners = owners;
        this.platforms = platforms;
    }

    // ---------- reading ----------

    @Transactional(readOnly = true)
    public Map<String, Object> state(Session s) {
        Map<String, Object> out = new LinkedHashMap<>();
        out.put("role", s == null ? null : s.role());
        out.put("arrangements", arrangementList());
        List<Object> orderList = new ArrayList<>();
        List<Object> inquiryList = new ArrayList<>();
        List<Object> stockList = new ArrayList<>();
        List<Object> notifList = new ArrayList<>();

        if (s != null && "owner".equals(s.role())) {
            orders.findAll().stream()
                    .sorted(Comparator.comparing(CustomerOrder::getId))
                    .forEach(o -> orderList.add(orderMap(o)));
            for (Inquiry i : inquiries.findAllByOrderByReceivedAtDesc()) inquiryList.add(inquiryMap(i));
            stock.findAll().stream()
                    .sorted(Comparator.comparing(FlowerStock::getId))
                    .forEach(f -> stockList.add(stockMap(f)));
            for (Notification n : notifications.findByReadFalseOrderBySentAtDesc()) {
                if ("owner".equals(n.getRecipient())) {
                    Map<String, Object> m = new LinkedHashMap<>();
                    m.put("id", n.getId());
                    m.put("text", n.getMessage());
                    notifList.add(m);
                }
            }
        } else if (s != null && "customer".equals(s.role()) && s.customerId() != null) {
            for (CustomerOrder o : orders.findByCustomerIdOrderByCreatedAtDesc(s.customerId())) {
                orderList.add(orderMap(o));
            }
        }
        out.put("orders", orderList);
        out.put("inquiries", inquiryList);
        out.put("stock", stockList);
        out.put("notifs", notifList);
        return out;
    }

    @Transactional(readOnly = true)
    public Map<String, Object> track(String code) {
        return orderMap(findOrder(code));
    }

    // ---------- orders ----------

    public Map<String, Object> createOrder(Map<String, Object> b, Session s) {
        String customer = str(b, "customer");
        String item = str(b, "item");
        String address = str(b, "address");
        String source = str(b, "source");
        int qty = intOf(b, "qty");
        LocalDate due = date(b, "due");
        BigDecimal price = decimal(b, "price");
        if (customer.isEmpty() || item.isEmpty() || qty <= 0 || due == null || address.isEmpty()) {
            throw bad("Fill in all order details first.");
        }
        checkCapacity(due);
        Arrangement a = arrangements.findByName(item).orElse(null);
        String low = shortage(a, qty);
        if (low != null) throw bad(low);

        Inquiry inq = null;
        Long inqId = longOf(b, "inquiryId");
        if (inqId != null) inq = inquiries.findById(inqId).orElse(null);

        Customer linked = inq != null ? inq.getCustomer() : null;
        CustomerOrder o = newOrder(nextCode(), source.isEmpty() ? "Other" : source, "Preparing",
                customer, str(b, "contact"), item, qty, price, due, address, linked);
        o.setNotes(str(b, "notes"));
        orders.save(o);

        if (inq != null) {
            final Long orderInquiryId = inq.getId();
            boolean taken = orders.findAll().stream().anyMatch(x ->
                    x.getInquiry() != null && x.getInquiry().getId().equals(orderInquiryId));
            if (!taken) {
                o.setInquiry(inq);
                orders.save(o);
            }
            inq.setStatus("Handled");
            if (s != null && s.ownerId() != null) owners.findById(s.ownerId()).ifPresent(inq::setHandledBy);
            inquiries.save(inq);
        }
        reserve(o, a, qty);
        return orderMap(o);
    }

    // Anyone can order. A logged-in customer is linked to their account; everyone else gets a guest customer row.
    public Map<String, Object> submitWeb(Session s, Map<String, Object> b) {
        final String customer = str(b, "customer");
        final String contact = str(b, "contact");
        String item = str(b, "item");
        String address = str(b, "address");
        String notes = str(b, "notes");
        int qty = intOf(b, "qty");
        LocalDate due = date(b, "due");
        if (customer.isEmpty() || contact.isEmpty() || item.isEmpty() || qty <= 0 || due == null || address.isEmpty()) {
            throw bad("Please fill in every field.");
        }
        if (customer.length() > 100 || contact.length() > 100 || address.length() > 255 || notes.length() > 1000 || qty > 100) {
            throw bad("One of the fields is too long.");
        }
        if (due.isBefore(LocalDate.now())) throw bad("Please pick a delivery date that is today or later.");
        if (countOn(due) >= MAX_PER_DAY) throw bad("That day is fully booked. Please pick another date.");
        Arrangement a = arrangements.findByName(item).orElseThrow(() -> bad("Please choose an arrangement from the list."));

        Customer account = null;
        if (s != null && "customer".equals(s.role()) && s.customerId() != null) {
            account = customers.findById(s.customerId()).orElse(null);
        }
        if (account == null) {
            account = customers.findAll().stream()
                    .filter(c -> c.getUsername() == null && contact.equals(c.getContactNo()) && customer.equalsIgnoreCase(c.getName()))
                    .findFirst().orElse(null);
        }
        if (account == null) {
            Customer g = new Customer();
            g.setName(customer);
            g.setContactNo(contact);
            g.setAddress(address);
            account = customers.save(g);
        }

        BigDecimal total = a.getPrice().multiply(BigDecimal.valueOf(qty));
        CustomerOrder o = newOrder(nextCode(), "Web", "Awaiting approval",
                customer, contact, item, qty, total, due, address, account);
        o.setNotes(notes);
        orders.save(o);
        WebOrder w = webRecord(o, item, qty, contact, account);
        w.setNotes(notes);
        webOrders.save(w);

        Notification n = new Notification();
        n.setRecipient("owner");
        n.setMessage("New web order " + o.getTrackingCode() + " from " + customer);
        n.setWebOrder(w);
        notifications.save(n);
        return orderMap(o);
    }

    public Map<String, Object> updateOrder(String code, Map<String, Object> b) {
        CustomerOrder o = findOrder(code);
        String customer = str(b, "customer");
        String item = str(b, "item");
        String address = str(b, "address");
        int qty = intOf(b, "qty");
        LocalDate due = date(b, "due");
        BigDecimal price = decimal(b, "price");
        if (customer.isEmpty() || item.isEmpty() || qty <= 0 || due == null || address.isEmpty()) {
            throw bad("Fill in all order details first.");
        }
        if (!due.equals(o.getDueDate())) checkCapacity(due);

        o.setCustomerName(customer);
        if (b.containsKey("contact")) o.setContact(str(b, "contact"));
        if (b.containsKey("notes")) o.setNotes(str(b, "notes"));
        o.setDeliveryAddress(address);
        o.setDueDate(due);
        o.setTotalPrice(price);
        orders.save(o);

        List<OrderItem> list = items.findByOrderId(o.getId());
        OrderItem it = list.isEmpty() ? new OrderItem() : list.get(0);
        it.setOrder(o);
        it.setArrangement(item);
        it.setQuantity(qty);
        it.setPrice(unitPrice(price, qty));
        items.save(it);

        for (WebOrder w : webOrdersOf(o)) {
            w.setArrangement(item);
            w.setQuantity(qty);
            w.setDueDate(due);
            w.setDeliveryAddress(address);
            webOrders.save(w);
        }
        return orderMap(o);
    }

    public Map<String, Object> setStatus(String code, String status) {
        if (!STATUSES.contains(status)) throw bad("Unknown status: " + status);
        CustomerOrder o = findOrder(code);
        changeStatus(o, status);
        return orderMap(o);
    }

    public Map<String, Object> accept(String code) {
        CustomerOrder o = findOrder(code);
        if (!"Awaiting approval".equals(o.getStatus())) throw bad("This order is not waiting for approval.");
        List<OrderItem> list = items.findByOrderId(o.getId());
        if (!list.isEmpty()) {
            Arrangement a = arrangements.findByName(list.get(0).getArrangement()).orElse(null);
            reserve(o, a, list.get(0).getQuantity());
        }
        changeStatus(o, "Preparing");
        return orderMap(o);
    }

    public Map<String, Object> received(String code) {
        CustomerOrder o = findOrder(code);
        if (!"Delivered".equals(o.getStatus())) throw bad("This order has not been marked as delivered yet.");
        changeStatus(o, "Completed");
        OrderConfirmation c = confirmations.findByOrderId(o.getId()).orElseGet(() -> {
            OrderConfirmation n = new OrderConfirmation();
            n.setOrder(o);
            return confirmations.save(n);
        });
        Notification n = new Notification();
        n.setRecipient("owner");
        n.setMessage(o.getTrackingCode() + " was confirmed received by the customer");
        n.setConfirmation(c);
        notifications.save(n);
        return orderMap(o);
    }

    // ---------- inquiries ----------

    public void reply(Long id, String text) {
        if (text == null || text.trim().isEmpty()) throw bad("Type a reply first.");
        Inquiry inq = inquiries.findById(id).orElseThrow(() -> notFound("Inquiry not found."));
        InquiryMessage m = new InquiryMessage();
        m.setInquiry(inq);
        m.setFromOwner(true);
        m.setText(text.trim());
        messages.save(m);
        if (!"Handled".equals(inq.getStatus())) {
            inq.setStatus("Replied");
            inquiries.save(inq);
        }
    }

    public void handle(Long id, Session s) {
        Inquiry inq = inquiries.findById(id).orElseThrow(() -> notFound("Inquiry not found."));
        inq.setStatus("Handled");
        if (s != null && s.ownerId() != null) owners.findById(s.ownerId()).ifPresent(inq::setHandledBy);
        inquiries.save(inq);
    }

    // The customer's website form. Inquiries only come from the website. The inquiries table still needs a platform
    // row, so every inquiry is attached to one internal "Website" platform that is never shown in the app.
    public Map<String, Object> sendInquiry(Session s, Map<String, Object> b) {
        Customer account = null;
        if (s != null && "customer".equals(s.role()) && s.customerId() != null) {
            account = customers.findById(s.customerId()).orElse(null);
        }
        Inquiry i = addInquiry("Website", str(b, "name"), str(b, "contact"), str(b, "message"), account, true);
        return inquiryMap(i);
    }

    @Transactional(readOnly = true)
    public Map<String, Object> inquiryByRef(String ref) {
        return inquiryMap(findInquiryByRef(ref));
    }

    public Map<String, Object> customerMessage(String ref, String text) {
        Inquiry inq = findInquiryByRef(ref);
        String t = text == null ? "" : text.trim();
        if (t.isEmpty() || t.length() > 2000) throw bad("Type a message first.");
        InquiryMessage m = new InquiryMessage();
        m.setInquiry(inq);
        m.setFromOwner(false);
        m.setText(t);
        messages.save(m);
        inq.setStatus("New");
        inquiries.save(inq);
        Notification n = new Notification();
        n.setRecipient("owner");
        n.setMessage("New message from " + inq.getSenderName());
        notifications.save(n);
        return inquiryMap(inq);
    }

    // Used by the demo data seeder: a website inquiry, optionally already answered by the owner.
    public void seedInquiry(String name, String contact, String message, String ownerReply) {
        Map<String, Object> b = new LinkedHashMap<>();
        b.put("name", name);
        b.put("contact", contact);
        b.put("message", message);
        Map<String, Object> made = sendInquiry(null, b);
        if (ownerReply != null) reply(((Number) made.get("id")).longValue(), ownerReply);
    }

    private Inquiry addInquiry(String platformName, String name, String contact, String message,
                               Customer customer, boolean notifyOwner) {
        if (name.isEmpty() || message.isEmpty()) throw bad("Please enter a name and a message.");
        if (name.length() > 100 || contact.length() > 100 || message.length() > 2000) throw bad("One of the fields is too long.");
        Platform platform = platforms.findAll().stream()
                .filter(p -> p.getName().equalsIgnoreCase(platformName)).findFirst().orElse(null);
        if (platform == null) {
            Owner owner = owners.findAll().stream().findFirst()
                    .orElseThrow(() -> bad("The shop owner has not been set up yet."));
            platform = new Platform();
            platform.setName(platformName);
            platform.setOwner(owner);
            platform = platforms.save(platform);
        }
        Inquiry i = new Inquiry();
        i.setPlatform(platform);
        i.setSenderName(name);
        i.setContact(contact.isEmpty() ? null : contact);
        i.setMessage(message);
        i.setStatus("New");
        i.setCustomer(customer);
        i.setReference(UUID.randomUUID().toString().replace("-", "").substring(0, 10).toUpperCase());
        i = inquiries.save(i);
        if (notifyOwner) {
            Notification n = new Notification();
            n.setRecipient("owner");
            n.setMessage("New inquiry from " + name);
            notifications.save(n);
        }
        return i;
    }

    private Inquiry findInquiryByRef(String ref) {
        String r = ref == null ? "" : ref.trim();
        return inquiries.findAll().stream()
                .filter(i -> i.getReference() != null && i.getReference().equalsIgnoreCase(r))
                .findFirst()
                .orElseThrow(() -> notFound("We could not find that inquiry."));
    }

    // ---------- stock ----------

    public void addStock(String name, int qty, int min, String category, String unit) {
        if (name == null || name.trim().isEmpty() || qty < 0) throw bad("Enter a name and a quantity.");
        String type = "Supply".equalsIgnoreCase(category) ? "Supply" : "Flower";
        String u = unit == null || unit.trim().isEmpty() ? "stems" : unit.trim();
        FlowerStock f = stock.save(new FlowerStock(name.trim(), type, qty, Math.max(0, min), u));
        if (qty > 0) move(f, qty, "Initial stock");
        checkAlert(f);
    }

    // Used for supplier deliveries (positive) or corrections (negative).
    public void adjustStock(Long id, int delta, String reason) {
        FlowerStock f = stock.findById(id).orElseThrow(() -> notFound("Stock item not found."));
        int next = Math.max(0, f.getQuantity() + delta);
        int actual = next - f.getQuantity();
        f.setQuantity(next);
        stock.save(f);
        if (actual != 0) move(f, actual, reason == null || reason.isEmpty() ? "Manual adjustment" : reason);
        checkAlert(f);
    }

    public void setQty(Long id, int qty) {
        FlowerStock f = stock.findById(id).orElseThrow(() -> notFound("Stock item not found."));
        int next = Math.max(0, qty);
        int delta = next - f.getQuantity();
        f.setQuantity(next);
        stock.save(f);
        if (delta != 0) move(f, delta, "Manual adjustment");
        checkAlert(f);
    }

    public void clearNotifications() {
        for (Notification n : notifications.findByReadFalseOrderBySentAtDesc()) {
            if ("owner".equals(n.getRecipient())) {
                n.setRead(true);
                notifications.save(n);
            }
        }
    }

    // ---------- used by the demo data seeder ----------

    public CustomerOrder seedOrder(String code, String source, String status, String customerName, String item,
                                   int qty, BigDecimal total, LocalDate due, String address, Customer customer) {
        CustomerOrder o = newOrder(code, source, status, customerName,
                customer != null && customer.getContactNo() != null ? customer.getContactNo() : "",
                item, qty, total, due, address, customer);
        if ("Web".equals(source) && customer != null) {
            webRecord(o, item, qty, customer.getContactNo(), customer);
        }
        return o;
    }

    // ---------- helpers ----------

    private CustomerOrder newOrder(String code, String source, String status, String customerName, String contact,
                                   String item, int qty, BigDecimal total, LocalDate due, String address,
                                   Customer customer) {
        CustomerOrder o = new CustomerOrder();
        o.setTrackingCode(code);
        o.setSource(source);
        o.setStatus(status);
        o.setCustomerName(customerName);
        o.setContact(contact);
        o.setTotalPrice(total);
        o.setDueDate(due);
        o.setDeliveryAddress(address);
        o.setCustomer(customer);
        o = orders.save(o);

        OrderItem it = new OrderItem();
        it.setOrder(o);
        it.setArrangement(item);
        it.setQuantity(qty);
        it.setPrice(unitPrice(total, qty));
        items.save(it);

        logStatus(o, status);
        syncDelivery(o, status);
        return o;
    }

    private WebOrder webRecord(CustomerOrder o, String item, int qty, String contact, Customer customer) {
        WebOrder w = new WebOrder();
        w.setArrangement(item);
        w.setQuantity(qty);
        w.setDueDate(o.getDueDate());
        w.setDeliveryAddress(o.getDeliveryAddress());
        w.setContact(contact);
        w.setStatus(o.getStatus());
        w.setCustomer(customer);
        w.setOrder(o);
        return webOrders.save(w);
    }

    private List<WebOrder> webOrdersOf(CustomerOrder o) {
        return webOrders.findAll().stream()
                .filter(w -> w.getOrder() != null && w.getOrder().getId().equals(o.getId()))
                .toList();
    }

    private void changeStatus(CustomerOrder o, String status) {
        if (status.equals(o.getStatus())) return;
        o.setStatus(status);
        orders.save(o);
        logStatus(o, status);
        syncDelivery(o, status);
        notifyDelivery(o, status);
        for (WebOrder w : webOrdersOf(o)) {
            w.setStatus(status);
            webOrders.save(w);
        }
    }

    // Delivery events notify the customer (shown to them as the status on their tracking page).
    private void notifyDelivery(CustomerOrder o, String status) {
        String text;
        if ("Out for delivery".equals(status)) text = "Your order " + o.getTrackingCode() + " is out for delivery.";
        else if ("Delivered".equals(status)) text = "Your order " + o.getTrackingCode() + " has been delivered. Please press Order Received.";
        else return;
        Notification n = new Notification();
        n.setRecipient("customer");
        n.setMessage(text);
        deliveries.findByOrderId(o.getId()).ifPresent(n::setDelivery);
        notifications.save(n);
    }

    private void logStatus(CustomerOrder o, String status) {
        StatusLog log = new StatusLog();
        log.setOrder(o);
        log.setStatus(status);
        statusLogs.save(log);
    }

    private void syncDelivery(CustomerOrder o, String status) {
        Optional<Delivery> existing = deliveries.findByOrderId(o.getId());
        if (HAS_DELIVERY.contains(status)) {
            Delivery d = existing.orElseGet(() -> {
                Delivery n = new Delivery();
                n.setOrder(o);
                return n;
            });
            d.setStatus("Completed".equals(status) ? "Delivered" : status);
            if ("Out for delivery".equals(status) && d.getDispatchedAt() == null) d.setDispatchedAt(LocalDateTime.now());
            if (("Delivered".equals(status) || "Completed".equals(status)) && d.getDeliveredAt() == null) {
                d.setDeliveredAt(LocalDateTime.now());
            }
            deliveries.save(d);
        } else if (CLOSED.contains(status) && existing.isPresent()) {
            Delivery d = existing.get();
            d.setStatus(status);
            deliveries.save(d);
        }
    }

    private String nextCode() {
        int max = 1000;
        for (CustomerOrder o : orders.findAll()) {
            String c = o.getTrackingCode();
            if (c != null && c.startsWith("DDF-")) {
                try {
                    max = Math.max(max, Integer.parseInt(c.substring(4)));
                } catch (NumberFormatException ignored) {
                    // not one of ours
                }
            }
        }
        return "DDF-" + (max + 1);
    }

    private long countOn(LocalDate due) {
        return orders.countByDueDateAndStatusNotIn(due, CLOSED);
    }

    private void checkCapacity(LocalDate due) {
        if (countOn(due) >= MAX_PER_DAY) throw bad(due + " is already full. Choose another day.");
    }

    private String shortage(Arrangement a, int qty) {
        if (a == null) return null;
        for (ArrangementStockUse r : recipes.findByArrangementId(a.getId())) {
            FlowerStock f = r.getStockItem();
            int need = r.getQuantity() * qty;
            if (f.getQuantity() < need) {
                return "Not enough " + displayName(f) + ": " + f.getQuantity() + " left, " + need + " needed.";
            }
        }
        return null;
    }

    private void reserve(CustomerOrder o, Arrangement a, int qty) {
        if (a == null) return;
        List<OrderItem> list = items.findByOrderId(o.getId());
        OrderItem it = list.isEmpty() ? null : list.get(0);
        for (ArrangementStockUse r : recipes.findByArrangementId(a.getId())) {
            FlowerStock f = r.getStockItem();
            int take = Math.min(r.getQuantity() * qty, f.getQuantity());
            if (take <= 0) continue;
            f.setQuantity(f.getQuantity() - take);
            stock.save(f);
            move(f, -take, "Order " + o.getTrackingCode());
            if (it != null) {
                OrderItemStockUse use = new OrderItemStockUse();
                use.setOrderItem(it);
                use.setStockItem(f);
                use.setQuantityUsed(take);
                itemUses.save(use);
            }
            checkAlert(f);
        }
    }

    private void move(FlowerStock f, int change, String reason) {
        StockMovement m = new StockMovement();
        m.setStockItem(f);
        m.setQuantityChange(change);
        m.setReason(reason);
        movements.save(m);
    }

    private void checkAlert(FlowerStock f) {
        Optional<LowStockAlert> open = alerts.findByStockItemIdAndResolvedFalse(f.getId());
        if (f.getQuantity() <= f.getLowStockThreshold()) {
            if (open.isEmpty()) {
                LowStockAlert a = new LowStockAlert();
                a.setStockItem(f);
                alerts.save(a);
            }
        } else if (open.isPresent()) {
            LowStockAlert a = open.get();
            a.setResolved(true);
            alerts.save(a);
        }
    }

    private CustomerOrder findOrder(String code) {
        String c = code == null ? "" : code.trim();
        return orders.findAll().stream()
                .filter(o -> o.getTrackingCode() != null && o.getTrackingCode().equalsIgnoreCase(c))
                .findFirst()
                .orElseThrow(() -> notFound("We could not find order " + c + "."));
    }

    // ---------- JSON shapes (match what the React store already uses) ----------

    private List<Object> arrangementList() {
        List<Object> list = new ArrayList<>();
        for (Arrangement a : arrangements.findAll().stream().sorted(Comparator.comparing(Arrangement::getId)).toList()) {
            Map<String, Object> uses = new LinkedHashMap<>();
            for (ArrangementStockUse r : recipes.findByArrangementId(a.getId())) {
                uses.put(String.valueOf(r.getStockItem().getId()), r.getQuantity());
            }
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("name", a.getName());
            m.put("price", a.getPrice());
            m.put("uses", uses);
            list.add(m);
        }
        return list;
    }

    private Map<String, Object> stockMap(FlowerStock f) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", String.valueOf(f.getId()));
        m.put("name", displayName(f));
        m.put("qty", f.getQuantity());
        m.put("min", f.getLowStockThreshold());
        m.put("category", f.getCategory());
        m.put("unit", f.getUnit());
        return m;
    }

    private Map<String, Object> inquiryMap(Inquiry i) {
        List<Object> thread = new ArrayList<>();
        Map<String, Object> first = new LinkedHashMap<>();
        first.put("from", "customer");
        first.put("text", i.getMessage());
        thread.add(first);
        for (InquiryMessage msg : messages.findByInquiryIdOrderBySentAtAsc(i.getId())) {
            Map<String, Object> t = new LinkedHashMap<>();
            t.put("from", msg.isFromOwner() ? "owner" : "customer");
            t.put("text", msg.getText());
            thread.add(t);
        }
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", i.getId());
        m.put("name", i.getSenderName());
        m.put("contact", i.getContact() == null ? "" : i.getContact());
        m.put("reference", i.getReference());
        m.put("status", i.getStatus());
        m.put("thread", thread);
        return m;
    }

    private Map<String, Object> orderMap(CustomerOrder o) {
        List<OrderItem> list = items.findByOrderId(o.getId());
        OrderItem it = list.isEmpty() ? null : list.get(0);
        String name = o.getCustomerName();
        if (name == null || name.isEmpty()) {
            if (o.getCustomer() != null) name = o.getCustomer().getName();
            else if (o.getInquiry() != null) name = o.getInquiry().getSenderName();
            else name = "";
        }
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", o.getTrackingCode());
        m.put("customer", name);
        m.put("customerId", o.getCustomer() != null ? o.getCustomer().getId() : null);
        m.put("item", it != null ? it.getArrangement() : "");
        m.put("qty", it != null ? it.getQuantity() : 1);
        m.put("price", o.getTotalPrice());
        m.put("due", o.getDueDate().toString());
        m.put("address", o.getDeliveryAddress());
        m.put("status", o.getStatus());
        m.put("source", o.getSource());
        m.put("contact", o.getContact() == null ? "" : o.getContact());
        m.put("notes", o.getNotes() == null ? "" : o.getNotes());
        return m;
    }

    private static String displayName(FlowerStock f) {
        return f.getName().contains("(") ? f.getName() : f.getName() + " (" + f.getUnit() + ")";
    }

    private static BigDecimal unitPrice(BigDecimal total, int qty) {
        return total.divide(BigDecimal.valueOf(Math.max(qty, 1)), 2, RoundingMode.HALF_UP);
    }

    private static ApiException bad(String message) {
        return new ApiException(HttpStatus.BAD_REQUEST, message);
    }

    private static ApiException notFound(String message) {
        return new ApiException(HttpStatus.NOT_FOUND, message);
    }

    private static String str(Map<String, Object> b, String key) {
        Object v = b.get(key);
        return v == null ? "" : v.toString().trim();
    }

    private static int intOf(Map<String, Object> b, String key) {
        Object v = b.get(key);
        if (v instanceof Number n) return n.intValue();
        try {
            return Integer.parseInt(String.valueOf(v).trim());
        } catch (NumberFormatException e) {
            return 0;
        }
    }

    private static Long longOf(Map<String, Object> b, String key) {
        Object v = b.get(key);
        if (v instanceof Number n) return n.longValue();
        try {
            return Long.parseLong(String.valueOf(v).trim());
        } catch (NumberFormatException e) {
            return null;
        }
    }

    private static BigDecimal decimal(Map<String, Object> b, String key) {
        Object v = b.get(key);
        if (v == null) return BigDecimal.ZERO;
        try {
            BigDecimal d = new BigDecimal(v.toString().trim());
            return d.signum() < 0 ? BigDecimal.ZERO : d;
        } catch (NumberFormatException e) {
            return BigDecimal.ZERO;
        }
    }

    private static LocalDate date(Map<String, Object> b, String key) {
        try {
            return LocalDate.parse(str(b, key));
        } catch (DateTimeParseException e) {
            return null;
        }
    }
}
