let currentUser = null;
let selectedSeats = [];
let reservedSeats = JSON.parse(sessionStorage.getItem("reservedSeats")) || [];
let seatPrice = 0;
let seatingInitialized = false;

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("userForm").addEventListener("submit", function (e) {
    e.preventDefault();

    const name = document.getElementById("name").value;
    const surname = document.getElementById("surname").value;
    const email = document.getElementById("email").value;
    const age = parseInt(document.getElementById("age").value);

    const role = email === "admin@admin.com" ? "admin" : "user";

    if (age < 18) seatPrice = 10;
    else if (age < 26) seatPrice = 15;
    else if (age < 65) seatPrice = 25;
    else seatPrice = 10;

    currentUser = {
      name,
      surname,
      email,
      age,
      role,
      seatPrice
    };

    alert(`Welcome, ${role === "admin" ? "Admin" : "User"}!`);

    if (role === "admin") {
      document.getElementById("adminPanel").style.display = "block";
      document.getElementById("seatsContainer").style.display = "block";
	  document.getElementById("reservationInfo").style.display = "none";
    } else {
      document.getElementById("reservationInfo").style.display = "block";
      document.getElementById("seatsContainer").style.display = "block";
      if (seatingInitialized || sessionStorage.getItem("seatingSet") === "true") {
        setSeats(true);
      }
    }
  });
});

function setSeats(fromUser = false) {
  if (!fromUser && currentUser.role !== "admin") {
    alert("This function is only allowed for admin!");
    return;
  }
  const rows = fromUser
    ? parseInt(sessionStorage.getItem("rows"))
    : parseInt(document.getElementById("rows").value);
  const columns = fromUser
    ? parseInt(sessionStorage.getItem("columns"))
    : parseInt(document.getElementById("columns").value);
  const seatContainer = document.getElementById("seats");
  seatContainer.innerHTML = '';
  selectedSeats = [];

  seatContainer.style.gridTemplateColumns = `repeat(${columns}, auto)`;
  seatContainer.style.gap = "5px";
  seatContainer.style.justifyItems = "center";

  if (!fromUser && currentUser.role === "admin") {
    reservedSeats = [];
    sessionStorage.removeItem("reservedSeats");
  }

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < columns; col++) {
      const seatLabel = String.fromCharCode(65 + row) + (col + 1);
      const seat = document.createElement("div");
      seat.className = "seat";
      seat.textContent = seatLabel;
      seat.title = seatLabel;
      seat.dataset.position = seatLabel;
      seat.dataset.price = "$" + seatPrice;

      if (reservedSeats.includes(seatLabel)) {
        seat.classList.add("reserved");
        seat.style.backgroundColor = "gray";
        seat.style.cursor = "not-allowed";
      } else if (currentUser.role === "user") {
        seat.addEventListener("click", toggleSeat);
      }

      seatContainer.appendChild(seat);
    }
  }

  if (!fromUser) {
    sessionStorage.setItem("rows", rows);
    sessionStorage.setItem("columns", columns);
    sessionStorage.setItem("seatingSet", "true");
  }

  seatingInitialized = true;
  document.getElementById("seatsContainer").style.display = "block";
}


function toggleSeat(event) {
  if (currentUser.role !== "user") return; 

  const seat = event.target;
  const seatId = seat.dataset.position;

  if (seat.classList.contains("reserved")) return;

  if (seat.classList.contains("selected")) {
    seat.classList.remove("selected");
    selectedSeats = selectedSeats.filter(id => id !== seatId);
  } else {
    seat.classList.add("selected");
    selectedSeats.push(seatId);
  }
  updateReservationInfo();
}

function updateReservationInfo() {
  document.getElementById("userDetails").innerHTML = `
    <div><strong>Name:</strong> ${currentUser.name} ${currentUser.surname}</div>
    <div><strong>Seat Price:</strong> $${currentUser.seatPrice}</div>
  `;

  const ul = document.getElementById("selectedSeats");
  ul.innerHTML = "";
  selectedSeats.forEach(seat => {
    const li = document.createElement("li");
    li.textContent = seat;
    ul.appendChild(li);
  });
  document.getElementById("totalPrice").textContent = `Total Price: $${selectedSeats.length * currentUser.seatPrice}`;
}

function confirmReservation() {
  if (selectedSeats.length === 0) {
    alert("Please select at least one seat.");
    return;
  }

  const fullName = `${currentUser.name} ${currentUser.surname}`;
  const seatList = selectedSeats.join(", ");
  const total = selectedSeats.length * currentUser.seatPrice;

  const confirmMessage = `Dear ${fullName}\n\n${seatList}\nTotal amount is $${total}\n\nWould you like to complete your purchase?`;
  const confirmed = confirm(confirmMessage);

  if (confirmed) {
    alert(`Reservation Confirmed!\n\nName: ${fullName}\nSeats: ${seatList}\nTotal: $${total}`);
    reservedSeats = [...reservedSeats, ...selectedSeats];
    sessionStorage.setItem("reservedSeats", JSON.stringify(reservedSeats));
    setSeats(true);
    selectedSeats = [];
    updateReservationInfo();
  }
}
