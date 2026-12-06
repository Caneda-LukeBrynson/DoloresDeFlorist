package com.doloresdeflorist.app.controller;

import com.doloresdeflorist.app.model.CalendarOrder;
import com.doloresdeflorist.app.repository.CalendarOrderRepository;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.time.YearMonth;
    import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/calendar")
public class OrderCalendarController {

    public static final int MAX_ORDERS_PER_DAY = 5;
    private final CalendarOrderRepository orderRepository;

    public OrderCalendarController(CalendarOrderRepository orderRepository) {
        this.orderRepository = orderRepository;
    }

    @GetMapping("/month")
    public Map<String, Object> getMonthSummary(@RequestParam int year, @RequestParam int month) {
        YearMonth ym = YearMonth.of(year, month);
        LocalDate start = ym.atDay(1);
        LocalDate end = ym.atEndOfMonth();

        List<CalendarOrder> orders = orderRepository.findByDueDateBetween(start, end);

        Map<LocalDate, List<CalendarOrder>> byDate = new HashMap<>();
        for (CalendarOrder order : orders) {
            byDate.computeIfAbsent(order.getDueDate(), d -> new ArrayList<>()).add(order);
        }

        List<Map<String, Object>> days = new ArrayList<>();
        List<String> overbookedDates = new ArrayList<>();

        for (int day = 1; day <= ym.lengthOfMonth(); day++) {
            LocalDate date = ym.atDay(day);
            int count = byDate.getOrDefault(date, List.of()).size();
            boolean overbooked = count > MAX_ORDERS_PER_DAY;
            if (overbooked) {
                overbookedDates.add(date.toString());
            }

            Map<String, Object> dayInfo = new LinkedHashMap<>();
            dayInfo.put("date", date.toString());
            dayInfo.put("dayOfMonth", day);
            dayInfo.put("orderCount", count);
            dayInfo.put("maxPerDay", MAX_ORDERS_PER_DAY);
            dayInfo.put("overbooked", overbooked);
            days.add(dayInfo);
        }

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("year", year);
        result.put("month", month);
        result.put("maxOrdersPerDay", MAX_ORDERS_PER_DAY);
        result.put("overbookedDates", overbookedDates);
        result.put("days", days);
        return result;
    }

    @GetMapping("/orders")
    public List<CalendarOrder> getOrdersByDate(@RequestParam String date) {
        return orderRepository.findByDueDate(LocalDate.parse(date));
    }

    @PostMapping("/orders")
    public CalendarOrder createCalendarOrder(@RequestBody CalendarOrder order) {
        if (order.getStatus() == null || order.getStatus().isBlank()) {
            order.setStatus("Scheduled");
        }
        return orderRepository.save(order);
    }
}