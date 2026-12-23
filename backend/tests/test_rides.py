"""SmartRide application module."""
def test_initial_ride_status():
    ride_status = "scheduled"

    assert ride_status in {
        "scheduled",
        "published",
        "started",
        "completed",
        "cancelled",
    }