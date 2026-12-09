import math


def distance_m(lat1: float, lng1: float, lat2: float, lng2: float) -> float:
    """Jarak garis lurus (haversine) dalam meter."""
    r = 6371000.0
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp, dl = p2 - p1, math.radians(lng2 - lng1)
    a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * r * math.asin(math.sqrt(a))


def bounding_box(lat: float, lng: float, radius_m: float) -> tuple[float, float, float, float]:
    """Kotak (lat_min, lat_max, lng_min, lng_max) yang memuat lingkaran radius_m."""
    dlat = radius_m / 111320.0
    dlng = radius_m / (111320.0 * max(0.01, math.cos(math.radians(lat))))
    return lat - dlat, lat + dlat, lng - dlng, lng + dlng


def walk_minutes(distance: float) -> int:
    """Perkiraan jalan kaki 4,5 km/jam (75 m/menit), minimal 1 menit."""
    return max(1, round(distance / 75))
