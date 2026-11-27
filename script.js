
document.getElementById("searchForm").addEventListener("submit", function(event) {

    event.preventDefault();

    let from = document.getElementById("from").value;
    let to = document.getElementById("to").value;
    let travelDate = document.getElementById("travelDate").value;

    let results = document.getElementById("results");

    if (from === "" || to === "" || travelDate === "") {
        results.innerHTML = "<div class='alert alert-warning'>Please fill all fields.</div>";
    } else {
        results.innerHTML = "<div class='alert alert-info'>Search details entered successfully. API connection is the next step.</div>";
    }

});
