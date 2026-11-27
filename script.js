
/*
    Bus Ticket Booking System
    API Base URL Configuration
*/

const API_BASE_URL = "";


/* Get HTML Elements */

const searchForm = document.getElementById("searchForm");
const bookingForm = document.getElementById("bookingForm");

const results = document.getElementById("results");
const bookingSection = document.getElementById("bookingSection");

const searchButton = document.getElementById("searchButton");
const bookingButton = document.getElementById("bookingButton");

const bookingMessage = document.getElementById("bookingMessage");


/* Set Minimum Travel Date */

const today = new Date();

const localToday =
    today.getFullYear() + "-" +
    String(today.getMonth() + 1).padStart(2, "0") + "-" +
    String(today.getDate()).padStart(2, "0");

document.getElementById("travelDate").min = localToday;


/* Check API URL */

function isApiConfigured() {

    return API_BASE_URL.trim() !== "";

}


/* Display Message */

function showMessage(container, message, type) {

    const alertBox = document.createElement("div");

    alertBox.className = "alert alert-" + type;

    alertBox.textContent = message;

    container.replaceChildren(alertBox);

}


/* Bus Search */

searchForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const fromLocation =
        document.getElementById("fromLocation").value;

    const toLocation =
        document.getElementById("toLocation").value;

    const travelDate =
        document.getElementById("travelDate").value;


    /* Validate Locations */

    if (Number(fromLocation) === Number(toLocation)) {

        showMessage(
            results,
            "Starting location and destination cannot be the same.",
            "warning"
        );

        return;

    }


    /* Check API URL */

    if (!isApiConfigured()) {

        showMessage(
            results,
            "API Base URL is not configured. Please add the actual API URL in script.js.",
            "warning"
        );

        return;

    }


    /* Hide Previous Booking Form */

    bookingSection.hidden = true;

    bookingForm.reset();

    bookingMessage.replaceChildren();


    showMessage(
        results,
        "Searching for buses...",
        "info"
    );


    searchButton.disabled = true;


    try {

        const url =
            API_BASE_URL +
            "/api/BusBooking/searchBus" +
            "?fromLocation=" + encodeURIComponent(fromLocation) +
            "&toLocation=" + encodeURIComponent(toLocation) +
            "&travelDate=" + encodeURIComponent(travelDate);


        const response = await fetch(url);


        if (!response.ok) {

            throw new Error(
                "Bus search failed. Please check the API."
            );

        }


        const data = await response.json();


        /* Get Bus Data */

        let buses = null;

        if (Array.isArray(data)) {

            buses = data;

        } else if (Array.isArray(data.result)) {

            buses = data.result;

        } else if (Array.isArray(data.data)) {

            buses = data.data;

        }


        if (buses === null) {

            showMessage(
                results,
                data.message || "Unexpected API response format.",
                "warning"
            );

            return;

        }


        displayBuses(buses);


    } catch (error) {

        showMessage(
            results,
            error.message,
            "danger"
        );

    } finally {

        searchButton.disabled = false;

    }

});


/* Display Available Buses */

function displayBuses(buses) {

    results.replaceChildren();


    if (buses.length === 0) {

        showMessage(
            results,
            "No buses found.",
            "info"
        );

        return;

    }


    buses.forEach(function(bus) {

        const busCard = document.createElement("div");

        busCard.className = "bus-card";


        /* Bus Name */

        const busName = document.createElement("h4");

        busName.textContent = bus.busName || "Bus";


        /* Bus Details */

        const details = document.createElement("div");

        details.className = "bus-details";


        const vehicle = document.createElement("p");

        vehicle.textContent =
            "Vehicle Number: " +
            (bus.busVehicleNo || "Not available");


        const departure = document.createElement("p");

        departure.textContent =
            "Departure: " +
            (bus.departureTime || "Not available");


        const arrival = document.createElement("p");

        arrival.textContent =
            "Arrival: " +
            (bus.arrivalTime || "Not available");


        const seats = document.createElement("p");

        seats.textContent =
            "Total Seats: " +
            (bus.totalSeats ?? "Not available");


        const price = document.createElement("p");

        price.className = "price";

        price.textContent =
            "Ticket Price: " +
            (bus.price ?? "Not available");


        /* Select Bus Button */

        const selectButton = document.createElement("button");

        selectButton.className = "btn btn-primary w-100";

        selectButton.textContent = "Select This Bus";


        selectButton.addEventListener("click", function() {

            selectBus(bus);

        });


        /* Add Details */

        details.appendChild(vehicle);

        details.appendChild(departure);

        details.appendChild(arrival);

        details.appendChild(seats);

        details.appendChild(price);


        busCard.appendChild(busName);

        busCard.appendChild(details);

        busCard.appendChild(selectButton);


        results.appendChild(busCard);

    });

}


/* Select Bus */

function selectBus(bus) {

    const scheduleId = bus.scheduleId ?? bus.id;


    if (scheduleId === undefined || scheduleId === null) {

        alert(
            "Schedule ID is not available in the API response."
        );

        return;

    }


    document.getElementById("scheduleId").value = scheduleId;


    /* Show Passenger Details */

    bookingSection.hidden = false;


    bookingMessage.replaceChildren();


    bookingSection.scrollIntoView({
        behavior: "smooth"
    });

}


/* Passenger Booking */

bookingForm.addEventListener("submit", async function(event) {

    event.preventDefault();


    /* Check API URL */

    if (!isApiConfigured()) {

        showMessage(
            bookingMessage,
            "API Base URL is not configured.",
            "warning"
        );

        return;

    }


    /* Get Passenger Details */

    const custId =
        Number(document.getElementById("custId").value);

    const scheduleId =
        Number(document.getElementById("scheduleId").value);

    const passengerName =
        document.getElementById("passengerName").value.trim();

    const age =
        Number(document.getElementById("age").value);

    const gender =
        document.getElementById("gender").value;

    const seatNo =
        Number(document.getElementById("seatNo").value);


    /* Validate Passenger Details */

    if (
        custId <= 0 ||
        scheduleId <= 0 ||
        passengerName === "" ||
        age <= 0 ||
        gender === "" ||
        seatNo <= 0
    ) {

        showMessage(
            bookingMessage,
            "Please enter valid passenger details.",
            "warning"
        );

        return;

    }


    /* Booking Data */

    const bookingData = {

        custId: custId,

        bookingDate: new Date().toISOString(),

        scheduleId: scheduleId,

        busBookingPassenger: [

            {
                passengerName: passengerName,

                age: age,

                gender: gender,

                seatNo: seatNo

            }

        ]

    };


    bookingButton.disabled = true;

    bookingButton.textContent = "Processing...";


    try {

        const response = await fetch(
            API_BASE_URL + "/api/BusBooking/PostBusBooking",
            {

                method: "POST",

                headers: {

                    "Content-Type": "application/json"

                },

                body: JSON.stringify(bookingData)

            }
        );


        let data = {};

        try {

            data = await response.json();

        } catch (error) {

            data = {};

        }


        if (!response.ok) {

            throw new Error(
                data.message || "Booking request failed."
            );

        }


        if (data.result === false) {

            showMessage(
                bookingMessage,
                data.message || "Booking could not be confirmed.",
                "warning"
            );

            return;

        }


        showMessage(
            bookingMessage,
            data.message || "Booking request completed successfully.",
            "success"
        );


    } catch (error) {

        showMessage(
            bookingMessage,
            error.message,
            "danger"
        );

    } finally {

        bookingButton.disabled = false;

        bookingButton.textContent = "Confirm Booking";

    }

});
