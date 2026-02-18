const assert = require('assert');

/**
 * Represents a vehicle in the parking system
 * @class
 */
class Vehicle {
  /**
   * Creates a new Vehicle instance
   * @param {string} type - The type of vehicle ('bike', 'car', or 'van')
   * @param {string} licensePlate - The vehicle's license plate number
   */
  constructor(type, licensePlate) {
    this.type = type;
    this.licensePlate = licensePlate;
    this.slotsToTake = type === "van" ? 2 : 1;
  }
}

/**
 * Represents a parking garage with vehicle management capabilities
 * @class
 */
class ParkingGarage {
  /**
   * Creates a new ParkingGarage instance
   * @param {number} [prioritySpots=2] - Number of priority spots reserved for bikes
   */
  constructor(prioritySpots) {
    this.parkingLot = [];
    this.prioritySpots = prioritySpots ?? 2;
    
    this.stats = {
      totalVehicles: 0,
      byType: {
        bike: 0,
        car: 0,
        van: 0
      },
      fullLotEvents: 0,
      events: []
    };
  }

  /**
   * Initializes the parking lot with a specified size
   * @param {number} size - The number of parking spots to create
   */
  initializeParkingLotSize(size) {
    for (let i = 0; i < size; i++) {
      this.parkingLot.push("FREE");
    }
  }

  /**
   * Attempts to park a vehicle in the parking lot
   * @param {Array} parkingLot - The parking lot array
   * @param {Vehicle} vehicle - The vehicle to park
   * @returns {Array|boolean} The updated parking lot array or false if parking failed
   */
  parkVehicle(parkingLot, vehicle) {
    if (vehicle.type === "bike") {
      // Try to park in priority spots first
      for (let i = 0; i < this.prioritySpots; i++) {
        if (parkingLot[i] === "FREE") {
          parkingLot[i] = vehicle;
          this._recordParkingEvent(vehicle, 'parked', i);
          return parkingLot;
        }
      }
      
      for (let i = this.prioritySpots; i < parkingLot.length; i++) {
        if (parkingLot[i] === "FREE") {
          parkingLot[i] = vehicle;
          this._recordParkingEvent(vehicle, 'parked', i);
          return parkingLot;
        }
      }
    }
    if (vehicle.type === "car") {
      for (let i = this.prioritySpots; i < parkingLot.length; i++) {
        if (parkingLot[i] === "FREE") {
          parkingLot[i] = vehicle;
          this._recordParkingEvent(vehicle, 'parked', i);
          return parkingLot;
        }
      }
    }
    if (vehicle.type === "van") {
      for (let i = this.prioritySpots; i < parkingLot.length - 1; i++) {
        if (parkingLot[i] === "FREE" && parkingLot[i + 1] === "FREE") {
          parkingLot[i] = vehicle;
          parkingLot[i + 1] = vehicle;
          this._recordParkingEvent(vehicle, 'parked', i);
          return parkingLot;
        }
      }
    }

    // If we get here, we couldn't find a suitable spot
    this._recordParkingEvent(vehicle, 'failed_full_lot');
    return false;
  }

  /**
   * Removes a vehicle from the parking lot
   * @param {Array} parkingLot - The parking lot array
   * @param {string} licensePlate - The license plate of the vehicle to remove
   */
  unparkVehicle(parkingLot, licensePlate) {
    for (let i = 0; i < parkingLot.length; i++) {
      if (parkingLot[i].licensePlate === licensePlate) {
        const vehicle = parkingLot[i];
        if (parkingLot[i].type === "bike" || parkingLot[i].type === "car") {
          parkingLot[i] = "FREE";
          this._recordParkingEvent(vehicle, 'unparked', i);
        }
        if (parkingLot[i].type === "van") {
          parkingLot[i] = "FREE";
          parkingLot[i + 1] = "FREE";
          this._recordParkingEvent(vehicle, 'unparked', i);
        }
      }
    }
  }

  /**
   * Gets all events of a specific type
   * @param {string} eventType - The type of events to retrieve
   * @returns {Array} Array of events matching the specified type
   */
  getEventsByType(eventType) {
    return this.stats.events.filter(event => event.eventType === eventType);
  }

  /**
   * Gets all events for a specific vehicle type
   * @param {string} vehicleType - The type of vehicle to filter events by
   * @returns {Array} Array of events for the specified vehicle type
   */
  getEventsByVehicleType(vehicleType) {
    return this.stats.events.filter(event => event.vehicleType === vehicleType);
  }

  /**
   * Counts the number of free spots in the parking lot
   * @param {Array} parkingLot - The parking lot array
   * @returns {number} The number of free spots
   */
  countFreeSpots(parkingLot) {
    let count = 0;
    for (let i = 0; i < parkingLot.length; i++) {
      if (parkingLot[i] === "FREE") {
        count++;
      }
    }
    return count;
  }

  /**
   * Lists all currently parked vehicles
   * @param {Array} parkingLot - The parking lot array
   * @returns {Array} Array of objects containing vehicle information
   */
  listParkedVehicles(parkingLot) {
    let parkedVehicles = [];
    for (let i = 0; i < parkingLot.length; i += (parkingLot[i]?.type === 'van' ? 2 : 1)) {
      if (parkingLot[i] !== "FREE") {
        parkedVehicles.push({
          startIndex: i,
          type: parkingLot[i].type,
          licensePlate: parkingLot[i].licensePlate
        });
      }
    }
    return parkedVehicles;
  }

  /**
   * Creates a string representation of the parking lot
   * @param {Array} parkingLot - The parking lot array
   * @returns {string} String representation of the parking lot
   */
  displayParkingLot(parkingLot) {
    let display = "";
    for (let i = 0; i < parkingLot.length; i++) {
      if (parkingLot[i] === "FREE") {
        display += "[FREE]";
      } else {
        display += `[${parkingLot[i].licensePlate}]`;
      }
    }
    return display;
  }

  /**
   * Finds a vehicle in the parking lot by license plate
   * @param {Array} parkingLot - The parking lot array
   * @param {string} licensePlate - The license plate to search for
   * @returns {Object|boolean} Vehicle information if found, false otherwise
   */
  findVehicle(parkingLot, licensePlate) {
    for (let i = 0; i < parkingLot.length; i++) {
      if (parkingLot[i].licensePlate === licensePlate) {
        return {
          startIndex: i,
          type: parkingLot[i].type,
          licensePlate: parkingLot[i].licensePlate,
          slotsToTake: parkingLot[i].slotsToTake,
          endIndex: parkingLot[i].type === 'van' ? i + 1 : i
        };
      }
    }
    return false;
  }

  /**
   * Records a parking event in the statistics
   * @private
   * @param {Vehicle} vehicle - The vehicle involved in the event
   * @param {string} eventType - The type of event ('parked' or 'unparked')
   * @param {number} [spotIndex] - The spot index where the event occurred
   */
  _recordParkingEvent(vehicle, eventType, spotIndex) {
    const timestamp = new Date().toISOString();
    const event = {
      timestamp,
      eventType,
      vehicleType: vehicle.type,
      licensePlate: vehicle.licensePlate,
      spotIndex
    };

    this.stats.events.push(event);

    // Update vehicle counts
    if (eventType === 'parked') {
      this.stats.totalVehicles++;
      this.stats.byType[vehicle.type]++;
    } else if (eventType === 'unparked') {
      this.stats.totalVehicles--;
      this.stats.byType[vehicle.type]--;
    }
  }

  /**
   * Gets the current parking garage statistics
   * @returns {Object} Object containing parking garage statistics
   */
  getStats() {
    return {
      ...this.stats,
      currentOccupancy: this.parkingLot.length - this.countFreeSpots(this.parkingLot),
      totalSpots: this.parkingLot.length,
      freeSpots: this.countFreeSpots(this.parkingLot)
    };
  }
}

// TESTS

/**
 * Test Case 1: Park, Unpark, and Repark a Car
 * Tests basic car parking functionality including:
 * - Initial parking
 * - Unparking
 * - Reparking in the same spot
 */
function test1() {
    console.log("\nTest Case 1: Park, Unpark, and Repark a Car");
    const garage = new ParkingGarage(2);
    garage.initializeParkingLotSize(5);
    
    // Create test vehicles
    const car1 = new Vehicle("car", "CAR123");
    const car2 = new Vehicle("car", "CAR456");
    
    // Test initial stats
    let stats = garage.getStats();
    assert(stats.totalVehicles === 0, "Initial total vehicles should be 0");
    assert(stats.byType.car === 0, "Initial car count should be 0");
    assert(stats.freeSpots === 5, "Initial free spots should be 5");
    
    // Test parking
    const result1 = garage.parkVehicle(garage.parkingLot, car1);
    assert(result1 !== false, "Car1 should be able to park");
    assert(garage.parkingLot[2] === car1, "Car1 should be parked in spot 2");
    assert(garage.countFreeSpots(garage.parkingLot) === 4, "Should have 4 free spots after parking car1");
    
    // Verify stats after parking
    stats = garage.getStats();
    assert(stats.totalVehicles === 1, "Total vehicles should be 1 after parking");
    assert(stats.byType.car === 1, "Car count should be 1 after parking");
    assert(stats.freeSpots === 4, "Free spots should be 4 after parking");
    
    // Test unparking
    garage.unparkVehicle(garage.parkingLot, "CAR123");
    assert(garage.parkingLot[2] === "FREE", "Spot should be free after unparking");
    assert(garage.countFreeSpots(garage.parkingLot) === 5, "Should have 5 free spots after unparking car1");
    
    // Verify stats after unparking
    stats = garage.getStats();
    assert(stats.totalVehicles === 0, "Total vehicles should be 0 after unparking");
    assert(stats.byType.car === 0, "Car count should be 0 after unparking");
    assert(stats.freeSpots === 5, "Free spots should be 5 after unparking");
    
    // Test reparking
    const result2 = garage.parkVehicle(garage.parkingLot, car2);
    assert(result2 !== false, "Car2 should be able to park");
    assert(garage.parkingLot[2] === car2, "Car2 should be parked in the same spot");
    assert(garage.countFreeSpots(garage.parkingLot) === 4, "Should have 4 free spots after parking car2");
    
    // Verify final stats
    stats = garage.getStats();
    assert(stats.totalVehicles === 1, "Final total vehicles should be 1");
    assert(stats.byType.car === 1, "Final car count should be 1");
    assert(stats.freeSpots === 4, "Final free spots should be 4");
    
    // Car park should look like this: [FREE][FREE][CAR456][FREE][FREE]
    const expectedParkingLot = "[FREE][FREE][CAR456][FREE][FREE]";
    assert(garage.displayParkingLot(garage.parkingLot) === expectedParkingLot, "Parking lot should match expected state");
    
    console.log("✓ Test Case 1 passed");
}

/**
 * Test Case 2: Park, Unpark, and Repark a Van
 * Tests van parking functionality including:
 * - Parking in two consecutive spots
 * - Unparking from both spots
 * - Reparking in the same spots
 */
function test2() {
    console.log("\nTest Case 2: Park, Unpark, and Repark a Van");
    const garage = new ParkingGarage(2);
    garage.initializeParkingLotSize(6);
    
    // Create test vehicles
    const van1 = new Vehicle("van", "VAN123");
    const van2 = new Vehicle("van", "VAN456");
    
    // Test initial stats
    let stats = garage.getStats();
    assert(stats.totalVehicles === 0, "Initial total vehicles should be 0");
    assert(stats.byType.van === 0, "Initial van count should be 0");
    assert(stats.freeSpots === 6, "Initial free spots should be 6");
    
    // Test parking
    const result1 = garage.parkVehicle(garage.parkingLot, van1);
    assert(result1 !== false, "Van1 should be able to park");
    assert(garage.parkingLot[2] === van1, "Van1 should be parked starting at spot 2");
    assert(garage.parkingLot[3] === van1, "Van1 should occupy spot 3 as well");
    assert(garage.countFreeSpots(garage.parkingLot) === 4, "Should have 4 free spots after parking van1");

    // Verify stats after parking
    stats = garage.getStats();
    assert(stats.totalVehicles === 1, "Total vehicles should be 1 after parking");
    assert(stats.byType.van === 1, "Van count should be 1 after parking");
    assert(stats.freeSpots === 4, "Free spots should be 4 after parking");

    // Van park should look like this: [FREE][FREE][VAN123][VAN123][FREE][FREE]
    const expectedParkingLot = "[FREE][FREE][VAN123][VAN123][FREE][FREE]";
    assert(garage.displayParkingLot(garage.parkingLot) === expectedParkingLot, "Parking lot should match expected state");
    
    // Test unparking
    garage.unparkVehicle(garage.parkingLot, "VAN123");
    assert(garage.parkingLot[2] === "FREE", "Spot 2 should be free after unparking");
    assert(garage.parkingLot[3] === "FREE", "Spot 3 should be free after unparking");
    assert(garage.countFreeSpots(garage.parkingLot) === 6, "Should have 6 free spots after unparking van1");
    
    // Verify stats after unparking
    stats = garage.getStats();
    assert(stats.totalVehicles === 0, "Total vehicles should be 0 after unparking");
    assert(stats.byType.van === 0, "Van count should be 0 after unparking");
    assert(stats.freeSpots === 6, "Free spots should be 6 after unparking");
    
    // Test reparking
    const result2 = garage.parkVehicle(garage.parkingLot, van2);
    assert(result2 !== false, "Van2 should be able to park");
    assert(garage.parkingLot[2] === van2, "Van2 should be parked in the same spots");
    assert(garage.parkingLot[3] === van2, "Van2 should occupy both spots");
    assert(garage.countFreeSpots(garage.parkingLot) === 4, "Should have 4 free spots after parking van2");
    
    // Verify final stats
    stats = garage.getStats();
    assert(stats.totalVehicles === 1, "Final total vehicles should be 1");
    assert(stats.byType.van === 1, "Final van count should be 1");
    assert(stats.freeSpots === 4, "Final free spots should be 4");
    
    console.log("✓ Test Case 2 passed");
}

/**
 * Test Case 3: Attempt to park in a full lot
 * Tests parking behavior when the lot is full:
 * - Filling the lot with cars
 * - Attempting to park when no spots are available
 * - Verifying spot counts remain correct
 */
function test3() {
    console.log("\nTest Case 3: Attempt to park in a full lot");
    const garage = new ParkingGarage(2);
    garage.initializeParkingLotSize(5);
    
    // Fill all spots
    const car1 = new Vehicle("car", "CAR1");
    const car2 = new Vehicle("car", "CAR2");
    const car3 = new Vehicle("car", "CAR3");
    assert(garage.countFreeSpots(garage.parkingLot) === 5, "Should have 5 free spots initially");
    assert(garage.parkVehicle(garage.parkingLot, car1) !== false, "Car1 should park");
    assert(garage.countFreeSpots(garage.parkingLot) === 4, "Should have 4 free spots after parking car1");
    assert(garage.parkVehicle(garage.parkingLot, car2) !== false, "Car2 should park");
    assert(garage.countFreeSpots(garage.parkingLot) === 3, "Should have 3 free spot after parking car2");
    assert(garage.parkVehicle(garage.parkingLot, car3) !== false, "Car3 should park");
    assert(garage.countFreeSpots(garage.parkingLot) === 2, "Should have 2 free spots after parking car3");
    // Now try to park another car
    const car4 = new Vehicle("car", "CAR4");
    const result = garage.parkVehicle(garage.parkingLot, car4);
    assert(result === false, "Should not be able to park when lot is full");
    assert(garage.countFreeSpots(garage.parkingLot) === 2, "Should still have 2 free spots after failed park, because of priority spots for bikes");
    console.log("✓ Test Case 3 passed");
}

/**
 * Test Case 4: Verify bikes park in priority slots
 * Tests priority parking functionality:
 * - Parking bikes in priority spots
 * - Parking cars in non-priority spots
 * - Verifying correct spot allocation
 */
function test4() {
    console.log("\nTest Case 4: Verify bikes park in priority slots");
    const garage = new ParkingGarage(2);
    garage.initializeParkingLotSize(5);
    
    // Create test vehicles
    const bike1 = new Vehicle("bike", "BIKE123");
    const bike2 = new Vehicle("bike", "BIKE456");
    const car1 = new Vehicle("car", "CAR123");
    
    // Test initial stats
    let stats = garage.getStats();
    assert(stats.totalVehicles === 0, "Initial total vehicles should be 0");
    assert(stats.byType.bike === 0, "Initial bike count should be 0");
    assert(stats.byType.car === 0, "Initial car count should be 0");
    assert(stats.freeSpots === 5, "Initial free spots should be 5");
    
    // Park first bike
    const result1 = garage.parkVehicle(garage.parkingLot, bike1);
    assert(result1 !== false, "Bike1 should be able to park");
    assert(garage.parkingLot[0] === bike1, "Bike1 should be parked in first priority spot");
    
    // Verify stats after first bike
    stats = garage.getStats();
    assert(stats.totalVehicles === 1, "Total vehicles should be 1 after first bike");
    assert(stats.byType.bike === 1, "Bike count should be 1 after first bike");
    assert(stats.freeSpots === 4, "Free spots should be 4 after first bike");
  
    const expectedParkingLot1 = "[BIKE123][FREE][FREE][FREE][FREE]";
    assert(garage.displayParkingLot(garage.parkingLot) === expectedParkingLot1, "Parking lot should match expected state");
    
    // Park second bike
    const result2 = garage.parkVehicle(garage.parkingLot, bike2);
    assert(result2 !== false, "Bike2 should be able to park");
    assert(garage.parkingLot[1] === bike2, "Bike2 should be parked in second priority spot");
    
    // Verify stats after second bike
    stats = garage.getStats();
    assert(stats.totalVehicles === 2, "Total vehicles should be 2 after second bike");
    assert(stats.byType.bike === 2, "Bike count should be 2 after second bike");
    assert(stats.freeSpots === 3, "Free spots should be 3 after second bike");
    
    // Try to park a car in priority spots
    const result3 = garage.parkVehicle(garage.parkingLot, car1);
    assert(result3 !== false, "Car should be able to park");
    assert(garage.parkingLot[2] === car1, "Car should be parked in non-priority spot");
    
    // Verify final stats
    stats = garage.getStats();
    assert(stats.totalVehicles === 3, "Final total vehicles should be 3");
    assert(stats.byType.bike === 2, "Final bike count should be 2");
    assert(stats.byType.car === 1, "Final car count should be 1");
    assert(stats.freeSpots === 2, "Final free spots should be 2");
    
    // Verify final parking lot state
    const expectedParkingLot2 = "[BIKE123][BIKE456][CAR123][FREE][FREE]";
    assert(garage.displayParkingLot(garage.parkingLot) === expectedParkingLot2, 
           "Parking lot should match expected state with bikes in priority spots");
    
    console.log("✓ Test Case 4 passed");
}

/**
 * Test Case 5: List parked vehicles and verify free spots
 * Tests vehicle tracking functionality:
 * - Listing parked vehicles
 * - Counting free spots
 * - Finding vehicles by license plate
 * - Verifying parking lot state after operations
 */
function test5() {
    console.log("\nTest Case 5: List parked vehicles and verify free spots");
    const garage = new ParkingGarage(2);
    garage.initializeParkingLotSize(5);
    
    // Create test vehicles
    const car1 = new Vehicle("car", "CAR123");
    const car2 = new Vehicle("car", "CAR456");
    const car3 = new Vehicle("car", "CAR789");
    
    // Initial state check
    let stats = garage.getStats();
    assert(stats.totalVehicles === 0, "Initial total vehicles should be 0");
    assert(stats.byType.car === 0, "Initial car count should be 0");
    assert(stats.freeSpots === 5, "Initial free spots should be 5");
    assert(garage.listParkedVehicles(garage.parkingLot).length === 0, "Should have no parked vehicles initially");
    
    // Park three cars
    assert(garage.parkVehicle(garage.parkingLot, car1) !== false, "Car1 should park");
    assert(garage.parkVehicle(garage.parkingLot, car2) !== false, "Car2 should park");
    assert(garage.parkVehicle(garage.parkingLot, car3) !== false, "Car3 should park");
    
    // Verify stats after parking all cars
    stats = garage.getStats();
    assert(stats.totalVehicles === 3, "Total vehicles should be 3 after parking all cars");
    assert(stats.byType.car === 3, "Car count should be 3 after parking all cars");
    assert(stats.freeSpots === 2, "Free spots should be 2 after parking all cars");
    
    // Check parked vehicles and free spots after parking
    assert(garage.countFreeSpots(garage.parkingLot) === 2, "Should have 2 free spots after parking 3 cars");
    const parkedVehicles = garage.listParkedVehicles(garage.parkingLot);
    assert(parkedVehicles.length === 3, "Should have 3 parked vehicles");
    
    // Verify vehicle positions
    assert(garage.findVehicle(garage.parkingLot, "CAR123") !== false, "Should find CAR123");
    assert(garage.findVehicle(garage.parkingLot, "CAR456") !== false, "Should find CAR456");
    assert(garage.findVehicle(garage.parkingLot, "CAR789") !== false, "Should find CAR789");
    
    // Unpark one car
    garage.unparkVehicle(garage.parkingLot, "CAR456");
    
    // Verify stats after unparking one car
    stats = garage.getStats();
    assert(stats.totalVehicles === 2, "Total vehicles should be 2 after unparking one car");
    assert(stats.byType.car === 2, "Car count should be 2 after unparking one car");
    assert(stats.freeSpots === 3, "Free spots should be 3 after unparking one car");
    
    // Check parked vehicles and free spots after unparking
    assert(garage.countFreeSpots(garage.parkingLot) === 3, "Should have 3 free spots after unparking one car");
    const remainingVehicles = garage.listParkedVehicles(garage.parkingLot);
    assert(remainingVehicles.length === 2, "Should have 2 parked vehicles after unparking");
    
    // Verify vehicle positions after unparking
    assert(garage.findVehicle(garage.parkingLot, "CAR123") !== false, "Should still find CAR123");
    assert(garage.findVehicle(garage.parkingLot, "CAR456") === false, "Should not find CAR456 after unparking");
    assert(garage.findVehicle(garage.parkingLot, "CAR789") !== false, "Should still find CAR789");
    
    // Verify final parking lot state
    const expectedParkingLot = "[FREE][FREE][CAR123][FREE][CAR789]";
    assert(garage.displayParkingLot(garage.parkingLot) === expectedParkingLot, 
           "Parking lot should match expected state after unparking");
    
    console.log("✓ Test Case 5 passed");
}

// Run all tests
console.log("Starting Parking Garage Tests...");
test1();
test2();
test3();
test4();
test5();
console.log("\nAll tests completed!"); 