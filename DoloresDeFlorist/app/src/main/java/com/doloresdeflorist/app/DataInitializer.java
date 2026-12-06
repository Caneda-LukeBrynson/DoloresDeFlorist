package com.doloresdeflorist.app;

import com.doloresdeflorist.app.model.*;
import com.doloresdeflorist.app.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

/**
 * Fills empty tables with the demo data the app starts with.
 * Each block only runs when its table is empty, so existing data is never touched.
 */
@Component
public class DataInitializer implements CommandLineRunner {

    private final OwnerRepository owners;
    private final CustomerRepository customers;
    private final PlatformRepository platforms;
    private final FlowerStockRepository stock;
    private final ArrangementRepository arrangements;
    private final ArrangementStockUseRepository recipes;

    public DataInitializer(OwnerRepository owners, CustomerRepository customers, PlatformRepository platforms,
                           FlowerStockRepository stock, ArrangementRepository arrangements,
                           ArrangementStockUseRepository recipes) {
        this.owners = owners;
        this.customers = customers;
        this.platforms = platforms;
        this.stock = stock;
        this.arrangements = arrangements;
        this.recipes = recipes;
    }

    @Override
    public void run(String... args) {
        BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();

        if (owners.count() == 0) {
            Owner owner = new Owner();
            owner.setName("Dolores");
            owner.setUsername("owner");
            owner.setPasswordHash(encoder.encode("owner123"));
            owners.save(owner);
        }

        if (customers.count() == 0) {
            Customer c = new Customer();
            c.setName("Rosa Tan");
            c.setContactNo("0917 000 0000");
            c.setAddress("Naga City");
            c.setUsername("customer");
            c.setPasswordHash(encoder.encode("customer123"));
            customers.save(c);
        }

        if (platforms.count() == 0 && owners.count() > 0) {
            Owner owner = owners.findAll().get(0);
            for (String name : List.of("Facebook", "Instagram", "Other")) {
                Platform p = new Platform();
                p.setName(name);
                p.setOwner(owner);
                platforms.save(p);
            }
        }

        if (stock.count() == 0) {
            stock.save(new FlowerStock("Roses", "Flower", 30, 10, "stems"));
            stock.save(new FlowerStock("Hydrangea", "Flower", 5, 4, "stems"));
            stock.save(new FlowerStock("Baby's breath", "Flower", 20, 6, "bunches"));
            stock.save(new FlowerStock("Wrapping paper", "Supply", 8, 10, "sheets"));
        }

        if (arrangements.count() == 0) {
            seedArrangement("Cream Rose Bouquet", "1800", Map.of("Roses", 12));
            seedArrangement("Garden Hat Box", "2200", Map.of("Roses", 8, "Hydrangea", 3));
            seedArrangement("Baby's Breath Bundle", "1200", Map.of("Baby's breath", 6));
            seedArrangement("Hydrangea Gift Basket", "2800", Map.of("Hydrangea", 6, "Roses", 4));
        }
    }

    private void seedArrangement(String name, String price, Map<String, Integer> uses) {
        Arrangement a = new Arrangement();
        a.setName(name);
        a.setPrice(new BigDecimal(price));
        arrangements.save(a);
        for (Map.Entry<String, Integer> use : uses.entrySet()) {
            stock.findAll().stream()
                    .filter(s -> s.getName().equals(use.getKey()))
                    .findFirst()
                    .ifPresent(s -> {
                        ArrangementStockUse r = new ArrangementStockUse();
                        r.setArrangement(a);
                        r.setStockItem(s);
                        r.setQuantity(use.getValue());
                        recipes.save(r);
                    });
        }
    }
}
