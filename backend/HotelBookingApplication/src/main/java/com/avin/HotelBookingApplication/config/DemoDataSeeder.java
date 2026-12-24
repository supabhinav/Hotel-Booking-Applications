package com.avin.HotelBookingApplication.config;

import com.avin.HotelBookingApplication.model.BookedRoom;
import com.avin.HotelBookingApplication.model.Role;
import com.avin.HotelBookingApplication.model.Room;
import com.avin.HotelBookingApplication.model.User;
import com.avin.HotelBookingApplication.repository.BookingRepository;
import com.avin.HotelBookingApplication.repository.RoleRepository;
import com.avin.HotelBookingApplication.repository.RoomRepository;
import com.avin.HotelBookingApplication.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.core.annotation.Order;
import org.springframework.core.io.ClassPathResource;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import javax.sql.rowset.serial.SerialBlob;
import java.io.InputStream;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.HashSet;
import java.util.List;

/** Fills the in-memory demo database with rooms, a guest account and a few bookings. */
@Component
@Profile("demo")
@Order(2)
@RequiredArgsConstructor
public class DemoDataSeeder implements ApplicationRunner {
    private static final Logger log = LoggerFactory.getLogger(DemoDataSeeder.class);

    private final RoomRepository roomRepository;
    private final BookingRepository bookingRepository;
    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;

    private record SeedRoom(String type, String price, String photo) {
    }

    private static final List<SeedRoom> ROOMS = List.of(
            new SeedRoom("Standard Double", "89", "room1.png"),
            new SeedRoom("Standard Double", "89", "room4.png"),
            new SeedRoom("Twin Room", "99", "room3.png"),
            new SeedRoom("Twin Room", "99", "room5.png"),
            new SeedRoom("Deluxe King", "149", "room8.png"),
            new SeedRoom("Deluxe King", "149", "room9.png"),
            new SeedRoom("Family Suite", "199", "room10.png"),
            new SeedRoom("Family Suite", "209", "room11.png"),
            new SeedRoom("Executive Suite", "259", "room12.png"),
            new SeedRoom("Executive Suite", "269", "room13.png"),
            new SeedRoom("Presidential Suite", "420", "room14.png"));

    @Override
    @Transactional
    public void run(ApplicationArguments args) throws Exception {
        if (roomRepository.count() > 0) return;

        for (SeedRoom s : ROOMS) {
            Room room = new Room();
            room.setRoomType(s.type());
            room.setRoomPrice(new BigDecimal(s.price()));
            try (InputStream in = new ClassPathResource("demo/rooms/" + s.photo()).getInputStream()) {
                room.setPhoto(new SerialBlob(in.readAllBytes()));
            }
            roomRepository.save(room);
        }

        Role userRole = roleRepository.findByName(DataInitializer.ROLE_USER).orElseThrow();
        User guest = new User();
        guest.setFirstName("Demo");
        guest.setLastName("Guest");
        guest.setEmail("guest@demo.com");
        guest.setPassword(passwordEncoder.encode("Guest12345"));
        guest.setRoles(new HashSet<>(List.of(userRole)));
        userRepository.save(guest);

        List<Room> rooms = roomRepository.findAll();
        LocalDate today = LocalDate.now();
        book(rooms.get(4), "Demo Guest", "guest@demo.com", today.plusDays(7), today.plusDays(10), 2, 0, "DEMO7KING1");
        book(rooms.get(8), "Demo Guest", "guest@demo.com", today.minusDays(30), today.minusDays(27), 2, 1, "DEMO2SUITE");
        book(rooms.get(0), "Priya Sharma", "priya@example.com", today.minusDays(1), today.plusDays(2), 1, 0, "DEMO3PRIYA");
        book(rooms.get(6), "Marco Rossi", "marco@example.com", today.plusDays(3), today.plusDays(8), 2, 2, "DEMO4MARCO");
        book(rooms.get(2), "Amara Okafor", "amara@example.com", today.plusDays(14), today.plusDays(16), 2, 0, "DEMO5AMARA");
        book(rooms.get(10), "Liam Chen", "liam@example.com", today, today.plusDays(4), 2, 0, "DEMO6LIAMC");

        log.info("Demo data ready: {} rooms. Log in as guest@demo.com / Guest12345 or admin@demo.com / Admin12345",
                rooms.size());
    }

    private void book(Room room, String name, String email, LocalDate in, LocalDate out,
                      int adults, int children, String code) {
        BookedRoom b = new BookedRoom();
        b.setGuestFullName(name);
        b.setGuestEmail(email);
        b.setCheckInDate(in);
        b.setCheckOutDate(out);
        b.setNumOfAdults(adults);
        b.setNumOfChildren(children);
        b.setBookingConfirmationCode(code);
        room.addBooking(b);
        bookingRepository.save(b);
    }
}
