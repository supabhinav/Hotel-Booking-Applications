package com.avin.HotelBookingApplication;

import com.avin.HotelBookingApplication.model.Room;
import com.avin.HotelBookingApplication.repository.BookingRepository;
import com.avin.HotelBookingApplication.repository.RoomRepository;
import com.avin.HotelBookingApplication.request.BookingRequest;
import com.avin.HotelBookingApplication.service.IBookingService;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class ApiSecurityAndBookingTests {

    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;
    @Autowired RoomRepository roomRepository;
    @Autowired BookingRepository bookingRepository;
    @Autowired IBookingService bookingService;

    Long roomId;

    @BeforeEach
    void setUp() {
        bookingRepository.deleteAll();
        Room room = new Room();
        room.setRoomType("Deluxe");
        room.setRoomPrice(new BigDecimal("120.00"));
        roomId = roomRepository.save(room).getId();
    }

    // ---------- helpers ----------

    private String registerAndLogin(String email) throws Exception {
        mvc.perform(post("/auth/register-user").contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of(
                                "firstName", "Test", "lastName", "Guest",
                                "email", email, "password", "Password123"))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.password").doesNotExist());
        return login(email, "Password123");
    }

    private String login(String email, String password) throws Exception {
        String body = mvc.perform(post("/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of("email", email, "password", password))))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        return "Bearer " + json.readTree(body).get("token").asText();
    }

    private String uniqueEmail() {
        return "guest-" + UUID.randomUUID() + "@test.com";
    }

    private String bookingJson(LocalDate in, LocalDate out) throws Exception {
        return json.writeValueAsString(Map.of(
                "guestFullName", "Test Guest",
                "checkInDate", in.toString(),
                "checkOutDate", out.toString(),
                "numOfAdults", 2,
                "numOfChildren", 0));
    }

    private JsonNode book(String token, LocalDate in, LocalDate out, int expectedStatus) throws Exception {
        String body = mvc.perform(post("/bookings/room/" + roomId + "/booking")
                        .header("Authorization", token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(bookingJson(in, out)))
                .andExpect(status().is(expectedStatus))
                .andReturn().getResponse().getContentAsString();
        return json.readTree(body);
    }

    // ---------- auth and access ----------

    @Test
    void anonymousUsersCannotBookOrSeeBookings() throws Exception {
        LocalDate in = LocalDate.now().plusDays(5);
        mvc.perform(post("/bookings/room/" + roomId + "/booking")
                        .contentType(MediaType.APPLICATION_JSON).content(bookingJson(in, in.plusDays(2))))
                .andExpect(status().isUnauthorized());
        mvc.perform(get("/bookings/all-bookings")).andExpect(status().isUnauthorized());
        mvc.perform(delete("/bookings/booking/1/delete")).andExpect(status().isUnauthorized());
    }

    @Test
    void roomsArePublicButOnlyAdminsCanChangeThem() throws Exception {
        mvc.perform(get("/rooms/all-rooms")).andExpect(status().isOk());
        String guest = registerAndLogin(uniqueEmail());
        mvc.perform(delete("/rooms/delete/room/" + roomId).header("Authorization", guest))
                .andExpect(status().isForbidden());
        String admin = login("admin@test.com", "Admin12345");
        mvc.perform(get("/bookings/all-bookings").header("Authorization", admin))
                .andExpect(status().isOk());
    }

    @Test
    void usersCannotReadOtherUsersAccounts() throws Exception {
        String aliceEmail = uniqueEmail();
        String alice = registerAndLogin(aliceEmail);
        String bob = registerAndLogin(uniqueEmail());
        mvc.perform(get("/users/" + aliceEmail).header("Authorization", alice))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.password").doesNotExist());
        mvc.perform(get("/users/" + aliceEmail).header("Authorization", bob))
                .andExpect(status().isForbidden());
        mvc.perform(get("/bookings/user/" + aliceEmail + "/bookings").header("Authorization", bob))
                .andExpect(status().isForbidden());
    }

    @Test
    void validationErrorsReturnFieldMessages() throws Exception {
        mvc.perform(post("/auth/register-user").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"not-an-email\",\"password\":\"short\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.email").exists())
                .andExpect(jsonPath("$.fieldErrors.password").exists());
    }

    // ---------- booking rules ----------

    @Test
    void bookingUsesLoggedInEmailAndRejectsOverlaps() throws Exception {
        String email = uniqueEmail();
        String token = registerAndLogin(email);
        LocalDate d = LocalDate.now().plusDays(10);

        JsonNode first = book(token, d, d.plusDays(2), 201);
        assertThat(first.get("guestEmail").asText()).isEqualTo(email);
        assertThat(first.get("nights").asInt()).isEqualTo(2);
        assertThat(first.get("totalPrice").decimalValue()).isEqualByComparingTo("240.00");

        book(token, d.plusDays(1), d.plusDays(3), 400);   // overlaps the end
        book(token, d.minusDays(1), d.plusDays(1), 400);  // overlaps the start
        book(token, d.minusDays(1), d.plusDays(5), 400);  // wraps around it
        book(token, d.plusDays(2), d.plusDays(4), 201);   // checks in the day the first checks out
        book(token, d.minusDays(2), d, 201);              // checks out the day the first checks in
    }

    @Test
    void bookingsThatLeaveAfterAnExistingOneAreNoLongerWronglyRejected() throws Exception {
        // The old check refused any stay ending before an existing checkout, even weeks earlier.
        String token = registerAndLogin(uniqueEmail());
        LocalDate d = LocalDate.now().plusDays(30);
        book(token, d, d.plusDays(3), 201);
        book(token, d.minusDays(20), d.minusDays(18), 201);
    }

    @Test
    void invalidDatesAreRejected() throws Exception {
        String token = registerAndLogin(uniqueEmail());
        LocalDate d = LocalDate.now().plusDays(3);
        book(token, d, d, 400);                       // zero nights
        book(token, d, d.minusDays(1), 400);          // check-out before check-in
        book(token, LocalDate.now().minusDays(1), d, 400); // in the past
    }

    @Test
    void onlyTheOwnerOrAnAdminCanCancel() throws Exception {
        String owner = registerAndLogin(uniqueEmail());
        String other = registerAndLogin(uniqueEmail());
        LocalDate d = LocalDate.now().plusDays(7);
        long bookingId = book(owner, d, d.plusDays(1), 201).get("id").asLong();
        String code = bookingRepository.findById(bookingId).orElseThrow().getBookingConfirmationCode();

        mvc.perform(get("/bookings/confirmation/" + code).header("Authorization", other))
                .andExpect(status().isNotFound());
        mvc.perform(delete("/bookings/booking/" + bookingId + "/delete").header("Authorization", other))
                .andExpect(status().isForbidden());
        mvc.perform(delete("/bookings/booking/" + bookingId + "/delete").header("Authorization", owner))
                .andExpect(status().isNoContent());
        assertThat(bookingRepository.findById(bookingId)).isEmpty();
    }

    @Test
    void concurrentRequestsForTheSameDatesCreateOnlyOneBooking() throws Exception {
        LocalDate d = LocalDate.now().plusDays(40);
        int threads = 6;
        ExecutorService pool = Executors.newFixedThreadPool(threads);
        CountDownLatch start = new CountDownLatch(1);
        List<Future<Boolean>> results = new ArrayList<>();
        for (int i = 0; i < threads; i++) {
            final int n = i;
            results.add(pool.submit(() -> {
                BookingRequest req = new BookingRequest();
                req.setGuestFullName("Racer " + n);
                req.setCheckInDate(d);
                req.setCheckOutDate(d.plusDays(2));
                req.setNumOfAdults(1);
                start.await();
                try {
                    bookingService.saveBooking(roomId, req, "racer" + n + "@test.com");
                    return true;
                } catch (Exception e) {
                    return false;
                }
            }));
        }
        start.countDown();
        int successes = 0;
        for (Future<Boolean> f : results) {
            if (f.get(30, TimeUnit.SECONDS)) successes++;
        }
        pool.shutdown();
        assertThat(successes).isEqualTo(1);
        assertThat(bookingRepository.count()).isEqualTo(1);
    }
}
